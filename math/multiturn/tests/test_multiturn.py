"""
多次往返行程小大师 (math/multiturn) 自动化验收测试套件
涵盖：
1. 必需文件完整性检查
2. 全部 JS 文件语法检查 (node --check)
3. 严禁原始 LaTeX 标记与浏览器原生 alert/confirm/prompt 检查
4. 核心数学引擎 (sim_math.js) 精确度验算 + 全部标准往返真题自动化交叉验算
5. 判题引擎 (engine.js) 数值/分数/时间/多解集合容错判题与模拟卷评分验证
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
        JS_DIR / "sim_math.js",
        JS_DIR / "sim_view.js",
        JS_DIR / "lessons_data.js",
        JS_DIR / "puzzles_data.js",
        JS_DIR / "exams_data.js",
        JS_DIR / "engine.js",
        JS_DIR / "ui.js",
        PROJECT / "Docs" / "README.md",
        PROJECT / "Docs" / "01_多次往返行程核心知识点与多视角解法手册.md",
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


def test_math_simulation_and_data_integrity_via_node():
    script = r"""
const path = require('path');
const dir = process.argv[1];
const SimMath = require(path.join(dir, 'sim_math.js'));
const { LESSONS, CHEAT_SHEET } = require(path.join(dir, 'lessons_data.js'));
const { PUZZLES } = require(path.join(dir, 'puzzles_data.js'));
const { EXAMS } = require(path.join(dir, 'exams_data.js'));
const Engine = require(path.join(dir, 'engine.js'));

// 1. 校验 10 节微课（含 L0 柳卡图实战指南 + L1~L9 核心招式）与速查卡完整性
if (LESSONS.length !== 10) throw new Error('应有 10 节微课，当前: ' + LESSONS.length);
const lessonIds = new Set(LESSONS.map(l => l.id));
for (const ls of LESSONS) {
  if (!ls.storyProblem || !ls.storyProblem.text || !ls.modelingIdea || !ls.mantra || !ls.parentScript || !ls.thinkingCompare || ls.steps.length < 3) {
    throw new Error('微课内容不完整（需包含具体例题引入、抽象建模思路、口诀与分步演示）: ' + ls.id);
  }
}
if (!CHEAT_SHEET.decisionTree || CHEAT_SHEET.decisionTree.length < 5) {
  throw new Error('速查卡决策树不完整');
}

// 2. 校验 30 道真题完整性与数学引擎交叉验算
if (PUZZLES.length !== 30) throw new Error('应有 30 道精选真题，当前: ' + PUZZLES.length);
const puzzleMap = {};
for (const p of PUZZLES) {
  puzzleMap[p.id] = p;
  if (!lessonIds.has(p.lessonId)) throw new Error('真题关联了不存在的微课: ' + p.id);
  if (!p.question || !p.answer || !p.solutionOlympiad || !p.solutionAlt || p.hints.length < 3) {
    throw new Error('真题字段不完整: ' + p.id);
  }
  // 校验标准答案自判为 true
  if (!Engine.checkAnswer(p.answer, p)) {
    throw new Error('真题标准答案未能通过判题器自检: ' + p.id);
  }

  // 用 SimMath 自动验算带有 verifyBySim 标记的真题
  if (p.verifyBySim && p.sim) {
    const res = SimMath.computeEvents(p.sim);
    const v = p.verifyBySim;
    if (v.field && !v.eventType) {
      const actual = res.stats[v.field];
      if (Math.abs(actual - v.expected) > 1e-3) {
        throw new Error(`${p.id} 模拟验算失败: ${v.field} 期望 ${v.expected}, 实际 ${actual}`);
      }
    } else if (v.eventType) {
      const list = res.events.filter(e => v.eventType === 'meet' ? e.isMeet : e.isChase);
      const target = list[v.index - 1];
      if (!target) throw new Error(`${p.id} 未找到第 ${v.index} 次 ${v.eventType} 事件`);
      const actual = target[v.field];
      if (Math.abs(actual - v.expected) > 1e-2) {
        throw new Error(`${p.id} 事件验算失败: 期望 ${v.expected}, 实际 ${actual}`);
      }
    } else if (v.custom === 'P05_minDistB') {
      const meets = res.events.filter(e => e.isMeet);
      const minB = Math.min(...meets.map(e => e.distFromB));
      if (Math.abs(minB - 150) > 1e-2) throw new Error('P05 最近距离验算失败: ' + minB);
    } else if (v.custom === 'P10_dist10_18') {
      const meets = res.events.filter(e => e.isMeet);
      const d = Math.abs(meets[9].distFromA - meets[17].distFromA);
      if (Math.abs(d - 60) > 1e-2) throw new Error('P10 第10与18次间距验算失败: ' + d);
    } else if (v.custom === 'P11_dist3_4') {
      const d = Math.abs(res.events[2].distFromA - res.events[3].distFromA);
      if (Math.abs(d - 100) > 1e-2) throw new Error('P11 第3与4次间距验算失败: ' + d);
    } else if (v.custom === 'P23_mid1_mid2') {
      const meets = res.events.filter(e => e.isMeet);
      const d1 = Math.abs(meets[0].distFromA - 50);
      const d2 = Math.abs(meets[1].distFromA - 50);
      if (Math.abs(d1 - 5) > 1e-2 || Math.abs(d2 - 15) > 1e-2) throw new Error('P23 中点偏移验算失败: ' + d1 + ', ' + d2);
    } else if (v.custom === 'P24_midDist') {
      const meets = res.events.filter(e => e.isMeet);
      const d2 = Math.abs(meets[1].distFromA - 65);
      if (Math.abs(d2 - 5) > 1e-2) throw new Error('P24 同地中点偏移验算失败: ' + d2);
    } else if (v.custom === 'P25_midChase') {
      const m1 = res.events.find(e => e.isMeet);
      const c1 = res.events.find(e => e.isChase);
      if (Math.abs((m1.distFromA - 600) - 200) > 1e-2 || Math.abs((600 - c1.distFromA) - 600) > 1e-2) {
        throw new Error('P25 迎面/追及双偏移验算失败');
      }
    }
  }
}

