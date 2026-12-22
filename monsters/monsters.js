// Monster battles: one exercise per heart (as many as the drill has levels).
// Every correct answer hits the monster; halfway it changes, at the end it loses.
// A drill with "neverGrows" skips the halfway change.
// Three wrong tries at one exercise = it wins back a heart, if it lost any.
// Each monster, with its lines and exercises, is in its own drill-*.js file.

const heartsOf = (d) => d.levels.length;
const hitsToWin = () => heartsOf(drill);
const hitsToAnger = () => (drill.neverGrows ? Infinity : hitsToWin() / 2);

// ---------- Game ----------
const $ = (id) => document.getElementById(id);
// Two answers of three boxes each (whole, numerator, denominator). The second is
// only for exercises that ask for a pair of numbers.
const groups = [["whole", "num", "den"], ["whole2", "num2", "den2"]].map((ids) => ids.map($));
const usedGroups = () => (current.pair ? groups : groups.slice(0, 1));
const usedInputs = () => usedGroups().flat();
const show = (id, on) => $(id).classList.toggle("hidden", !on);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let drill, hits, firstTry, tries, current, locked, afterNext, replaced, record;
let grown = false; // has it changed shape in this battle?
let session = 0; // goes up when the battle on screen changes, to stop old timers

const looksAngry = (h) => h >= hitsToAnger() || Boolean(drill.staysAngry && grown);
const say = (text) => { $("bubble").textContent = text; };

// shownHits can lag behind hits: it only changes shape after the "ouch".
function drawMonster(mood, shownHits = hits) {
  const angry = looksAngry(shownHits);
  const eighths = (h) => (h * 8) / hitsToWin(); // the drawings think in 8 hits
  $("monsterArt").innerHTML = drill.svg(mood, angry, eighths(shownHits));
  $("monsterArt").style.transform = `scale(${mood === "beaten" ? 1 : drill.size(eighths(hits), angry)})`;
  $("monster").classList.toggle("angry", angry && mood !== "beaten");
}

function animate(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // restart the animation
  el.classList.add(cls);
}

function drawHearts() {
  const left = hitsToWin() - hits;
  $("hearts").innerHTML = Array.from({ length: hitsToWin() },
    (_, i) => `<span class="${i < left ? "" : "lost"}">❤️</span>`).join("");
  $("hearts").setAttribute("aria-label", `למפלצת נשארו ${left} לבבות מתוך ${hitsToWin()}`);
}

function setDrill(d) {
  session++;
  drill = d;
  hits = 0;
  firstTry = 0;
  record = null;
  grown = false;
  document.body.dataset.drill = d.family || d.id;
  document.documentElement.style.setProperty("--mc", d.color);
  $("title").textContent = `קרב מפלצות: ${d.topic}`;
  $("monsterName").textContent = d.name;
  $("shot").className = `shot ${d.weapon}`;
  $("shot").innerHTML = d.weaponHTML || "";
  $("checkBtn").textContent = d.throwLabel;
  $("bubble").classList.remove("tiny");
  $("monster").classList.remove("hit", "laugh", ...MISSES.map((m) => `miss-${m}`));
  drawHearts();
  ["pickCard", "endCard"].forEach((id) => show(id, false));
  ["topRow", "scene"].forEach((id) => show(id, true));
}

function newBattle(d) {
  setDrill(d);
  nextExercise();
  say(d.lines.intro);
}

// ---------- Choosing a monster ----------
// Without a family: one card per monster or family. With one: its members.
function showPicker(family) {
  session++;
  setActive(null);
  ["topRow", "scene", "playCard", "endCard"].forEach((id) => show(id, false));
  show("pickCard", true);
  show("backBtn", Boolean(family));
  $("title").textContent = family ? FAMILIES[family].title : "עם מי נלחמים היום?";
  $("pickTip").textContent = family ? FAMILIES[family].tip : "פותרים תרגיל נכון — פוגעים במפלצת. נגמרו לה הלבבות? ניצחתם!";
  $("picker").innerHTML = family
    ? DRILLS.filter((d) => d.family === family).map(drillCard).join("")
    : DRILLS.filter((d) => !d.family).map(drillCard).join("") + Object.keys(FAMILIES).map(familyCard).join("");
}

function cardHTML(attrs, d, name, topic, note) {
  return `<button type="button" class="pick" ${attrs} style="--mc:${d.color}">
    ${d.svg("happy", false, 0)}
    <span class="monster-name">${name}</span>
    <span class="pick-topic">${topic}</span>
    <span class="pick-saved">${note}</span>
  </button>`;
}

