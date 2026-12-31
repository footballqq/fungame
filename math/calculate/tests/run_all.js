// 测试总入口：数据校验 + 判分单测 + 诊断选题测试
// 运行：node tests/run_all.js
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

let pass = 0, fail = 0;
const failures = [];
function ok(cond, msg) {
  if (cond) { pass += 1; }
  else { fail += 1; failures.push(msg); console.log('  ✗ ' + msg); }
}
function section(name) { console.log(`\n== ${name} ==`); }

/* ---------------- 判分单测（直接内联引擎逻辑的等价实现，避免 DOM 依赖？不——直接 import engine.js，它无 DOM 依赖） ---------------- */
import { parseNum, judgeAnswer, buildPool, pickDiagnostic, diagnoseMethods, recommendProblems } from '../js/engine.js';

section('判分引擎 parseNum');
ok(parseNum('42') === 42, 'parseNum 整数 42');
ok(parseNum('-7') === -7, 'parseNum 负数');
ok(parseNum('3.5') === 3.5, 'parseNum 小数');
ok(parseNum('1/2') === 0.5, 'parseNum 分数 1/2');
ok(parseNum('2 1/3') === 2 + 1 / 3, 'parseNum 带分数 2 1/3');
ok(parseNum('100') === parseNum('100'), 'parseNum 等价');
ok(parseNum('abc') === null, 'parseNum 非数值返回 null');
ok(parseNum('') === null, 'parseNum 空串 null');

section('判分引擎 judgeAnswer');
{
  const r1 = judgeAnswer({ mode: 'number', answers: ['100'] }, ['100']);
  ok(r1.correct === true, 'number 精确命中');
  const r2 = judgeAnswer({ mode: 'number', answers: ['1/2'] }, ['0.5']);
  ok(r2.correct === true, '分数与小数等价');
  const r3 = judgeAnswer({ mode: 'multi_number', answers: ['100', '300'] }, ['100', '299']);
  ok(r3.correct === false && r3.partial === true && r3.perBlank[0] === true, 'multi_number 部分对');
  const r4 = judgeAnswer({ mode: 'multi_number', answers: ['100', '300', '1000'] }, ['100', '300', '1000']);
  ok(r4.correct === true, 'multi_number 全对');
  const r5 = judgeAnswer({ mode: 'text', answers: ['红'] }, [' 红 ']);
  ok(r5.correct === true, 'text 宽松空白');
  const r6 = judgeAnswer({ mode: 'manual', answers: [] }, []);
  ok(r6.correct === null && r6.manual === true, 'manual 返回 null');
  const r7 = judgeAnswer({ mode: 'number', answers: ['-5'] }, ['-5']);
  ok(r7.correct === true, '负数判对');
  const r8 = judgeAnswer({ mode: 'number', answers: ['0.1+0.2'] }, ['0.3']);
  ok(r8.correct === false, '表达式不作数值计算（期望应为已算好的值）');
}

/* ---------------- 数据校验 ---------------- */
section('数据：catalog 与题库');
const catalog = JSON.parse(readFileSync(path.join(ROOT, 'data/catalog.json'), 'utf-8'));
ok(catalog.lectures.length === 12, 'catalog 12 讲');
const idSet = new Set();
let total = 0;
const problemsBySlug = {};

for (const lec of catalog.lectures) {
  const file = path.join(ROOT, 'data', lec.file);
  ok(existsSync(file), `题库文件存在 ${lec.file}`);
  const data = JSON.parse(readFileSync(file, 'utf-8'));
  problemsBySlug[lec.slug] = data.problems;
  total += data.problems.length;

  ok(data.slug === lec.slug && data.grade === lec.grade && data.title === lec.title, `元数据一致 ${lec.slug}`);
  ok(data.problems.length === lec.problem_count, `题数一致 ${lec.slug}`);

  for (const p of data.problems) {
    idSet.add(p.id);
    ok(!!p.id && !!p.problem_markdown && typeof p.stars === 'number' && !!p.tier, `字段完整 ${p.id || lec.slug}`);
    ok(/^G\d-L\d{2}-(兴趣|拓展|超越)-\d{2}$/.test(p.id), `id 格式 ${p.id}`);
    ok(['兴趣篇', '拓展篇', '超越篇'].includes(p.tier), `tier 合法 ${p.id}`);
    ok(p.stars >= 1 && p.stars <= 5, `星级范围 ${p.id}`);
    ok(p.judge === null || typeof p.judge === 'object', `judge 字段形态 ${p.id}`);
    // 图片存在性
    for (const img of p.problem_images) ok(existsSync(path.join(ROOT, img)), `图片存在 ${img}`);
  }
}
ok(total === 383, `总题数 383（实际 ${total}）`);
ok(idSet.size === total, `id 全局唯一（${idSet.size}/${total}）`);
ok(catalog.total_problems === total, 'catalog.total_problems 一致');

