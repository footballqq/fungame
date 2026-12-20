"""
排列组合小大师 (fungame/math/que1) 自动化验收测试套件
涵盖：
1. 必需文件完整性检查
2. 全部 JS 文件语法检查 (node --check)
3. 严禁原始 LaTeX 标记与浏览器原生 alert/confirm/prompt 检查
4. 核心数学引擎 (comb_math.js) 全 26 道真题自动化交叉验算
5. 判题引擎 (engine.js) 容错判题与 3 套模拟卷满分评分验证
"""

from pathlib import Path
import re
import subprocess


PROJECT = Path(__file__).resolve().parent.parent
JS_DIR = PROJECT / "js"


def test_required_files_exist():
    expected = [
        PROJECT / "index.html",
        PROJECT / "css" / "style.css",
        PROJECT / "css" / "sim.css",
        PROJECT / "css" / "modal.css",
        JS_DIR / "audio.js",
        JS_DIR / "comb_math.js",
        JS_DIR / "comb_view.js",
        JS_DIR / "lessons_data.js",
        JS_DIR / "puzzles_data.js",
        JS_DIR / "exams_data.js",
        JS_DIR / "engine.js",
        JS_DIR / "ui.js",
        PROJECT / "Docs" / "README.md",
        PROJECT / "Docs" / "01_排列组合初步核心知识点与多视角解法手册.md",
    ]
    for path in expected:
        assert path.exists(), f"缺少必需文件: {path}"