function drillCard(d) {
  const saved = savedBattle(d);
  const left = saved ? heartsOf(d) - saved.hits : 0;
  const note = left ? `ממשיכים בקרב · ❤️ ${left}` : beaten().includes(d.id) ? "⭐ ניצחתם!" : "";
  const restart = left ? `<button type="button" class="switch-btn restart" data-id="${d.id}">להתחיל מחדש</button>` : "";
  return `<div class="pick-slot">${cardHTML(`data-id="${d.id}"`, d, d.name, d.topic, note)}${restart}</div>`;
}

function familyCard(id) {
  const members = DRILLS.filter((d) => d.family === id);
  const stars = members.filter((d) => beaten().includes(d.id)).length;
  const note = members.some(savedBattle) ? "יש קרב שמחכה לכם" : stars ? `⭐ ${stars} מתוך ${members.length}` : `${members.length} מפלצות`;
  return `<div class="pick-slot">${cardHTML(`data-family="${id}"`, members.at(-1), FAMILIES[id].name, FAMILIES[id].topic, note)}</div>`;
}

function pick(d) {
  const saved = savedBattle(d);
  if (saved) resumeBattle(d, saved);
  else newBattle(d);
}

// ---------- Surviving a reload ----------
// Phones reload pages on their own (swipe down, coming back from another app,
// tapping the link again), so the battle is saved after every step. It is kept
// until it is won or restarted.
// Each monster has its own saved battle, so switching between them loses nothing.
const ACTIVE_KEY = "monsters_active"; // the battle to reopen after a reload
const REOPEN_WITHIN = 3 * 60 * 60 * 1000; // after a longer break, show the picker first

// ex = the exercise on screen, or null when the next one should be drawn.
function saveBattle(ex, hitsNow = hits, isReplacement = replaced) {
  try {
    localStorage.setItem(drill.battleKey, JSON.stringify({
      at: Date.now(), hits: hitsNow, firstTry, tries, replaced: isReplacement, ex, record,
      grown: grown || hitsNow >= hitsToAnger(),
    }));
    setActive(drill.id);
  } catch { /* storage blocked: the game just won't resume */ }
}

function setActive(id) {
  try {
    if (id) localStorage.setItem(ACTIVE_KEY, id);
    else localStorage.removeItem(ACTIVE_KEY);
  } catch { /* storage blocked */ }
}

// Monsters beaten at least once get a star on their card.
const BEATEN_KEY = "monsters_beaten";
function beaten() {
  try { return JSON.parse(localStorage.getItem(BEATEN_KEY)) || []; } catch { return []; }
}
function markBeaten(id) {
  try { localStorage.setItem(BEATEN_KEY, JSON.stringify([...new Set([...beaten(), id])])); } catch { /* storage blocked */ }
}

function clearBattle() {
  try { localStorage.removeItem(drill.battleKey); } catch { /* nothing to clear */ }
  setActive(null);
}

function savedBattle(d) {
  try {
    const saved = JSON.parse(localStorage.getItem(d.battleKey));
    return saved?.record ? saved : null;
  } catch {
    return null;
  }
}

function resumeBattle(d, saved) {
  setDrill(d);
  ({ hits, firstTry, record } = saved);
  record.last = Date.now(); // the time away isn't practice
  grown = !drill.neverGrows && (saved.grown ?? hits >= hitsToAnger());
  drawHearts();
  if (hits >= hitsToWin()) win();
  else if (saved.ex) nextExercise(saved.replaced, saved.ex, saved.tries);
  else nextExercise(saved.replaced);
}

