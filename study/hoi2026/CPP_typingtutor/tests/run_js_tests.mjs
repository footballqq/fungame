import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsDir = path.resolve(__dirname, '../src/js');

const KeyboardMap = require(path.join(jsDir, 'keyboard-map.js'));
const SyntaxTips = require(path.join(jsDir, 'syntax-tips.js'));
const LessonsData = require(path.join(jsDir, 'lessons-data.js'));
const TypingEngine = require(path.join(jsDir, 'typing-engine.js'));
const KeyboardView = require(path.join(jsDir, 'keyboard-view.js'));
const DemoAnimator = require(path.join(jsDir, 'demo-animator.js'));
const NceData = require(path.join(jsDir, 'nce-data.js'));
const StatsChart = require(path.join(jsDir, 'stats-chart.js'));

// 1. 测试标准十指分工与 C++ 20 个核心特殊符号键位及异手 Shift 规则
function testKeyboardMapAndShiftRules() {
  const symbolSpecs = [
    [';', 'Semicolon', 'R_PINKY', false, null],
    ['{', 'BracketLeft', 'R_PINKY', true, 'ShiftLeft'],
    ['}', 'BracketRight', 'R_PINKY', true, 'ShiftLeft'],
    ['(', 'Digit9', 'R_RING', true, 'ShiftLeft'],
    [')', 'Digit0', 'R_PINKY', true, 'ShiftLeft'],
    ['[', 'BracketLeft', 'R_PINKY', false, null],
    [']', 'BracketRight', 'R_PINKY', false, null],
    ['<', 'Comma', 'R_MIDDLE', true, 'ShiftLeft'],
    ['>', 'Period', 'R_RING', true, 'ShiftLeft'],
    ['"', 'Quote', 'R_PINKY', true, 'ShiftLeft'],
    ["'", 'Quote', 'R_PINKY', false, null],
    ['#', 'Digit3', 'L_MIDDLE', true, 'ShiftRight'],
    ['+', 'Equal', 'R_PINKY', true, 'ShiftLeft'],
    ['=', 'Equal', 'R_PINKY', false, null],
    ['*', 'Digit8', 'R_MIDDLE', true, 'ShiftLeft'],
    ['/', 'Slash', 'R_PINKY', false, null],
    ['&', 'Digit7', 'R_INDEX', true, 'ShiftLeft'],
    ['!', 'Digit1', 'L_PINKY', true, 'ShiftRight'],
    ['%', 'Digit5', 'L_INDEX', true, 'ShiftRight'],
    [':', 'Semicolon', 'R_PINKY', true, 'ShiftLeft']
  ];

  for (const [ch, expectedCode, expectedFinger, needShift, expectedShift] of symbolSpecs) {
    const info = KeyboardMap.getCharInfo(ch);
    assert.ok(info, `缺少符号映射: ${ch}`);
    assert.equal(info.code, expectedCode, `符号 ${ch} 的键码应为 ${expectedCode}`);
    assert.equal(info.finger, expectedFinger, `符号 ${ch} 的手指应为 ${expectedFinger}`);
    assert.equal(info.needShift, needShift, `符号 ${ch} 的 needShift 不匹配`);
    assert.equal(info.shiftCode, expectedShift, `符号 ${ch} 的异手 Shift 应为 ${expectedShift}`);
  }

  // 验证左右手大写字母也满足异手 Shift
  assert.equal(KeyboardMap.getCharInfo('A').shiftCode, 'ShiftRight');
  assert.equal(KeyboardMap.getCharInfo('F').shiftCode, 'ShiftRight');
  assert.equal(KeyboardMap.getCharInfo('J').shiftCode, 'ShiftLeft');
  assert.equal(KeyboardMap.getCharInfo('P').shiftCode, 'ShiftLeft');

  // 验证错误提示文本包含精确的左/右 Shift 指引
  const braceGuide = KeyboardMap.getGuidance('{');
  assert.match(braceGuide.comboText, /左 Shift/);
  assert.match(braceGuide.errorHint, /左手小指/);
  assert.match(braceGuide.errorHint, /右手小指/);

  const hashGuide = KeyboardMap.getGuidance('#');
  assert.match(hashGuide.comboText, /右 Shift/);
  assert.match(hashGuide.errorHint, /右手小指/);
}

