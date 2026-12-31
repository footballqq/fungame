// 核心引擎：数值解析 / 判分 / 出题（筛选、乱序、诊断选题）

/** 解析答案字符串为数值。支持 "42" "3.5" "-7" "1/2" "2 1/3"（带分数）→ 数值；失败返回 null */
export function parseNum(str) {
  if (typeof str === 'number') return str;
  if (str == null) return null;
  let s = String(str).trim();
  if (!s) return null;
  // 带分数 2 1/3（空格可省略）
  const mixed = s.replace(/\s+/g, ' ').match(/^(-?)(\d+) ?(\d+)\/(\d+)$/);
  if (mixed) {
    const [, sign, whole, num, den] = mixed;
    const v = Number(whole) + Number(num) / Number(den);
    return sign === '-' ? -v : v;
  }
  s = s.replace(/\s+/g, '');
  // 分数 1/2
  const frac = s.match(/^(-?)(\d+)\/(\d+)$/);
  if (frac) {
    const [, sign, num, den] = frac;
    if (Number(den) === 0) return null;
    const v = Number(num) / Number(den);
    return sign === '-' ? -v : v;
  }
  s = s.replace(',', '.'); // 容忍全角/半角小数点混淆
  if (!/^-?\d*\.?\d+$/.test(s)) return null;
  return Number(s);
}

const EPS = 1e-9;

/** 单值比较：数值等价（分数/小数互认），否则文本归一化比较 */
function eqOne(expected, given, mode) {
  if (mode === 'text') {
    const norm = x => String(x ?? '').trim().replace(/\u3000/g, ' ').replace(/,/g, '，');
    return norm(expected) === norm(given);
  }
  const a = parseNum(expected), b = parseNum(given);
  if (a === null || b === null) {
    // 数值期望但输入无法解析 → 宽松文本兜底
    return String(expected).trim() === String(given ?? '').trim();
  }
  return Math.abs(a - b) < EPS || Math.abs(a - b) < EPS * Math.max(1, Math.abs(a));
}

/**
 * 判分。
 * @param judge methods JSON 里的 judge 条目 {mode, answers, labels}
 * @param inputs 学生输入数组（多空）或单个字符串
 * @returns {correct, perBlank: [bool|null], partial}
 */
export function judgeAnswer(judge, inputs) {
  const mode = judge.mode || 'number';
  if (mode === 'manual') return { correct: null, perBlank: [], partial: false, manual: true };

  const expected = judge.answers || [];
  const arr = Array.isArray(inputs) ? inputs : [inputs];
  const perBlank = expected.map((exp, i) => eqOne(exp, arr[i] ?? '', mode));
  const correct = perBlank.every(Boolean);
  const partial = !correct && perBlank.some(Boolean);
  return { correct, perBlank, partial, manual: false };
}

/** 可自动判分（非 manual 且有 answers） */
export function isAutoJudgeable(judge) {
  return !!judge && Array.isArray(judge.answers) && judge.answers.length > 0 && judge.mode !== 'manual';
}

/* ---------------- 出题 ---------------- */

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 题目过滤器。
 * opts: {tiers:[], stars:[], methods:['M1'], slugs:[], onlyIds:[], excludeManual:bool, judgeable:bool}
 * ctx: {methodsBySlug: Map<slug, methodsJson>}  用于按方法论过滤
 */
export function buildPool(allProblems, opts = {}, ctx = {}) {
  let pool = allProblems.filter(p => {
    if (opts.slugs && !opts.slugs.includes(p.lecture_slug)) return false;
    if (opts.tiers && opts.tiers.length && !opts.tiers.includes(p.tier)) return false;
    if (opts.stars && opts.stars.length && !opts.stars.includes(p.stars)) return false;
    if (opts.onlyIds && !opts.onlyIds.includes(p.id)) return false;
    if (opts.excludeManual && p.judge && p.judge.mode === 'manual') return false;
    if (opts.judgeable && !isAutoJudgeable(p.judge)) return false;
    if (opts.methods && opts.methods.length && ctx.methodsBySlug) {
      const m = ctx.methodsBySlug.get(p.lecture_slug);
      const ids = m ? (m.problem_method_map[p.id] || []) : [];
      if (!ids.some(x => opts.methods.includes(x))) return false;
    }
    return true;
  });
  return pool;
}

