// Monster battle: 8 fraction-division exercises against one monster.
// Correct answer = a ball hits it. After 4 hits it grows wings, after 8 it loses.
// Three wrong tries at one exercise = it wins back a heart, if it lost any.
// A plain script (no modules, no libraries), so index.html also opens by double-click.

const HITS_TO_ANGER = 4;
const HITS_TO_WIN = 8;

// This drill's monster, from the printed worksheets. Another drill can have its
// own: any colour, 1-3 eyes, with or without horns.
const MONSTER = { name: "בלובי", color: "#80cc28", eyes: 1, horns: false };

// ---------- What the monster says (add or change lines freely) ----------
const TAUNTS = [
  "זה תרגיל ממש קשה, אין לכם סיכוי!",
  "את זה אפילו סבתא שלי המפלצת לא פתרה!",
  "חה! בתרגיל הזה כולם נתקעים.",
  "אולי תוותרו כבר? יש לי עוגיות.",
  "אני מריח תרגיל קשה... או שאלה הגרביים שלי?",
  "שברים זה האוכל האהוב עליי. בהצלחה לכם!",
  "את התרגיל הזה בחרתי במיוחד. הוא מרושע!",
  "אף כדור לא יפגע בי הפעם!",
  "אתם בטוחים שאתם רוצים לנסות את זה?",
  "לקח לי שבוע להמציא את התרגיל הזה!",
];
const ANGRY_TAUNTS = [
  "עכשיו יש לי כנפיים! לא תצליחו לפגוע בי!",
  "עד עכשיו רק שיחקתי. עכשיו זה רציני!",
  "גררר! הנה תרגיל שיפיל אתכם מהכיסא!",
  "אני עף ואתם לא! לה לה לה!",
  "את זה בטוח לא תפתרו. נכון? נכון?!",
  "די, תטעו כבר פעם אחת! בבקשה?",
];
const LAUGHS = [
  "חה חה! כמעט!",
  "הי הי הי, פספסתם!",
  "חי חי! הכדור עף לי מעל הראש!",
  "חה חה, זה דגדג לי!",
  "אופס! עוד ניסיון?",
];
const NOT_REDUCED = ["רגע רגע! שבר לא מצומצם לא פוגע בי!", "הכדור עוד לא מוכן! קודם מצמצמים!", "כמעט! אבל שכחתם לצמצם, הי הי!"];
// Said when three misses give it a heart back.
const HEALS = [
  "יש! קיבלתי לב בחזרה! ❤️ תראו איך הוא זוהר!",
  "אהההה, לב חדש! ❤️ אני מרגיש נהדר!",
  "חה חה! הלב שלי חזר אליי! ❤️ עכשיו תרגיל אחר.",
];
const OUCHES = ["אאוץ'!", "איי! מי זרק את זה?!", "אוף! זה כאב!", "היי! לא בפרצוף!", "אאו! איך ידעתם?!", "איי איי איי!"];

// ---------- Exercises: one is drawn from each group, in this order ----------
// The first group always gives a whole number, the others only now and then:
// about 2 whole answers in a battle of 8.
const LEVELS = [
  ["6 1/2", "10 1/4", "4 1/3", "8 1/2", "5 1/4", "3 1/5"],
  ["2/3 2/3", "6/10 3/10", "5/7 3/7", "4/9 5/9", "7/8 3/8", "3/5 4/5"],
  ["1/2 2/3", "2/3 3/4", "1/3 1/2", "3/5 2/3", "1/4 2/5", "2/5 3/4"],
  ["6 2/3", "4 3/5", "7 2/3", "6 4/5", "2 3/4", "4 5/6"],
  ["5/4 5/2", "3/8 3/4", "2/9 4/3", "4/9 5/3", "5/6 5/2", "3/10 6/5"],
  ["8/5 2/1", "6/7 3/1", "9/4 3/1", "4/5 2/1", "10/3 5/1", "2/1 1/2"],
  ["5/2 4/3", "7/6 5/4", "5/2 6/3", "7/3 3/2", "9/4 5/3", "8/3 3/5"],
  ["25/2 8/4", "1/10 100/10", "7/8 8/7", "15/4 10/8", "12/5 9/10", "21/4 7/6"],
];

// ---------- Fractions ----------
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const parse = (s) => {
  const [n, d] = s.split("/").map(Number);
  return { n, d: d || 1, isWhole: !d };
};
const reduce = (n, d) => ({ n: n / gcd(n, d), d: d / gcd(n, d) });
const same = (a, b) => a.n * b.d === b.n * a.d;