// 2. 测试打字状态机、准确率（按实际尝试次数为分母）、符号准确率、暂停与 Tab 缩进
function testTypingEngine() {
  const session = new TypingEngine.TypingSession('if (a) {\n    x;\n}', { hintLevel: 'full' });

  // 按对 'i', 'f', ' '
  assert.equal(session.handleKey('i', 1000).action, 'correct');
  assert.equal(session.handleKey('f', 1200).action, 'correct');
  assert.equal(session.handleKey(' ', 1400).action, 'correct');

  // 目标是 '('，先故意按错 '9'（忘按 Shift）
  const wrongRes = session.handleKey('9', 1600);
  assert.equal(wrongRes.action, 'wrong');
  assert.equal(wrongRes.expected, '(');
  assert.equal(session.cursor, 3, '按错不应推进光标');
  assert.equal(session.errorMap['('], 1);

  // 按 Backspace 清除错误高亮但不回退已完成位置
  const bsClear = session.handleKey('Backspace', 1700);
  assert.equal(bsClear.action, 'cleared_error');
  assert.equal(session.cursor, 3);

  // 暂停 5 秒再恢复，暂停时间不应计入练习时长
  session.pause(2000);
  assert.equal(session.handleKey('(', 4000).action, 'ignored');
  session.resume(7000);

  // 继续正确输入 '(', 'a', ')', ' ', '{', Enter
  for (const [k, t] of [['(', 7200], ['a', 7400], [')', 7600], [' ', 7800], ['{', 8000], ['Enter', 8200]]) {
    assert.equal(session.handleKey(k, t).action, 'correct');
  }

  // 在 4 空格缩进处按 Tab 一键完成 4 个空格
  const tabRes = session.handleKey('Tab', 8400);
  assert.equal(tabRes.action, 'correct');
  assert.equal(tabRes.consumed, 4);

  // 完成剩余 'x', ';', Enter, '}'
  assert.equal(session.handleKey('x', 8600).action, 'correct');
  assert.equal(session.handleKey(';', 8800).action, 'correct');
  assert.equal(session.handleKey('Enter', 9000).action, 'correct');
  const finishRes = session.handleKey('}', 11000);
  assert.equal(finishRes.finished, true);

  const stats = finishRes.stats;
  // 总字符 17 个，外加 1 次错误尝试 -> totalAttempts = 18, correctAttempts = 17
  assert.equal(stats.totalAttempts, 18);
  assert.equal(stats.correctAttempts, 17);
  assert.equal(stats.errorAttempts, 1);
  assert.equal(stats.accuracy, Number(((17 / 18) * 100).toFixed(1)));
  // 有效耗时 = (11000 - 1000) - 5000 = 5000ms -> 17 / 5 = 3.4 字/秒
  assert.equal(stats.elapsedMs, 5000);
  assert.equal(stats.cps, 3.4);
  // 符号 '(', ')', '{', ';', '}' 共 5 个符号，尝试 6 次（'(' 错 1 次）
  assert.equal(stats.symbolCorrect, 5);
  assert.equal(stats.symbolAttempts, 6);
  assert.equal(stats.symbolAccuracy, Number(((5 / 6) * 100).toFixed(1)));

  // 验证友好型 5 星评定梯度（推荐 >= 3 星即 >= 82%，不强制解锁）
  assert.equal(TypingEngine.computeStars(100), 5);
  assert.equal(TypingEngine.computeStars(96), 5);
  assert.equal(TypingEngine.computeStars(91), 4);
  assert.equal(TypingEngine.computeStars(82), 3);
  assert.equal(TypingEngine.computeStars(75), 2);
  assert.equal(TypingEngine.computeStars(60), 1);
  assert.equal(TypingEngine.evaluateAccuracy(82).passedRecommended, true);
  assert.equal(TypingEngine.evaluateAccuracy(81.9).passedRecommended, false);
}