/** 从池中选题（乱序取 n 道） */
export function pickProblems(pool, n, { ordered = false } = {}) {
  const src = ordered ? pool.slice().sort(byDefaultOrder) : shuffle(pool);
  return src.slice(0, n);
}

function byDefaultOrder(a, b) {
  return a.grade - b.grade || a.lecture_no - b.lecture_no || a.problem_no - b.problem_no;
}

/**
 * 诊断（预考试）选题：每个方法论 1 题，5~6 道，难度从易到难。
 * 返回 {problems, methodOf: Map<pid,[methods]>}
 */
export function pickDiagnostic(lectureProblems, methodsJson) {
  if (!methodsJson || !methodsJson.methods.length) {
    // 无方法论数据退化为混合抽样 5 题
    const sorted = lectureProblems.slice().sort((a, b) => a.stars - b.stars);
    const idx = [0, Math.floor(sorted.length * 0.25), Math.floor(sorted.length * 0.5), Math.floor(sorted.length * 0.75), sorted.length - 1];
    const picked = idx.map(i => sorted[i]).filter(Boolean);
    return { problems: picked, methodOf: new Map(picked.map(p => [p.id, ['GEN']])) };
  }
  const map = methodsJson.problem_method_map;
  const methodIds = methodsJson.methods.map(m => m.id);
  const methodOf = new Map();
  const picked = [];
  for (const mid of methodIds) {
    const cands = lectureProblems.filter(p => (map[p.id] || []).includes(mid) && isAutoJudgeable(p.judge));
    if (!cands.length) {
      const fallback = lectureProblems.filter(p => (map[p.id] || []).includes(mid));
      if (fallback.length) { picked.push(fallback[0]); methodOf.set(fallback[0].id, [mid]); }
      continue;
    }
    cands.sort((a, b) => a.stars - b.stars);
    // 覆盖难度梯度：整体第 i 个方法论取中低档题
    const pick = cands[Math.min(methodIds.indexOf(mid), cands.length - 1)] || cands[0];
    if (pick && !picked.some(p => p.id === pick.id)) {
      picked.push(pick);
      methodOf.set(pick.id, map[pick.id] || [mid]);
    }
  }
  // 补足到至少 5 题：从未用题里按星级梯度挑
  if (picked.length < 5) {
    const rest = lectureProblems.filter(p => !picked.some(x => x.id === p.id) && isAutoJudgeable(p.judge));
    rest.sort((a, b) => a.stars - b.stars);
    const step = Math.max(1, Math.floor(rest.length / (5 - picked.length)));
    for (let i = 0; i < rest.length && picked.length < 5; i += step) picked.push(rest[i]);
  }
  picked.sort((a, b) => a.stars - b.stars);
  return { problems: picked.slice(0, 6), methodOf };
}

/** 诊断评分：各方法论正确率 → 薄弱列表（正确率 <60% 或未作答） */
export function diagnoseMethods(results, methodOf) {
  // results: Array<{problem, correct}>
  const stat = new Map(); // mid -> {a, c}
  for (const r of results) {
    for (const mid of (methodOf.get(r.problem.id) || ['GEN'])) {
      const s = stat.get(mid) || { a: 0, c: 0 };
      s.a += 1;
      if (r.correct) s.c += 1;
      stat.set(mid, s);
    }
  }
  const out = [];
  for (const [mid, s] of stat) {
    const rate = s.a ? s.c / s.a : 0;
    out.push({ mid, a: s.a, c: s.c, rate, weak: rate < 0.6 });
  }
  return out;
}

/** 推荐练习题：给定薄弱方法论 + 讲次题库，挑未做过/做错过的题（从易到难） */
export function recommendProblems(lectureProblems, methodsJson, weakMethodIds, storageStats) {
  const map = methodsJson ? methodsJson.problem_method_map : {};
  const cands = lectureProblems.filter(p => {
    const mids = map[p.id] || [];
    return weakMethodIds.some(w => mids.includes(w)) && isAutoJudgeable(p.judge);
  });
  const ranked = cands.sort((a, b) => {
    const sa = storageStats[a.id], sb = storageStats[b.id];
    const wa = sa ? (sa.ws || 0) * 10 + sa.a * 0.01 : 0;
    const wb = sb ? (sb.ws || 0) * 10 + sb.a * 0.01 : 0;
    return wa - wb || a.stars - b.stars;
  });
  return ranked.slice(0, 6);
}
