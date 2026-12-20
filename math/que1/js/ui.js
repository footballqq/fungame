/* ==========================================================================
   排列组合小大师 - 全站前端交互控制器 (ui.js)
   6 大视图：路线图 / 知识学院 / 计数实验室 / 真题演练 / 闯关测验 / 错题本
   ========================================================================== */
(function (global) {
  'use strict';

  var LESSONS = global.LESSONS || [];
  var CHEAT_SHEET = global.CHEAT_SHEET || {};
  var PUZZLES = global.PUZZLES || [];
  var EXAMS = global.EXAMS || [];
  var Engine = global.Engine;
  var CombView = global.CombView;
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
    labMode: 'lex',
    labSlot: { n: 9, m: 3 },
    labGeo: { topN: 7, botN: 5 },
    labLex: { hasZero: true, maxDigit: 9, target: '5687' },
    labZero: { c0: 2, c1: 1, c2: 1, c3: 1 },
    labDrawer: { colors: 4 },
    activeExam: null,
    examAnswers: {},
    examRemainSec: 0,
    examTimerId: null,
    examResult: null
  };

  var LAB_PRESETS = [
    { label: '🔥 含0字典序 5687（附加4）', mode: 'lex', cfg: { hasZero: true, maxDigit: 9, target: '5687' } },
    { label: '📐 平行线 7点&5点（练习15）', mode: 'geo', cfg: { topN: 7, botN: 5 } },
    { label: '🎨 4色5数 2+1+1+1（练习16）', mode: 'drawer', cfg: { colors: 4 } },
    { label: '0️⃣ 10位数 4个0（附加2）', mode: 'zero_repeat', cfg: { c0: 4, c1: 1, c2: 2, c3: 3 } },
    { label: '⚖️ 9选3 值日vs比赛（兴趣10）', mode: 'slot', cfg: { n: 9, m: 3 } },
    { label: '📐 双线 6点&4点（高思超越5）', mode: 'geo', cfg: { topN: 6, botN: 4 } }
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

  function mountVisual(container, viewCfg) {
    if (!container || !viewCfg || !CombView) return;
    if (viewCfg.type === 'slot') CombView.mountSlotCompare(container, viewCfg);
    else if (viewCfg.type === 'geo') CombView.mountParallelGeo(container, viewCfg);
    else if (viewCfg.type === 'lex') CombView.mountLexVisualizer(container, viewCfg);
    else if (viewCfg.type === 'zero_repeat') CombView.mountZeroRepeat(container, viewCfg);
    else if (viewCfg.type === 'drawer') CombView.mountDrawerAssign(container, viewCfg);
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
      + '    <h2>🎲 排列组合小大师 · 互动可视化教学课件</h2>'
      + '    <p>专为三年级目标A班第 16 讲打造，深度融合《高思导引》4 年级第 21 讲（兴趣/拓展/超越）与本次作业易错点：亲手点平行线测共线、看懂含 0 字典序“0 的回归”、吃透 4 色 5 数 2+1+1+1 抽屉模型！</p>'
      + '  </div>'
      + '  <div style="display:flex;gap:10px;flex-wrap:wrap;">'
      + '    <button class="btn btn-gold" data-nav="lessons">🎓 开始学 ' + LESSONS.length + ' 大招式</button>'
      + '    <button class="btn btn-secondary" data-nav="lab">🧪 打开计数实验室</button>'
      + '  </div>'
      + '</section>'
      + '<section class="stats-row">'
      + '  <div class="stat-card"><div class="stat-label">核心招式掌握</div><div class="stat-value">' + st.completedLessons.length + ' / ' + LESSONS.length + '</div></div>'
      + '  <div class="stat-card"><div class="stat-label">精选真题通关</div><div class="stat-value">' + solvedCount + ' / ' + PUZZLES.length + '</div></div>'
      + '  <div class="stat-card"><div class="stat-label">累计获得星星</div><div class="stat-value">⭐ ' + totalStars + '</div></div>'
      + '  <div class="stat-card"><div class="stat-label">待攻克错题</div><div class="stat-value" style="color:var(--brand-coral);">' + st.wrongPuzzles.length + ' 题</div></div>'
      + '</section>'
      + '<h3 style="margin:0 0 12px;font-size:17px;">🗺️ ' + LESSONS.length + ' 大排列组合核心招式路线图</h3>'
      + '<div class="roadmap-grid">' + cardsHtml + '</div>';
  }

  /* ==================== 视图 2：知识学院 ==================== */
  function renderLessons() {
    var st = store.getState();
    var lesson = getLesson(appState.lessonId);
    var stepIdx = Math.max(0, Math.min(lesson.steps.length - 1, appState.lessonStep));
    var step = lesson.steps[stepIdx];
    var isDone = st.completedLessons.indexOf(lesson.id) !== -1;
    var curIndex = LESSONS.findIndex(function (l) { return l.id === lesson.id; });
    var nextLesson = LESSONS[curIndex + 1] || null;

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

    var relPuzzles = (lesson.featuredPuzzleIds || []).map(function (pid) { return getPuzzle(pid); }).filter(Boolean);
    var relBtnHtml = relPuzzles.map(function (p) {
      return '<button class="btn btn-secondary btn-sm" data-goto-puzzle="' + p.id + '">🧩 ' + esc(p.id) + ' ' + esc(p.title) + '</button>';
    }).join('');

    return '<div class="split-layout">'
      + '<aside class="sidebar-list">' + sideHtml + '</aside>'
      + '<section class="card">'
      + '  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">'
      + '    <div><span class="tag tag-blue">' + esc(lesson.badge) + '</span> <span class="tag tag-purple">' + esc(lesson.category) + '</span></div>'
      + '    <div style="display:flex;gap:8px;flex-wrap:wrap;">'
      + '      <button class="btn ' + (isDone ? 'btn-success' : 'btn-primary') + ' btn-sm" data-act="markLessonDone">' + (isDone ? '✅ 已学会本招' : '✓ 标记已学会') + '</button>'
      + (nextLesson ? '      <button class="btn btn-secondary btn-sm" data-select-lesson="' + nextLesson.id + '">下一招：' + esc(nextLesson.shortTitle) + ' →</button>' : '')
      + '    </div>'
      + '  </div>'
      + '  <h2 style="margin:8px 0 10px;font-size:21px;">' + esc(lesson.title) + '</h2>'
      + '  <div class="lesson-story-box">'
      + '    <div class="lesson-stage-tag stage-story">① ' + esc(lesson.storyProblem.scene) + '</div>'
      + '    <p class="lesson-story-text">' + esc(lesson.storyProblem.text) + '</p>'
      + '  </div>'
      + '  <div class="lesson-model-box">'
      + '    <div class="lesson-stage-tag stage-model">② 怎么把这个问题抽象出来？（核心建模思路）</div>'
      + '    <p class="lesson-model-text">' + esc(lesson.modelingIdea) + '</p>'
      + '  </div>'
      + '  <div class="lesson-stage-tag stage-demo" style="margin-top:14px;">③ 动手看图：把规律直接“演”出来</div>'
      + '  <div class="step-tabs">' + stepTabsHtml + '</div>'
      + '  <p style="margin:6px 0 8px;font-size:14px;font-weight:600;color:var(--brand-blue-dark);">▶ ' + esc(step.desc) + '</p>'
      + '  <div id="lessonSimMount"></div>'
      + '  <div class="lesson-stage-tag stage-summary" style="margin-top:16px;">④ 看懂图了！提炼必背口诀 & 双视角对比</div>'
      + '  <p style="margin:6px 0;color:var(--ink-secondary);font-size:14px;"><b>核心结论：</b>' + esc(lesson.summary) + '</p>'
      + '  <div class="mantra-box">💡 必背口诀：' + esc(lesson.mantra) + '</div>'
      + '  <div class="compare-grid">'
      + '    <div class="compare-box compare-olympiad"><h4>🥋 小奥经典巧算视角</h4>' + esc(lesson.thinkingCompare.olympiad) + '</div>'
      + '    <div class="compare-box compare-equation"><h4>🧮 分步直觉 / 校验视角</h4>' + esc(lesson.thinkingCompare.equation) + '\n\n<b>📌 选法建议：</b>' + esc(lesson.thinkingCompare.verdict) + '</div>'
      + '  </div>'
      + (st.parentMode ? '<div class="parent-box"><b>👨‍👩‍👧 家长 10 秒陪讲话术：</b>' + esc(lesson.parentScript) + '</div>' : '')
      + '  <div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-light);">'
      + '    <div style="font-size:13px;font-weight:700;margin-bottom:8px;">🎯 趁热打铁 · 刷本招配套真题：</div>'
      + '    <div style="display:flex;gap:8px;flex-wrap:wrap;">' + relBtnHtml + '</div>'
      + '  </div>'
      + '</section>'
      + '</div>';
  }

  /* ==================== 视图 3：自由计数实验室 ==================== */
  function renderLab() {
    var presetHtml = LAB_PRESETS.map(function (pr, i) {
      return '<button class="filter-chip" data-lab-preset="' + i + '">' + esc(pr.label) + '</button>';
    }).join('');

    var modeTabs = [
      { id: 'lex', label: '🔢 字典序锁位器' },
      { id: 'geo', label: '📐 平行线画板' },
      { id: 'slot', label: '⚖️ A vs C 槽位器' },
      { id: 'zero_repeat', label: '0️⃣ 含0重复组数器' },
      { id: 'drawer', label: '🎨 颜色数字抽屉' }
    ].map(function (m) {
      return '<button class="step-tab ' + (appState.labMode === m.id ? 'active' : '') + '" data-lab-switch="' + m.id + '">' + m.label + '</button>';
    }).join('');

    var controlsHtml = '';
    if (appState.labMode === 'slot') {
      controlsHtml = '<div class="lab-controls-grid">'
        + '<div class="lab-field"><label>总元素个数 n (2~12)</label><input type="number" id="labSlotN" min="2" max="12" value="' + appState.labSlot.n + '"></div>'
        + '<div class="lab-field"><label>选取个数 m (1~n)</label><input type="number" id="labSlotM" min="1" max="12" value="' + appState.labSlot.m + '"></div>'
        + '</div><button class="btn btn-primary btn-sm" id="btnApplyLab">🚀 实时对比 A(n,m) 与 C(n,m)</button>';
    } else if (appState.labMode === 'geo') {
      controlsHtml = '<div class="lab-controls-grid">'
        + '<div class="lab-field"><label>上直线点数 (2~10)</label><input type="number" id="labGeoTop" min="2" max="10" value="' + appState.labGeo.topN + '"></div>'
        + '<div class="lab-field"><label>下直线点数 (2~10)</label><input type="number" id="labGeoBot" min="2" max="10" value="' + appState.labGeo.botN + '"></div>'
        + '</div><button class="btn btn-primary btn-sm" id="btnApplyLab">🚀 更新平行线点阵</button>';
    } else if (appState.labMode === 'lex') {
      controlsHtml = '<div class="lab-controls-grid">'
        + '<div class="lab-field"><label>数字池范围</label><select id="labLexZero"><option value="1" ' + (appState.labLex.hasZero ? 'selected' : '') + '>含 0（0 ~ 最大数字）</option><option value="0" ' + (!appState.labLex.hasZero ? 'selected' : '') + '>不含 0（1 ~ 最大数字）</option></select></div>'
        + '<div class="lab-field"><label>最大数字 (4~9)</label><input type="number" id="labLexMax" min="4" max="9" value="' + appState.labLex.maxDigit + '"></div>'
        + '<div class="lab-field"><label>无重复目标数字（如 5687）</label><input type="text" id="labLexTarget" value="' + esc(appState.labLex.target) + '"></div>'
        + '</div><button class="btn btn-primary btn-sm" id="btnApplyLab">🚀 逐位锁定并算排名</button>';
    } else if (appState.labMode === 'zero_repeat') {
      controlsHtml = '<div class="lab-controls-grid">'
        + '<div class="lab-field"><label>0 的个数 (0~5)</label><input type="number" id="labZ0" min="0" max="5" value="' + appState.labZero.c0 + '"></div>'
        + '<div class="lab-field"><label>1 的个数 (1~4)</label><input type="number" id="labZ1" min="1" max="4" value="' + appState.labZero.c1 + '"></div>'
        + '<div class="lab-field"><label>2 的个数 (0~4)</label><input type="number" id="labZ2" min="0" max="4" value="' + appState.labZero.c2 + '"></div>'
        + '<div class="lab-field"><label>3 的个数 (0~4)</label><input type="number" id="labZ3" min="0" max="4" value="' + appState.labZero.c3 + '"></div>'
        + '</div><button class="btn btn-primary btn-sm" id="btnApplyLab">🚀 计算含 0 重复组数</button>';
    } else if (appState.labMode === 'drawer') {
      controlsHtml = '<div class="lab-controls-grid">'
        + '<div class="lab-field"><label>颜色种数 k（数字为 k+1 种，2~6）</label><input type="number" id="labDrawerK" min="2" max="6" value="' + appState.labDrawer.colors + '"></div>'
        + '</div><button class="btn btn-primary btn-sm" id="btnApplyLab">🚀 拆解 2+1+…+1 结构</button>';
    }

    return '<section class="card">'
      + '<h2 style="margin:0 0 6px;font-size:20px;">🧪 排列组合自由计数实验室</h2>'
      + '<p style="margin:0 0 12px;font-size:13.5px;color:var(--ink-secondary);">把作业题、高思题或自己编的题目放进实验室调参验证，亲眼看见每一个数字是怎么算出来的！</p>'
      + '<div class="preset-row"><span style="font-size:13px;font-weight:700;align-self:center;">✨ 一键加载作业/高思经典题：</span>' + presetHtml + '</div>'
      + '<div class="step-tabs">' + modeTabs + '</div>'
      + controlsHtml
      + '<div id="labSimMount" style="margin-top:12px;"></div>'
      + '</section>';
  }

  /* ==================== 视图 4：真题演练场 ==================== */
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

    var placeholder = puzzle.answerType === 'ordered_nums'
      ? '依次输入各问数字，用空格或逗号隔开'
      : ('输入答案' + (puzzle.unit ? ('（单位：' + puzzle.unit + '）') : ''));

    var solHtml = appState.showSolution ? (
      '<div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border-light);">'
      + '  <div style="font-weight:800;color:var(--brand-green);margin-bottom:8px;">✅ 参考答案：' + esc(puzzle.answer) + (puzzle.unit ? (' ' + esc(puzzle.unit)) : '') + '</div>'
      + '  <div class="compare-grid">'
      + '    <div class="compare-box compare-olympiad"><h4>🥋 小奥经典解法</h4>' + esc(puzzle.solutionOlympiad) + '</div>'
      + '    <div class="compare-box compare-equation"><h4>🧮 另一视角 / 校验思路</h4>' + esc(puzzle.solutionAlt) + '</div>'
      + '  </div>'
      + '</div>'
    ) : '';

    var resultBanner = '';
    if (appState.lastCheckResult) {
      if (appState.lastCheckResult.correct) {
        resultBanner = '<div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:var(--bg-green-soft);color:var(--brand-green);font-weight:700;">🎉 回答正确！获得 ' + '⭐'.repeat(appState.lastCheckResult.stars) + ' ！建议顺手对比下方的两种思路哦！</div>';
      } else {
        resultBanner = '<div style="margin-top:10px;padding:10px 14px;border-radius:10px;background:var(--bg-coral-soft);color:var(--brand-coral);font-weight:700;">🤔 还差一点点！已自动收入错题本，可以先点“提示”或“打开互动图解”再试一次。</div>';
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
      + '    <button class="btn btn-secondary" id="btnTogglePracticeSim">' + (appState.showSimInPractice ? '🙈 收起互动图解' : '🎬 打开互动图解') + '</button>'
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
          + '<input type="text" class="answer-input" style="max-width:340px;" data-exam-input="' + pid + '" value="' + esc(val) + '" placeholder="输入答案' + (p.unit ? ('（' + p.unit + '）') : '') + '">'
          + '</div>';
      }).join('');

      return '<section class="card">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">'
        + '  <div><h2 style="margin:0;font-size:20px;">' + esc(ex.title) + '</h2><p style="margin:2px 0 0;font-size:13px;color:var(--ink-muted);">共 ' + ex.puzzleIds.length + ' 题 · 交卷前别忘执行“交卷三查法”！</p></div>'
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
        + '<h3 style="margin:16px 0 6px;font-size:15px;">📊 分模块能力诊断</h3>'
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
        + '    <button class="btn btn-primary btn-sm" data-goto-puzzle="' + p.id + '">🔄 重新挑战 & 看图解</button>'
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
      + '<h3>2. 必背核心公式与速查表</h3>'
      + '<table class="cheat-table"><thead><tr><th>模型</th><th>核心公式</th><th>口诀提示</th></tr></thead><tbody>' + fRows + '</tbody></table>'
      + '<h3>3. 考场防丢分 · 交卷三查法</h3>'
      + '<table class="cheat-table"><thead><tr><th>检查步骤</th><th>具体动作与避坑实例</th></tr></thead><tbody>' + wRows + '</tbody></table>';
  }

  /* ==================== 主渲染与可视化挂载 ==================== */
  function renderApp() {
    if (CombView) CombView.destroyAll();
    updateNavUI();
    var main = document.getElementById('mainContent');
    if (!main) return;

    if (appState.page === 'home') main.innerHTML = renderHome();
    else if (appState.page === 'lessons') main.innerHTML = renderLessons();
    else if (appState.page === 'lab') main.innerHTML = renderLab();
    else if (appState.page === 'practice') main.innerHTML = renderPractice();
    else if (appState.page === 'exam') main.innerHTML = renderExam();
    else if (appState.page === 'review') main.innerHTML = renderReview();

    if (appState.page === 'lessons') {
      var ls = getLesson(appState.lessonId);
      var sp = ls.steps[Math.max(0, Math.min(ls.steps.length - 1, appState.lessonStep))];
      if (sp && sp.view) mountVisual(document.getElementById('lessonSimMount'), sp.view);
    } else if (appState.page === 'lab') {
      var lMount = document.getElementById('labSimMount');
      if (appState.labMode === 'slot') {
        mountVisual(lMount, { type: 'slot', n: appState.labSlot.n, m: appState.labSlot.m });
      } else if (appState.labMode === 'geo') {
        mountVisual(lMount, { type: 'geo', topN: appState.labGeo.topN, botN: appState.labGeo.botN });
      } else if (appState.labMode === 'lex') {
        var startD = appState.labLex.hasZero ? 0 : 1;
        var pool = [];
        for (var d = startD; d <= appState.labLex.maxDigit; d++) pool.push(d);
        mountVisual(lMount, { type: 'lex', pool: pool, target: appState.labLex.target, highlightStep: 0 });
      } else if (appState.labMode === 'zero_repeat') {
        mountVisual(lMount, {
          type: 'zero_repeat',
          counts: { '0': appState.labZero.c0, '1': appState.labZero.c1, '2': appState.labZero.c2, '3': appState.labZero.c3 }
        });
      } else if (appState.labMode === 'drawer') {
        mountVisual(lMount, { type: 'drawer', colors: appState.labDrawer.colors });
      }
    } else if (appState.page === 'practice' && appState.showSimInPractice) {
      var p = getPuzzle(appState.puzzleId);
      if (p && p.view) mountVisual(document.getElementById('practiceSimMount'), p.view);
    }
  }

  function finishExam() {
    stopExamTimer();
    if (!appState.activeExam) return;
    var res = Engine.gradeExam(appState.activeExam, appState.examAnswers, PUZZLES);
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
    document.getElementById('btnPrintCheat').onclick = function () { window.print(); };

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

    // 全屏沉浸模式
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
        el.requestFullscreen().catch(function () {});
      }
      showToast('已进入全屏模式：鼠标移至顶部呼出导航栏', 'info');
    }
    function exitFullscreen() {
      applyFullscreenUI(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    }
    if (btnFs) btnFs.onclick = function () { document.body.classList.contains('is-fullscreen') ? exitFullscreen() : enterFullscreen(); };
    if (btnExitFsFloat) btnExitFsFloat.onclick = exitFullscreen;
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && document.body.classList.contains('is-fullscreen')) applyFullscreenUI(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('is-fullscreen')) exitFullscreen();
    });
    function showPeekNav() {
      if (!document.body.classList.contains('is-fullscreen')) return;
      if (fsPeekTimer) { clearTimeout(fsPeekTimer); fsPeekTimer = null; }
      document.body.classList.add('fs-nav-peek');
    }
    function scheduleHidePeekNav() {
      if (!document.body.classList.contains('is-fullscreen')) return;
      if (fsPeekTimer) clearTimeout(fsPeekTimer);
      fsPeekTimer = setTimeout(function () { document.body.classList.remove('fs-nav-peek'); }, 280);
    }
    if (fsHoverZone) fsHoverZone.addEventListener('mouseenter', showPeekNav);
    if (topNavEl) {
      topNavEl.addEventListener('mouseenter', showPeekNav);
      topNavEl.addEventListener('mouseleave', scheduleHidePeekNav);
    }

    // 主内容区事件委托
    var main = document.getElementById('mainContent');
    main.addEventListener('click', function (e) {
      var t = e.target;

      var navEl = t.closest('[data-nav]');
      if (navEl) { appState.page = navEl.getAttribute('data-nav'); renderApp(); return; }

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
          showToast('已展示全部提示，可以打开互动图解或查看解析', 'info');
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
          if (pr.mode === 'slot') appState.labSlot = Object.assign({}, pr.cfg);
          else if (pr.mode === 'geo') appState.labGeo = Object.assign({}, pr.cfg);
          else if (pr.mode === 'lex') appState.labLex = Object.assign({}, pr.cfg);
          else if (pr.mode === 'zero_repeat') appState.labZero = Object.assign({}, pr.cfg);
          else if (pr.mode === 'drawer') appState.labDrawer = Object.assign({}, pr.cfg);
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
        if (appState.labMode === 'slot') {
          var nVal = Math.max(2, Math.min(12, Number(document.getElementById('labSlotN').value) || 5));
          var mVal = Math.max(1, Math.min(nVal, Number(document.getElementById('labSlotM').value) || 3));
          appState.labSlot = { n: nVal, m: mVal };
        } else if (appState.labMode === 'geo') {
          appState.labGeo = {
            topN: Math.max(2, Math.min(10, Number(document.getElementById('labGeoTop').value) || 7)),
            botN: Math.max(2, Math.min(10, Number(document.getElementById('labGeoBot').value) || 5))
          };
        } else if (appState.labMode === 'lex') {
          var hasZero = document.getElementById('labLexZero').value === '1';
          var maxD = Math.max(4, Math.min(9, Number(document.getElementById('labLexMax').value) || 9));
          var tgt = String(document.getElementById('labLexTarget').value || '5687').replace(/\D/g, '');
          var uniqChars = tgt.split('').filter(function (c, i, arr) { return arr.indexOf(c) === i; });
          var minD = hasZero ? 0 : 1;
          var validTgt = tgt.length >= 2 && uniqChars.length === tgt.length && tgt[0] !== '0'
            && uniqChars.every(function (c) { var d = Number(c); return d >= minD && d <= maxD; });
          if (!validTgt) {
            showToast('请输入各位数字互不相同、首位不为 0 且在范围内的数字！', 'error');
            return;
          }
          appState.labLex = { hasZero: hasZero, maxDigit: maxD, target: tgt };
        } else if (appState.labMode === 'zero_repeat') {
          appState.labZero = {
            c0: Math.max(0, Math.min(5, Number(document.getElementById('labZ0').value) || 0)),
            c1: Math.max(1, Math.min(4, Number(document.getElementById('labZ1').value) || 1)),
            c2: Math.max(0, Math.min(4, Number(document.getElementById('labZ2').value) || 0)),
            c3: Math.max(0, Math.min(4, Number(document.getElementById('labZ3').value) || 0))
          };
        } else if (appState.labMode === 'drawer') {
          appState.labDrawer = { colors: Math.max(2, Math.min(6, Number(document.getElementById('labDrawerK').value) || 4)) };
        }
        renderApp();
        return;
      }

      // 测验交互
      var startEx = t.closest('[data-start-exam]');
      if (startEx) {
        var exObj = EXAMS.find(function (x) { return x.id === startEx.getAttribute('data-start-exam'); });
        if (exObj) {
          stopExamTimer();
          appState.activeExam = exObj;
          appState.examAnswers = {};
          appState.examResult = null;
          appState.examRemainSec = exObj.durationMin * 60;
          appState.examTimerId = setInterval(function () {
            appState.examRemainSec--;
            var badge = document.getElementById('examTimerBadge');
            if (badge) {
              var mm = Math.floor(Math.max(0, appState.examRemainSec) / 60);
              var ss = Math.max(0, appState.examRemainSec) % 60;
              badge.textContent = '⏱ ' + mm + ':' + (ss < 10 ? ('0' + ss) : ss);
            }
            if (appState.examRemainSec <= 0) finishExam();
          }, 1000);
          renderApp();
        }
        return;
      }

      if (t.id === 'btnFinishExam') {
        showConfirm('确认交卷', '已经执行完“交卷三查法”了吗？确定现在提交并评分？', finishExam);
        return;
      }

      if (t.id === 'btnCancelExam') {
        showConfirm('退出测验', '退出后本次作答将不会保存，确定退出吗？', function () {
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
        showToast('已从错题本移出', 'success');
        renderApp();
        return;
      }
    });

    main.addEventListener('input', function (e) {
      var pid = e.target && e.target.getAttribute && e.target.getAttribute('data-exam-input');
      if (pid) appState.examAnswers[pid] = e.target.value;
    });

    main.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'practiceAnswerInput') {
        var btn = document.getElementById('btnSubmitAnswer');
        if (btn) btn.click();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindGlobalEvents();
    renderApp();
  });
})(typeof window !== 'undefined' ? window : globalThis);