// 3. 测试语法小百科上下文联动
function testSyntaxTips() {
  const code = 'if (n > 0) { return 0; } else { while (n > 0) for (int i = 0; i < n; i++) {} }';
  const ifTip = SyntaxTips.resolveTipForContext(code, 0);
  assert.equal(ifTip.key, 'if');
  assert.ok(ifTip.summary.length > 5);

  const elseIdx = code.indexOf('else');
  assert.equal(SyntaxTips.resolveTipForContext(code, elseIdx + 2).key, 'else');

  const whileIdx = code.indexOf('while');
  assert.equal(SyntaxTips.resolveTipForContext(code, whileIdx + 1).key, 'while');

  const forIdx = code.indexOf('for');
  assert.equal(SyntaxTips.resolveTipForContext(code, forIdx).key, 'for');

  const braceIdx = code.indexOf('{');
  assert.equal(SyntaxTips.resolveTipForContext(code, braceIdx).key, '{');
}

// 4. 测试内置课程题库完整性（每个字符都可被虚拟键盘映射）
function testLessonsDataIntegrity() {
  assert.equal(LessonsData.MODES.length, 5);
  assert.ok(LessonsData.LESSONS.length >= 52, `题库应包含至少 52 关，当前为 ${LessonsData.LESSONS.length}`);
  const basicsLessons = LessonsData.getLessonsByMode('basics');
  assert.equal(basicsLessons.length, 14, '键盘基础应包含 14 关完整系统课');
  for (const bl of basicsLessons) {
    assert.ok(bl.text.length >= 100, `键盘基础关卡 ${bl.id} 内容应足够充实（>=100 字符）`);
  }
  for (const mode of LessonsData.MODES) {
    const list = LessonsData.getLessonsByMode(mode.id);
    assert.ok(list.length >= 7, `模式 ${mode.id} 至少应有 7 个关卡`);
  }

  // 验证编程挑战模式 7 关均绑定有效动画演示
  const challenges = LessonsData.getLessonsByMode('challenge');
  assert.equal(challenges.length, 7);
  for (const chal of challenges) {
    assert.ok(chal.demoId && DemoAnimator.getDemoMeta(chal.demoId), `挑战关 ${chal.id} 缺少有效 demoId`);
  }

  for (const lesson of LessonsData.LESSONS) {
    assert.ok(lesson.text.length > 0, `关卡 ${lesson.id} 文本不能为空`);
    for (const ch of lesson.text) {
      const info = KeyboardMap.getCharInfo(ch);
      assert.ok(info, `关卡 ${lesson.id} 包含虚拟键盘未映射字符: ${JSON.stringify(ch)}`);
    }
  }

  const weakLesson = LessonsData.createWeakKeysLesson(['{', ';', '>']);
  assert.equal(weakLesson.isCustomWeakLesson, true);
  assert.ok(weakLesson.text.includes('{') && weakLesson.text.includes(';') && weakLesson.text.includes('>'));
}

