// ---------- Network: Firebase Realtime Database (PvP only) ----------
// See [[project_pvp_plan]] in memory. GitHub Pages only serves static files,
// so the two players' browsers talk through a Firebase Realtime Database
// (project "mathapp-pvp"): a shared JSON tree both sides read and write,
// which pushes every change to whoever is listening.
//
// The SDK is only downloaded when PvP is actually used (teacher screen or a
// student's room link), so the normal game doesn't pay for it. It's the
// "compat" build: plain <script> files exposing one global `firebase`, which
// fits this project's no-build, no-modules setup.
//
// This web config is NOT a secret -- Firebase web configs are meant to be
// public (they end up in every visitor's browser anyway). What protects the
// data is the database's security rules, set in the Firebase console
// (see FIREBASE_RULES.json next to index.html).
//
// Database layout:
//   rooms/<roomId>/
//     createdAt        server timestamp
//     createdBy        uid of the teacher's (anonymous) session
//     config/
//       player/   {topic, level, review, soldierCost, correctReward,
//                  mineBonus, wrongPenalty, swapAllowed, swapCost}   (blue)
//       computer/ { ...same... }                                      (red)
//       host      'player' | 'computer' -- whose browser runs the battle
//     seats/<side>/ {uid, online, ready}  -- the lobby (joinRoom() below)
//     startAt          server timestamp, written once when both are ready;
//                      both browsers start the match PVP_COUNTDOWN_MS after it
//     cmds/<side>/<pushId>  {c: command JSON, t: sent at}  guest -> host
//     state            the whole battle as a JSON string     host -> guest
//     result           {winner, surrendered, forfeit}        written once

const FIREBASE_SDK_VERSION = '12.19.0';
const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyDBxwUHt3ho8RKvimVAK0JkHJ4z7D9es28',
  authDomain: 'mathapp-pvp.firebaseapp.com',
  databaseURL: 'https://mathapp-pvp-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'mathapp-pvp',
  storageBucket: 'mathapp-pvp.firebasestorage.app',
  messagingSenderId: '889844700444',
  appId: '1:889844700444:web:1bed40d89f53e3392856d9'
};

// Link sides: the URL says blue/red, the code's team ids are player/computer
// (see match.js).
const URL_PARAM_ROOM = 'room';
const URL_PARAM_SIDE = 'side';
const URL_SIDE_TO_TEAM = { blue: 'player', red: 'computer' };
const TEAM_TO_URL_SIDE = { player: 'blue', computer: 'red' };

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error(`failed to load ${src}`));
    document.head.appendChild(el);
  });
}

// Resolves to the database once the SDK is loaded and this browser is
// signed in (anonymously -- no account, just a random id the security rules
// can check). Runs once; later calls reuse the same promise.
let firebaseReady = null;
function connectFirebase() {
  if (!firebaseReady) {
    const base = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;
    firebaseReady = loadScript(`${base}/firebase-app-compat.js`)
      .then(() => Promise.all([
        loadScript(`${base}/firebase-auth-compat.js`),
        loadScript(`${base}/firebase-database-compat.js`)
      ]))
      .then(() => {
        firebase.initializeApp(FIREBASE_CONFIG);
        return firebase.auth().signInAnonymously();
      })
      .then(() => firebase.database())
      .catch((err) => {
        firebaseReady = null; // let a later attempt retry from scratch
        throw err;
      });
  }
  return firebaseReady;
}

// Random room id, unguessable enough that nobody can stumble into another
// class's game (the rules don't allow listing rooms, only opening one by id).
function newRoomId() {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789'; // no look-alikes (l/1, o/0)
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, b => alphabet[b % alphabet.length]).join('');
}

// Teacher: stores the match settings as a new room, returns its id. Also
// draws which team's browser will host the battle (config.host, see
// sync.js) -- at random, so neither color is always the one without lag.
// `roomId` is only passed for a rematch (see rematchRoomId()); if that room
// already exists -- the other student created it first -- this rejects
// with PERMISSION_DENIED, which the caller treats as "already there".
async function createRoom(config, roomId = newRoomId()) {
  const db = await connectFirebase();
  await db.ref(`rooms/${roomId}`).set({
    createdAt: firebase.database.ServerValue.TIMESTAMP,
    createdBy: firebase.auth().currentUser.uid,
    config: { ...config, host: Math.random() < 0.5 ? 'player' : 'computer' }
  });
  return roomId;
}

// Student: reads a room's settings; null if there's no such room.
async function fetchRoomConfig(roomId) {
  const db = await connectFirebase();
  const snap = await db.ref(`rooms/${roomId}/config`).get();
  return snap.exists() ? snap.val() : null;
}

// ---------- The lobby: seats, ready, synchronized start ----------
// Each student's browser sits in its team's seat: {uid, online, ready}.
// `online` is presence -- Firebase itself flips it to false (and cancels
// `ready`) if the tab closes or the connection drops (onDisconnect). A seat
// belongs to whoever took it, but a seat whose owner is offline can be taken
// over (e.g. the student moved to another computer) -- see the rules.
//
// Clocks: every computer's own clock is a bit off, so the start moment is a
// Firebase *server* timestamp, and each browser converts it with its own
// measured offset from the server clock (.info/serverTimeOffset). That way
// both countdowns hit zero at the same real moment.
let serverTimeOffset = 0;

function serverNow() {
  return Date.now() + serverTimeOffset;
}

