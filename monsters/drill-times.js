// The balloon gang: "how many times bigger". Hit by darts: they shrink with
// every hit, pump themselves into spiky giants halfway, and end up flat.
// Three small ones practise one skill each; ענקון, the boss, mixes them all.

const HATS = {
  crown: '<path class="m-horn" d="M-40 0L-50 -48L-22 -26L0 -58L22 -26L50 -48L40 0Q0 -12 -40 0Z"/>',
  // Too big for him: it comes down almost to his eyes.
  helmet: '<path d="M-66 16Q-70 -56 0 -58Q70 -56 66 16Q0 -4 -66 16Z" fill="#7d8f4e" stroke="#46522a" stroke-width="4"/><path d="M-76 20Q0 -10 76 20" fill="none" stroke="#46522a" stroke-width="9" stroke-linecap="round"/><path d="M-34 -34q10 -12 24 -12" fill="none" stroke="#b7c68a" stroke-width="6" stroke-linecap="round"/>',
  guard: '<path d="M-40 4Q-46 -78 0 -80Q46 -78 40 4Q0 -10 -40 4Z" fill="#2b2f3a" stroke="#11131a" stroke-width="3"/><path d="M-40 -4Q0 -18 40 -4" fill="none" stroke="#ffc83d" stroke-width="6"/>',
  officer: '<path d="M-44 -14Q-72 -52 -46 -56Q0 -72 46 -56Q72 -52 44 -14Z" fill="#3b4a86" stroke="#1f2850" stroke-width="3"/><path d="M-44 -16Q0 -28 44 -16V2Q0 -10 -44 2Z" fill="#1f2850"/><path d="M-46 2Q0 -10 46 2Q30 16 0 14Q-30 16 -46 2Z" fill="#11162e"/><path d="M0 -60l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1Z" fill="#ffd21f" stroke="#a87a00" stroke-width="1.5"/>',
};

function balloonSVG({ name, eyeCount, hat }, mood, angry, hits) {
  const crown = (at) => `<g transform="${at}">${HATS[hat]}</g>`;

  if (mood === "beaten") {
    const x = (cx) => `<circle cx="${cx}" cy="-22" r="17" fill="#fff" stroke="#000" stroke-width="2"/>
      <path class="m-line" style="stroke-width:4" d="M${cx - 7} -29l14 14m0 -14l-14 14"/>`;
    return `<svg viewBox="-170 -285 340 320" role="img" aria-label="${name}">
      <path d="M118 0V-120" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>
      <path d="M118 -118Q134 -126 150 -117T182 -117V-78Q166 -70 150 -79T118 -78Z" fill="#fff" stroke="#999" stroke-width="2"/>
      <path class="m-body" d="M-140 18Q-158 -4 -118 -14Q-92 -36 -56 -38Q-20 -52 18 -40Q62 -44 88 -20Q134 -10 124 14Q92 30 52 22Q10 34 -30 24Q-82 34 -140 18Z"/>
      <path class="m-line" style="stroke-width:3;opacity:.35" d="M-112 0q20 -8 34 4M62 -14q18 0 26 12M-70 14q14 -6 26 2"/>
      ${x(-36)}${x(18)}
      <path class="m-line" style="stroke-width:5" d="M-26 6q9 -9 18 0t18 0"/>
      ${crown("translate(-104 -34) rotate(-38) scale(.75)")}
      <g font-size="30"><text x="-60" y="-78">💫</text><text x="22" y="-88">⭐</text></g>
    </svg>`;
  }

  const { eyes, mouth } = faceSVG(eyeCount, mood);
  const spike = (deg) => {
    const point = (r, a) => {
      const t = (a * Math.PI) / 180;
      return `${(Math.cos(t) * r * 1.05).toFixed(1)} ${(-105 - Math.sin(t) * r).toFixed(1)}`;
    };
    return `M${point(94, deg - 9)}L${point(136, deg)}L${point(94, deg + 9)}Z`;
  };
  const spikes = angry
    ? `<path class="m-wing" d="${[-50, -28, -6, 16, 38, 60, 120, 142, 164, 186, 208, 230].map(spike).join("")}"/>` : "";
  const brows = angry && mood !== "hurt" ? `<path class="m-line" d="M-66 -180L-14 -168M66 -180L14 -168"/>` : "";
  const plasters = (hits >= 2 ? plaster(62, -58, -35) : "") + (hits >= 6 ? plaster(-66, -62, 30) : "");

  return `<svg viewBox="-170 -285 340 320" role="img" aria-label="${name}">
    ${spikes}
    <rect class="m-dark" x="-58" y="-16" width="36" height="44" rx="6"/>
    <rect class="m-dark" x="22" y="-16" width="36" height="44" rx="6"/>
    <path class="m-dark" d="M0 -12L-14 14Q0 6 14 14Z"/>
    <path class="m-arm" d="M-98 -100L-142 -140M98 -100L142 -140"/>
    <ellipse class="m-body" cx="0" cy="-105" rx="106" ry="100"/>
    <ellipse cx="-58" cy="-172" rx="22" ry="9" fill="#fff" opacity=".6" transform="rotate(-38 -58 -172)"/>
    <g fill="#c2185b" opacity=".45"><circle cx="-74" cy="-100" r="11"/><circle cx="74" cy="-100" r="11"/></g>
    ${eyes}${brows}${mouth}${plasters}
    ${crown("translate(0 -196)")}
  </svg>`;
}