// 3. 专门验算课堂笔记与高思经典“端点重合”3大案例
const ov1 = SimMath.computeEvents({ S: 100, v1: 20, v2: 10, mode: 'opposite', maxTime: 100 });
if (ov1.stats.meetCount !== 15 || ov1.stats.chaseCount !== 5 || ov1.stats.overlapCount !== 5 || ov1.stats.totalUnique !== 15) {
  throw new Error('异地 20:10 重合验算失败: ' + JSON.stringify(ov1.stats));
}
const ov2 = SimMath.computeEvents({ S: 100, v1: 15, v2: 5, mode: 'opposite', maxTime: 100 });
if (ov2.stats.meetCount !== 10 || ov2.stats.chaseCount !== 5 || ov2.stats.overlapCount !== 0 || ov2.stats.totalUnique !== 15) {
  throw new Error('异地 15:5 零重合验算失败: ' + JSON.stringify(ov2.stats));
}
const bus = SimMath.calcBusInterval(6, 12);
if (Math.abs(bus.dispatchInterval - 8) > 1e-6) {
  throw new Error('发车间隔调和公式验算失败: ' + JSON.stringify(bus));
}

// 4. 校验判题器容错能力（单位/分数/时间/多解乱序）
if (!Engine.checkAnswer('17次', puzzleMap['P01'])) throw new Error('带单位数字判题失败');
if (!Engine.checkAnswer('3/2', puzzleMap['P16'])) throw new Error('分数等价判题失败');
if (!Engine.checkAnswer('7点45分', puzzleMap['P18'])) throw new Error('中文时间判题失败');
if (!Engine.checkAnswer('07:45', puzzleMap['P18'])) throw new Error('补零时间判题失败');
if (!Engine.checkAnswer('55, 65', puzzleMap['P07'])) throw new Error('双解乱序判题失败');
if (!Engine.checkAnswer('44、84、132', puzzleMap['P08'])) throw new Error('三解乱序判题失败');
if (Engine.checkAnswer('84或132', puzzleMap['P08'])) throw new Error('漏解不应判对');

// 5. 校验 3 套测验卷与自动评分
if (EXAMS.length !== 3) throw new Error('应有 3 套模拟测验卷');
for (const ex of EXAMS) {
  const ansMap = {};
  for (const pid of ex.puzzleIds) {
    if (!puzzleMap[pid]) throw new Error('测验卷引用了不存在的题号: ' + pid);
    ansMap[pid] = puzzleMap[pid].answer;
  }
  const graded = Engine.gradeExam(ex, ansMap, PUZZLES, LESSONS);
  if (graded.score !== 100 || graded.correctCount !== ex.puzzleIds.length) {
    throw new Error('测验卷满分校验失败: ' + ex.id);
  }
}

console.log('ALL_NODE_CHECKS_PASSED');
"""
    res = subprocess.run(
        ["node", "-e", script, str(JS_DIR)],
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    assert res.returncode == 0, f"Node 逻辑验算失败:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}"
    assert "ALL_NODE_CHECKS_PASSED" in res.stdout
