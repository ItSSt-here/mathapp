// בלובי: dividing fractions. Hit by a ball; grows wings after 4 hits.

// Eyes 1-3, with or without horns: the printed worksheets have six such monsters.
const BLOBBY = { name: "בלובי", color: "#80cc28", eyes: 1, horns: false };

function blobbySVG(m, mood, angry, hits) {
  const { eyes, mouth } = faceSVG(m.eyes, mood);
  const beaten = mood === "beaten";
  const wing = `<path class="m-wing" d="M80 -140C110 -215 150 -225 172 -215C160 -190 166 -170 178 -150C156 -152 146 -140 142 -118C126 -130 108 -122 90 -98Z"/>`;
  const wings = angry && !beaten ? `${wing}<g transform="scale(-1 1)">${wing}</g>` : "";
  const brows = angry && (mood === "happy" || mood === "laugh")
    ? `<path class="m-line" d="M-68 -194L-14 -176M68 -194L14 -176"/>` : "";
  const horns = m.horns
    ? `<path class="m-horn" d="M-75 -180L-105 -250L-35 -195ZM75 -180L105 -250L35 -195Z"/>` : "";
  const arms = beaten ? "M-95 -90L-135 -45M95 -90L140 -110" : "M-95 -100L-140 -145M95 -100L140 -145";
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

DRILLS.push({
  id: "division",
  topic: "חילוק שברים",
  battleKey: "monsters_battle_fraction_division",
  name: BLOBBY.name,
  color: BLOBBY.color,
  svg: (mood, angry, hits) => blobbySVG(BLOBBY, mood, angry, hits),
  size: () => 1,
  weapon: "ball",
  throwLabel: "זורקים כדור!",

  // ---------- What he says (add or change lines freely) ----------
  lines: {
    intro: "אני בלובי! אף אחד עוד לא ניצח אותי בחילוק שברים!",
    taunts: [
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
    ],
    angryTaunts: [
      "עכשיו יש לי כנפיים! לא תצליחו לפגוע בי!",
      "עד עכשיו רק שיחקתי. עכשיו זה רציני!",
      "גררר! הנה תרגיל שיפיל אתכם מהכיסא!",
      "אני עף ואתם לא! לה לה לה!",
      "את זה בטוח לא תפתרו. נכון? נכון?!",
      "די, תטעו כבר פעם אחת! בבקשה?",
    ],
    laughs: [
      "חה חה! כמעט!",
      "הי הי הי, פספסתם!",
      "חי חי! הכדור עף לי מעל הראש!",
      "חה חה, זה נפל לי ליד הרגליים!",
      "אופס! עוד ניסיון?",
    ],
    notReduced: ["רגע רגע! שבר לא מצומצם לא פוגע בי!", "הכדור עוד לא מוכן! קודם מצמצמים!", "כמעט! אבל שכחתם לצמצם, הי הי!"],
    heals: [
      "יש! קיבלתי לב בחזרה! ❤️ תראו איך הוא זוהר!",
      "אהההה, לב חדש! ❤️ אני מרגיש נהדר!",
      "חה חה! הלב שלי חזר אליי! ❤️ עכשיו תרגיל אחר.",
    ],
    ouches: ["אאוץ'!", "איי! מי זרק את זה?!", "אוף! זה כאב!", "היי! לא בפרצוף!", "אאו! איך ידעתם?!", "איי איי איי!"],
    dodge: "חה חה, הפעם התחמקתי! בואו ננסה תרגיל אחר.",
    grow: "זהו, הרגזתם אותי! תראו מה צמח לי!",
    surrender: "די, די, אני נכנע! אתם אלופי השברים!",
  },

  // One exercise is drawn from each group, in this order. The first group always
  // gives a whole number, the others only now and then: about 2 in a battle of 8.
  levels: [
      ["6 1/2", "10 1/4", "4 1/3", "8 1/2", "5 1/4", "3 1/5"],
      ["2/3 2/3", "6/10 3/10", "5/7 3/7", "4/9 5/9", "7/8 3/8", "3/5 4/5"],
      ["1/2 2/3", "2/3 3/4", "1/3 1/2", "3/5 2/3", "1/4 2/5", "2/5 3/4"],
      ["6 2/3", "4 3/5", "7 2/3", "6 4/5", "2 3/4", "4 5/6"],
      ["5/4 5/2", "3/8 3/4", "2/9 4/3", "4/9 5/3", "5/6 5/2", "3/10 6/5"],
      ["8/5 2/1", "6/7 3/1", "9/4 3/1", "4/5 2/1", "10/3 5/1", "2/1 1/2"],
      ["5/2 4/3", "7/6 5/4", "5/2 6/3", "7/3 3/2", "9/4 5/3", "8/3 3/5"],
      ["25/2 8/4", "1/10 100/10", "7/8 8/7", "15/4 10/8", "12/5 9/10", "21/4 7/6"],
    ],

  parse(ex) {
    const [p, q] = ex.split(" ").map(parse);
    return { ex, p, q, answer: reduce(p.n * q.d, p.d * q.n) };
  },

  problemHTML: ({ p, q }) => [termHTML(p), op("÷"), termHTML(q), op("=")].join(""),

  solutionHTML: ({ p, q, answer }) => line(termHTML(p), op("÷"), termHTML(q), op("="),
    termHTML(p), op("×"), fracHTML(q.d, q.n), op("="), valueHTML(answer)),

  hintHTML({ p, q, answer }, given, tries) {
    if (tries >= 2) {
      return `רמז: הופכים את השבר השני וכופלים.<br>${line(termHTML(p), op("×"), fracHTML(q.d, q.n), op("="), op("?"))}`;
    }
    if (p.isWhole && answer.d === 1) return `רמז: כמה פעמים ${line(termHTML(q))} נכנס בתוך ${p.n}?`;
    if (same(given, { n: p.n * q.n, d: p.d * q.d })) return "רמז: נראה שכפלתם בלי להפוך את השבר השני.";
    if (same(given, { n: q.n * p.d, d: q.d * p.n })) return "רמז: הופכים רק את השבר השני. הראשון נשאר כמו שהוא.";
    return "לא בדיוק. בדקו שוב ונסו עוד פעם!";
  },
});
