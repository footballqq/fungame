/**
 * C++ Typing Tutor - 主应用控制器
 * 协调首页、关卡列表、训练页、我的进步页、语法小百科与本地数据持久化
 */
(function (root) {
  'use strict';

  const CppTyping = root.CppTyping || {};
  const KeyboardMap = CppTyping.KeyboardMap;
  const SyntaxTips = CppTyping.SyntaxTips;
  const LessonsData = CppTyping.LessonsData;
  const TypingEngine = CppTyping.TypingEngine;
  const Storage = CppTyping.Storage;
  const AudioFX = CppTyping.AudioFX;
  const KeyboardView = CppTyping.KeyboardView;
  const DemoAnimator = CppTyping.DemoAnimator;

  const state = {
    view: 'home', // 'home' | 'lessons' | 'trainer' | 'progress'
    selectedMode: 'basics',
    currentLesson: null,
    session: null,
    timerId: null,
    data: null,
    virtualKeyboard: null,
    demoPlayer: null,
    toastTimer: null
  };

  const dom = {};

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    if (m === 0) return `${r} 秒`;
    return `${m} 分 ${String(r).padStart(2, '0')} 秒`;
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function showToast(msg) {
    if (!dom.toast) return;
    dom.toast.textContent = msg;
    dom.toast.classList.remove('hidden');
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      dom.toast.classList.add('hidden');
    }, 2600);
  }

  function switchView(viewName) {
    if (state.view === 'trainer' && viewName !== 'trainer') {
      stopTimer();
    }
    state.view = viewName;
    dom.viewHome.classList.toggle('hidden', viewName !== 'home');
    dom.viewLessons.classList.toggle('hidden', viewName !== 'lessons');
    dom.viewTrainer.classList.toggle('hidden', viewName !== 'trainer');
    dom.viewProgress.classList.toggle('hidden', viewName !== 'progress');
    if (dom.viewGuide) {
      dom.viewGuide.classList.toggle('hidden', viewName !== 'guide');
    }

    if (viewName === 'home') renderHome();
    if (viewName === 'lessons') renderLessonList();
    if (viewName === 'progress') renderProgress();
  }

  // ==================== 首页渲染 ====================
  function renderHome() {
    state.data = Storage.loadData();
    const todayKey = Storage.getTodayKey();
    const todaySec = state.data.dailyPracticeSec[todayKey] || 0;
    const levelInfo = Storage.computeLevel(state.data);
    const lastRecord = state.data.history[0] || null;
    const completedCount = Object.keys(state.data.completedLessons).length;
    const totalLessons = LessonsData.LESSONS.length;

    dom.homeLevelName.textContent = `Lv.${levelInfo.level} ${levelInfo.name}`;
    dom.homeLevelTip.textContent = levelInfo.nextTip;
    dom.homeTodayTime.textContent = formatDuration(todaySec);
    dom.homeLastAcc.textContent = lastRecord ? `${lastRecord.accuracy}%` : '未开始';
    dom.homeCompletedCount.textContent = `${completedCount} / ${totalLessons}`;

    // 渲染四大核心模式卡片
    dom.modeGrid.innerHTML = '';
    LessonsData.MODES.forEach((mode) => {
      const modeLessons = LessonsData.getLessonsByMode(mode.id);
      const doneInMode = modeLessons.filter((l) => Boolean(state.data.completedLessons[l.id])).length;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mode-card';
      card.innerHTML =
        '<div class="mode-card-top">' +
        '  <div class="mode-icon-wrap">' +
        `    <span class="mode-icon" style="color:${mode.accent}">${mode.icon}</span>` +
        `    <h3 class="mode-name">${escapeHtml(mode.name)}</h3>` +
        '  </div>' +
        `  <span class="badge ${mode.id === 'symbols' ? 'badge-purple' : ''}">${escapeHtml(mode.badge)}</span>` +
        '</div>' +
        `<p class="mode-desc">${escapeHtml(mode.description)}</p>` +
        '<div class="mode-footer">' +
        `  <span>已完成 ${doneInMode} / ${modeLessons.length} 关</span>` +
        '  <span style="color:var(--primary);font-weight:700;">进入练习 →</span>' +
        '</div>';

      card.addEventListener('click', () => {
        state.selectedMode = mode.id;
        switchView('lessons');
      });
      dom.modeGrid.appendChild(card);
    });

    // 渲染“跟着 C++ 课程走”快捷入口
    dom.coursePills.innerHTML = '';
    LessonsData.COURSES.forEach((course) => {
      const doneAll = course.lessonIds.every((id) => Boolean(state.data.completedLessons[id]));
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `course-pill ${doneAll ? 'is-done' : ''}`;
      btn.textContent = `${doneAll ? '✓ ' : ''}${course.title}`;
      btn.addEventListener('click', () => {
        // 优先进入该课程下尚未完成的第一关，否则进入第一关
        const targetId = course.lessonIds.find((id) => !state.data.completedLessons[id]) || course.lessonIds[0];
        const lesson = LessonsData.getLessonById(targetId);
        if (lesson) startLesson(lesson);
      });
      dom.coursePills.appendChild(btn);
    });

    // 存储可用性提醒
    if (!Storage.isLocalStorageAvailable()) {
      dom.storageWarning.classList.remove('hidden');
    }
  }

  // ==================== 关卡列表渲染 ====================
  function renderLessonList() {
    state.data = Storage.loadData();
    const mode = LessonsData.getModeById(state.selectedMode);
    if (!mode) return;

    dom.lessonsModeTitle.textContent = `${mode.icon} ${mode.name}`;
    dom.lessonsModeDesc.textContent = mode.description;

    const lessons = LessonsData.getLessonsByMode(mode.id);
    dom.lessonList.innerHTML = '';

    lessons.forEach((lesson) => {
      const rec = state.data.completedLessons[lesson.id];
      const item = document.createElement('div');
      item.className = 'lesson-item';
      item.innerHTML =
        '<div class="lesson-item-head">' +
        `  <span class="lesson-stage">${escapeHtml(lesson.stage)}</span>` +
        '  <div style="display:flex;gap:6px;align-items:center;">' +
        (lesson.demoId ? '<span class="badge badge-purple">🎬 含动画演示</span>' : '') +
        (rec
          ? `<span class="badge badge-done">最高 ${rec.bestAccuracy}% · 练过 ${rec.count} 次</span>`
          : '<span class="badge">待练习</span>') +
        '  </div>' +
        '</div>' +
        `<h4 class="lesson-title">${escapeHtml(lesson.title)}</h4>` +
        `<p class="lesson-subtitle">${escapeHtml(lesson.subtitle)}</p>` +
        `<div class="lesson-preview">${escapeHtml(lesson.text)}</div>`;

      item.addEventListener('click', () => startLesson(lesson));
      dom.lessonList.appendChild(item);
    });
  }

  // ==================== 训练页面逻辑 ====================
  function startLesson(lesson) {
    state.currentLesson = lesson;
    state.selectedMode = lesson.mode;
    state.data = Storage.loadData();

    const hintLevel = state.data.settings.hintLevel || 'full';
    state.session = new TypingEngine.TypingSession(lesson.text, { hintLevel });

    const mode = LessonsData.getModeById(lesson.mode);
    dom.trainerModeBadge.textContent = mode ? mode.name : '专项练习';
    dom.trainerLessonTitle.textContent = lesson.title;
    dom.trainerLessonSummary.textContent = lesson.summary || lesson.subtitle;
    dom.targetTextBox.classList.toggle('is-code-mode', lesson.mode === 'code' || lesson.mode === 'challenge');

    dom.imeWarning.classList.add('hidden');
    dom.btnPause.textContent = '暂停';
    dom.typingStage.classList.remove('is-paused');

    if (state.virtualKeyboard) {
      state.virtualKeyboard.setHintLevel(hintLevel);
    }

    switchView('trainer');
    renderTypingText();
    updateTrainerStats();
    updateSyntaxTipCard();
    updateKeyboardHighlight();
    setFeedback('normal', '请切换到英文输入法（ABC），直接敲击键盘开始练习。');
    startTimer();
  }

  function startTimer() {
    stopTimer();
    state.timerId = setInterval(() => {
      if (state.view === 'trainer' && state.session && !state.session.isPaused && !state.session.isFinished) {
        updateTrainerStats();
      }
    }, 500);
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function renderTypingText() {
    const sess = state.session;
    if (!sess) return;
    const text = sess.text;
    const parts = [];

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      let cls = 'ch';
      if (i < sess.cursor) {
        cls += sess.hadErrorAt[i] ? ' done done-corrected' : ' done';
      } else if (i === sess.cursor) {
        cls += sess.currentHasError ? ' current error' : ' current';
      }

      if (ch === '\n') {
        parts.push(`<span class="${cls}"><span class="ch-newline">↵</span></span>\n`);
      } else {
        parts.push(`<span class="${cls}">${escapeHtml(ch)}</span>`);
      }
    }

    dom.targetTextBox.innerHTML = parts.join('');
  }

  function updateTrainerStats() {
    const sess = state.session;
    if (!sess) return;
    const stats = sess.getStats();

    dom.statProgress.textContent = `${stats.completedChars}/${stats.totalChars}`;
    dom.progressFill.style.width = `${stats.progress}%`;
    dom.statAccuracy.textContent = `${stats.accuracy}%`;
    dom.statCps.textContent = `${stats.cps}/秒`;
    dom.statCpm.textContent = `${stats.cpm}`;
    dom.statTimer.textContent = formatClock(stats.elapsedSec);
  }

  function updateKeyboardHighlight() {
    if (!state.virtualKeyboard || !state.session) return;
    const expected = state.session.getExpectedChar();
    state.virtualKeyboard.highlightChar(expected);
  }

  function updateSyntaxTipCard() {
    const show = state.data && state.data.settings.showSyntaxTip !== false;
    dom.btnToggleSyntax.textContent = show ? '语法百科：开' : '语法百科：关';

    if (!show || !state.session || !state.currentLesson) {
      dom.syntaxTipCard.classList.add('hidden');
      return;
    }

    const tip = SyntaxTips.resolveTipForContext(
      state.session.text,
      state.session.cursor,
      state.currentLesson.tipKey
    );

    if (!tip) {
      dom.syntaxTipCard.classList.add('hidden');
      return;
    }

    dom.syntaxTipCard.classList.remove('hidden');
    dom.syntaxTipTitle.textContent = tip.title;
    dom.syntaxTipCategory.textContent = tip.category;
    dom.syntaxTipSummary.textContent = `${tip.summary} ${tip.howItWorks}`;
    dom.syntaxTipExample.textContent = `例子：${tip.example}`;
  }

  function setFeedback(type, message) {
    dom.feedbackStrip.className = 'feedback-strip';
    if (type === 'error') dom.feedbackStrip.classList.add('is-error');
    if (type === 'good') dom.feedbackStrip.classList.add('is-good');
    dom.feedbackStrip.textContent = message;
  }

  function isChineseOrFullwidth(key) {
    if (!key || key.length !== 1) return false;
    const code = key.charCodeAt(0);
    // 中文汉字或全角标点区间
    return (code >= 0x4e00 && code <= 0x9fff) || (code >= 0xff01 && code <= 0xff5e) || code === 0x3000 || code === 0x3002;
  }

  function handleGlobalKeyDown(e) {
    if (state.view !== 'trainer' || !state.session) return;
    if (!dom.resultModal.classList.contains('hidden') || !dom.confirmModal.classList.contains('hidden')) return;

    // 放行浏览器/系统组合快捷键（Cmd/Ctrl/Alt）
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    // 单独按下 Shift / CapsLock / 功能键不作为打字尝试，只给按键视觉反馈
    if (e.key === 'Shift' || e.key === 'CapsLock') {
      if (state.virtualKeyboard) state.virtualKeyboard.flashPhysicalKey(e.code, false);
      return;
    }

    // 输入法合成中或全角中文标点拦截，友好提示切换英文 ABC 输入法
    if (e.isComposing || e.key === 'Process' || e.keyCode === 229 || isChineseOrFullwidth(e.key)) {
      dom.imeWarning.classList.remove('hidden');
      setFeedback('error', '检测到中文输入法或全角符号，请先切换到「英文 ABC」输入法再继续！');
      return;
    }

    // 防止训练期间空格滚屏、Tab 失焦、斜杠/单引号触发浏览器快查
    if ([' ', 'Tab', 'Backspace', 'Enter', '/', "'"].includes(e.key)) {
      e.preventDefault();
    }

    if (state.session.isPaused) {
      showToast('练习已暂停，点击「继续」恢复输入');
      return;
    }

    const res = state.session.handleKey(e.key);
    if (res.action === 'ignored') return;

    dom.imeWarning.classList.add('hidden');

    if (res.action === 'correct') {
      AudioFX.playCorrect();
      if (state.virtualKeyboard) state.virtualKeyboard.flashPhysicalKey(e.code, false);
      const nextCh = state.session.getExpectedChar();
      if (nextCh !== null) {
        const g = KeyboardMap.getGuidance(nextCh);
        setFeedback('good', `很好！下一个：${g.comboText}`);
      }
    } else if (res.action === 'wrong') {
      AudioFX.playError();
      if (state.virtualKeyboard) state.virtualKeyboard.flashPhysicalKey(e.code, true);
      const hint = res.guidance ? res.guidance.errorHint : '按错啦，请看虚拟键盘高亮再试一次。';
      setFeedback('error', `按成了「${KeyboardMap.formatDisplayChar(res.actual)}」——${hint}`);
    } else if (res.action === 'backspace' || res.action === 'cleared_error') {
      if (state.virtualKeyboard) state.virtualKeyboard.flashPhysicalKey(e.code, false);
      setFeedback('normal', '已退格，放慢节奏重新敲击这个字符。');
    }

    renderTypingText();
    updateTrainerStats();
    updateKeyboardHighlight();
    updateSyntaxTipCard();

    if (res.finished) {
      onSessionFinished(res.stats);
    }
  }

  function onSessionFinished(stats) {
    stopTimer();
    AudioFX.playComplete();

    const saved = Storage.recordSession(state.currentLesson, stats);
    state.data = saved.data;

    dom.resultBadge.textContent = stats.evaluation.badge;
    dom.resultMessage.textContent = stats.evaluation.message;
    dom.resAccuracy.textContent = `${stats.accuracy}%`;
    dom.resCps.textContent = `${stats.cps}/秒`;
    dom.resCpm.textContent = `${stats.cpm}`;
    dom.resTime.textContent = formatDuration(stats.elapsedSec);

    // 若当前关卡配置了算法运行效果演示，自动在弹窗里播放动画
    const demoId = state.currentLesson && state.currentLesson.demoId;
    const demoMeta = demoId && DemoAnimator ? DemoAnimator.getDemoMeta(demoId) : null;
    if (demoMeta && state.demoPlayer) {
      dom.resultModalCard.classList.add('has-demo');
      dom.resultDemoPanel.classList.remove('hidden');
      dom.resultDemoTitle.textContent = demoMeta.title;
      state.demoPlayer.play(demoId);
    } else {
      dom.resultModalCard.classList.remove('has-demo');
      dom.resultDemoPanel.classList.add('hidden');
      if (state.demoPlayer) state.demoPlayer.stop();
    }

    // 符号准确率与进步对比
    const extras = [];
    if (stats.symbolAccuracy !== null) {
      extras.push(`C++ 符号准确率：${stats.symbolAccuracy}%`);
    }
    if (saved.accuracyDelta !== null) {
      if (saved.accuracyDelta > 0) extras.push(`比上次进步了 +${saved.accuracyDelta}%`);
      else if (saved.accuracyDelta === 0) extras.push('与上次保持同样稳定');
      else extras.push(`比上次略低 ${saved.accuracyDelta}%，放慢一点会更稳`);
    }
    if (stats.topErrors.length > 0) {
      const errStr = stats.topErrors
        .slice(0, 3)
        .map((e) => `${KeyboardMap.formatDisplayChar(e.char)}(错${e.count}次)`)
        .join('、');
      extras.push(`最易出错：${errStr}`);
    } else {
      extras.push('零失误完美通关！');
    }
    dom.resultExtra.textContent = extras.join('  |  ');

    const nextLesson = LessonsData.getNextLesson(state.currentLesson.id);
    dom.btnResultNext.classList.toggle('hidden', !nextLesson);
    dom.resultModal.classList.remove('hidden');
  }

  // ==================== 我的进步页渲染 ====================
  function renderProgress() {
    state.data = Storage.loadData();
    const weakList = Storage.getWeakKeyList(state.data, 8);
    const blindRate = Storage.getBlindRate(state.data);

    dom.progTotalTime.textContent = formatDuration(state.data.totalPracticeSec);
    dom.progSessionsCount.textContent = `${state.data.history.length} 次`;
    dom.progBlindRate.textContent = `${blindRate}%`;

    // 薄弱键位表
    if (weakList.length === 0) {
      dom.weakKeysBody.innerHTML = '<tr><td colspan="3" style="color:var(--text-muted);text-align:center;">还没有错误记录，完成几次练习后这里会自动分析薄弱键位。</td></tr>';
      dom.btnPracticeWeak.disabled = false;
    } else {
      dom.weakKeysBody.innerHTML = weakList
        .map((item) => {
          const disp = escapeHtml(KeyboardMap.formatDisplayChar(item.char));
          const advice = escapeHtml(KeyboardMap.getWeakKeyAdvice(item.char));
          return `<tr><td><span class="key-chip">${disp}</span></td><td>${item.count} 次</td><td>${advice}</td></tr>`;
        })
        .join('');
    }

    // 课程进度列表
    dom.courseProgressList.innerHTML = LessonsData.COURSES.map((course) => {
      const done = course.lessonIds.filter((id) => Boolean(state.data.completedLessons[id])).length;
      const total = course.lessonIds.length;
      const allDone = done === total;
      return (
        `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-light);">` +
        `<span>${allDone ? '✅' : '⬜'} ${escapeHtml(course.title)}</span>` +
        `<span class="badge ${allDone ? 'badge-done' : ''}">${done}/${total}</span>` +
        '</div>'
      );
    }).join('');

    // 最近练习历史
    const recent = state.data.history.slice(0, 12);
    if (recent.length === 0) {
      dom.historyBody.innerHTML = '<tr><td colspan="5" style="color:var(--text-muted);text-align:center;">暂无练习记录，快去完成第一关吧！</td></tr>';
    } else {
      const hintLabels = { full: '完整提示', simple: '简化提示', blind: '盲打' };
      dom.historyBody.innerHTML = recent
        .map((h) => {
          return (
            '<tr>' +
            `<td>${escapeHtml(h.title)}</td>` +
            `<td style="font-weight:700;color:${h.accuracy >= 95 ? 'var(--success)' : 'var(--text-main)'};">${h.accuracy}%</td>` +
            `<td>${h.cpm}</td>` +
            `<td>${hintLabels[h.hintLevel] || '完整提示'}</td>` +
            `<td>${escapeHtml(h.date)}</td>` +
            '</tr>'
          );
        })
        .join('');
    }
  }

  // ==================== 事件绑定与初始化 ====================
  function bindEvents() {
    dom.brandHome.addEventListener('click', () => switchView('home'));
    dom.btnNavHome.addEventListener('click', () => switchView('home'));
    dom.btnNavProgress.addEventListener('click', () => switchView('progress'));
    if (dom.btnNavGuide) {
      dom.btnNavGuide.addEventListener('click', () => switchView('guide'));
    }
    if (dom.btnGuideStartBasics) {
      dom.btnGuideStartBasics.addEventListener('click', () => {
        const l = LessonsData.getLessonById('basics_1');
        if (l) startLesson(l);
      });
    }
    if (dom.btnGuideStartSymbols) {
      dom.btnGuideStartSymbols.addEventListener('click', () => {
        state.selectedMode = 'symbols';
        switchView('lessons');
      });
    }
    if (dom.btnGuideStartBubble) {
      dom.btnGuideStartBubble.addEventListener('click', () => {
        const l = LessonsData.getLessonById('chal_4');
        if (l) startLesson(l);
      });
    }

    dom.btnSoundToggle.addEventListener('click', () => {
      const next = !AudioFX.isEnabled();
      AudioFX.setEnabled(next);
      state.data = Storage.updateSettings({ soundEnabled: next });
      dom.btnSoundToggle.textContent = next ? '🔊 音效：开' : '🔇 音效：关';
      showToast(next ? '已开启柔和按键音效' : '已关闭音效');
    });

    dom.btnBackToHome.addEventListener('click', () => switchView('home'));

    // 训练页控制按钮
    dom.btnToggleSyntax.addEventListener('click', () => {
      const next = !(state.data.settings.showSyntaxTip !== false);
      state.data = Storage.updateSettings({ showSyntaxTip: next });
      updateSyntaxTipCard();
    });

    dom.btnRestart.addEventListener('click', () => {
      if (state.currentLesson) startLesson(state.currentLesson);
    });

    dom.btnPause.addEventListener('click', () => {
      if (!state.session || state.session.isFinished) return;
      if (state.session.isPaused) {
        state.session.resume();
        dom.btnPause.textContent = '暂停';
        dom.typingStage.classList.remove('is-paused');
        setFeedback('normal', '已继续练习，保持好节奏！');
      } else {
        state.session.pause();
        dom.btnPause.textContent = '继续';
        dom.typingStage.classList.add('is-paused');
        setFeedback('normal', '已暂停计时，休息一下手腕吧。');
      }
    });

    dom.btnNextLesson.addEventListener('click', () => {
      if (!state.currentLesson) return;
      const next = LessonsData.getNextLesson(state.currentLesson.id);
      if (next) {
        startLesson(next);
      } else {
        showToast('这已经是本模式的最后一关啦！');
      }
    });

    dom.btnExitTrainer.addEventListener('click', () => {
      if (state.currentLesson && state.currentLesson.isCustomWeakLesson) {
        switchView('progress');
      } else {
        switchView('lessons');
      }
    });

    // 结算弹窗按钮
    dom.btnReplayDemo.addEventListener('click', () => {
      if (state.demoPlayer) state.demoPlayer.replay();
    });
    dom.btnResultRetry.addEventListener('click', () => {
      if (state.demoPlayer) state.demoPlayer.stop();
      dom.resultModal.classList.add('hidden');
      if (state.currentLesson) startLesson(state.currentLesson);
    });
    dom.btnResultNext.addEventListener('click', () => {
      if (state.demoPlayer) state.demoPlayer.stop();
      dom.resultModal.classList.add('hidden');
      const next = LessonsData.getNextLesson(state.currentLesson.id);
      if (next) startLesson(next);
    });
    dom.btnResultExit.addEventListener('click', () => {
      if (state.demoPlayer) state.demoPlayer.stop();
      dom.resultModal.classList.add('hidden');
      switchView('lessons');
    });

    // 薄弱键位专项生成
    dom.btnPracticeWeak.addEventListener('click', () => {
      const weakChars = Storage.getWeakKeyList(state.data, 6).map((x) => x.char);
      const customLesson = LessonsData.createWeakKeysLesson(weakChars);
      startLesson(customLesson);
    });

    // 数据导入 / 导出 / 二次确认重置
    dom.btnExportData.addEventListener('click', () => {
      const json = Storage.exportJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cpp-typing-tutor-backup-${Storage.getTodayKey()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('学习记录 JSON 已导出下载');
    });

    dom.btnImportData.addEventListener('click', () => {
      dom.importFileInput.value = '';
      dom.importFileInput.click();
    });

    dom.importFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = Storage.importJson(String(reader.result || ''));
        if (res.ok) {
          state.data = res.data;
          renderProgress();
          showToast('学习记录导入成功！');
        } else {
          showToast(res.error || '导入失败');
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    dom.btnResetData.addEventListener('click', () => {
      dom.confirmModal.classList.remove('hidden');
    });
    dom.btnConfirmCancel.addEventListener('click', () => {
      dom.confirmModal.classList.add('hidden');
    });
    dom.btnConfirmOk.addEventListener('click', () => {
      dom.confirmModal.classList.add('hidden');
      state.data = Storage.resetAllData();
      renderProgress();
      showToast('已清空全部本地学习记录');
    });

    // 全局真实键盘输入监听
    document.addEventListener('keydown', handleGlobalKeyDown);
  }

  function init() {
    const ids = [
      'brandHome', 'btnNavHome', 'btnNavProgress', 'btnNavGuide', 'btnSoundToggle',
      'viewHome', 'viewLessons', 'viewTrainer', 'viewProgress', 'viewGuide',
      'btnGuideStartBasics', 'btnGuideStartSymbols', 'btnGuideStartBubble',
      'homeLevelName', 'homeLevelTip', 'homeTodayTime', 'homeLastAcc', 'homeCompletedCount',
      'modeGrid', 'coursePills', 'storageWarning',
      'lessonsModeTitle', 'lessonsModeDesc', 'lessonList', 'btnBackToHome',
      'trainerModeBadge', 'trainerLessonTitle', 'trainerLessonSummary',
      'statProgress', 'statAccuracy', 'statCps', 'statCpm', 'statTimer',
      'imeWarning', 'syntaxTipCard', 'syntaxTipTitle', 'syntaxTipCategory',
      'syntaxTipSummary', 'syntaxTipExample', 'btnToggleSyntax',
      'typingStage', 'progressFill', 'targetTextBox', 'feedbackStrip',
      'virtualKeyboardContainer',
      'btnRestart', 'btnPause', 'btnNextLesson', 'btnExitTrainer',
      'progTotalTime', 'progSessionsCount', 'progBlindRate',
      'weakKeysBody', 'btnPracticeWeak', 'courseProgressList', 'historyBody',
      'btnExportData', 'btnImportData', 'importFileInput', 'btnResetData',
      'resultModal', 'resultModalCard', 'resultBadge', 'resultMessage',
      'resAccuracy', 'resCps', 'resCpm', 'resTime',
      'resultDemoPanel', 'resultDemoTitle', 'resultDemoStage', 'btnReplayDemo',
      'resultExtra', 'btnResultRetry', 'btnResultNext', 'btnResultExit',
      'confirmModal', 'btnConfirmCancel', 'btnConfirmOk', 'toast'
    ];
    ids.forEach((id) => {
      dom[id] = $(id);
    });

    state.data = Storage.loadData();
    AudioFX.setEnabled(state.data.settings.soundEnabled !== false);
    dom.btnSoundToggle.textContent = AudioFX.isEnabled() ? '🔊 音效：开' : '🔇 音效：关';

    state.virtualKeyboard = new KeyboardView.VirtualKeyboard(
      dom.virtualKeyboardContainer,
      (newLevel) => {
        state.data = Storage.updateSettings({ hintLevel: newLevel });
        if (state.session) state.session.hintLevel = newLevel;
      }
    );
    state.virtualKeyboard.setHintLevel(state.data.settings.hintLevel || 'full');
    if (DemoAnimator && dom.resultDemoStage) {
      state.demoPlayer = new DemoAnimator.DemoPlayer(dom.resultDemoStage);
    }

    bindEvents();
    // 支持通过 URL 参数直接打开使用说明（?view=guide）或进度页（?view=progress）
    const params = new URLSearchParams(root.location ? root.location.search : '');
    const initialView = params.get('view');
    if (initialView === 'guide' || initialView === 'progress') {
      switchView(initialView);
    } else {
      switchView('home');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