function nextExercise(isReplacement = false, ex = draw(drill.levels[hits]), triesSoFar = 0) {
  record ??= newPracticeRecord(drill.logTopic || drill.topic, hitsToWin());
  current = drill.parse(ex);
  tries = triesSoFar;
  replaced = isReplacement;
  saveBattle(ex);
  locked = false;
  $("problem").innerHTML = drill.problemHTML(current);
  $("exercise").classList.toggle("pair", Boolean(current.pair));
  show("answer2", Boolean(current.pair));
  $("label1").textContent = current.pair ? "מספר אחד" : "? =";
  groups.flat().forEach((i) => { i.value = ""; i.disabled = false; });
  $("monster").classList.remove("hit", "laugh", ...MISSES.map((m) => `miss-${m}`));
  drawMonster("happy");
  say(draw(looksAngry(hits) ? drill.lines.angryTaunts : drill.lines.taunts));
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
function readNumber(group) {
  const [w, n, d] = group.map((i) => i.value);
  if (!w && !n && !d) return { error: current.pair ? "צריך לכתוב את שני המספרים." : "קודם כותבים תשובה, ואז זורקים!" };
  if (!n && !d) return { n: Number(w), d: 1 };
  if (!n || !d) return { error: "לשבר צריך גם מונה וגם מכנה. אם התשובה היא מספר שלם, כותבים אותו במשבצת הגדולה משמאל." };
  if (Number(d) === 0) return { error: "במכנה אסור לכתוב 0." };
  return { n: Number(w) * Number(d) + Number(n), d: Number(d) };
}

// The whole answer: {n, d}, or {big, small} for a pair, or {error, group}.
function readAnswer() {
  const values = usedGroups().map(readNumber);
  const bad = values.findIndex((v) => v.error);
  if (bad >= 0) return { error: values[bad].error, group: bad };
  if (!current.pair) return values[0];
  const zero = values.findIndex((v) => v.n === 0);
  if (zero >= 0) return { error: "בחרו מספרים גדולים מ־0.", group: zero };
  const [a, b] = values;
  return a.n * b.d >= b.n * a.d ? { big: a, small: b } : { big: b, small: a };
}

const isRight = (given) => (current.pair
  ? same({ n: given.big.n * given.small.d, d: given.big.d * given.small.n }, current.answer)
  : same(given, current.answer));

// What still has to be done to a correct number before it counts, or "".
function unfinished(group) {
  const [w, n, d] = group.map((i) => Number(i.value));
  if (!group[1].value) return "";
  if (d === 1 || n % d === 0) return current.pair ? "אחד המספרים הוא מספר שלם. כתבו אותו בלי שבר." : "התשובה היא מספר שלם. כתבו אותה בלי שבר.";
  if (gcd(n, d) > 1) return "עכשיו צמצמו את השבר עד הסוף.";
  if (w > 0 && n > d) return "במספר מעורב המונה צריך להיות קטן מהמכנה.";
  return "";
}

function logMiss(reduce) {
  record.misses.push({ ex: current.ex, given: usedInputs().map((i) => i.value), answer: current.answer, reduce });
  savePracticeRecord(record);
}

function offerNext(label, action) {
  afterNext = action;
  $("nextBtn").textContent = label;
  show("nextBtn", true);
  $("nextBtn").focus({ preventScroll: true });
}

// A wrong answer is thrown too, but misses: over the monster's head, past its
// side, or short of its feet. A line that tells how it missed picks the throw.
const MISSES = ["over", "side", "short"];
const MISS_IN_LINE = { over: /מעל הראש|בקסדה/, side: /הצידה/, short: /הרגליים/ };
const missFor = (text) => MISSES.find((m) => MISS_IN_LINE[m].test(text)) || draw(MISSES);
let throws = 0; // a new throw stops the timers of the one before

function throwShot(how) {
  const names = ["fly", ...MISSES.map((m) => `miss-${m}`)];
  $("shot").classList.remove(...names);
  $("monster").classList.remove("laugh", "hit", ...names);
  animate($("shot"), how);
  if (how !== "fly") $("monster").classList.add(how); // it ducks or steps aside
  // On a phone the open keyboard would hide the throw.
  if (matchMedia("(pointer: coarse)").matches) {
    document.activeElement?.blur();
    $("scene").scrollIntoView({ block: "nearest" });
  }
}

async function onCorrect(given) {
  const mine = session;
  throws++;
  locked = true;
  usedInputs().forEach((i) => { i.disabled = true; });
  if (tries === 0 && !replaced) firstTry++;
  record.solved = (record.solved ?? hits) + 1; // hits can go back down, this can't
  record.hits = hits + 1;
  record.firstTry = firstTry;
  savePracticeRecord(record);
  saveBattle(null, hits + 1, false);
  show("checkBtn", false);

  feedback(`<b>נכון!</b> ${current.pair
    ? line(mixedHTML(reduce(given.big.n, given.big.d)), op("÷"), mixedHTML(reduce(given.small.n, given.small.d)), op("="), mixedHTML(current.answer))
    : line(valueHTML(current.answer))}`, true);

  throwShot("fly");
  await wait(580);
  if (mine !== session) return; // switched to another monster meanwhile
  $("shot").classList.remove("fly");
  hits++;
  drawHearts();
  drawMonster("hurt", hits - 1);
  $("monster").classList.remove("laugh");
  animate($("monster"), "hit");
  animate($("puff"), "go");
  say(draw(drill.lines.ouches));
  await wait(1000);
  if (mine !== session) return;
  $("monster").classList.remove("hit");

  if (hits === hitsToWin()) return win();
  if (hits === hitsToAnger() && !(drill.staysAngry && grown)) {
    grown = true;
    drawMonster("happy");
    say(drill.lines.grow);
  }
  offerNext("לתרגיל הבא", () => nextExercise());
}

// Right value, unfinished form: no hit yet, but it isn't counted as a failed try.
function onUnfinished(todo, group) {
  throws++;
  logMiss(true);
  drawMonster("laugh");
  animate($("monster"), "laugh");
  say(draw(drill.lines.notReduced));
  feedback(`<b>החישוב נכון!</b> ${todo}`, false);
  group[1].focus({ preventScroll: true });
  group[1].select();
}

async function onWrong(given) {
  const mine = session;
  const thisThrow = ++throws;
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
    }
    saveBattle(null, hits, true);
  }
  const text = tries < 3 ? draw(drill.lines.laughs) : healed ? draw(drill.lines.heals) : drill.lines.dodge;
  const last = tries >= 3;
  if (last) {
    locked = true;
    usedInputs().forEach((i) => { i.disabled = true; });
    show("checkBtn", false);
    feedback(`ככה פותרים:<br>${drill.solutionHTML(current)}`, false);
  } else {
    feedback(drill.hintHTML(current, given, tries), false);
    $("whole").focus({ preventScroll: true });
    if (!current.pair) usedInputs().forEach((i) => { i.value = ""; }); // a pair is easier to fix than to retype
  }

  throwShot(`miss-${missFor(text)}`);
  await wait(600);
  if (mine !== session || thisThrow !== throws) return;
  if (healed) {
    drawHearts();
    $("hearts").children[hitsToWin() - hits - 1].classList.add("back");
    $("scene").scrollIntoView({ block: "nearest" }); // on a phone the hearts may be off screen
  }
  drawMonster("laugh");
  animate($("monster"), "laugh");
  say(text);
  if (last) offerNext("לתרגיל אחר", () => nextExercise(true));
}

