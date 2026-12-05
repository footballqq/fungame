/* ==========================================================================
   多次往返行程小大师 - 全站前端交互控制器 (ui.js)
   6大视图：路线图 / 知识学院 / 往返实验室 / 真题演练 / 闯关测验 / 错题本
   ========================================================================== */
(function (global) {
  'use strict';

  var LESSONS = global.LESSONS || [];
  var CHEAT_SHEET = global.CHEAT_SHEET || {};
  var PUZZLES = global.PUZZLES || [];
  var EXAMS = global.EXAMS || [];
  var Engine = global.Engine;
  var SimView = global.SimView;
  var AudioFX = global.AudioFX;

  var store = Engine.createProgressStore();

  var appState = {
    page: 'home',
    lessonId: LESSONS[0] ? LESSONS[0].id : 'L1',
    lessonStep: 0,
    puzzleId: PUZZLES[0] ? PUZZLES[0].id : 'P01',
    puzzleFilter: 'ALL',
    hintLevel: 0,
    showSolution: false,
    showSimInPractice: false,
    lastCheckResult: null,
    labMode: 'shuttle',
    labCfg: { S: 100, v1: 20, v2: 30, mode: 'opposite', maxTime: 12, unitDist: '千米', unitTime: '小时', divisions: 5 },
    labBusCfg: { tMeet: 6, tChase: 12 },
    activeExam: null,
    examAnswers: {},
    examRemainSec: 0,
    examTimerId: null,
    examResult: null
  };

  var LAB_PRESETS = [
    { label: '⚡ 经典异地 20:30', mode: 'shuttle', cfg: { S: 100, v1: 20, v2: 30, mode: 'opposite', maxTime: 12, unitDist: '千米', unitTime: '小时', divisions: 5 } },
    { label: '⭐ 端点次次重合 (1:2)', mode: 'shuttle', cfg: { S: 100, v1: 10, v2: 20, mode: 'opposite', maxTime: 50, unitDist: '米', unitTime: '分', divisions: 5 } },
    { label: '🚫 零重合对照 (1:3)', mode: 'shuttle', cfg: { S: 100, v1: 10, v2: 30, mode: 'opposite', maxTime: 25, unitDist: '米', unitTime: '分', divisions: 5 } },
    { label: '🏊 同地分数倍重合 (21:9)', mode: 'shuttle', cfg: { S: 100, v1: 21, v2: 9, mode: 'same', maxTime: 100, unitDist: '米', unitTime: '分', divisions: 5 } },
    { label: '🔍 双解之谜 (S=55折返2次)', mode: 'shuttle', cfg: { S: 55, v1: 40, v2: 15, mode: 'opposite', maxTime: 3.2, unitDist: '千米', unitTime: '小时', divisions: 5 } },
    { label: '🚌 发车间隔 (6分/12分→8分)', mode: 'bus', busCfg: { tMeet: 6, tChase: 12 } }
  ];

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getLesson(id) {
    return LESSONS.find(function (l) { return l.id === id; }) || LESSONS[0];
  }

  function getPuzzle(id) {
    return PUZZLES.find(function (p) { return p.id === id; }) || PUZZLES[0];
  }

  function showToast(msg, type) {
    var box = document.getElementById('toastContainer');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2600);
  }

  function showConfirm(title, message, onOk) {
    var modal = document.getElementById('confirmModal');
    document.getElementById('confirmModalTitle').textContent = title || '确认';
    document.getElementById('confirmModalMessage').textContent = message || '';
    modal.classList.remove('hidden');

    var btnOk = document.getElementById('btnConfirmOk');
    var btnCancel = document.getElementById('btnConfirmCancel');
    var btnClose = document.getElementById('btnCloseConfirm');

    function close() {
      modal.classList.add('hidden');
      btnOk.onclick = null;
      btnCancel.onclick = null;
      btnClose.onclick = null;
    }
    btnCancel.onclick = close;
    btnClose.onclick = close;
    btnOk.onclick = function () {
      close();
      if (typeof onOk === 'function') onOk();
    };
  }

  function stopExamTimer() {
    if (appState.examTimerId) {
      clearInterval(appState.examTimerId);
      appState.examTimerId = null;
    }
  }

  function updateNavUI() {
    var st = store.getState();
    var wrongBadge = document.getElementById('navWrongCount');
    if (wrongBadge) wrongBadge.textContent = st.wrongPuzzles.length;

    var pLabel = document.getElementById('parentModeLabel');
    var pBtn = document.getElementById('btnParentMode');
    if (pLabel && pBtn) {
      pLabel.textContent = st.parentMode ? '开' : '关';
      pBtn.classList.toggle('on', !!st.parentMode);
    }

    document.querySelectorAll('.nav-tab').forEach(function (tab) {
      tab.classList.toggle('active', tab.getAttribute('data-page') === appState.page);
    });
  }

  /* ==================== 视图 1：学习路线图 ==================== */
  function renderHome() {
    var st = store.getState();
    var solvedCount = Object.keys(st.solvedPuzzles).filter(function (k) {
      return st.solvedPuzzles[k] && st.solvedPuzzles[k].stars > 0;
    }).length;
    var totalStars = Object.keys(st.solvedPuzzles).reduce(function (acc, k) {
      return acc + ((st.solvedPuzzles[k] && st.solvedPuzzles[k].stars) || 0);
    }, 0);

    var cardsHtml = LESSONS.map(function (ls, idx) {
      var done = st.completedLessons.indexOf(ls.id) !== -1;
      var relPuzzles = PUZZLES.filter(function (p) { return p.lessonId === ls.id; });
      var relSolved = relPuzzles.filter(function (p) { return st.solvedPuzzles[p.id] && st.solvedPuzzles[p.id].stars > 0; }).length;
      return '<div class="roadmap-card ' + (done ? 'done' : '') + '" data-goto-lesson="' + ls.id + '">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;">'
        + '  <span class="tag tag-blue">' + esc(ls.badge) + '</span>'
        + '  <span class="tag ' + (done ? 'tag-green' : 'tag-gold') + '">' + (done ? '✓ 已掌握' : '待学习') + '</span>'
        + '</div>'
        + '<h3 style="margin:4px 0 0;font-size:16px;">' + (idx + 1) + '. ' + esc(ls.title) + '</h3>'
        + '<p style="margin:0;font-size:13px;color:var(--ink-secondary);">' + esc(ls.summary) + '</p>'
        + '<div style="margin-top:auto;padding-top:8px;font-size:12px;color:var(--ink-muted);display:flex;justify-content:space-between;">'
        + '  <span>配套真题：' + relSolved + ' / ' + relPuzzles.length + ' 题</span>'
        + '  <span style="color:var(--brand-blue);font-weight:700;">进入学习 →</span>'
        + '</div>'
        + '</div>';
    }).join('');

    return ''
      + '<section class="hero-banner">'
      + '  <div>'
      + '    <h2>🏃 多次往返行程小大师 · 动态可视化互动课件</h2>'
      + '    <p>融合课堂笔记与高思导引四年级第 19 讲（拓展篇 + 超越篇）：实时跑道动画 + S-T 时空折线图（柳卡图）同步联动，彻底看懂“一三五”“二四六”、多解反求、端点重合去重与发车间隔！</p>'
      + '  </div>'
      + '  <div style="display:flex;gap:10px;flex-wrap:wrap;">'
      + '    <button class="btn btn-gold" data-nav="lessons">🎓 开始学 ' + LESSONS.length + ' 大招式</button>'
      + '    <button class="btn btn-secondary" data-nav="lab">🧪 打开往返实验室</button>'
      + '  </div>'
      + '</section>'
      + '<section class="stats-row">'
      + '  <div class="stat-card"><div class="stat-label">核心招式掌握</div><div class="stat-value">' + st.completedLessons.length + ' / ' + LESSONS.length + '</div></div>'
      + '  <div class="stat-card"><div class="stat-label">高思真题通关</div><div class="stat-value">' + solvedCount + ' / ' + PUZZLES.length + '</div></div>'
      + '  <div class="stat-card"><div class="stat-label">累计获得星星</div><div class="stat-value">⭐ ' + totalStars + '</div></div>'
      + '  <div class="stat-card"><div class="stat-label">待攻克错题</div><div class="stat-value" style="color:var(--brand-coral);">' + st.wrongPuzzles.length + ' 题</div></div>'
      + '</section>'
      + '<h3 style="margin:0 0 12px;font-size:17px;">🗺️ ' + LESSONS.length + ' 大核心知识点学习路线图</h3>'
      + '<div class="roadmap-grid">' + cardsHtml + '</div>';
  }

  /* ==================== 视图 2：知识学院（7大微课） ==================== */
  function renderLessons() {
    var st = store.getState();
    var lesson = getLesson(appState.lessonId);
    var stepIdx = Math.max(0, Math.min(lesson.steps.length - 1, appState.lessonStep));
    var step = lesson.steps[stepIdx];
    var isDone = st.completedLessons.indexOf(lesson.id) !== -1;

    var sideHtml = LESSONS.map(function (ls, i) {
      var done = st.completedLessons.indexOf(ls.id) !== -1;
      return '<button class="side-item ' + (ls.id === lesson.id ? 'active' : '') + '" data-select-lesson="' + ls.id + '">'
        + '<div class="side-item-title">' + (i + 1) + '. ' + esc(ls.shortTitle) + '</div>'
        + '<div class="side-item-meta"><span>' + esc(ls.category) + '</span><span>' + (done ? '✅ 已学' : '⚪ 未学') + '</span></div>'
        + '</button>';
    }).join('');

    var stepTabsHtml = lesson.steps.map(function (sp, idx) {
      return '<button class="step-tab ' + (idx === stepIdx ? 'active' : '') + '" data-lesson-step="' + idx + '">' + esc(sp.title) + '</button>';
    }).join('');

    var relPuzzles = lesson.featuredPuzzleIds
      ? lesson.featuredPuzzleIds.map(function (pid) { return getPuzzle(pid); }).filter(Boolean)
      : PUZZLES.filter(function (p) { return p.lessonId === lesson.id; });
    var relBtnHtml = relPuzzles.map(function (p) {
      return '<button class="btn btn-secondary btn-sm" data-goto-puzzle="' + p.id + '">🧩 ' + esc(p.id) + ' ' + esc(p.title) + '</button>';
    }).join('');

    return '<div class="split-layout">'
      + '<aside class="sidebar-list">' + sideHtml + '</aside>'
      + '<section class="card">'
      + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">'
      + '    <div><span class="tag tag-blue">' + esc(lesson.badge) + '</span> <span class="tag tag-purple">' + esc(lesson.category) + '</span></div>'
      + '    <button class="btn ' + (isDone ? 'btn-success' : 'btn-primary') + ' btn-sm" data-act="markLessonDone">' + (isDone ? '✅ 已学会本招' : '✓ 标记已学会') + '</button>'
      + '  </div>'
      + '  <h2 style="margin:8px 0 10px;font-size:21px;">' + esc(lesson.title) + '</h2>'
      + (lesson.storyProblem ? (
          '  <div class="lesson-story-box">'
        + '    <div class="lesson-stage-tag stage-story">① ' + esc(lesson.storyProblem.scene || '先看一个具体问题') + '</div>'
        + '    <p class="lesson-story-text">' + esc(lesson.storyProblem.text) + '</p>'
        + '  </div>'
      ) : '')
      + (lesson.modelingIdea ? (
          '  <div class="lesson-model-box">'
        + '    <div class="lesson-stage-tag stage-model">② 怎么把这个问题抽象出来？（画图与建模思路）</div>'
        + '    <p class="lesson-model-text">' + esc(lesson.modelingIdea) + '</p>'
        + '  </div>'
      ) : '')
      + '  <div class="lesson-stage-tag stage-demo" style="margin-top:14px;">③ 动手看图：把上面的问题“演”出来</div>'
      + '  <div class="step-tabs">' + stepTabsHtml + '</div>'
      + '  <p style="margin:6px 0 8px;font-size:14px;font-weight:600;color:var(--brand-blue-dark);">▶ ' + esc(step.desc) + '</p>'
      + '  <div id="lessonSimMount"></div>'
      + '  <div class="lesson-stage-tag stage-summary" style="margin-top:16px;">④ 看懂图了！提炼结论口诀 & 多视角对比</div>'
      + '  <p style="margin:6px 0;color:var(--ink-secondary);font-size:14px;"><b>核心结论：</b>' + esc(lesson.summary) + '</p>'
      + '  <div class="mantra-box">💡 记忆口诀：' + esc(lesson.mantra) + '</div>'
      + '  <div class="compare-grid">'
      + '    <div class="compare-box compare-olympiad"><h4>🥋 小奥算术/画图思维</h4>' + esc(lesson.thinkingCompare.olympiad) + '</div>'
      + '    <div class="compare-box compare-equation"><h4>🧮 方程 / 直观思维对比</h4>' + esc(lesson.thinkingCompare.equation) + '\n\n<b>📌 选法建议：</b>' + esc(lesson.thinkingCompare.verdict) + '</div>'
      + '  </div>'
      + (st.parentMode ? '<div class="parent-box"><b>👨‍👩‍👧 家长 10 秒陪讲话术：</b>' + esc(lesson.parentScript) + '</div>' : '')
      + '  <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-light);">'
      + '    <div style="font-size:13px;font-weight:700;margin-bottom:8px;">🎯 趁热打铁 · 对应精选真题：</div>'
      + '    <div style="display:flex;gap:8px;flex-wrap:wrap;">' + relBtnHtml + '</div>'
      + '  </div>'
      + '</section>'
      + '</div>';
  }

  /* ==================== 视图 3：往返实验室 ==================== */
  function renderLab() {
    var presetHtml = LAB_PRESETS.map(function (pr, i) {
      return '<button class="filter-chip" data-lab-preset="' + i + '">' + esc(pr.label) + '</button>';
    }).join('');

    var controlsHtml = appState.labMode === 'shuttle' ? (
      '<div class="lab-controls-grid">'
      + '  <div class="lab-field"><label>出发方式</label><select id="labStartMode"><option value="opposite" ' + (appState.labCfg.mode === 'opposite' ? 'selected' : '') + '>同时异地 (A↔B)</option><option value="same" ' + (appState.labCfg.mode === 'same' ? 'selected' : '') + '>同时同地 (同从A)</option></select></div>'
      + '  <div class="lab-field"><label>全程距离 S</label><input type="number" id="labS" min="10" max="10000" step="10" value="' + appState.labCfg.S + '"></div>'
      + '  <div class="lab-field"><label>甲的速度 v1</label><input type="number" id="labV1" min="1" max="500" step="1" value="' + appState.labCfg.v1 + '"></div>'
      + '  <div class="lab-field"><label>乙的速度 v2</label><input type="number" id="labV2" min="1" max="500" step="1" value="' + appState.labCfg.v2 + '"></div>'
      + '  <div class="lab-field"><label>模拟总时长 T</label><input type="number" id="labT" min="1" max="1000" step="1" value="' + appState.labCfg.maxTime + '"></div>'
      + '  <div class="lab-field"><label>跑道刻度等分</label><input type="number" id="labDiv" min="2" max="12" step="1" value="' + appState.labCfg.divisions + '"></div>'
      + '</div>'
      + '<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">'
      + '  <button class="btn btn-primary btn-sm" id="btnApplyLab">🚀 应用参数并重新模拟</button>'
      + '  <button class="btn btn-secondary btn-sm" data-lab-switch="bus">🚌 切换到发车间隔模拟器</button>'
      + '</div>'
    ) : (
      '<div class="lab-controls-grid">'
      + '  <div class="lab-field"><label>迎面遇车间隔 t遇 (分)</label><input type="number" id="labTMeet" min="1" max="60" step="0.5" value="' + appState.labBusCfg.tMeet + '"></div>'
      + '  <div class="lab-field"><label>背后超车间隔 t追 (分)</label><input type="number" id="labTChase" min="1" max="120" step="0.5" value="' + appState.labBusCfg.tChase + '"></div>'
      + '</div>'
      + '<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">'
      + '  <button class="btn btn-primary btn-sm" id="btnApplyBusLab">🚌 更新发车车队</button>'
      + '  <button class="btn btn-secondary btn-sm" data-lab-switch="shuttle">🏃 切换回多次往返模拟器</button>'
      + '</div>'
    );

    return '<section class="card">'
      + '<h2 style="margin:0 0 6px;font-size:20px;">🧪 多次往返 & 发车间隔自由实验室</h2>'
      + '<p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-secondary);">自由修改速度、路程和出发方式，实时观察跑道动画、S-T 柳卡折线图以及迎面/追及/端点重合次数！</p>'
      + '<div class="preset-row"><span style="font-size:13px;font-weight:700;align-self:center;">✨ 一键加载经典奇观：</span>' + presetHtml + '</div>'
      + controlsHtml
      + '<div id="labSimMount"></div>'
      + '</section>';
  }

  /* ==================== 视图 4：真题演练（22道高思拓展/超越+笔记） ==================== */
  function renderPractice() {
    var st = store.getState();
    var tiers = ['ALL', '基础巩固', '高思拓展', '高思超越'];
    var filtered = PUZZLES.filter(function (p) {
      return appState.puzzleFilter === 'ALL' || p.tier === appState.puzzleFilter;
    });
    var puzzle = filtered.find(function (p) { return p.id === appState.puzzleId; }) || filtered[0] || PUZZLES[0];
    appState.puzzleId = puzzle.id;

    var filterHtml = tiers.map(function (t) {
      var label = t === 'ALL' ? ('全部 (' + PUZZLES.length + ')') : t;
      return '<button class="filter-chip ' + (appState.puzzleFilter === t ? 'active' : '') + '" data-puzzle-filter="' + t + '">' + esc(label) + '</button>';
    }).join('');

    var sideHtml = filtered.map(function (p) {
      var rec = st.solvedPuzzles[p.id];
      var starStr = rec && rec.stars > 0 ? '⭐'.repeat(rec.stars) : '未通关';
      return '<button class="side-item ' + (p.id === puzzle.id ? 'active' : '') + '" data-select-puzzle="' + p.id + '">'
        + '<div class="side-item-title">' + esc(p.id) + ' · ' + esc(p.title) + '</div>'
        + '<div class="side-item-meta"><span>' + esc(p.source) + '</span><span>' + starStr + '</span></div>'
        + '</button>';
    }).join('');

    var hintsHtml = '';
    for (var i = 0; i < appState.hintLevel && i < puzzle.hints.length; i++) {
      hintsHtml += '<div class="hint-item"><b>💡 提示 ' + (i + 1) + '：</b>' + esc(puzzle.hints[i]) + '</div>';
    }

    var placeholder = puzzle.answerType === 'time'
      ? '输入时间，如 7:45'
      : (puzzle.answerType === 'multiset' ? '写出所有可能，如 65或55' : ('输入答案' + (puzzle.unit ? ('（单位：' + puzzle.unit + '）') : '')));

    var solHtml = appState.showSolution ? (
      '<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border-light);">'
      + '  <div style="font-weight:800;color:var(--brand-green);margin-bottom:8px;">✅ 参考答案：' + esc(puzzle.answer) + (puzzle.unit ? (' ' + esc(puzzle.unit)) : '') + '</div>'
      + '  <div class="compare-grid">'
      + '    <div class="compare-box compare-olympiad"><h4>🥋 小奥经典解法</h4>' + esc(puzzle.solutionOlympiad) + '</div>'
      + '    <div class="compare-box compare-equation"><h4>🧮 方程 / 直观思维补充</h4>' + esc(puzzle.solutionAlt) + '</div>'
      + '  </div>'
      + '</div>'
    ) : '';

    var resultBanner = '';
    if (appState.lastCheckResult) {
      if (appState.lastCheckResult.correct) {
        resultBanner = '<div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:var(--bg-green-soft);color:var(--brand-green);font-weight:700;">🎉 回答正确！获得 ' + '⭐'.repeat(appState.lastCheckResult.stars) + ' ！建议对比下方两种思维解法哦！</div>';
      } else {
        resultBanner = '<div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:var(--bg-coral-soft);color:var(--brand-coral);font-weight:700;">🤔 还差一点点！已自动收入错题本，可以先点“获取提示”或“打开动态图演示”再试一次。</div>';
      }
    }

    return '<div class="filter-bar">' + filterHtml + '</div>'
      + '<div class="split-layout">'
      + '<aside class="sidebar-list">' + sideHtml + '</aside>'
      + '<section class="card">'
      + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">'
      + '    <div>'
      + '      <span class="tag tag-gold">' + esc(puzzle.source) + '</span>'
      + '      <span class="tag tag-blue">' + esc(puzzle.category) + '</span>'
      + '      <span class="tag tag-purple">' + '★'.repeat(puzzle.stars) + '</span>'
      + '    </div>'
      + '    <button class="btn btn-secondary btn-sm" data-goto-lesson="' + puzzle.lessonId + '">📖 复习对应招式</button>'
      + '  </div>'
      + '  <h2 style="margin:10px 0 8px;font-size:20px;">' + esc(puzzle.id) + ' · ' + esc(puzzle.title) + '</h2>'
      + '  <div style="font-size:15.5px;line-height:1.75;background:#faf9f5;border:1px solid var(--border-light);border-radius:12px;padding:14px 16px;">' + esc(puzzle.question) + '</div>'
      + '  <div class="answer-bar">'
      + '    <input type="text" class="answer-input" id="practiceAnswerInput" placeholder="' + esc(placeholder) + '" autocomplete="off">'
      + '    <button class="btn btn-primary" id="btnSubmitAnswer">✓ 提交验证</button>'
      + '    <button class="btn btn-secondary" id="btnNextHint">💡 提示 (' + appState.hintLevel + '/' + puzzle.hints.length + ')</button>'
      + '    <button class="btn btn-secondary" id="btnTogglePracticeSim">' + (appState.showSimInPractice ? '🙈 收起动态演示' : '🎬 打开动态图演示') + '</button>'
      + '    <button class="btn btn-secondary" id="btnToggleSolution">' + (appState.showSolution ? '隐藏解析' : '👁 查看双视角解析') + '</button>'
      + '  </div>'
      +    resultBanner
      + (hintsHtml ? '<div class="hint-list">' + hintsHtml + '</div>' : '')
      + (appState.showSimInPractice ? '<div id="practiceSimMount"></div>' : '')
      +    solHtml
      + (st.parentMode ? '<div class="parent-box"><b>👨‍👩‍👧 家长陪讲要点：</b>' + esc(puzzle.parentTip) + '</div>' : '')
      + '</section>'
      + '</div>';
  }

  /* ==================== 视图 5：闯关测验 ==================== */
  function renderExam() {
    if (appState.activeExam) {
      var ex = appState.activeExam;
      var min = Math.floor(appState.examRemainSec / 60);
      var sec = appState.examRemainSec % 60;
      var timeStr = min + ':' + (sec < 10 ? ('0' + sec) : sec);

      var qHtml = ex.puzzleIds.map(function (pid, idx) {
        var p = getPuzzle(pid);
        var val = appState.examAnswers[pid] || '';
        return '<div class="exam-q-card">'
          + '<div style="font-weight:700;margin-bottom:6px;">第 ' + (idx + 1) + ' 题 <span class="tag tag-blue">' + esc(p.category) + '</span> <span class="tag tag-gold">' + esc(p.source) + '</span></div>'
          + '<p style="margin:6px 0 10px;font-size:14.5px;">' + esc(p.question) + '</p>'
          + '<input type="text" class="answer-input" style="max-width:300px;" data-exam-input="' + pid + '" value="' + esc(val) + '" placeholder="输入答案' + (p.unit ? ('（' + p.unit + '）') : '') + '">'
          + '</div>';
      }).join('');

      return '<section class="card">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">'
        + '  <div><h2 style="margin:0;font-size:20px;">' + esc(ex.title) + '</h2><p style="margin:2px 0 0;font-size:13px;color:var(--ink-muted);">共 ' + ex.puzzleIds.length + ' 题 · 交卷后自动判分并生成能力诊断</p></div>'
        + '  <div style="display:flex;gap:10px;align-items:center;">'
        + '    <span class="tag tag-coral" style="font-size:15px;padding:6px 12px;" id="examTimerBadge">⏱ ' + timeStr + '</span>'
        + '    <button class="btn btn-success" id="btnFinishExam">📨 立即交卷</button>'
        + '    <button class="btn btn-secondary btn-sm" id="btnCancelExam">退出</button>'
        + '  </div>'
        + '</div>'
        + qHtml
        + '</section>';
    }

    if (appState.examResult) {
      var r = appState.examResult;
      var bars = r.categories.map(function (c) {
        return '<div class="radar-row">'
          + '  <span>' + esc(c.category) + '</span>'
          + '  <div class="radar-track"><div class="radar-fill" style="width:' + c.rate + '%;"></div></div>'
          + '  <b>' + c.correct + '/' + c.total + ' (' + c.rate + '%)</b>'
          + '</div>';
      }).join('');

      var rows = r.items.map(function (it, idx) {
        return '<tr>'
          + '<td>' + (idx + 1) + '</td>'
          + '<td>' + esc(it.title) + '</td>'
          + '<td>' + esc(it.userAnswer || '未作答') + '</td>'
          + '<td>' + esc(it.expected) + '</td>'
          + '<td>' + (it.correct ? '<span class="tag tag-green">✓ 正确</span>' : '<span class="tag tag-coral">✗ 错误</span>') + '</td>'
          + '<td><button class="btn btn-secondary btn-sm" data-goto-puzzle="' + it.puzzleId + '">查看解析</button></td>'
          + '</tr>';
      }).join('');

      return '<section class="card">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">'
        + '  <div><h2 style="margin:0;">🏆 测验报告：' + esc(r.examTitle) + '</h2><p style="margin:4px 0 0;color:var(--ink-secondary);">答对 ' + r.correctCount + ' / ' + r.total + ' 题 · 错题已自动加入错题本</p></div>'
        + '  <div style="font-size:34px;font-weight:900;color:var(--brand-blue);">' + r.score + ' 分</div>'
        + '</div>'
        + '<h3 style="margin:16px 0 6px;font-size:15px;">📊 分模块能力雷达</h3>'
        + '<div class="radar-bars">' + bars + '</div>'
        + '<h3 style="margin:18px 0 6px;font-size:15px;">📋 逐题复盘</h3>'
        + '<table class="cheat-table"><thead><tr><th>#</th><th>题目</th><th>你的答案</th><th>参考答案</th><th>结果</th><th>复盘</th></tr></thead><tbody>' + rows + '</tbody></table>'
        + '<button class="btn btn-primary" id="btnBackExamList">返回测验列表</button>'
        + '</section>';
    }

    var listHtml = EXAMS.map(function (ex) {
      return '<div class="card" style="display:flex;flex-direction:column;gap:8px;">'
        + '<div><span class="tag tag-gold">' + esc(ex.difficulty) + '</span> <span class="tag tag-blue">' + ex.puzzleIds.length + ' 题 · ' + ex.durationMin + ' 分钟</span></div>'
        + '<h3 style="margin:2px 0 0;font-size:17px;">' + esc(ex.title) + '</h3>'
        + '<p style="margin:0;font-size:13.5px;color:var(--ink-secondary);">' + esc(ex.subtitle) + '</p>'
        + '<div style="margin-top:auto;padding-top:10px;"><button class="btn btn-primary" data-start-exam="' + ex.id + '">🚀 开始限时测验</button></div>'
        + '</div>';
    }).join('');

    return '<h2 style="margin:0 0 12px;font-size:20px;">🏆 分级闯关测验中心</h2>'
      + '<div class="exam-grid">' + listHtml + '</div>';
  }

  /* ==================== 视图 6：错题本 ==================== */
  function renderReview() {
    var st = store.getState();
    if (st.wrongPuzzles.length === 0) {
      return '<section class="card" style="text-align:center;padding:40px 20px;">'
        + '<div style="font-size:44px;">🎉</div>'
        + '<h3>错题本空空如也！</h3>'
        + '<p style="color:var(--ink-muted);">做错的真题或测验题会自动收录到这里，方便集中攻克。</p>'
        + '<button class="btn btn-primary" data-nav="practice">去真题演练场挑战</button>'
        + '</section>';
    }

    var cards = st.wrongPuzzles.map(function (pid) {
      var p = getPuzzle(pid);
      return '<div class="card" style="margin-bottom:12px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">'
        + '  <div><span class="tag tag-coral">' + esc(p.source) + '</span> <b>' + esc(p.id) + ' · ' + esc(p.title) + '</b></div>'
        + '  <div style="display:flex;gap:8px;">'
        + '    <button class="btn btn-primary btn-sm" data-goto-puzzle="' + p.id + '">🔄 重新挑战 & 看动画</button>'
        + '    <button class="btn btn-secondary btn-sm" data-remove-wrong="' + p.id + '">✓ 已掌握移出</button>'
        + '  </div>'
        + '</div>'
        + '<p style="margin:8px 0 0;font-size:13.5px;color:var(--ink-secondary);">' + esc(p.question) + '</p>'
        + '</div>';
    }).join('');

    return '<h2 style="margin:0 0 12px;font-size:20px;">📓 专属错题攻坚本（' + st.wrongPuzzles.length + ' 题）</h2>' + cards;
  }

  /* ==================== 速查卡渲染 ==================== */
  function renderCheatSheetHTML() {
    var dRows = (CHEAT_SHEET.decisionTree || []).map(function (d) {
      return '<tr><td><b>' + esc(d.cond) + '</b></td><td>' + esc(d.action) + '</td></tr>';
    }).join('');
    var fRows = (CHEAT_SHEET.formulas || []).map(function (f) {
      return '<tr><td><b>' + esc(f.name) + '</b></td><td style="font-family:var(--font-mono);color:var(--brand-blue-dark);font-weight:700;">' + esc(f.expr) + '</td><td>' + esc(f.note) + '</td></tr>';
    }).join('');
    var wRows = (CHEAT_SHEET.whenEquation || []).map(function (w) {
      return '<tr><td><b>' + esc(w.type) + '</b></td><td>' + esc(w.cases) + '</td></tr>';
    }).join('');

    return '<h3>1. 三秒看题决策树</h3>'
      + '<table class="cheat-table"><thead><tr><th>看到题目特征</th><th>立刻使用的招式</th></tr></thead><tbody>' + dRows + '</tbody></table>'
      + '<h3>2. 必背核心公式表</h3>'
      + '<table class="cheat-table"><thead><tr><th>模型</th><th>核心公式</th><th>口诀提示</th></tr></thead><tbody>' + fRows + '</tbody></table>'
      + '<h3>3. 小奥思维 vs 方程思维：什么时候该换工具？</h3>'
      + '<table class="cheat-table"><thead><tr><th>工具选择</th><th>最适合的题型场景</th></tr></thead><tbody>' + wRows + '</tbody></table>';
  }

  /* ==================== 主渲染与动画挂载 ==================== */
  function renderApp() {
    if (SimView) SimView.destroyAll();
    updateNavUI();
    var main = document.getElementById('mainContent');
    if (!main) return;

    if (appState.page === 'home') main.innerHTML = renderHome();
    else if (appState.page === 'lessons') main.innerHTML = renderLessons();
    else if (appState.page === 'lab') main.innerHTML = renderLab();
    else if (appState.page === 'practice') main.innerHTML = renderPractice();
    else if (appState.page === 'exam') main.innerHTML = renderExam();
    else if (appState.page === 'review') main.innerHTML = renderReview();

    // 挂载对应页面的动态仿真器
    if (appState.page === 'lessons') {
      var ls = getLesson(appState.lessonId);
      var sp = ls.steps[Math.max(0, Math.min(ls.steps.length - 1, appState.lessonStep))];
      var mount = document.getElementById('lessonSimMount');
      if (mount && sp) {
        if (sp.pickupSim) SimView.mountPickupSim(mount, sp.pickupSim);
        else if (sp.piecewiseSim) SimView.mountPiecewiseSim(mount, sp.piecewiseSim);
        else if (sp.busSim) SimView.mountBusSim(mount, sp.busSim);
        else if (sp.sim) SimView.mountShuttle(mount, sp.sim);
      }
    } else if (appState.page === 'lab') {
      var lMount = document.getElementById('labSimMount');
      if (lMount) {
        if (appState.labMode === 'bus') SimView.mountBusSim(lMount, appState.labBusCfg);
        else SimView.mountShuttle(lMount, Object.assign({ name1: '甲', name2: '乙' }, appState.labCfg));
      }
    } else if (appState.page === 'practice' && appState.showSimInPractice) {
      var p = getPuzzle(appState.puzzleId);
      var pMount = document.getElementById('practiceSimMount');
      if (pMount && p) {
        if (p.pickupSim) SimView.mountPickupSim(pMount, p.pickupSim);
        else if (p.piecewiseSim) SimView.mountPiecewiseSim(pMount, p.piecewiseSim);
        else if (p.busSim) SimView.mountBusSim(pMount, p.busSim);
        else if (p.sim) SimView.mountShuttle(pMount, Object.assign({ compact: true }, p.sim));
      }
    }
  }

  function finishExam() {
    stopExamTimer();
    if (!appState.activeExam) return;
    var res = Engine.gradeExam(appState.activeExam, appState.examAnswers, PUZZLES, LESSONS);
    store.recordExam(res);
    appState.activeExam = null;
    appState.examResult = res;
    if (AudioFX) AudioFX.fanfare();
    showToast('交卷成功！得分 ' + res.score + ' 分', 'success');
    renderApp();
  }

  function bindGlobalEvents() {
    document.getElementById('btnBrandHome').onclick = function () {
      appState.page = 'home';
      renderApp();
    };

    document.querySelectorAll('.nav-tab').forEach(function (tab) {
      tab.onclick = function () {
        if (AudioFX) AudioFX.click();
        appState.page = tab.getAttribute('data-page');
        renderApp();
      };
    });

    document.getElementById('btnCheatSheet').onclick = function () {
      document.getElementById('cheatModalBody').innerHTML = renderCheatSheetHTML();
      document.getElementById('cheatModal').classList.remove('hidden');
    };
    document.getElementById('btnCloseCheat').onclick = function () {
      document.getElementById('cheatModal').classList.add('hidden');
    };
    document.getElementById('btnPrintCheat').onclick = function () {
      window.print();
    };

    document.getElementById('btnParentMode').onclick = function () {
      var cur = !!store.getState().parentMode;
      store.setParentMode(!cur);
      showToast(!cur ? '家长模式已开启：每课每题显示陪讲话术' : '家长模式已关闭', 'info');
      renderApp();
    };

    document.getElementById('btnTopReset').onclick = function () {
      showConfirm('清空学习进度', '确定要清空所有已学课程、真题星级与错题本吗？此操作不可撤销。', function () {
        store.resetAll();
        appState.examResult = null;
        showToast('本地学习进度已清空', 'info');
        renderApp();
      });
    };

    document.getElementById('btnSoundToggle').onclick = function () {
      var on = AudioFX.toggle();
      document.getElementById('btnSoundToggle').textContent = on ? '🔊' : '🔇';
      showToast(on ? '音效已开启' : '音效已静音', 'info');
    };

    // 全屏沉浸模式控制（支持原生 Fullscreen API + 网页沉浸降级 + 顶栏悬停滑出）
    var btnFs = document.getElementById('btnFullscreen');
    var btnExitFsFloat = document.getElementById('btnExitFullscreenFloat');
    var fsHoverZone = document.getElementById('fsHoverZone');
    var topNavEl = document.querySelector('.top-nav');
    var fsPeekTimer = null;

    function applyFullscreenUI(active) {
      document.body.classList.toggle('is-fullscreen', !!active);
      if (!active) document.body.classList.remove('fs-nav-peek');
      if (btnFs) btnFs.textContent = active ? '✕ 退出全屏' : '⛶ 全屏';
      if (btnExitFsFloat) btnExitFsFloat.classList.toggle('hidden', !active);
    }

    function enterFullscreen() {
      applyFullscreenUI(true);
      var el = document.documentElement;
      if (el && el.requestFullscreen && !document.fullscreenElement) {
        el.requestFullscreen().catch(function () {
          // 若浏览器限制全屏权限，保留网页内沉浸模式
        });
      }
      showToast('已进入全屏模式：鼠标移到屏幕顶部可呼出导航栏', 'info');
    }

    function exitFullscreen() {
      applyFullscreenUI(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }

    if (btnFs) {
      btnFs.onclick = function () {
        if (document.body.classList.contains('is-fullscreen')) exitFullscreen();
        else enterFullscreen();
      };
    }
    if (btnExitFsFloat) {
      btnExitFsFloat.onclick = exitFullscreen;
    }

    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && document.body.classList.contains('is-fullscreen')) {
        applyFullscreenUI(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('is-fullscreen')) {
        exitFullscreen();
      }
    });

    function showPeekNav() {
      if (!document.body.classList.contains('is-fullscreen')) return;
      if (fsPeekTimer) { clearTimeout(fsPeekTimer); fsPeekTimer = null; }
      document.body.classList.add('fs-nav-peek');
    }

    function scheduleHidePeekNav() {
      if (!document.body.classList.contains('is-fullscreen')) return;
      if (fsPeekTimer) clearTimeout(fsPeekTimer);
      fsPeekTimer = setTimeout(function () {
        document.body.classList.remove('fs-nav-peek');
      }, 280);
    }

    if (fsHoverZone) {
      fsHoverZone.addEventListener('mouseenter', showPeekNav);
    }
    if (topNavEl) {
      topNavEl.addEventListener('mouseenter', showPeekNav);
      topNavEl.addEventListener('mouseleave', scheduleHidePeekNav);
    }

    // 主内容区事件委托
    var main = document.getElementById('mainContent');
    main.addEventListener('click', function (e) {
      var t = e.target;

      var navEl = t.closest('[data-nav]');
      if (navEl) {
        appState.page = navEl.getAttribute('data-nav');
        renderApp();
        return;
      }

      var gotoLs = t.closest('[data-goto-lesson]');
      if (gotoLs) {
        appState.lessonId = gotoLs.getAttribute('data-goto-lesson');
        appState.lessonStep = 0;
        appState.page = 'lessons';
        renderApp();
        return;
      }

      var selLs = t.closest('[data-select-lesson]');
      if (selLs) {
        appState.lessonId = selLs.getAttribute('data-select-lesson');
        appState.lessonStep = 0;
        renderApp();
        return;
      }

      var stepBtn = t.closest('[data-lesson-step]');
      if (stepBtn) {
        appState.lessonStep = Number(stepBtn.getAttribute('data-lesson-step')) || 0;
        renderApp();
        return;
      }

      if (t.closest('[data-act="markLessonDone"]')) {
        store.markLessonDone(appState.lessonId);
        if (AudioFX) AudioFX.correct();
        showToast('太棒了！本招式已标记为已学会', 'success');
        renderApp();
        return;
      }

      var gotoP = t.closest('[data-goto-puzzle]');
      if (gotoP) {
        appState.puzzleId = gotoP.getAttribute('data-goto-puzzle');
        appState.puzzleFilter = 'ALL';
        appState.hintLevel = 0;
        appState.showSolution = false;
        appState.showSimInPractice = false;
        appState.lastCheckResult = null;
        appState.page = 'practice';
        renderApp();
        return;
      }

      var pFilter = t.closest('[data-puzzle-filter]');
      if (pFilter) {
        appState.puzzleFilter = pFilter.getAttribute('data-puzzle-filter');
        appState.hintLevel = 0;
        appState.showSolution = false;
        appState.lastCheckResult = null;
        renderApp();
        return;
      }

      var selP = t.closest('[data-select-puzzle]');
      if (selP) {
        appState.puzzleId = selP.getAttribute('data-select-puzzle');
        appState.hintLevel = 0;
        appState.showSolution = false;
        appState.showSimInPractice = false;
        appState.lastCheckResult = null;
        renderApp();
        return;
      }

      if (t.id === 'btnSubmitAnswer') {
        var inp = document.getElementById('practiceAnswerInput');
        var p = getPuzzle(appState.puzzleId);
        var ok = Engine.checkAnswer(inp ? inp.value : '', p);
        var rec = store.recordAttempt(p.id, ok, appState.hintLevel);
        appState.lastCheckResult = { correct: ok, stars: rec.stars };
        if (ok) {
          appState.showSolution = true;
          if (AudioFX) AudioFX.correct();
        } else {
          if (AudioFX) AudioFX.wrong();
        }
        renderApp();
        return;
      }

      if (t.id === 'btnNextHint') {
        var pz = getPuzzle(appState.puzzleId);
        if (appState.hintLevel < pz.hints.length) {
          appState.hintLevel++;
          renderApp();
        } else {
          showToast('已展示全部提示，可以点击“打开动态图演示”或“查看解析”', 'info');
        }
        return;
      }

      if (t.id === 'btnTogglePracticeSim') {
        appState.showSimInPractice = !appState.showSimInPractice;
        renderApp();
        return;
      }

      if (t.id === 'btnToggleSolution') {
        appState.showSolution = !appState.showSolution;
        renderApp();
        return;
      }

      // 实验室交互
      var presetBtn = t.closest('[data-lab-preset]');
      if (presetBtn) {
        var pr = LAB_PRESETS[Number(presetBtn.getAttribute('data-lab-preset'))];
        if (pr) {
          appState.labMode = pr.mode;
          if (pr.mode === 'shuttle') appState.labCfg = Object.assign({}, pr.cfg);
          else appState.labBusCfg = Object.assign({}, pr.busCfg);
          showToast('已加载预设：' + pr.label, 'info');
          renderApp();
        }
        return;
      }

      var switchBtn = t.closest('[data-lab-switch]');
      if (switchBtn) {
        appState.labMode = switchBtn.getAttribute('data-lab-switch');
        renderApp();
        return;
      }

      if (t.id === 'btnApplyLab') {
        appState.labCfg = {
          mode: document.getElementById('labStartMode').value,
          S: Math.max(10, Number(document.getElementById('labS').value) || 100),
          v1: Math.max(0.1, Number(document.getElementById('labV1').value) || 20),
          v2: Math.max(0.1, Number(document.getElementById('labV2').value) || 30),
          maxTime: Math.max(1, Number(document.getElementById('labT').value) || 10),
          divisions: Math.max(2, Math.min(12, Number(document.getElementById('labDiv').value) || 5)),
          unitDist: '米',
          unitTime: '秒'
        };
        renderApp();
        return;
      }

      if (t.id === 'btnApplyBusLab') {
        var tm = Math.max(1, Number(document.getElementById('labTMeet').value) || 6);
        var tc = Math.max(tm + 0.5, Number(document.getElementById('labTChase').value) || 12);
        appState.labBusCfg = { tMeet: tm, tChase: tc };
        renderApp();
        return;
      }

      // 考场交互
      var startEx = t.closest('[data-start-exam]');
      if (startEx) {
        var ex = EXAMS.find(function (x) { return x.id === startEx.getAttribute('data-start-exam'); });
        if (ex) {
          appState.activeExam = ex;
          appState.examAnswers = {};
          appState.examResult = null;
          appState.examRemainSec = ex.durationMin * 60;
          stopExamTimer();
          appState.examTimerId = setInterval(function () {
            appState.examRemainSec--;
            var b = document.getElementById('examTimerBadge');
            if (b) {
              var m = Math.floor(Math.max(0, appState.examRemainSec) / 60);
              var s = Math.max(0, appState.examRemainSec) % 60;
              b.textContent = '⏱ ' + m + ':' + (s < 10 ? ('0' + s) : s);
            }
            if (appState.examRemainSec <= 0) finishExam();
          }, 1000);
          renderApp();
        }
        return;
      }

      if (t.id === 'btnFinishExam') {
        showConfirm('确认交卷', '确定要提交当前测验卷并查看成绩报告吗？', finishExam);
        return;
      }

      if (t.id === 'btnCancelExam') {
        showConfirm('退出测验', '退出后当前测验作答不会保存，确定退出吗？', function () {
          stopExamTimer();
          appState.activeExam = null;
          renderApp();
        });
        return;
      }

      if (t.id === 'btnBackExamList') {
        appState.examResult = null;
        renderApp();
        return;
      }

      var rmWrong = t.closest('[data-remove-wrong]');
      if (rmWrong) {
        store.removeWrong(rmWrong.getAttribute('data-remove-wrong'));
        showToast('已从错题本移出，继续加油！', 'success');
        renderApp();
      }
    });

    main.addEventListener('input', function (e) {
      var inp = e.target.closest('[data-exam-input]');
      if (inp) {
        appState.examAnswers[inp.getAttribute('data-exam-input')] = inp.value;
      }
    });

    main.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.id === 'practiceAnswerInput') {
        var btn = document.getElementById('btnSubmitAnswer');
        if (btn) btn.click();
      }
    });
  }

  function init() {
    bindGlobalEvents();
    renderApp();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