FAMILIES.times = {
  name: "חבורת ענקון",
  topic: "פי כמה",
  title: "חבורת ענקון: פי כמה",
  tip: "כדאי להתחיל בטירון ולעלות בדרגות. ובסוף... הבוס!",
};

const BOSS = {
  id: "times",
  family: "times",
  topic: "הכול מעורבב!",
  logTopic: "פי כמה: הכול מעורבב",
  battleKey: "monsters_battle_times",
  name: "ענקון הבוס",
  color: "#ee6fae",
  svg: (mood, angry, hits) => balloonSVG({ name: "ענקון", eyeCount: 2, hat: "crown" }, mood, angry, hits),
  // Fewer hearts = less air. Once he has pumped himself up he stays a spiky
  // giant, so that winning a heart back never makes him smaller.
  size: (hits, angry) => (angry
    ? { 4: 1.06, 5: 0.92, 6: 0.77, 7: 0.62, 8: 0.45 }[hits] ?? 1.1
    : [1, 0.9, 0.8, 0.7, 0.6][hits]),
  staysAngry: true,
  weapon: "dart",
  weaponHTML: `<svg viewBox="0 0 80 30"><path d="M0 15L26 10V20Z" fill="#667"/><rect x="24" y="9" width="30" height="12" rx="4" fill="#2f6fd0" stroke="#173f80" stroke-width="2"/><path d="M52 15L62 2H79L70 15L79 28H62Z" fill="#ffc83d" stroke="#a87a00" stroke-width="2"/></svg>`,
  throwLabel: "זורקים חץ!",

  // ---------- What he says (add or change lines freely) ----------
  lines: {
    intro: "אני ענקון! אני גדול פי 2 מכולם, ואף אחד לא מנצח אותי!",
    taunts: [
      "פי כמה אני חכם מכם? פי מיליון!",
      "אני כל כך גדול, שהמראה שלי ביקשה חופש!",
      "התרגיל הזה גדול עליכם. גם אני!",
      "מי שמחסר כאן במקום לחלק, מצחיק אותי!",
      "אני מלא בעצמי. ובאוויר. בעיקר באוויר.",
      "חץ? איזה חץ? אני לא מפחד מחצים! ...יש לכם חץ?",
      "בתרגיל הזה אפילו המחשבון שלי הזיע!",
      "תגידו, הכתר הזה עושה אותי גבוה יותר?",
    ],
    angryTaunts: [
      "עכשיו יש לי קוצים! בואו נראה אתכם!",
      "ניפחתי את עצמי בעצמי! מרשים, נכון?",
      "אני ענק! אני קוצני! אני... קצת מסוחרר.",
      "את זה לא תפתרו, אני בטוח פי אלף!",
      "רק לא עוד חץ! זאת אומרת... אני לא מפחד!",
      "גררר! זה תרגיל בגודל של ענק!",
    ],
    laughs: [
      "חה חה! החץ עף הצידה!",
      "הי הי, פספסתם אותי, ואני הכי גדול פה!",
      "חו חו חו! עוד ניסיון?",
      "פחחח! כמעט יצא לי אוויר מרוב צחוק!",
    ],
    notReduced: [
      "רגע! שבר לא מצומצם זה חץ בלי חוד!",
      "השבר הזה מנופח מדי! ורק לי מותר להיות מנופח!",
      "קודם מצמצמים, אחר כך זורקים!",
    ],
    heals: [
      "פומפ פומפ פומפ! התנפחתי, וקיבלתי לב בחזרה! ❤️",
      "אהההה, אוויר חדש ולב חדש! ❤️",
      "תראו אותי גדל! הלב שלי חזר! ❤️",
    ],
    ouches: [
      "פפפפפףףףף! האוויר שלי!",
      "איי! אני מתכווץ!",
      "פססססס... מי עשה בי חור?!",
      "אוי לא, אני נהיה קטן!",
      "היי! הייתי צריך את האוויר הזה!",
    ],
    dodge: "חו חו, נשארתי שלם ומנופח! הנה תרגיל אחר.",
    grow: "די! פומפ פומפ פומפ! עכשיו אני ענק, ועם קוצים!",
    surrender: "פפפףף... נגמר לי האוויר... ניצחתם...",
  },

  // "big factor small", with ? for the missing one; "pair r" asks for any two
  // numbers with that ratio. One is drawn from each group, in this order.
  levels: [
    ["? 5/2 4", "? 7/3 3", "? 3/2 8", "? 5/4 12", "? 7/4 8", "? 8/3 6"],
    ["7 ? 4", "5 ? 2", "10 ? 3", "11 ? 4", "12 ? 5", "8 ? 6"],
    ["10 5/4 ?", "9 9/4 ?", "12 3/2 ?", "5 3/2 ?", "4 5/3 ?", "3 5/4 ?"],
    ["? 3/2 1/2", "? 5/2 1/3", "? 7/4 2/3", "? 9/4 2/3", "? 4/3 5/8", "? 5/3 3/4"],
    ["2/3 ? 1/2", "3/4 ? 1/3", "4/5 ? 1/2", "5/6 ? 1/3", "3/4 ? 3/8", "1/2 ? 2/5"],
    ["1 3/2 ?", "1 5/4 ?", "2 7/3 ?", "1/2 3/2 ?", "3/4 5/4 ?", "2 9/4 ?"],
    ["5/2 ? 3/4", "7/2 ? 5/4", "3 ? 2/5", "? 7/4 8/5", "7/2 5/3 ?", "9/4 3/2 ?"],
    ["pair 7/4", "pair 5/3", "pair 5/2", "pair 4/3", "pair 9/4", "pair 8/3"],
  ],

  parse(ex) {
    const parts = ex.split(" ");
    if (parts[0] === "pair") return { ex, pair: true, answer: parse(parts[1]) };
    const [big, factor, small] = parts.map((s) => (s === "?" ? null : parse(s)));
    const answer = !big ? times(factor, small) : !factor ? over(big, small) : over(big, factor);
    return { ex, big, factor, small, answer };
  },

  problemHTML: (c) => (c.pair
    ? `<b>המכה האחרונה!</b> המציאו שני מספרים, שאחד מהם גדול פי ${line(mixedHTML(c.answer))} מהשני.`
    : timesSentence(c)),

  solutionHTML({ pair, big, factor, small, answer }) {
    if (pair) return `למשל ${answer.d} ו־${answer.n}, כי ${line(term(answer), op("="), termOf(answer.n), op("÷"), termOf(answer.d))}`;
    if (!big) return `כופלים: ${line(term(small), op("×"), term(factor), op("="), valueHTML(answer))}`;
    const by = factor || small;
    return `מחלקים: ${line(term(big), op("÷"), term(by), op("="), valueHTML(answer))}`;
  },

  hintHTML({ pair, big, factor, small, answer }, given, tries) {
    if (pair) {
      if (tries >= 2) return `רמז: בחרו מספר קטן שנוח לכם, וכפלו אותו ב־${line(term(answer))}.`;
      if (same(minus(given.big, given.small), answer)) return `זה גדול <b>ב</b>־${line(mixedHTML(answer))}, לא <b>פי</b> ${line(mixedHTML(answer))}.`;
      return `בודקים: הגדול חלקי הקטן זה ${line(mixedHTML(over(given.big, given.small)))}, וצריך לצאת ${line(mixedHTML(answer))}.`;
    }
    if (tries >= 2) {
      const [a, sign, b] = !big ? [small, "×", factor] : [big, "÷", factor || small];
      return `רמז: ${line(term(a), op(sign), term(b), op("="), op("?"))}`;
    }
    if (!factor) {
      if (same(given, minus(big, small))) return "זה <b>ב</b>כמה הוא גדול, לא <b>פי</b> כמה. כדי לדעת פי כמה, מחלקים.";
      if (same(given, over(small, big))) return "רמז: חילקתם הפוך. מחלקים את המספר הגדול בקטן.";
      return `רמז: כמה פעמים ${line(mixedHTML(small))} נכנס בתוך ${line(mixedHTML(big))}?`;
    }
    if (!big) {
      if (same(given, plus(small, factor))) return "חיברתם, אבל \"גדול פי\" זה כפל.";
      if (same(given, over(small, factor))) return "רמז: מחפשים את המספר הגדול. התשובה צריכה לצאת גדולה יותר.";
      return "רמז: מחפשים את המספר הגדול. כופלים או מחלקים?";
    }
    if (same(given, minus(big, factor))) return "חיסרתם, אבל \"גדול פי\" זה לא \"גדול ב\".";
    if (same(given, times(big, factor))) return "רמז: מחפשים את המספר הקטן. התשובה צריכה לצאת קטנה יותר.";
    return "רמז: מחפשים את המספר הקטן. כופלים או מחלקים?";
  },
};