section('数据：methods（存在即校验，未生成的计入待补）');
let methodsCount = 0;
const methodsDir = path.join(ROOT, 'data/methods');
const haveMethods = existsSync(methodsDir) ? readdirSync(methodsDir).filter(f => f.endsWith('.methods.json')) : [];
const VALID_MODES = ['number', 'multi_number', 'text', 'manual'];

for (const lec of catalog.lectures) {
  const f = path.join(methodsDir, `${lec.slug}.methods.json`);
  if (!existsSync(f)) { console.log(`  … ${lec.slug} 方法论未生成（待子 Agent）`); continue; }
  methodsCount += 1;
  const m = JSON.parse(readFileSync(f, 'utf-8'));
  ok(m.slug === lec.slug, `methods slug ${m.slug}`);
  ok(Array.isArray(m.methods) && m.methods.length >= 3 && m.methods.length <= 6, `方法论 3~6 个 ${m.slug}`);
  ok(Array.isArray(m.methods) && m.methods.every(x => /^M\d$/.test(x.id)), `方法论 id 格式 ${m.slug}`);
  ok(m.methods.every(x => (x.name || '').length <= 12), `方法论名称 ≤12 字 ${m.slug}`);

  const map = m.problem_method_map || {};
  const allIds = problemsBySlug[lec.slug].map(p => p.id);
  const missing = allIds.filter(id => !Array.isArray(map[id]) || map[id].length === 0);
  ok(missing.length === 0, `map 覆盖全部题 ${m.slug}（缺 ${missing.length}）`);
  ok(Object.keys(map).every(id => idSet.has(id)), `map 引用的题 id 存在 ${m.slug}`);

  const judge = m.judge || {};
  const noJudge = allIds.filter(id => !judge[id]);
  ok(noJudge.length === 0, `judge 覆盖全部题 ${m.slug}（缺 ${noJudge.length}）`);
  for (const [pid, j] of Object.entries(judge)) {
    ok(VALID_MODES.includes(j.mode), `judge.mode 合法 ${pid}`);
    if (j.mode !== 'manual') ok(Array.isArray(j.answers) && j.answers.length > 0, `judge.answers 非空 ${pid}`);
    if (j.answers && j.labels && j.labels.length) ok(j.answers.length === j.labels.length, `answers/labels 等长 ${pid}`);
    ok(['original', 'ai'].includes(j.answer_source), `answer_source 合法 ${pid}`);
  }
  // methods[].problem_ids 与 map 一致性
  for (const mm of m.methods) {
    const fromMap = Object.entries(map).filter(([, v]) => v.includes(mm.id)).map(([k]) => k);
    ok(JSON.stringify([...(mm.problem_ids || [])].sort()) === JSON.stringify([...fromMap].sort()),
      `method ${mm.id} problem_ids 与 map 一致 ${m.slug}`);
  }
}
console.log(`  methods 覆盖：${methodsCount}/12 讲`);

/* ---------------- 诊断选题 ---------------- */
section('诊断选题与推荐');
{
  // 与 data.js loadLectureFull 相同的合并逻辑
  const mergeJudge = (probs, m) => {
    for (const p of probs) {
      if (m.judge && m.judge[p.id]) p.judge = m.judge[p.id];
      p.methods = m.problem_method_map?.[p.id] || [];
    }
    return probs;
  };
  const slug = catalog.lectures[0].slug;
  const probs = problemsBySlug[slug];
  const mf = path.join(methodsDir, `${slug}.methods.json`);
  if (existsSync(mf)) {
    const m = JSON.parse(readFileSync(mf, 'utf-8'));
    mergeJudge(probs, m);
    const diag = pickDiagnostic(probs, m);
    ok(diag.problems.length >= 5 && diag.problems.length <= 6, `诊断 5~6 题（${diag.problems.length}）`);
    const uniq = new Set(diag.problems.map(p => p.id));
    ok(uniq.size === diag.problems.length, '诊断题不重复');
    const stars = diag.problems.map(p => p.stars);
    ok(JSON.stringify(stars) === JSON.stringify([...stars].sort((a, b) => a - b)), '诊断从易到难');
    const reps = diagnoseMethods(
      diag.problems.map(p => ({ problem: p, correct: true })),
      diag.methodOf);
    ok(reps.length >= Math.min(3, m.methods.length), '诊断报告覆盖方法论');
    const rec = recommendProblems(probs, m, [m.methods[0].id], {});
    ok(rec.length > 0 && rec.every(p => (m.problem_method_map[p.id] || []).includes(m.methods[0].id)),
      '推荐题属于指定方法论');
  } else {
    console.log('  … 首讲 methods 未生成，跳过诊断测试');
  }
}

/* ---------------- 汇总 ---------------- */
console.log(`\n${'='.repeat(50)}\n通过 ${pass} · 失败 ${fail}`);
if (failures.length) {
  console.log('\n失败明细:');
  failures.slice(0, 40).forEach(f => console.log('  - ' + f));
  process.exit(1);
}
process.exit(0);