// Joins `team`'s seat in the room and keeps it (re-claimed after every
// reconnect). onRoom({seats, startAt}) is called on every change to either.
// Resolves to this browser's handle on the room (lobby + match channels);
// rejects with code 'SEAT_TAKEN' if someone else is online in that seat.
async function joinRoom(roomId, team, onRoom) {
  const db = await connectFirebase();
  const uid = firebase.auth().currentUser.uid;
  const roomRef = db.ref(`rooms/${roomId}`);
  const seatRef = roomRef.child(`seats/${team}`);

  db.ref('.info/serverTimeOffset').on('value', snap => { serverTimeOffset = snap.val() || 0; });

  // Sit down first, then register the "mark me offline" instruction -- the
  // rules only accept it for a seat that's already ours.
  const claim = async () => {
    await seatRef.set({ uid, online: true, ready: false });
    await seatRef.onDisconnect().update({ online: false, ready: false });
  };
  try {
    await claim();
  } catch (err) {
    if (!/permission/i.test(err.code || err.message)) throw err;
    const e = new Error('seat taken');
    e.code = 'SEAT_TAKEN';
    throw e;
  }
  // After a dropped connection comes back, sit down again (Firebase already
  // marked us offline when it dropped).
  let firstConnect = true;
  db.ref('.info/connected').on('value', snap => {
    if (!snap.val()) return;
    if (firstConnect) { firstConnect = false; return; }
    claim().catch(err => console.error('re-claiming seat failed', err));
  });

  // Only the small lobby nodes are watched here -- not the whole room, whose
  // `state` changes 4 times a second during the match.
  const room = { seats: null, startAt: null };
  roomRef.child('seats').on('value', snap => { room.seats = snap.val() || {}; onRoom(room); });
  roomRef.child('startAt').on('value', snap => { room.startAt = snap.val(); onRoom(room); });

  return {
    uid,
    setReady: ready => seatRef.update({ ready }),

    // ---------- During the match (see sync.js) ----------
    // Guest -> host: every command is pushed as its own child. Push keys
    // sort in creation order, so the host can resume after the last one it
    // handled (afterKey) when it reloads mid-match. The command travels as
    // a JSON string with the (server-clock) moment it was sent, which the
    // host uses to measure the guest's lag.
    sendCommand: cmd => roomRef.child(`cmds/${team}`).push({ c: JSON.stringify(cmd), t: serverNow() }),
    listenCommands: (side, afterKey, onCmd) => {
      let q = roomRef.child(`cmds/${side}`).orderByKey();
      if (afterKey) q = q.startAfter(afterKey);
      q.on('child_added', snap => {
        const v = snap.val();
        onCmd(snap.key, JSON.parse(v.c), v.t);
      });
    },
    // Host -> guest: the whole battle as one JSON string (encodeState(),
    // sync.js), overwritten every tick.
    publishState: json => roomRef.child('state').set(json).catch(err => console.error('publishing state failed', err)),
    fetchState: async () => (await roomRef.child('state').get()).val(),
    listenState: onState => roomRef.child('state').on('value', snap => { if (snap.exists()) onState(snap.val()); }),
    // The outcome, written exactly once by whichever browser decides it
    // (same no-local-apply transaction as requestStart, so nobody ends the
    // game on a result the server didn't keep).
    writeResult: result => roomRef.child('result')
      .transaction(cur => (cur == null ? result : undefined), null, false)
      .catch(err => console.error('writing the result failed', err)),
    fetchResult: async () => (await roomRef.child('result').get()).val(),
    listenResult: onResult => roomRef.child('result').on('value', snap => { if (snap.exists()) onResult(snap.val()); }),
    // Both are ready: fix the start moment. Both browsers may try at once,
    // so it's a transaction that only writes while startAt is still empty.
    // applyLocally=false matters: a plain set() shows up in this browser's
    // own listeners *before* the server accepts it, so a rejected or
    // losing write could start a countdown to the wrong moment. This way
    // both browsers only ever see the one value the server kept.
    requestStart: () => roomRef.child('startAt')
      .transaction(cur => (cur == null ? firebase.database.ServerValue.TIMESTAMP : undefined), null, false)
      .catch(err => console.error('setting the start moment failed', err))
  };
}

// ---------- Rematch ----------
// The next round's room id is derived from this one, so both students'
// browsers know it without having to tell each other: the teacher's
// original 10-character id, plus a round number (…, "abcdefghij2",
// "abcdefghij3"). Whoever asks for the rematch first creates that room with
// the same settings; the rules' "only if it doesn't exist yet" makes sure
// only one of them does.
const ROOM_ID_LENGTH = 10;
function rematchRoomId(roomId) {
  const base = roomId.slice(0, ROOM_ID_LENGTH);
  const round = Number(roomId.slice(ROOM_ID_LENGTH)) || 1;
  return base + (round + 1);
}

// Calls onExists() once the given room exists (used to tell a student
// that the opponent is already waiting in the rematch room).
async function watchRoomCreated(roomId, onExists) {
  const db = await connectFirebase();
  const ref = db.ref(`rooms/${roomId}/createdAt`);
  const handler = snap => {
    if (!snap.exists()) return;
    ref.off('value', handler);
    onExists();
  };
  ref.on('value', handler);
}

function buildRoomLink(roomId, team) {
  const params = new URLSearchParams({ [URL_PARAM_ROOM]: roomId, [URL_PARAM_SIDE]: TEAM_TO_URL_SIDE[team] });
  return `${location.protocol}//${location.host}${location.pathname}?${params}`;
}
