// localStorage 持久化：每题对错史 / 方法论掌握度 / 诊断 / 游戏化数据
const KEY = 'gaosi_calc_v1';

function blank() {
  return { version: 1, problems: {}, methods: {}, diagnose: {}, game: { points: 0, best_streak: 0 }, pk: { rounds: 0, p1_win: 0 } };
}

let _data = null;

function load() {
  if (_data) return _data;
  try {
    const raw = localStorage.getItem(KEY);
    _data = raw ? JSON.parse(raw) : blank();
    for (const k of Object.keys(blank())) if (_data[k] === undefined) _data[k] = blank()[k];
  } catch (e) {
    _data = blank();
  }
  return _data;
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(_data)); } catch (e) { /* 存储满则忽略 */ }
}

export function getStats() { return load(); }

/** 记录某题一次作答。correct: true/false；partial: 多空部分对 */
export function recordProblem(pid, correct, partial = false) {
  const d = load();
  const s = d.problems[pid] || (d.problems[pid] = { a: 0, c: 0, p: 0, last: '', ws: 0 });
  s.a += 1;
  if (correct) s.c += 1;
  else if (partial) s.p += 1;
  s.last = new Date().toISOString().slice(0, 10);
  s.ws = correct ? 0 : (s.ws || 0) + 1;
  save();
}

export function problemStat(pid) { return load().problems[pid] || null; }

/** 方法论维度作答记录 */
export function recordMethod(mkey, correct) {
  const d = load();
  const s = d.methods[mkey] || (d.methods[mkey] = { a: 0, c: 0 });
  s.a += 1;
  if (correct) s.c += 1;
  save();
}

export function methodStat(mkey) { return load().methods[mkey] || null; }

/** 保存诊断结果 */
export function saveDiagnose(slug, result) {
  const d = load();
  d.diagnose[slug] = result;
  save();
}
export function getDiagnose(slug) { return load().diagnose[slug] || null; }

/** 游戏化：加分与连击 */
export function addPoints(points, streak) {
  const d = load();
  d.game.points += points;
  if (streak > d.game.best_streak) d.game.best_streak = streak;
  save();
}
export function gameInfo() { return load().game; }

export function recordPK(p1win) {
  const d = load();
  d.pk.rounds += 1;
  if (p1win) d.pk.p1_win += 1;
  save();
}

/** 错题列表（答错过且最近状态为错的题 id，按错误次数排序） */
export function wrongProblemIds() {
  const d = load();
  return Object.entries(d.problems)
    .filter(([, s]) => s.a > 0 && s.c < s.a && (s.ws || 0) > 0)
    .sort((x, y) => y[1].ws - x[1].ws)
    .map(([pid]) => pid);
}

/** 课程完成度：某讲已作答题数 / 答对率 */
export function lectureProgress(problemIds) {
  const d = load();
  let done = 0, correct = 0;
  for (const pid of problemIds) {
    const s = d.problems[pid];
    if (s && s.a > 0) { done += 1; if (s.c > 0) correct += 1; }
  }
  return { done, total: problemIds.length, correct, pct: problemIds.length ? Math.round(done / problemIds.length * 100) : 0 };
}