// 5. 测试 LocalStorage 持久化、导入导出与重置
function testStorageModule() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };

  const Storage = require(path.join(jsDir, 'storage.js'));
  assert.equal(Storage.isLocalStorageAvailable(), true);

  Storage.resetAllData();
  const sampleLesson = LessonsData.getLessonById('sym_2');
  const res = Storage.recordSession(sampleLesson, {
    accuracy: 96.5,
    symbolAccuracy: 95.0,
    cpm: 110,
    wpm: 22,
    elapsedSec: 45,
    hintLevel: 'full',
    errorMap: { '{': 3, '}': 1 },
    topErrors: [{ char: '{', count: 3 }]
  });

  assert.equal(res.data.totalPracticeSec, 45);
  assert.equal(res.data.completedLessons.sym_2.bestAccuracy, 96.5);
  assert.equal(res.data.completedLessons.sym_2.bestStars, 5);
  assert.equal(Storage.getLessonStars({ bestAccuracy: 85.0 }), 3, '老记录按新标准 >=82% 应为 3★');
  const summary = Storage.summarizeStars(res.data, ['sym_1', 'sym_2']);
  assert.equal(summary.earnedStars, 5);
  assert.equal(summary.threeStarCount, 1);
  const fun = Storage.computeFunMetrics(res.data);
  assert.equal(fun.bestCpm, 110);
  assert.equal(fun.streakDays, 1);
  assert.equal(Storage.getWeakKeyList(res.data)[0].char, '{');

  // 导出 -> 重置 -> 导入恢复
  const exported = Storage.exportJson();
  Storage.resetAllData();
  assert.equal(Storage.loadData().history.length, 0);

  const imported = Storage.importJson(exported);
  assert.equal(imported.ok, true);
  assert.equal(imported.data.history.length, 1);
  assert.equal(imported.data.weakKeys['{'], 3);

  // 非法 JSON 导入必须拒绝
  const badImport = Storage.importJson('{"bad": true}');
  assert.equal(badImport.ok, false);

  // 测试用户自定义预设模板：默认预置、新建、编辑、删除、非 ASCII 校验与 JSON 导出恢复
  const defaults = Storage.getCustomTemplates();
  assert.ok(defaults.length >= 2, '默认应预置至少 2 个信奥常用模板');
  assert.ok(defaults[0].text.includes('#include <iostream>'));

  const added = Storage.saveCustomTemplate({
    name: '二分查找模板',
    note: '信奥高频',
    text: 'int l = 0, r = n - 1;\r\nwhile (l < r) {\n\tint mid = (l + r) / 2;\n}'
  });
  assert.equal(added.ok, true);
  assert.ok(!added.template.text.includes('\t') && !added.template.text.includes('\r'), '应自动将 Tab 转为 4 空格并规范换行');

  const edited = Storage.saveCustomTemplate({
    id: added.template.id,
    name: '二分查找模板 v2',
    note: '更新备注',
    text: added.template.text
  });
  assert.equal(edited.ok, true);
  assert.equal(edited.template.name, '二分查找模板 v2');

  const invalid = Storage.saveCustomTemplate({ name: '非法字符', text: 'int a = 1；' });
  assert.equal(invalid.ok, false, '包含中文全角分号时应友好拒绝');

  const afterDel = Storage.deleteCustomTemplate(added.template.id);
  assert.ok(!afterDel.customTemplates.some((t) => t.id === added.template.id));
}

// 6. 测试双手 SVG 叠层包含全部 10 根手指与左右小指 Shift 标记
function testHandsOverlaySvg() {
  const svg = KeyboardView.createHandsOverlaySvg();
  const tenFingers = [
    'L_PINKY', 'L_RING', 'L_MIDDLE', 'L_INDEX', 'L_THUMB',
    'R_THUMB', 'R_INDEX', 'R_MIDDLE', 'R_RING', 'R_PINKY'
  ];
  for (const f of tenFingers) {
    assert.ok(svg.includes(`data-finger="${f}"`), `双手 SVG 缺少手指: ${f}`);
    assert.ok(svg.includes(`data-tip="${f}"`), `双手 SVG 缺少指尖高亮圆点: ${f}`);
  }
  assert.ok(svg.includes('data-shift-tag="L_PINKY"'), '缺少左小指 Shift 标记');
  assert.ok(svg.includes('data-shift-tag="R_PINKY"'), '缺少右小指 Shift 标记');
}

// 7. 测试冒泡排序与递归阶乘算法动画帧生成器
function testAlgorithmDemoSteps() {
  const bubbleSteps = DemoAnimator.buildBubbleSortSteps([5, 2, 8, 1, 4]);
  assert.ok(bubbleSteps.length > 5, '冒泡排序应生成多步比较与交换帧');
  assert.deepEqual(bubbleSteps[bubbleSteps.length - 1].array, [1, 2, 4, 5, 8], '冒泡排序最终数组必须有序');

  const factSteps = DemoAnimator.buildFactorialSteps(4);
  assert.ok(factSteps.length >= 7, '递归阶乘应包含压栈与回传步骤');
  const lastFact = factSteps[factSteps.length - 1];
  assert.equal(lastFact.stack[0].result, 24, 'fact(4) 最终结果应为 24');

  const maxSteps = DemoAnimator.buildMaxFinderSteps([14, 29, 18, 42, 35]);
  assert.equal(maxSteps[maxSteps.length - 1].mx, 42, '打擂台最终最大值应为 42');
  assert.equal(maxSteps[maxSteps.length - 1].champIdx, 3);

  const fibSteps = DemoAnimator.buildFibonacciSteps(7);
  assert.deepEqual(fibSteps[fibSteps.length - 1].seq, [1, 1, 2, 3, 5, 8, 13], '前 7 项斐波那契数列应正确');
}