// A small member: everything like the boss, with four hearts and one skill.
const small = ({ look, lines, ...own }) => ({
  ...BOSS,
  ...own,
  name: look.name,
  svg: (mood, angry, hits) => balloonSVG(look, mood, angry, hits),
  size: (hits, angry) => 0.88 * BOSS.size(hits, angry),
  lines: { ...BOSS.lines, ...lines },
});

DRILLS.push(
  small({
    id: "times-big",
    battleKey: "monsters_battle_times_big",
    look: { name: "ענקון טירון", eyeCount: 1, hat: "helmet" },
    color: "#f59a3c",
    topic: "מוצאים את הגדול",
    logTopic: "פי כמה: המספר הגדול",
    levels: [
      ["? 3/2 6", "? 5/2 2", "? 4/3 9", "? 7/2 2", "? 9/4 4", "? 5/3 6"],
      ["? 5/4 6", "? 3/2 5", "? 4/3 4", "? 7/4 2", "? 5/3 2", "? 7/3 2"],
      ["? 3/2 2/5", "? 5/2 1/4", "? 7/4 1/2", "? 4/3 2/3", "? 9/4 2/9", "? 5/3 1/4"],
      ["? 5/4 8/5", "? 3/2 5/4", "? 8/3 5/4", "? 5/2 3/5", "? 7/3 6/5", "? 9/5 5/3"],
    ],
    lines: {
      intro: "אני ענקון טירון! זה היום הראשון שלי! תהיו עדינים!",
      taunts: ["הקסדה קצת גדולה עליי, אבל התרגיל גדול עליכם!", "אמרו לי לשמור על המספר הגדול. לא אמרו לי למה.", "רגע, איפה הרגליים שלי? אה, הנה הן.", "המפקד אמר שאף אחד לא פותר את זה!"],
      angryTaunts: ["קיבלתי קוצים! זה חלק מהמדים?", "עכשיו אני כבר לא טירון! כמעט.", "אני אמיץ! אני אמיץ! ...איפה המפקד?"],
      laughs: ["חה חה! אפילו טירון כמוני ראה שזה לא נכון!", "החץ פגע בקסדה! לא נחשב!", "הי הי! היום הראשון שלי, וכבר ניצחתי?"],
      grow: "למדתי את זה באימון! פומפ פומפ פומפ!",
      surrender: "פפפף... אני רוצה הביתה...",
    },
  }),
  small({
    id: "times-small",
    battleKey: "monsters_battle_times_small",
    look: { name: "ענקון שומר", eyeCount: 2, hat: "guard" },
    color: "#5aa9ee",
    topic: "מוצאים את הקטן",
    logTopic: "פי כמה: המספר הקטן",
    levels: [
      ["9 3/2 ?", "10 5/2 ?", "15 5/4 ?", "12 4/3 ?", "14 7/3 ?", "10 5/3 ?"],
      ["4 3/2 ?", "3 5/2 ?", "2 5/4 ?", "5 4/3 ?", "6 9/4 ?", "7 5/3 ?"],
      ["1 5/3 ?", "1 7/4 ?", "2 5/2 ?", "1/2 5/4 ?", "3/4 3/2 ?", "2/3 8/3 ?"],
      ["5/2 5/4 ?", "5/2 3/2 ?", "7/4 7/3 ?", "10/3 5/2 ?", "9/5 3/2 ?", "8/3 5/3 ?"],
    ],
    lines: {
      intro: "עצור! מי שם? אני ענקון שומר! בלי תשובה נכונה לא עוברים!",
      taunts: ["אף מספר לא עובר פה בלי אישור!", "אני עומד פה כל הלילה, ואף אחד עוד לא פתר את זה!", "המספר הקטן חבוי טוב. אני שומר עליו!", "סיסמה, בבקשה! רמז: היא מספר."],
      angryTaunts: ["אזעקה! אזעקה! הוצאתי קוצים!", "עכשיו השער סגור, וגם אני עצבני!", "אף אחד לא עובר! גם לא החץ הזה!"],
      laughs: ["סיסמה שגויה! חה חה!", "עצור! התשובה הזאת לא ברשימה שלי!", "הי הי, השומר ער, והחץ פספס!"],
      grow: "קורא לתגבורת! פומפ פומפ! התגבורת זה אני!",
      surrender: "פפפף... טוב, אתם יכולים לעבור...",
    },
  }),
  small({
    id: "times-ratio",
    battleKey: "monsters_battle_times_ratio",
    look: { name: "ענקון מפקד", eyeCount: 3, hat: "officer" },
    color: "#a97be8",
    topic: "מוצאים פי כמה",
    logTopic: "פי כמה: מוצאים פי כמה",
    levels: [
      ["6 ? 4", "7 ? 3", "9 ? 2", "5 ? 4", "8 ? 5", "10 ? 4"],
      ["1 ? 2/3", "2 ? 3/4", "3 ? 3/4", "1 ? 3/5", "2 ? 4/5", "3 ? 2/3"],
      ["3/4 ? 2/3", "2/3 ? 1/4", "3/5 ? 1/2", "5/6 ? 2/3", "7/8 ? 1/4", "4/5 ? 1/3"],
      ["3/2 ? 3/5", "7/4 ? 2/3", "5/2 ? 5/3", "4/3 ? 5/6", "9/4 ? 3/4", "10/3 ? 5/4"],
    ],
    lines: {
      intro: "הקשב! אני ענקון מפקד! זאת פקודה: לטעות!",
      taunts: ["שלוש עיניים, ואני רואה בכולן שאתם מתבלבלים!", "פי כמה? זאת שאלה, וזאת גם פקודה!", "יש לי כוכב על הכובע. לכם יש כוכב?", "החיילים שלי כבר ברחו מהתרגיל הזה!"],
      angryTaunts: ["כל הקוצים, הקשב!", "אני מפקד על עצמי לא להפסיד!", "אתם לא מצייתים! למה אתם לא טועים?!"],
      laughs: ["חה! פקודה בוצעה: טעיתם!", "ככה זה כשמצייתים למפקד!", "עשרים שכיבות סמיכה! ...סתם, נסו שוב."],
      grow: "פקודת התנפחות! פומפ! פומפ! פומפ!",
      surrender: "פפפף... מפקד... מבקש... הפסקה...",
    },
  }),
  BOSS,
);

// ---------- Helpers ----------
const times = (a, b) => reduce(a.n * b.n, a.d * b.d);
const over = (a, b) => reduce(a.n * b.d, a.d * b.n);
const plus = (a, b) => reduce(a.n * b.d + b.n * a.d, a.d * b.d);
const minus = (a, b) => ({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
const term = ({ n, d }) => (d === 1 ? `<span>${n}</span>` : fracHTML(n, d));
const termOf = (n) => `<span>${n}</span>`;
