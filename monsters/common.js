// Shared by the game, the drills and parents.html: fractions and random picks.
// Plain scripts (no modules, no libraries), so the pages also open by double-click.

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

// 7/4 -> 1 3/4, 3/4 -> 3/4, 5 -> 5 (n/d must be reduced)
function mixedHTML({ n, d }) {
  if (d === 1) return `<span>${n}</span>`;
  if (n < d) return fracHTML(n, d);
  return `<span class="mixed"><span>${Math.floor(n / d)}</span>${fracHTML(n % d, d)}</span>`;
}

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

// "big factor small" with ? for the missing one -> "10 גדול פי 1 1/4 מ־ ?"
function timesSentence({ big, factor, small }) {
  const part = (v) => (v ? (v.d === 1 ? `<bdi>${v.n}</bdi>` : line(mixedHTML(v))) : '<span class="unknown">?</span>');
  return `${part(big)} גדול פי ${part(factor)} מ־${part(small)}`;
}

// Every monster file adds itself here. Monsters with the same "family" share one
// card on the first screen, with the last of them as its picture.
const DRILLS = [];
const FAMILIES = {};