def test_js_syntax_with_node():
    for js_file in sorted(JS_DIR.glob("*.js")):
        res = subprocess.run(
            ["node", "--check", str(js_file)],
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        assert res.returncode == 0, f"{js_file.name} 语法错误:\n{res.stderr}"


def test_no_raw_latex_or_native_dialogs():
    forbidden_latex = re.compile(r"\$\$|\\times|\\le|\\ge|\\frac|\\sqrt")
    forbidden_dialog = re.compile(r"\b(alert|confirm|prompt)\s*\(")

    for file_path in list(JS_DIR.glob("*.js")) + [PROJECT / "index.html"]:
        content = file_path.read_text(encoding="utf-8")
        assert not forbidden_latex.search(content), f"{file_path.name} 发现原始 LaTeX 标记"
        assert not forbidden_dialog.search(content), f"{file_path.name} 发现原生 alert/confirm/prompt"


def test_math_and_data_integrity_via_node():
    script = r"""
const path = require('path');
const dir = process.argv[1];
const CombMath = require(path.join(dir, 'comb_math.js'));
const { LESSONS, CHEAT_SHEET } = require(path.join(dir, 'lessons_data.js'));
const { PUZZLES } = require(path.join(dir, 'puzzles_data.js'));
const { EXAMS } = require(path.join(dir, 'exams_data.js'));
const Engine = require(path.join(dir, 'engine.js'));

// 1. 校验 8 节微课与速查卡完整性
if (LESSONS.length !== 8) throw new Error('应有 8 节微课，当前: ' + LESSONS.length);
const lessonIds = new Set(LESSONS.map(l => l.id));
for (const ls of LESSONS) {
  if (!ls.storyProblem || !ls.storyProblem.text || !ls.modelingIdea || !ls.mantra || !ls.parentScript || !ls.thinkingCompare || ls.steps.length < 3) {
    throw new Error('微课字段不完整: ' + ls.id);
  }
}
if (!CHEAT_SHEET.decisionTree || CHEAT_SHEET.decisionTree.length < 6) {
  throw new Error('速查卡决策树不完整');
}

// 2. 校验 26 道真题完整性 + CombMath 全量交叉验算
if (PUZZLES.length !== 26) throw new Error('应有 26 道真题，当前: ' + PUZZLES.length);
const puzzleMap = {};
for (const p of PUZZLES) {
  puzzleMap[p.id] = p;
  if (!lessonIds.has(p.lessonId)) throw new Error('真题关联了不存在的微课: ' + p.id);
  if (!p.question || !p.answer || !p.solutionOlympiad || !p.solutionAlt || p.hints.length < 3) {
    throw new Error('真题字段不完整: ' + p.id);
  }
  if (!Engine.checkAnswer(p.answer, p)) {
    throw new Error('真题标准答案自检失败: ' + p.id);
  }

  const v = p.verify;
  if (!v) continue;
  if (v.fn === 'comb') {
    const val = CombMath.comb(v.n, v.m);
    if (!Engine.checkAnswer(String(val), p) && !String(p.answer).startsWith(String(val))) {
      throw new Error(`${p.id} comb 验算失败: ${val} vs ${p.answer}`);
    }
  } else if (v.fn === 'perm_and_comb') {
    const exp = `${CombMath.perm(v.n, v.m)}, ${CombMath.comb(v.n, v.m)}`;
    if (!Engine.checkAnswer(exp, p)) throw new Error(`${p.id} perm_and_comb 验算失败: ${exp}`);
  } else if (v.fn === 'diff_perm') {
    const val = CombMath.perm(v.n1, v.m) - CombMath.perm(v.n2, v.m);
    if (!Engine.checkAnswer(String(val), p)) throw new Error(`${p.id} diff_perm 验算失败: ${val}`);
  } else if (v.fn === 'solve_c2') {
    const r = CombMath.solveNFromC2(v.matches);
    if (!r.valid || !Engine.checkAnswer(String(r.n), p)) throw new Error(`${p.id} solve_c2 验算失败`);
  } else if (v.fn === 'comb_multi') {
    const exp = v.ms.map(m => CombMath.comb(v.n, m)).join(', ');
    if (!Engine.checkAnswer(exp, p)) throw new Error(`${p.id} comb_multi 验算失败: ${exp}`);
  } else if (v.fn === 'parallel_tri') {
    const r = CombMath.parallelLineTriangles(v.topN, v.botN);
    if (r.byExclude !== r.byClassify || !Engine.checkAnswer(String(r.total), p)) {
      throw new Error(`${p.id} parallel_tri 验算失败: ${JSON.stringify(r)}`);
    }
  } else if (v.fn === 'prod_comb') {
    const val = CombMath.comb(v.a[0], v.a[1]) * CombMath.comb(v.b[0], v.b[1]);
    if (!Engine.checkAnswer(String(val), p)) throw new Error(`${p.id} prod_comb 验算失败: ${val}`);
  } else if (v.fn === 'expr_50') {
    const val = CombMath.comb(8, 3) - CombMath.comb(6, 1);
    if (val !== 50 || !Engine.checkAnswer(String(val), p)) throw new Error('P12 验算失败');
  } else if (v.fn === 'p13_check') {
    const exp = `${CombMath.comb(11, 3)}, ${CombMath.perm(8, 3)}`;
    if (!Engine.checkAnswer(exp, p)) throw new Error('P13 验算失败: ' + exp);
  } else if (v.fn === 'p14_check') {
    const a1 = CombMath.comb(15, 5) - CombMath.comb(13, 5);
    const a2 = CombMath.comb(15, 5) - CombMath.comb(12, 2);
    if (!Engine.checkAnswer(`${a1}, ${a2}`, p)) throw new Error(`P14 验算失败: ${a1}, ${a2}`);
  } else if (v.fn === 'p15_check') {
    const a1 = CombMath.fact(5) / CombMath.fact(2);
    const a2 = CombMath.fact(6) / (CombMath.fact(2) * CombMath.fact(2));
    if (!Engine.checkAnswer(`${a1}, ${a2}`, p)) throw new Error(`P15 验算失败: ${a1}, ${a2}`);
  } else if (v.fn === 'multiset') {
    const r = CombMath.multisetNumberCount(v.counts);
    if (!Engine.checkAnswer(String(r.total), p)) throw new Error(`${p.id} multiset 验算失败: ${r.total}`);
  } else if (v.fn === 'lex_rank') {
    const r = CombMath.lexRank(v.pool, v.target);
    if (!Engine.checkAnswer(String(r.rank), p)) throw new Error(`${p.id} lex_rank 验算失败: ${r.rank}`);
  } else if (v.fn === 'lex_nth') {
    const s = CombMath.lexNthFromDigits(v.pool, v.len, v.nth);
    if (!Engine.checkAnswer(s, p)) throw new Error(`${p.id} lex_nth 验算失败: ${s}`);
  } else if (v.fn === 'p22_check') {
    const val = CombMath.comb(5, 5) * CombMath.comb(5, 1) + CombMath.comb(5, 3) * CombMath.comb(5, 3) + CombMath.comb(5, 1) * CombMath.comb(5, 5);
    if (val !== 110 || !Engine.checkAnswer(String(val), p)) throw new Error('P22 验算失败: ' + val);
  } else if (v.fn === 'mod3') {
    const r = CombMath.multiplesOf3Count(v.pool);
    if (!Engine.checkAnswer(String(r.total), p)) throw new Error(`${p.id} mod3 验算失败: ${r.total}`);
  } else if (v.fn === 'color_digit') {
    const r = CombMath.colorDigitSurjection(v.colors, v.digits);
    if (!Engine.checkAnswer(String(r.total), p)) throw new Error(`${p.id} color_digit 验算失败: ${r.total}`);
  } else if (v.fn === 'p25_check') {
    const a1 = CombMath.equalGroupCount(9, 3);
    const a2 = CombMath.comb(7, 1) * CombMath.equalGroupCount(6, 3);
    if (!Engine.checkAnswer(`${a1}, ${a2}`, p)) throw new Error(`P25 验算失败: ${a1}, ${a2}`);
  } else if (v.fn === 'p26_check') {
    const val = CombMath.comb(9, 6)
      + CombMath.comb(6, 1) * (CombMath.comb(8, 4) - CombMath.comb(3, 3) * CombMath.comb(5, 1))
      + CombMath.comb(6, 2) * (CombMath.comb(7, 2) - CombMath.comb(3, 2))
      + CombMath.comb(6, 3);
    if (val !== 764 || !Engine.checkAnswer(String(val), p)) throw new Error('P26 验算失败: ' + val);
  }
}

// 3. 校验判题器容错能力
if (!Engine.checkAnswer('13人', puzzleMap['P07'])) throw new Error('带单位判题失败');
if (!Engine.checkAnswer('504 84', puzzleMap['P01'])) throw new Error('空格分隔多问判题失败');
if (Engine.checkAnswer('84 504', puzzleMap['P01'])) throw new Error('有序多问倒序不应判对');
if (!Engine.checkAnswer('2344个', puzzleMap['P20'])) throw new Error('含0字典序带单位判题失败');

// 4. 校验 3 套模拟测验卷满分自检
if (EXAMS.length !== 3) throw new Error('应有 3 套模拟测验卷');
for (const ex of EXAMS) {
  const ansMap = {};
  for (const pid of ex.puzzleIds) {
    if (!puzzleMap[pid]) throw new Error('测验卷引用了不存在的题号: ' + pid);
    ansMap[pid] = puzzleMap[pid].answer;
  }
  const graded = Engine.gradeExam(ex, ansMap, PUZZLES);
  if (graded.score !== 100 || graded.correctCount !== ex.puzzleIds.length) {
    throw new Error('测验卷满分校验失败: ' + ex.id);
  }
}

console.log('ALL_QUE1_CHECKS_PASSED');
"""
    res = subprocess.run(
        ["node", "-e", script, str(JS_DIR)],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    assert res.returncode == 0, f"Node 逻辑验算失败:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}"
    assert "ALL_QUE1_CHECKS_PASSED" in res.stdout