function win() {
  clearBattle();
  markBeaten(drill.id);
  drawMonster("beaten");
  say(drill.lines.surrender);
  $("bubble").classList.toggle("tiny", drill.family === "times");
  const solved = record.solved ?? hitsToWin();
  $("endText").textContent = firstTry === solved
    ? `${drill.name} מובס, וכל ${solved} התרגילים נפתרו בניסיון הראשון. מושלם!`
    : `${drill.name} מובס! ${firstTry} מתוך ${solved} תרגילים נפתרו בניסיון הראשון.`;
  show("playCard", false);
  show("endCard", true);
  $("againBtn").focus({ preventScroll: true });
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (locked) return;
  const given = readAnswer();
  if (given.error) {
    groups[given.group][0].focus({ preventScroll: true });
    return feedback(given.error, false);
  }
  if (!isRight(given)) return onWrong(given);
  const group = usedGroups().find((g) => unfinished(g));
  if (group) onUnfinished(unfinished(group), group);
  else onCorrect(given);
});

// Typing "7/8" or "1 7/8" spreads over the boxes. This reads the text rather than
// key presses, because phone keyboards often don't report which key was pressed.
function spread(group, i) {
  const [whole, num, den] = group;
  const digits = (t) => (t || "").replace(/\D/g, "");
  const text = group[i].value;
  const slash = text.indexOf("/");
  const before = slash < 0 ? text : text.slice(0, slash);
  if (i === 2 || (slash < 0 && !/\d\s/.test(text))) {
    group[i].value = digits(text);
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

groups.forEach((group) => group.forEach((input, i) => {
  input.addEventListener("input", () => spread(group, i));
  input.addEventListener("keydown", (e) => {
    const target = { ArrowDown: 2, ArrowUp: 1, ArrowRight: i === 0 ? 1 : i, ArrowLeft: 0 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    group[target].focus();
  });
}));

$("nextBtn").addEventListener("click", () => afterNext());
$("againBtn").addEventListener("click", () => newBattle(drill));
["switchBtn", "otherBtn"].forEach((id) => $(id).addEventListener("click", () => showPicker(drill.family)));
$("backBtn").addEventListener("click", () => showPicker());
$("picker").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  if (button.dataset.family) return showPicker(button.dataset.family);
  const d = DRILLS.find((x) => x.id === button.dataset.id);
  if (!button.classList.contains("restart")) pick(d);
  else if (confirm(`להתחיל מחדש את הקרב עם ${d.name}? כל הלבבות שלו יחזרו.`)) newBattle(d);
});

// After a reload, go straight back into the battle that was on screen.
(function start() {
  let active = null;
  try { active = localStorage.getItem(ACTIVE_KEY); } catch { /* storage blocked */ }
  const d = DRILLS.find((x) => x.id === active);
  const saved = d && savedBattle(d);
  if (saved && Date.now() - saved.at < REOPEN_WITHIN) pick(d);
  else showPicker();
})();