// 8. 测试新概念英语 4 册 276 课离线数据包完整性与美式键盘 100% 可敲性
function testNceDataIntegrity() {
  assert.equal(NceData.BOOKS.length, 4, '应包含新概念英语第 1～4 册');
  assert.equal(NceData.ALL_LESSONS.length, 276, '应包含全部 276 篇课文');

  for (const raw of NceData.ALL_LESSONS) {
    assert.ok(raw.lines.length > 0, `课文 ${raw.id} 不应为空`);
    const typingLesson = NceData.toTypingLesson(raw, false);
    assert.ok(!typingLesson.text.toLowerCase().includes('tysoft'), `课文 ${raw.id} 不应残留广告水印`);
    for (const ch of typingLesson.text) {
      assert.ok(KeyboardMap.getCharInfo(ch), `NCE 课文 ${raw.id} 存在虚拟键盘未映射字符: ${JSON.stringify(ch)}`);
    }
  }

  // 测试中英文对照覆盖率与 LRC 导语过滤（Lesson N / Listen to the tape）
  const cnTitleCount = NceData.ALL_LESSONS.filter((l) => l.cnTitle && l.cnTitle.length > 0).length;
  const cnTransCount = NceData.ALL_LESSONS.filter((l) => Array.isArray(l.cnLines) && l.cnLines.length > 0).length;
  assert.ok(cnTitleCount >= 270, `中文标题覆盖率过低: ${cnTitleCount}`);
  assert.ok(cnTransCount >= 270, `中文参考译文覆盖率过低: ${cnTransCount}`);

  const lesson1 = NceData.getLessonById('nce1-001-002');
  assert.equal(lesson1.lines[0], 'Excuse me!', '第1册第1课应已过滤 Lesson 1 与 Listen 导语行');
  assert.equal(lesson1.lines.length, lesson1.cnLines.length, '第1册第1课英文与中文句数应 1:1 对齐');

  // 测试英文/中文搜索、热身精简模式与下一课切换
  const hits = NceData.searchLessons('Excuse', 'nce1');
  assert.ok(hits.length >= 1 && hits[0].id === 'nce1-001-002');
  const cnHits = NceData.searchLessons('私人谈话', 'nce2');
  assert.ok(cnHits.length >= 1 && cnHits[0].id === 'nce2-01', '应支持按中文标题搜索课文');
  const shortLesson = NceData.toTypingLesson(NceData.getLessonById('nce2-01'), true);
  assert.equal(shortLesson.isShortMode, true);
  assert.ok(shortLesson.cnTranslation.includes('看戏'), 'toTypingLesson 应携带中文参考译文');
  assert.equal(shortLesson.text.split('\n').length, 6);
  const next = NceData.getNextLesson('nce1-001-002');
  assert.equal(next.id, 'nce1-003-004');
}

// 9. 测试纯 SVG 成长趋势图生成器（速度曲线与准确率曲线）
function testStatsChart() {
  const emptyHtml = StatsChart.renderTrendChartSvg([], 'cpm');
  assert.ok(emptyHtml.includes('chart-empty'));

  const sampleHistory = [
    { title: 'Lesson 3', date: '2026-12-01', cpm: 160, accuracy: 93 },
    { title: 'Lesson 2', date: '2026-12-01', cpm: 130, accuracy: 88 },
    { title: 'Lesson 1', date: '2026-12-01', cpm: 100, accuracy: 82 }
  ];
  const cpmSvg = StatsChart.renderTrendChartSvg(sampleHistory, 'cpm');
  assert.ok(cpmSvg.includes('<svg') && cpmSvg.includes('平均 130 CPM'));
  const accSvg = StatsChart.renderTrendChartSvg(sampleHistory, 'accuracy');
  assert.ok(accSvg.includes('<svg') && accSvg.includes('3★ 达标线 82%'));
}

testKeyboardMapAndShiftRules();
testTypingEngine();
testSyntaxTips();
testLessonsDataIntegrity();
testStorageModule();
testHandsOverlaySvg();
testAlgorithmDemoSteps();
testNceDataIntegrity();
testStatsChart();

console.log('ALL_JS_TESTS_PASSED');
