// Practice log shared by the monster games and parents.html.
// It lives only in this browser (localStorage); nothing is sent anywhere.
//
// One record per battle:
//   { id, game, start, last, activeMs, hits, total, solved, firstTry, misses: [...] }
//   hits   = hearts the monster has lost; it can win some back
//   solved = exercises solved (missing in the first records: use hits)
//   days   = { midnight timestamp: { solved, ms } }, as a battle can take a few
//            days (missing in the first records: all on the start day)
// One miss: { ex: "6 1/2", given: ["3", "", ""], answer: { n, d }, reduce }
//   given  = the three boxes: whole, numerator, denominator
//   reduce = the value was right but the fraction wasn't reduced

const PRACTICE_LOG_KEY = "monsters_practice_log";
const PRACTICE_LOG_MAX = 500;
const LONGEST_COUNTED_PAUSE = 3 * 60 * 1000; // a longer break isn't practice time

function loadPracticeLog() {
  try {
    const log = JSON.parse(localStorage.getItem(PRACTICE_LOG_KEY));
    return Array.isArray(log) ? log : [];
  } catch {
    return [];
  }
}

function newPracticeRecord(game, total) {
  const now = Date.now();
  return { id: `${now}-${Math.random().toString(36).slice(2, 7)}`, game, start: now, last: now, activeMs: 0, hits: 0, total, solved: 0, firstTry: 0, misses: [] };
}

// Called after every answer, so a battle that is stopped halfway is kept too.
function savePracticeRecord(record) {
  const now = Date.now();
  const ms = Math.min(now - record.last, LONGEST_COUNTED_PAUSE);
  record.activeMs += ms;
  record.days ??= {};
  const day = (record.days[new Date(now).setHours(0, 0, 0, 0)] ??= { solved: 0, ms: 0 });
  const counted = Object.values(record.days).reduce((sum, d) => sum + d.solved, 0);
  day.solved += (record.solved ?? record.hits) - counted;
  day.ms += ms;
  record.last = now;
  try {
    const log = loadPracticeLog().filter((r) => r.id !== record.id);
    log.push(record);
    localStorage.setItem(PRACTICE_LOG_KEY, JSON.stringify(log.slice(-PRACTICE_LOG_MAX)));
  } catch {
    // Storage blocked or full: the game goes on without a log.
  }
}