const fracHTML = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
const termHTML = (t) => (t.isWhole ? `<span>${t.n}</span>` : fracHTML(t.n, t.d));
const line = (...parts) => `<span class="mathline">${parts.join("")}</span>`;
const op = (s) => `<span>${s}</span>`;

// A reduced value: whole number, fraction, or "7/2 = 3 1/2".
function valueHTML({ n, d }) {
  if (d === 1) return `<span>${n}</span>`;
  if (n < d) return fracHTML(n, d);
  return `${fracHTML(n, d)}${op("=")}<span class="mixed"><span>${Math.floor(n / d)}</span>${fracHTML(n % d, d)}</span>`;
}

// ---------- Random picks without early repeats ----------
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const bags = new Map();
function draw(list) {
  if (!bags.get(list)?.length) bags.set(list, shuffle(list));
  return bags.get(list).pop();
}

// ---------- Drawing the monster ----------
// mood: happy | laugh | hurt | beaten
function monsterSVG(m, mood, angry, hits) {
  const spots = {
    1: [[0, -145, 36]],
    2: [[-40, -145, 27], [40, -145, 27]],
    3: [[-50, -142, 21], [0, -162, 23], [50, -142, 21]],
  }[m.eyes];

  const eyes = spots.map(([x, y, r]) => {
    const k = r * 0.6;
    if (mood === "beaten") {
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#000" stroke-width="2"/>
        <path class="m-line" style="stroke-width:5" d="M${x - k * 0.8} ${y - k * 0.8}L${x + k * 0.8} ${y + k * 0.8}M${x + k * 0.8} ${y - k * 0.8}L${x - k * 0.8} ${y + k * 0.8}"/>`;
    }
    if (mood === "hurt") return `<path class="m-line" d="M${x - k} ${y - k}L${x + k} ${y}L${x - k} ${y + k}"/>`;
    if (mood === "laugh") return `<path class="m-line" d="M${x - k} ${y + 5}Q${x} ${y - r} ${x + k} ${y + 5}"/>`;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#000" stroke-width="2"/>
      <circle cx="${x + 4}" cy="${y + 3}" r="${r * 0.5}"/>
      <circle cx="${x + 9}" cy="${y - 4}" r="${r * 0.17}" fill="#fff"/>`;
  }).join("");

  const fangs = `<path fill="#fff" d="M-30 -100H-16L-23 -87ZM16 -100H30L23 -87Z"/>`;
  const mouth = {
    happy: `<path d="M-42 -100C-20 -62 20 -62 42 -100Z"/>${fangs}`,
    laugh: `<path d="M-48 -104C-34 -38 34 -38 48 -104Z"/><ellipse cx="0" cy="-65" rx="20" ry="9" fill="#e8607a"/>${fangs}`,
    hurt: `<ellipse cx="0" cy="-86" rx="17" ry="20"/>`,
    beaten: `<path class="m-line" d="M-34 -76Q-17 -98 0 -84T34 -78"/><path d="M8 -84v16a10 10 0 0 0 20 0v-13Z" fill="#e8607a" stroke="#8d2f45" stroke-width="2"/>`,
  }[mood];

  const beaten = mood === "beaten";
  const wing = `<path class="m-wing" d="M80 -140C110 -215 150 -225 172 -215C160 -190 166 -170 178 -150C156 -152 146 -140 142 -118C126 -130 108 -122 90 -98Z"/>`;
  const wings = angry && !beaten ? `${wing}<g transform="scale(-1 1)">${wing}</g>` : "";
  const brows = angry && (mood === "happy" || mood === "laugh")
    ? `<path class="m-line" d="M-68 -194L-14 -176M68 -194L14 -176"/>` : "";
  const horns = m.horns
    ? `<path class="m-horn" d="M-75 -180L-105 -250L-35 -195ZM75 -180L105 -250L35 -195Z"/>` : "";
  const arms = beaten ? "M-95 -90L-135 -45M95 -90L140 -110" : "M-95 -100L-140 -145M95 -100L140 -145";
  const plaster = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <rect x="-20" y="-8" width="40" height="16" rx="8" fill="#f6d3a6" stroke="#b98a54" stroke-width="2"/>
    <rect x="-7" y="-7" width="14" height="14" fill="#fff3df"/></g>`;
  const plasters = (hits >= 2 ? plaster(66, -48, -35) : "") + (hits >= 6 ? plaster(-64, -178, -30) : "");
  const flag = beaten
    ? `<path d="M140 -20V-205" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>
       <path d="M140 -203Q160 -213 178 -201T214 -201V-153Q196 -143 178 -153T140 -155Z" fill="#fff" stroke="#999" stroke-width="2"/>` : "";
  const stars = beaten
    ? `<g font-size="34" text-anchor="middle"><text x="-62" y="-222">⭐</text><text x="0" y="-240">💫</text><text x="62" y="-222">⭐</text></g>` : "";

  return `<svg viewBox="-170 -285 340 320" role="img" aria-label="${m.name}">
    <g ${beaten ? 'transform="rotate(-9) translate(-8 4)"' : ""}>
      ${wings}
      <rect class="m-dark" x="-65" y="-10" width="40" height="38"/>
      <rect class="m-dark" x="25" y="-10" width="40" height="38"/>
      ${horns}${flag}
      <path class="m-arm" d="${arms}"/>
      <rect class="m-body" x="-100" y="-205" width="200" height="205" rx="42"/>
      <ellipse cx="0" cy="-45" rx="55" ry="35" fill="#fff" opacity=".35"/>
      <g fill="#f0607a" opacity=".6"><circle cx="-72" cy="-95" r="11"/><circle cx="72" cy="-95" r="11"/></g>
      ${eyes}${brows}${mouth}${plasters}${stars}
    </g>
  </svg>`;
}

// ---------- Game ----------
const $ = (id) => document.getElementById(id);
const inputs = [$("whole"), $("num"), $("den")];
const show = (id, on) => $(id).classList.toggle("hidden", !on);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let hits, firstTry, tries, current, locked, afterNext, replaced, record;

const isAngry = () => hits >= HITS_TO_ANGER;
const say = (text) => { $("bubble").textContent = text; };

function drawMonster(mood, shownHits = hits) {
  const angry = shownHits >= HITS_TO_ANGER;
  $("monster").innerHTML = monsterSVG(MONSTER, mood, angry, shownHits);
  $("monster").classList.toggle("angry", angry && mood !== "beaten");
}

function animate(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // restart the animation
  el.classList.add(cls);
}

function drawHearts() {
  const left = HITS_TO_WIN - hits;
  $("hearts").innerHTML = Array.from({ length: HITS_TO_WIN },
    (_, i) => `<span class="${i < left ? "" : "lost"}">❤️</span>`).join("");
  $("hearts").setAttribute("aria-label", `למפלצת נשארו ${left} לבבות מתוך ${HITS_TO_WIN}`);
}

function intro() {
  hits = 0;
  firstTry = 0;
  record = null;
  document.documentElement.style.setProperty("--mc", MONSTER.color);
  $("monsterName").textContent = MONSTER.name;
  $("monster").classList.remove("hit", "laugh");
  drawHearts();
  drawMonster("happy");
  say(`אני ${MONSTER.name}! אף אחד עוד לא ניצח אותי בחילוק שברים!`);
  show("startCard", true);
  show("playCard", false);
  show("endCard", false);
}

// ---------- Surviving a reload ----------
// Phones reload pages on their own (swipe down, coming back from another app,
// tapping the link again), so the battle is saved after every step.
const BATTLE_KEY = "monsters_battle_fraction_division";
const BATTLE_MAX_AGE = 3 * 60 * 60 * 1000; // after a longer break, start fresh

// ex = the exercise on screen, or null when the next one should be drawn.
function saveBattle(ex, hitsNow = hits, isReplacement = replaced) {
  try {
    localStorage.setItem(BATTLE_KEY, JSON.stringify({ at: Date.now(), hits: hitsNow, firstTry, tries, replaced: isReplacement, ex, record }));
  } catch { /* storage blocked: the game just won't resume */ }
}

function clearBattle() {
  try { localStorage.removeItem(BATTLE_KEY); } catch { /* nothing to clear */ }
}

function resumeBattle() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(BATTLE_KEY)); } catch { /* start fresh */ }
  if (!saved?.record || Date.now() - saved.at > BATTLE_MAX_AGE) return;
  ({ hits, firstTry, record } = saved);
  drawHearts();
  if (hits >= HITS_TO_WIN) {
    show("startCard", false);
    win();
  } else if (saved.ex) {
    nextExercise(saved.replaced, saved.ex, saved.tries);
  } else {
    nextExercise(saved.replaced);
  }
}

function nextExercise(isReplacement = false, ex = draw(LEVELS[hits]), triesSoFar = 0) {
  record ??= newPracticeRecord("חילוק שברים", HITS_TO_WIN);
  const [p, q] = ex.split(" ").map(parse);
  current = { ex, p, q, answer: reduce(p.n * q.d, p.d * q.n) };
  tries = triesSoFar;
  replaced = isReplacement;
  saveBattle(ex);
  locked = false;
  $("problem").innerHTML = [termHTML(p), op("÷"), termHTML(q), op("=")].join("");
  inputs.forEach((i) => { i.value = ""; i.disabled = false; });
  $("monster").classList.remove("hit", "laugh");
  drawMonster("happy");
  say(draw(isAngry() ? ANGRY_TAUNTS : TAUNTS));
  show("startCard", false);
  show("playCard", true);
  show("checkBtn", true);
  show("feedback", false);
  show("nextBtn", false);
  $("whole").focus({ preventScroll: true });
}

function feedback(html, good) {
  $("feedback").className = `feedback ${good ? "good" : "bad"}`;
  $("feedback").innerHTML = html;
}

// Returns {n, d}, or {error} when the boxes don't make a number yet.
function readAnswer() {
  const [w, n, d] = inputs.map((i) => i.value);
  if (!w && !n && !d) return { error: "קודם כותבים תשובה, ואז זורקים!" };
  if (!n && !d) return { n: Number(w), d: 1 };
  if (!n || !d) return { error: "לשבר צריך גם מונה וגם מכנה. אם התשובה היא מספר שלם, כותבים אותו במשבצת הגדולה משמאל." };
  if (Number(d) === 0) return { error: "במכנה אסור לכתוב 0." };
  return { n: Number(w) * Number(d) + Number(n), d: Number(d) };
}

// What still has to be done to a correct value before it counts, or "".
function unfinished() {
  const [w, n, d] = inputs.map((i) => Number(i.value));
  if (!inputs[1].value) return "";
  if (d === 1 || n % d === 0) return "התשובה היא מספר שלם. כתבו אותה בלי שבר.";
  if (gcd(n, d) > 1) return "עכשיו צמצמו את השבר עד הסוף.";
  if (w > 0 && n > d) return "במספר מעורב המונה צריך להיות קטן מהמכנה.";
  return "";
}

function logMiss(reduce) {
  record.misses.push({ ex: current.ex, given: inputs.map((i) => i.value), answer: current.answer, reduce });
  savePracticeRecord(record);
}

function solutionHTML() {
  const { p, q, answer } = current;
  return line(termHTML(p), op("÷"), termHTML(q), op("="),
    termHTML(p), op("×"), fracHTML(q.d, q.n), op("="), valueHTML(answer));
}

function hintHTML(given) {
  const { p, q } = current;
  if (tries >= 2) {
    return `רמז: הופכים את השבר השני וכופלים.<br>${line(termHTML(p), op("×"), fracHTML(q.d, q.n), op("="), op("?"))}`;
  }
  if (p.isWhole && current.answer.d === 1) return `רמז: כמה פעמים ${line(termHTML(q))} נכנס בתוך ${p.n}?`;
  if (same(given, { n: p.n * q.n, d: p.d * q.d })) return "רמז: נראה שכפלתם בלי להפוך את השבר השני.";
  if (same(given, { n: q.n * p.d, d: q.d * p.n })) return "רמז: הופכים רק את השבר השני. הראשון נשאר כמו שהוא.";
  return "לא בדיוק. בדקו שוב ונסו עוד פעם!";
}

function offerNext(label, action) {
  afterNext = action;
  $("nextBtn").textContent = label;
  show("nextBtn", true);
  $("nextBtn").focus({ preventScroll: true });
}

async function onCorrect() {
  locked = true;
  inputs.forEach((i) => { i.disabled = true; });
  if (tries === 0 && !replaced) firstTry++;
  record.solved = (record.solved ?? hits) + 1; // hits can go back down, this can't
  record.hits = hits + 1;
  record.firstTry = firstTry;
  savePracticeRecord(record);
  saveBattle(null, hits + 1, false);
  show("checkBtn", false);

  feedback(`<b>נכון!</b> ${line(valueHTML(current.answer))}`, true);

  animate($("ball"), "fly");
  await wait(580);
  $("ball").classList.remove("fly");
  hits++;
  drawHearts();
  drawMonster("hurt", hits - 1); // it only changes shape after the "ouch"
  $("monster").classList.remove("laugh");
  animate($("monster"), "hit");
  say(draw(OUCHES));
  await wait(1000);
  $("monster").classList.remove("hit");

  if (hits === HITS_TO_WIN) return win();
  if (hits === HITS_TO_ANGER) {
    drawMonster("happy");
    say("זהו, הרגזתם אותי! תראו מה צמח לי!");
  }
  offerNext("לתרגיל הבא", () => nextExercise());
}

// Right value, unfinished form: no hit yet, but it isn't counted as a failed try.
function onUnfinished(todo) {
  logMiss(true);
  drawMonster("laugh");
  animate($("monster"), "laugh");
  say(draw(NOT_REDUCED));
  feedback(`<b>החישוב נכון!</b> ${todo}`, false);
  $("num").focus({ preventScroll: true });
  $("num").select();
}

function onWrong(given) {
  tries++;
  logMiss(false);
  const healed = tries >= 3 && hits > 0;
  if (tries < 3) {
    saveBattle(current.ex);
  } else {
    if (healed) {
      hits--;
      record.hits = hits;
      savePracticeRecord(record);
      drawHearts();
      $("hearts").children[HITS_TO_WIN - hits - 1].classList.add("back");
      $("scene").scrollIntoView({ block: "nearest" }); // on a phone the hearts may be off screen
    }
    saveBattle(null, hits, true);
  }
  drawMonster("laugh");
  animate($("monster"), "laugh");
  if (tries < 3) {
    say(draw(LAUGHS));
    feedback(hintHTML(given), false);
    $("whole").focus({ preventScroll: true });
    inputs.forEach((i) => { i.value = ""; });
    return;
  }
  locked = true;
  inputs.forEach((i) => { i.disabled = true; });
  show("checkBtn", false);
  say(healed ? draw(HEALS) : "חה חה, הפעם התחמקתי! בואו ננסה תרגיל אחר.");
  feedback(`ככה פותרים:<br>${solutionHTML()}`, false);
  offerNext("לתרגיל אחר", () => nextExercise(true));
}

function win() {
  clearBattle();
  drawMonster("beaten");
  say("די, די, אני נכנע! אתם אלופי השברים!");
  const solved = record.solved ?? HITS_TO_WIN;
  $("endText").textContent = firstTry === solved
    ? `${MONSTER.name} מובס, וכל 8 התרגילים נפתרו בניסיון הראשון. מושלם!`
    : `${MONSTER.name} מובס! ${firstTry} מתוך ${solved} תרגילים נפתרו בניסיון הראשון.`;
  show("playCard", false);
  show("endCard", true);
  $("againBtn").focus({ preventScroll: true });
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (locked) return;
  const given = readAnswer();
  if (given.error) return feedback(given.error, false);
  if (!same(given, current.answer)) return onWrong(given);
  const todo = unfinished();
  if (todo) onUnfinished(todo);
  else onCorrect();
});

// Typing "7/8" or "1 7/8" spreads over the boxes. This reads the text rather than
// key presses, because phone keyboards often don't report which key was pressed.
function spread(i) {
  const [whole, num, den] = inputs;
  const digits = (t) => (t || "").replace(/\D/g, "");
  const text = inputs[i].value;
  const slash = text.indexOf("/");
  const before = slash < 0 ? text : text.slice(0, slash);
  if (i === 2 || (slash < 0 && !/\d\s/.test(text))) {
    inputs[i].value = digits(text);
    return;
  }
  if (i === 0) {
    const parts = before.trim().split(/\s+/);
    if (slash < 0 || parts.length > 1) {
      whole.value = digits(parts[0]);
      if (parts.length > 1) num.value = digits(parts[1]);
    } else {
      whole.value = ""; // "7/" typed in the whole-number box is a plain fraction
      num.value = digits(parts[0]) || num.value;
    }
  } else {
    num.value = digits(before);
  }
  if (slash >= 0) den.value = digits(text.slice(slash)) || den.value;
  (slash >= 0 || i === 1 ? den : num).focus();
}

inputs.forEach((input, i) => {
  input.addEventListener("input", () => spread(i));
  input.addEventListener("keydown", (e) => {
    const target = { ArrowDown: 2, ArrowUp: 1, ArrowRight: i === 0 ? 1 : i, ArrowLeft: 0 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    inputs[target].focus();
  });
});

$("startBtn").addEventListener("click", () => nextExercise());
$("nextBtn").addEventListener("click", () => afterNext());
$("againBtn").addEventListener("click", intro);

intro();
resumeBattle();
