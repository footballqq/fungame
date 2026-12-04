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
  const NceData = CppTyping.NceData;
  const TypingEngine = CppTyping.TypingEngine;
  const Storage = CppTyping.Storage;
  const AudioFX = CppTyping.AudioFX;
  const KeyboardView = CppTyping.KeyboardView;
  const DemoAnimator = CppTyping.DemoAnimator;
  const StatsChart = CppTyping.StatsChart;

  const state = {
    track: 'cpp', // 'cpp' | 'nce'
    view: 'home', // 'home' | 'lessons' | 'trainer' | 'progress' | 'guide'
    chartMetric: 'cpm', // 'cpm' | 'accuracy'
    selectedMode: 'basics',
    selectedNceBookId: 'nce1',
    nceShortMode: false,
    editingTemplateId: null,
    pendingConfirmAction: null,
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

  function renderStarsHtml(stars, isLarge) {
    const n = Math.max(0, Math.min(5, Number(stars) || 0));
    let html = `<span class="star-rating${isLarge ? ' is-lg' : ''}" title="${n} / 5 星">`;
    for (let i = 1; i <= 5; i++) {
      html += i <= n ? '<span class="star-filled">★</span>' : '<span class="star-empty">☆</span>';
    }
    html += '</span>';
    return html;
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function updateFullscreenButton() {
    if (!dom.btnFullscreen) return;
    const active = isFullscreenActive();
    dom.btnFullscreen.textContent = active ? '↙ 退出全屏' : '⛶ 全屏';
    dom.btnFullscreen.classList.toggle('btn-primary', active);
  }

  function toggleFullscreen() {
    const docEl = document.documentElement;
    if (!isFullscreenActive()) {
      const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (typeof req === 'function') {
        try {
          const p = req.call(docEl);
          if (p && typeof p.catch === 'function') {
            p.catch(() => showToast('当前浏览器限制了全屏，请尝试按 F11 或使用浏览器全屏菜单'));
          }
        } catch (_e) {
          showToast('当前浏览器不支持网页全屏，请尝试按 F11');
        }
      } else {
        showToast('当前浏览器不支持网页全屏，请尝试按 F11');
      }
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof exit === 'function') {
        try {
          const p = exit.call(document);
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch (_e) {}
      }
    }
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

  function setActiveTrack(track, navigateHome) {
    state.track = track === 'nce' && NceData ? 'nce' : 'cpp';
    state.data = Storage.updateSettings({ activeTrack: state.track });
    updateTrackHeaderUI();
    updateFullscreenButton();
    if (navigateHome !== false) {
      switchView('home');
    }
  }

  function updateTrackHeaderUI() {
    const isNce = state.track === 'nce';
    if (dom.btnTrackCpp) dom.btnTrackCpp.classList.toggle('active', !isNce);
    if (dom.btnTrackNce) dom.btnTrackNce.classList.toggle('active', isNce);
    if (dom.brandLogo) {
      dom.brandLogo.textContent = isNce ? 'NCE' : 'C++';
      dom.brandLogo.style.background = isNce
        ? 'linear-gradient(135deg, #059669, #0891b2)'
        : 'linear-gradient(135deg, #2563eb, #7c3aed)';
    }
    if (dom.brandTitle) {
      dom.brandTitle.textContent = isNce ? '新概念英语 Typing Tutor' : 'C++ Typing Tutor';
    }
    if (dom.brandSub) {
      dom.brandSub.textContent = isNce
        ? '第 1～4 册 276 课全收录 · 边盲打边熟读英文原句'
        : '盲打优先 · 准确率为王 · 边敲代码边懂语法';
    }
  }

  function toCustomTypingLesson(tpl) {
    return {
      id: tpl.id,
      mode: 'custom',
      stage: '自定义预设模板',
      title: tpl.name,
      subtitle: tpl.note || '用户自定义本地模板 · 可反复照着练习盲打',
      summary: tpl.note || '这是你保存在本地的自定义代码模板，保持正确十指姿势多练几遍吧！',
      text: tpl.text,
      isCustomTemplate: true
    };
  }

  function resolveNextLesson(lesson) {
    if (!lesson) return null;
    if (lesson.isCustomTemplate) {
      const list = Storage.getCustomTemplates(state.data);
      const idx = list.findIndex((t) => t.id === lesson.id);
      if (idx >= 0 && idx < list.length - 1) {
        return toCustomTypingLesson(list[idx + 1]);
      }
      return null;
    }
    if (lesson.isNceLesson && NceData) {
      const nextRaw = NceData.getNextLesson(lesson.id);
      return nextRaw ? NceData.toTypingLesson(nextRaw, state.nceShortMode) : null;
    }
    return LessonsData.getNextLesson(lesson.id);
  }

  // ==================== 首页渲染 ====================
  function renderHome() {
    state.data = Storage.loadData();
    updateTrackHeaderUI();
    updateFullscreenButton();
    const todayKey = Storage.getTodayKey();
    const todaySec = state.data.dailyPracticeSec[todayKey] || 0;
    const levelInfo = Storage.computeLevel(state.data);
    const lastRecord = state.data.history[0] || null;
    const isNce = state.track === 'nce' && Boolean(NceData);

    const allLessonIds = isNce
      ? NceData.ALL_LESSONS.map((l) => l.id)
      : LessonsData.LESSONS.map((l) => l.id);
    const starSummary = Storage.summarizeStars(state.data, allLessonIds);

    dom.homeLevelName.textContent = `Lv.${levelInfo.level} ${levelInfo.name}`;
    dom.homeLevelTip.textContent = isNce
      ? '每天敲 1～2 篇新概念英语，盲打与语感双提升！'
      : levelInfo.nextTip;
    dom.homeTodayTime.textContent = formatDuration(todaySec);
    dom.homeLastAcc.textContent = lastRecord ? `${lastRecord.accuracy}%` : '未开始';
    dom.homeCompletedCount.textContent = `${starSummary.earnedStars} / ${starSummary.maxStars} ★`;
    if (dom.homeStarsHint) {
      dom.homeStarsHint.textContent = `已达 3★ 推荐标准 ${starSummary.threeStarCount} / ${starSummary.totalLessons} 关（不强制解锁）`;
    }

    dom.modeGrid.innerHTML = '';

    if (isNce) {
      if (dom.homeGridTitle) dom.homeGridTitle.textContent = '选择键盘基础或新概念英语教材（第 1～4 册共 276 课）';
      dom.cppCourseStrip.classList.add('hidden');
      dom.nceSearchStrip.classList.remove('hidden');

      // 在新概念英语版首页也直接提供「键盘基础（14关通用十指训练）」入口
      const basicsMode = LessonsData.getModeById('basics');
      if (basicsMode) {
        const basicsLessons = LessonsData.getLessonsByMode('basics');
        const basicsStars = Storage.summarizeStars(state.data, basicsLessons.map((l) => l.id));
        const basicsCard = document.createElement('button');
        basicsCard.type = 'button';
        basicsCard.className = 'mode-card';
        basicsCard.innerHTML =
          '<div class="mode-card-top">' +
          '  <div class="mode-icon-wrap">' +
          `    <span class="mode-icon" style="color:${basicsMode.accent}">${basicsMode.icon}</span>` +
          `    <h3 class="mode-name">${escapeHtml(basicsMode.name)}（通用热身）</h3>` +
          '  </div>' +
          '  <span class="badge">14关系统课</span>' +
          '</div>' +
          `<p class="mode-desc">${escapeHtml(basicsMode.description)}</p>` +
          '<div class="mode-footer">' +
          `  <span>★ ${basicsStars.earnedStars}/${basicsStars.maxStars} · 3★达标 ${basicsStars.threeStarCount}/${basicsLessons.length} 关</span>` +
          '  <span style="color:var(--primary);font-weight:700;">练键盘基础 →</span>' +
          '</div>';
        basicsCard.addEventListener('click', () => {
          state.selectedNceBookId = 'basics';
          state.selectedMode = 'basics';
          switchView('lessons');
        });
        dom.modeGrid.appendChild(basicsCard);
      }

      const bookAccents = ['#059669', '#0891b2', '#2563eb', '#7c3aed'];
      const bookBadges = ['英语初阶 · 72课', '实践与进步 · 96课', '培养技能 · 60课', '流利英语 · 48课'];

      NceData.BOOKS.forEach((book, idx) => {
        const bStar = Storage.summarizeStars(state.data, book.lessons.map((l) => l.id));
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'mode-card';
        card.innerHTML =
          '<div class="mode-card-top">' +
          '  <div class="mode-icon-wrap">' +
          `    <span class="mode-icon" style="color:${bookAccents[idx % 4]}">N${book.bookNumber}</span>` +
          `    <h3 class="mode-name">${escapeHtml(book.title)}</h3>` +
          '  </div>' +
          `  <span class="badge badge-done">${escapeHtml(bookBadges[idx] || `${book.lessonCount}课`)}</span>` +
          '</div>' +
          `<p class="mode-desc">${escapeHtml(book.englishTitle)} · ${escapeHtml(book.subtitle)}</p>` +
          '<div class="mode-footer">' +
          `  <span>★ ${bStar.earnedStars}/${bStar.maxStars} · 3★达标 ${bStar.threeStarCount}/${book.lessonCount} 课</span>` +
          '  <span style="color:#059669;font-weight:700;">选择课文 →</span>' +
          '</div>';

        card.addEventListener('click', () => {
          state.selectedNceBookId = book.id;
          switchView('lessons');
        });
        dom.modeGrid.appendChild(card);
      });

      renderNceQuickSearch();
    } else {
      if (dom.homeGridTitle) dom.homeGridTitle.textContent = `选择 C++ 训练模块（共 ${LessonsData.LESSONS.length} 关）`;
      dom.cppCourseStrip.classList.remove('hidden');
      dom.nceSearchStrip.classList.add('hidden');

      LessonsData.MODES.forEach((mode) => {
        const modeLessons = LessonsData.getLessonsByMode(mode.id);
        const modeStarSummary = Storage.summarizeStars(state.data, modeLessons.map((l) => l.id));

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
          `  <span>★ ${modeStarSummary.earnedStars}/${modeStarSummary.maxStars} · 3★达标 ${modeStarSummary.threeStarCount}/${modeLessons.length} 关</span>` +
          '  <span style="color:var(--primary);font-weight:700;">进入练习 →</span>' +
          '</div>';

        card.addEventListener('click', () => {
          state.selectedMode = mode.id;
          switchView('lessons');
        });
        dom.modeGrid.appendChild(card);
      });

      // 新增第 6 张卡片：「📝 我的预设模板（自定义代码本地库）」
      const customList = Storage.getCustomTemplates(state.data);
      const customStars = Storage.summarizeStars(state.data, customList.map((t) => t.id));
      const customCard = document.createElement('button');
      customCard.type = 'button';
      customCard.className = 'mode-card';
      customCard.innerHTML =
        '<div class="mode-card-top">' +
        '  <div class="mode-icon-wrap">' +
        '    <span class="mode-icon" style="color:#0284c7">📝</span>' +
        '    <h3 class="mode-name">我的预设模板</h3>' +
        '  </div>' +
        '  <span class="badge badge-done">本地保存 · 可自定义</span>' +
        '</div>' +
        '<p class="mode-desc">自由预设多个常用 C++ 竞赛框架（如 main 模板、freopen、二分等），起个名字存到本地，随时反复照着敲！</p>' +
        '<div class="mode-footer">' +
        `  <span>已存 ${customList.length} 个模板 · ★ ${customStars.earnedStars}/${customStars.maxStars}</span>` +
        '  <span style="color:var(--primary);font-weight:700;">管理与练习 →</span>' +
        '</div>';
      customCard.addEventListener('click', () => {
        state.selectedMode = 'custom';
        switchView('lessons');
      });
      dom.modeGrid.appendChild(customCard);

      // 渲染“跟着 C++ 课程走”快捷入口
      dom.coursePills.innerHTML = '';
      LessonsData.COURSES.forEach((course) => {
        const doneAll = course.lessonIds.every((id) => Boolean(state.data.completedLessons[id]));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `course-pill ${doneAll ? 'is-done' : ''}`;
        btn.textContent = `${doneAll ? '✓ ' : ''}${course.title}`;
        btn.addEventListener('click', () => {
          const targetId = course.lessonIds.find((id) => !state.data.completedLessons[id]) || course.lessonIds[0];
          const lesson = LessonsData.getLessonById(targetId);
          if (lesson) startLesson(lesson);
        });
        dom.coursePills.appendChild(btn);
      });
    }

    // 存储可用性提醒
    if (!Storage.isLocalStorageAvailable()) {
      dom.storageWarning.classList.remove('hidden');
    }
  }

  function renderNceQuickSearch() {
    if (!NceData || !dom.nceHomeQuickResults) return;
    const query = dom.nceHomeSearchInput ? dom.nceHomeSearchInput.value : '';
    const matches = NceData.searchLessons(query).slice(0, 6);
    dom.nceHomeQuickResults.innerHTML = '';
    if (matches.length === 0) {
      dom.nceHomeQuickResults.innerHTML = '<div style="font-size:13px;color:var(--text-muted);padding:6px 0;">未找到匹配的新概念课文，请换个课号或关键词试试。</div>';
      return;
    }
    matches.forEach((raw) => {
      const rec = state.data.completedLessons[raw.id];
      const stars = Storage.getLessonStars(rec);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nce-quick-item';
      btn.innerHTML =
        `<span><strong>N${raw.bookNumber} · L${escapeHtml(raw.lessonNumber)}</strong> ${escapeHtml(raw.title)}${raw.cnTitle ? ` <small style="color:var(--text-muted);">(${escapeHtml(raw.cnTitle)})</small>` : ''}</span>` +
        `${renderStarsHtml(stars, false)}`;
      btn.addEventListener('click', () => {
        state.selectedNceBookId = raw.bookId;
        startLesson(NceData.toTypingLesson(raw, state.nceShortMode));
      });
      dom.nceHomeQuickResults.appendChild(btn);
    });
  }

  // ==================== 关卡列表渲染 ====================
  function renderLessonList() {
    state.data = Storage.loadData();
    dom.lessonList.innerHTML = '';
    if (dom.btnNewTemplate) {
      dom.btnNewTemplate.classList.toggle('hidden', !(state.track === 'cpp' && state.selectedMode === 'custom'));
    }

    if (state.track === 'cpp' && state.selectedMode === 'custom') {
      dom.nceListSearchBar.classList.add('hidden');
      dom.lessonsModeTitle.textContent = '📝 我的预设模板（本地自定义库）';
      dom.lessonsModeDesc.textContent = '把信奥比赛常敲的代码框架存成预设模板，随时反复盲打巩固肌肉记忆（自动保存至本地）。';

      const list = Storage.getCustomTemplates(state.data);
      if (list.length === 0) {
        dom.lessonList.innerHTML =
          '<div class="panel-card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:32px;">' +
          '  还没有预设模板，点击右上角 <strong>「➕ 新建预设模板」</strong> 录入你的第一个 C++ 框架吧！' +
          '</div>';
        return;
      }

      list.forEach((tpl) => {
        const rec = state.data.completedLessons[tpl.id];
        const stars = Storage.getLessonStars(rec);
        let statusHtml = '<span class="star-status-note">未练习 · 建议目标 3★</span>';
        if (rec) {
          statusHtml = stars >= 3
            ? `<span class="star-status-note is-passed">✅ 已达 3★（最高 ${rec.bestAccuracy}%）</span>`
            : `<span class="star-status-note is-encourage">💪 最高 ${rec.bestAccuracy}% · 建议再冲 3★</span>`;
        }

        const lineCnt = tpl.text.split('\n').length;
        const item = document.createElement('div');
        item.className = 'lesson-item';
        item.innerHTML =
          '<div class="lesson-item-head">' +
          `  <span class="lesson-stage">自定义模板 · ${lineCnt} 行</span>` +
          (rec
            ? `<span class="badge ${stars >= 3 ? 'badge-done' : ''}">练过 ${rec.count} 次</span>`
            : '<span class="badge">本地已保存</span>') +
          '</div>' +
          `<h4 class="lesson-title">${escapeHtml(tpl.name)}</h4>` +
          '<div class="lesson-star-row">' +
          `  ${renderStarsHtml(stars, false)}` +
          `  ${statusHtml}` +
          '</div>' +
          (tpl.note ? `<p class="lesson-subtitle">${escapeHtml(tpl.note)}</p>` : '') +
          `<div class="lesson-preview">${escapeHtml(tpl.text)}</div>` +
          '<div class="template-card-actions">' +
          '  <button type="button" class="btn btn-sm" data-act="edit">✏️ 编辑</button>' +
          '  <button type="button" class="btn btn-sm btn-danger-outline" data-act="delete">🗑️ 删除</button>' +
          '  <button type="button" class="btn btn-sm btn-primary" data-act="start">▶ 开始练习</button>' +
          '</div>';

        item.addEventListener('click', (e) => {
          const btn = e.target.closest('button[data-act]');
          if (btn) {
            e.stopPropagation();
            const act = btn.dataset.act;
            if (act === 'edit') openTemplateModal(tpl);
            if (act === 'delete') confirmDeleteTemplate(tpl);
            if (act === 'start') startLesson(toCustomTypingLesson(tpl));
            return;
          }
          startLesson(toCustomTypingLesson(tpl));
        });
        dom.lessonList.appendChild(item);
      });
      return;
    }

    if (state.track === 'nce' && NceData && state.selectedNceBookId !== 'basics') {
      const book = NceData.getBookById(state.selectedNceBookId) || NceData.BOOKS[0];
      if (!book) return;
      dom.lessonsModeTitle.textContent = `📖 ${book.title}（共 ${book.lessonCount} 课）`;
      dom.lessonsModeDesc.textContent = `${book.englishTitle} · ${book.subtitle}`;
      dom.nceListSearchBar.classList.remove('hidden');

      const query = dom.nceListSearchInput ? dom.nceListSearchInput.value : '';
      const rawLessons = NceData.searchLessons(query, book.id);
      if (rawLessons.length === 0) {
        dom.lessonList.innerHTML = '<div class="panel-card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">未找到匹配的课文，请清空搜索框查看全册。</div>';
        return;
      }

      rawLessons.forEach((raw) => {
        const rec = state.data.completedLessons[raw.id];
        const stars = Storage.getLessonStars(rec);
        let statusHtml = '<span class="star-status-note">未练习 · 建议目标 3★</span>';
        if (rec) {
          statusHtml = stars >= 3
            ? `<span class="star-status-note is-passed">✅ 已达 3★（最高 ${rec.bestAccuracy}%）</span>`
            : `<span class="star-status-note is-encourage">💪 最高 ${rec.bestAccuracy}% · 建议冲 3★</span>`;
        }
        const preview = raw.lines.slice(0, 2).join('\n');
        const item = document.createElement('div');
        item.className = 'lesson-item';
        item.innerHTML =
          '<div class="lesson-item-head">' +
          `  <span class="lesson-stage">Lesson ${escapeHtml(raw.lessonNumber)}</span>` +
          `  <span class="badge ${stars >= 3 ? 'badge-done' : ''}">共 ${raw.lines.length} 句${raw.cnLines && raw.cnLines.length > 0 ? ' · 双语' : ''}</span>` +
          '</div>' +
          `<h4 class="lesson-title">${escapeHtml(raw.title)}${raw.cnTitle ? ` <span style="font-weight:500;color:var(--text-secondary);font-size:14px;">· ${escapeHtml(raw.cnTitle)}</span>` : ''}</h4>` +
          '<div class="lesson-star-row">' +
          `  ${renderStarsHtml(stars, false)}` +
          `  ${statusHtml}` +
          '</div>' +
          `<div class="lesson-preview">${escapeHtml(preview)}</div>`;

        item.addEventListener('click', () => startLesson(NceData.toTypingLesson(raw, state.nceShortMode)));
        dom.lessonList.appendChild(item);
      });
      return;
    }

    dom.nceListSearchBar.classList.add('hidden');
    const mode = LessonsData.getModeById(state.selectedMode);
    if (!mode) return;

    dom.lessonsModeTitle.textContent = `${mode.icon} ${mode.name}`;
    dom.lessonsModeDesc.textContent = mode.description;

    const lessons = LessonsData.getLessonsByMode(mode.id);

    lessons.forEach((lesson) => {
      const rec = state.data.completedLessons[lesson.id];
      const stars = Storage.getLessonStars(rec);
      let statusHtml = '<span class="star-status-note">未练习 · 建议目标 3★</span>';
      if (rec) {
        statusHtml = stars >= 3
          ? `<span class="star-status-note is-passed">✅ 已达 3★ 推荐标准（最高 ${rec.bestAccuracy}%）</span>`
          : `<span class="star-status-note is-encourage">💪 最高 ${rec.bestAccuracy}% · 建议再冲 3★</span>`;
      }

      const item = document.createElement('div');
      item.className = 'lesson-item';
      item.innerHTML =
        '<div class="lesson-item-head">' +
        `  <span class="lesson-stage">${escapeHtml(lesson.stage)}</span>` +
        '  <div style="display:flex;gap:6px;align-items:center;">' +
        (lesson.demoId ? '<span class="badge badge-purple">🎬 含动画演示</span>' : '') +
        (rec
          ? `<span class="badge ${stars >= 3 ? 'badge-done' : ''}">练过 ${rec.count} 次</span>`
          : '<span class="badge">自由进入</span>') +
        '  </div>' +
        '</div>' +
        `<h4 class="lesson-title">${escapeHtml(lesson.title)}</h4>` +
        '<div class="lesson-star-row">' +
        `  ${renderStarsHtml(stars, false)}` +
        `  ${statusHtml}` +
        '</div>' +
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

    const mode = lesson.isNceLesson || lesson.isCustomTemplate ? null : LessonsData.getModeById(lesson.mode);
    dom.trainerModeBadge.textContent = lesson.isNceLesson
      ? lesson.stage
      : (lesson.isCustomTemplate ? '📝 我的预设模板' : (mode ? mode.name : '专项练习'));
    dom.trainerLessonTitle.textContent = lesson.title;
    dom.trainerLessonSummary.textContent = lesson.summary || lesson.subtitle;
    dom.targetTextBox.classList.toggle('is-code-mode', lesson.mode === 'code' || lesson.mode === 'challenge' || Boolean(lesson.isCustomTemplate));
    dom.targetTextBox.classList.toggle('is-nce-mode', Boolean(lesson.isNceLesson || (lesson.text && lesson.text.includes('\n'))));

    if (dom.btnToggleNceShort) {
      const canToggleShort = Boolean(lesson.isNceLesson && lesson.totalLineCount > 6);
      dom.btnToggleNceShort.classList.toggle('hidden', !canToggleShort);
      dom.btnToggleNceShort.textContent = lesson.isShortMode ? '切换：完整全文' : '切换：热身前 6 句';
    }
    if (dom.btnToggleSyntax) {
      dom.btnToggleSyntax.classList.toggle('hidden', Boolean(lesson.isNceLesson));
    }
    if (dom.btnToggleNceCn) {
      const hasCn = Boolean(lesson.isNceLesson && lesson.cnTranslation);
      dom.btnToggleNceCn.classList.toggle('hidden', !hasCn);
    }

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
    updateNceCnCard();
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
    const currentEl = dom.targetTextBox.querySelector('.ch.current');
    if (currentEl && typeof currentEl.scrollIntoView === 'function') {
      currentEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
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

  function getCurrentEnglishLineIndex(session) {
    if (!session || !session.text) return 0;
    let lineIdx = 0;
    const limit = Math.min(session.cursor, session.text.length);
    for (let i = 0; i < limit; i++) {
      if (session.text[i] === '\n') lineIdx++;
    }
    return lineIdx;
  }

  function mapEnglishLineToCnLine(enLineIdx, enTotal, cnTotal) {
    if (cnTotal <= 1) return 0;
    if (enTotal === cnTotal) return Math.max(0, Math.min(cnTotal - 1, enLineIdx));
    const ratio = enTotal <= 1 ? 0 : enLineIdx / (enTotal - 1);
    return Math.max(0, Math.min(cnTotal - 1, Math.round(ratio * (cnTotal - 1))));
  }

  function updateNceCnCard() {
    if (!dom.nceCnCard) return;
    const lesson = state.currentLesson;
    const show = state.data && state.data.settings.showNceCn !== false;
    if (dom.btnToggleNceCn) {
      dom.btnToggleNceCn.textContent = show ? '中文对照：开' : '中文对照：关';
    }
    const cnLines = lesson && Array.isArray(lesson.cnLines) ? lesson.cnLines : [];
    if (!lesson || !lesson.isNceLesson || cnLines.length === 0 || !show) {
      dom.nceCnCard.classList.add('hidden');
      return;
    }

    dom.nceCnCard.classList.remove('hidden');
    dom.nceCnTitle.textContent = lesson.cnTitle
      ? `🌏 中文同步对照 · ${lesson.cnTitle}`
      : '🌏 中文同步对照';

    const enTotal = lesson.enLines ? lesson.enLines.length : lesson.text.split('\n').length;
    const curEnLine = getCurrentEnglishLineIndex(state.session);
    const activeCnIdx = mapEnglishLineToCnLine(curEnLine, enTotal, cnLines.length);

    if (dom.nceCnBody.dataset.lessonKey !== `${lesson.id}:${lesson.isShortMode ? 's' : 'f'}`) {
      dom.nceCnBody.dataset.lessonKey = `${lesson.id}:${lesson.isShortMode ? 's' : 'f'}`;
      dom.nceCnBody.dataset.lastActiveIdx = '';
      dom.nceCnBody.innerHTML = cnLines
        .map((line, idx) => `<div class="nce-cn-line" data-cn-idx="${idx}">${escapeHtml(line)}</div>`)
        .join('');
    }

    const lineEls = dom.nceCnBody.querySelectorAll('.nce-cn-line');
    lineEls.forEach((el, idx) => {
      el.classList.toggle('is-done', idx < activeCnIdx);
      el.classList.toggle('is-current', idx === activeCnIdx);
    });

    const activeEl = lineEls[activeCnIdx];
    if (activeEl && dom.nceCnBody.dataset.lastActiveIdx !== String(activeCnIdx)) {
      dom.nceCnBody.dataset.lastActiveIdx = String(activeCnIdx);
      if (typeof activeEl.scrollIntoView === 'function') {
        activeEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    }
  }

  function updateSyntaxTipCard() {
    const show = state.data && state.data.settings.showSyntaxTip !== false;
    dom.btnToggleSyntax.textContent = show ? '语法百科：开' : '语法百科：关';

    if (!show || !state.session || !state.currentLesson || state.currentLesson.isNceLesson) {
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
    if (
      !dom.resultModal.classList.contains('hidden') ||
      !dom.confirmModal.classList.contains('hidden') ||
      (dom.templateModal && !dom.templateModal.classList.contains('hidden'))
    ) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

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
    updateNceCnCard();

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
    if (dom.resultStars) {
      dom.resultStars.innerHTML = renderStarsHtml(stats.stars, true);
    }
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

    const nextLesson = resolveNextLesson(state.currentLesson);
    dom.btnResultNext.classList.toggle('hidden', !nextLesson);
    dom.resultModal.classList.remove('hidden');
  }

  // ==================== 我的进步页渲染 ====================
  function renderProgressChart() {
    if (!dom.progressChartContainer || !StatsChart) return;
    if (dom.btnChartCpm) dom.btnChartCpm.classList.toggle('active', state.chartMetric === 'cpm');
    if (dom.btnChartAcc) dom.btnChartAcc.classList.toggle('active', state.chartMetric === 'accuracy');
    dom.progressChartContainer.innerHTML = StatsChart.renderTrendChartSvg(
      state.data ? state.data.history : [],
      state.chartMetric,
      18
    );
  }

  function renderProgress() {
    state.data = Storage.loadData();
    const weakList = Storage.getWeakKeyList(state.data, 8);
    const blindRate = Storage.getBlindRate(state.data);
    const fun = Storage.computeFunMetrics(state.data);

    dom.progTotalTime.textContent = formatDuration(state.data.totalPracticeSec);
    if (dom.progBestSpeed) dom.progBestSpeed.textContent = `${fun.bestCpm} CPM`;
    if (dom.progBestCps) dom.progBestCps.textContent = `峰值 ${fun.bestCps} 字/秒`;
    if (dom.progAvgAcc) dom.progAvgAcc.textContent = state.data.history.length > 0 ? `${fun.avgAccuracy}%` : '-';
    if (dom.progStreakDays) dom.progStreakDays.textContent = `${fun.streakDays} 天`;
    if (dom.progTotalChars) dom.progTotalChars.textContent = `${fun.totalCharsTyped.toLocaleString()} 字`;
    dom.progSessionsCount.textContent = `累计完成 ${state.data.history.length} 次`;
    dom.progBlindRate.textContent = `${blindRate}%`;

    renderProgressChart();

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
      dom.historyBody.innerHTML = '<tr><td colspan="6" style="color:var(--text-muted);text-align:center;">暂无练习记录，快去完成第一关吧！</td></tr>';
    } else {
      const hintLabels = { full: '完整提示', simple: '简化提示', blind: '盲打' };
      dom.historyBody.innerHTML = recent
        .map((h) => {
          const stars = typeof h.stars === 'number' ? h.stars : TypingEngine.computeStars(h.accuracy);
          return (
            '<tr>' +
            `<td>${escapeHtml(h.title)}</td>` +
            `<td>${renderStarsHtml(stars, false)}</td>` +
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

  // ==================== 自定义预设模板弹窗与通用确认弹窗 ====================
  function updateTemplateMetaCount() {
    if (!dom.tplMetaCount || !dom.tplTextInput) return;
    const normalized = Storage.normalizeTemplateText(dom.tplTextInput.value);
    const lines = normalized ? normalized.split('\n').length : 0;
    dom.tplMetaCount.textContent = `${lines} 行 · ${normalized.length} 字符`;
  }

  function openTemplateModal(tpl) {
    if (!dom.templateModal) return;
    state.editingTemplateId = tpl ? tpl.id : null;
    dom.templateModalTitle.textContent = tpl ? '✏️ 编辑预设模板' : '➕ 新建预设模板';
    dom.tplNameInput.value = tpl ? tpl.name : '';
    dom.tplNoteInput.value = tpl ? (tpl.note || '') : '';
    dom.tplTextInput.value = tpl ? tpl.text : '';
    dom.tplFormError.classList.add('hidden');
    updateTemplateMetaCount();
    dom.templateModal.classList.remove('hidden');
    dom.tplNameInput.focus();
  }

  function closeTemplateModal() {
    if (dom.templateModal) dom.templateModal.classList.add('hidden');
    state.editingTemplateId = null;
  }

  function handleSaveTemplate(startImmediately) {
    const res = Storage.saveCustomTemplate({
      id: state.editingTemplateId,
      name: dom.tplNameInput.value,
      note: dom.tplNoteInput.value,
      text: dom.tplTextInput.value
    });
    if (!res.ok) {
      dom.tplFormError.textContent = res.error || '保存失败，请检查输入内容';
      dom.tplFormError.classList.remove('hidden');
      return;
    }
    state.data = res.data;
    closeTemplateModal();
    showToast(`预设模板「${res.template.name}」已保存到本地！`);
    if (startImmediately) {
      startLesson(toCustomTypingLesson(res.template));
    } else {
      renderLessonList();
    }
  }

  function openConfirmDialog(title, desc, okText, onConfirm) {
    dom.confirmTitle.textContent = title;
    if (dom.confirmDesc) dom.confirmDesc.textContent = desc;
    dom.btnConfirmOk.textContent = okText || '确认';
    state.pendingConfirmAction = onConfirm;
    dom.confirmModal.classList.remove('hidden');
  }

  function confirmDeleteTemplate(tpl) {
    openConfirmDialog(
      `确认删除模板「${tpl.name}」？`,
      '删除后将从本地预设列表中移除（不影响历史统计记录）。',
      '确认删除',
      () => {
        state.data = Storage.deleteCustomTemplate(tpl.id);
        renderLessonList();
        showToast(`已删除预设模板「${tpl.name}」`);
      }
    );
  }

  // ==================== 事件绑定与初始化 ====================
  function bindEvents() {
    if (dom.btnTrackCpp) {
      dom.btnTrackCpp.addEventListener('click', () => setActiveTrack('cpp', true));
    }
    if (dom.btnTrackNce) {
      dom.btnTrackNce.addEventListener('click', () => setActiveTrack('nce', true));
    }
    if (dom.nceHomeSearchInput) {
      dom.nceHomeSearchInput.addEventListener('input', renderNceQuickSearch);
    }
    if (dom.nceListSearchInput) {
      dom.nceListSearchInput.addEventListener('input', renderLessonList);
    }
    if (dom.btnToggleNceShort) {
      dom.btnToggleNceShort.addEventListener('click', () => {
        if (!state.currentLesson || !state.currentLesson.rawNceLesson) return;
        state.nceShortMode = !state.nceShortMode;
        startLesson(NceData.toTypingLesson(state.currentLesson.rawNceLesson, state.nceShortMode));
      });
    }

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

    if (dom.btnFullscreen) {
      dom.btnFullscreen.addEventListener('click', toggleFullscreen);
    }
    document.addEventListener('fullscreenchange', updateFullscreenButton);
    document.addEventListener('webkitfullscreenchange', updateFullscreenButton);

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
    if (dom.btnToggleNceCn) {
      dom.btnToggleNceCn.addEventListener('click', () => {
        const next = !(state.data.settings.showNceCn !== false);
        state.data = Storage.updateSettings({ showNceCn: next });
        updateNceCnCard();
      });
    }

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
      const next = resolveNextLesson(state.currentLesson);
      if (next) {
        startLesson(next);
      } else {
        showToast('这已经是本册/本模式的最后一关啦！');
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
      const next = resolveNextLesson(state.currentLesson);
      if (next) startLesson(next);
    });
    dom.btnResultExit.addEventListener('click', () => {
      if (state.demoPlayer) state.demoPlayer.stop();
      dom.resultModal.classList.add('hidden');
      switchView('lessons');
    });

    // 统计曲线切换
    if (dom.btnChartCpm) {
      dom.btnChartCpm.addEventListener('click', () => {
        state.chartMetric = 'cpm';
        renderProgressChart();
      });
    }
    if (dom.btnChartAcc) {
      dom.btnChartAcc.addEventListener('click', () => {
        state.chartMetric = 'accuracy';
        renderProgressChart();
      });
    }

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
      openConfirmDialog(
        '确认重置所有学习记录？',
        '此操作将清空累计时长、关卡进度、薄弱键位、自定义模板和历史记录，且无法撤销。建议先点击「导出学习记录」做一份备份。',
        '确认清空',
        () => {
          state.data = Storage.resetAllData();
          renderProgress();
          showToast('已清空全部本地学习记录');
        }
      );
    });
    dom.btnConfirmCancel.addEventListener('click', () => {
      dom.confirmModal.classList.add('hidden');
      state.pendingConfirmAction = null;
    });
    dom.btnConfirmOk.addEventListener('click', () => {
      dom.confirmModal.classList.add('hidden');
      const fn = state.pendingConfirmAction;
      state.pendingConfirmAction = null;
      if (typeof fn === 'function') fn();
    });

    // 自定义预设模板弹窗事件
    if (dom.btnNewTemplate) {
      dom.btnNewTemplate.addEventListener('click', () => openTemplateModal(null));
    }
    if (dom.btnTplCancel) {
      dom.btnTplCancel.addEventListener('click', closeTemplateModal);
    }
    if (dom.btnTplSave) {
      dom.btnTplSave.addEventListener('click', () => handleSaveTemplate(false));
    }
    if (dom.btnTplSaveAndStart) {
      dom.btnTplSaveAndStart.addEventListener('click', () => handleSaveTemplate(true));
    }
    if (dom.tplTextInput) {
      dom.tplTextInput.addEventListener('input', updateTemplateMetaCount);
      // 在代码框内按 Tab 插入 4 个空格，体验像真正的编辑器
      dom.tplTextInput.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = dom.tplTextInput.selectionStart;
          const end = dom.tplTextInput.selectionEnd;
          const val = dom.tplTextInput.value;
          dom.tplTextInput.value = val.slice(0, start) + '    ' + val.slice(end);
          dom.tplTextInput.selectionStart = dom.tplTextInput.selectionEnd = start + 4;
          updateTemplateMetaCount();
        }
      });
    }

    // 全局真实键盘输入监听
    document.addEventListener('keydown', handleGlobalKeyDown);
  }

  function init() {
    const ids = [
      'brandHome', 'brandLogo', 'brandTitle', 'brandSub',
      'btnTrackCpp', 'btnTrackNce',
      'btnNavHome', 'btnNavProgress', 'btnNavGuide', 'btnFullscreen', 'btnSoundToggle',
      'viewHome', 'viewLessons', 'viewTrainer', 'viewProgress', 'viewGuide',
      'btnGuideStartBasics', 'btnGuideStartSymbols', 'btnGuideStartBubble',
      'homeLevelName', 'homeLevelTip', 'homeTodayTime', 'homeLastAcc', 'homeCompletedCount', 'homeStarsHint',
      'homeGridTitle', 'modeGrid', 'cppCourseStrip', 'coursePills',
      'nceSearchStrip', 'nceHomeSearchInput', 'nceHomeQuickResults', 'storageWarning',
      'lessonsModeTitle', 'lessonsModeDesc', 'btnNewTemplate', 'nceListSearchBar', 'nceListSearchInput', 'lessonList', 'btnBackToHome',
      'trainerModeBadge', 'trainerLessonTitle', 'trainerLessonSummary',
      'statProgress', 'statAccuracy', 'statCps', 'statCpm', 'statTimer',
      'imeWarning', 'syntaxTipCard', 'syntaxTipTitle', 'syntaxTipCategory',
      'syntaxTipSummary', 'syntaxTipExample', 'btnToggleSyntax', 'btnToggleNceShort',
      'nceCnCard', 'nceCnTitle', 'nceCnBody', 'btnToggleNceCn',
      'typingStage', 'progressFill', 'targetTextBox', 'feedbackStrip',
      'virtualKeyboardContainer',
      'btnRestart', 'btnPause', 'btnNextLesson', 'btnExitTrainer',
      'progTotalTime', 'progBestSpeed', 'progBestCps', 'progAvgAcc', 'progStreakDays', 'progTotalChars',
      'progSessionsCount', 'progBlindRate', 'btnChartCpm', 'btnChartAcc', 'progressChartContainer',
      'weakKeysBody', 'btnPracticeWeak', 'courseProgressList', 'historyBody',
      'btnExportData', 'btnImportData', 'importFileInput', 'btnResetData',
      'resultModal', 'resultModalCard', 'resultBadge', 'resultStars', 'resultMessage',
      'resAccuracy', 'resCps', 'resCpm', 'resTime',
      'resultDemoPanel', 'resultDemoTitle', 'resultDemoStage', 'btnReplayDemo',
      'resultExtra', 'btnResultRetry', 'btnResultNext', 'btnResultExit',
      'templateModal', 'templateModalTitle', 'tplNameInput', 'tplNoteInput', 'tplTextInput',
      'tplMetaCount', 'tplFormError', 'btnTplCancel', 'btnTplSave', 'btnTplSaveAndStart',
      'confirmModal', 'confirmTitle', 'confirmDesc', 'btnConfirmCancel', 'btnConfirmOk', 'toast'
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
    // 支持通过 URL 参数直接选择轨道（?track=nce|cpp）或打开使用说明（?view=guide）
    const params = new URLSearchParams(root.location ? root.location.search : '');
    const trackParam = params.get('track');
    if (trackParam === 'nce' || trackParam === 'cpp') {
      state.track = trackParam;
    } else {
      state.track = state.data.settings.activeTrack === 'nce' ? 'nce' : 'cpp';
    }
    updateTrackHeaderUI();
    updateFullscreenButton();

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
