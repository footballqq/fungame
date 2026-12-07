import {
  getSettings,
  saveSettings,
  getFontScaleValue,
  stepFontSize,
  getPointsState,
  getLevelInfo,
  addPoints,
  getDoneLessons,
  markLessonDone,
  getVocabMastery,
  recordVocabResult,
  toggleVocabMastered,
  getWrongItems,
  removeWrongItem,
  recordQuizAnswer,
  getHistory,
  pushHistory,
  exportAllData,
  clearAllProgress,
} from './nce_store.js';
import {
  resolveImageUrl,
  resolveAudioUrl,
  getAudioRoot,
  playWordPronunciation,
  escapeHtml,
  renderRichText,
  shuffleArray,
  normalizeEnglish,
  formatDuration,
} from './nce_utils.js';

const DATA_ROOT = 'data_nce';
const cache = {
  catalog: null,
  books: {},
  vocabAll: null,
  grammar: null,
};

const state = {
  page: 'home', // home | courses | vocab | grammar | records
  selectedBook: 1,
  selectedItemId: null, // e.g. NCE1-U01 or NCE2-L01
  courseSearch: '',
  lessonTab: 'text', // text | vocab | grammar | quiz
  textMode: 'bilingual', // bilingual | en | zh
  lessonQuizType: 'vocab_en_to_zh',
  lessonQuizSession: null,

  // Vocab trainer state
  vocabFilter: {
    book: 2,
    fromLesson: 1,
    toLesson: 20,
    mode: 'en_to_zh', // en_to_zh | zh_to_en | flashcard
    count: 15,
    onlyUnmastered: false,
  },
  vocabSession: null,

  // Grammar trainer state
  grammarFilter: {
    topic: '',
    book: 0,
    search: '',
  },
  grammarSession: null,
};

async function fetchJson(file) {
  const resp = await fetch(`${DATA_ROOT}/${file}`);
  if (!resp.ok) throw new Error(`加载失败: ${file}`);
  return resp.json();
}

async function loadCatalog() {
  if (!cache.catalog) cache.catalog = await fetchJson('catalog.json');
  return cache.catalog;
}

async function loadBook(bookNo) {
  const k = String(bookNo);
  if (!cache.books[k]) cache.books[k] = await fetchJson(`book${bookNo}.json`);
  return cache.books[k];
}

async function loadVocabAll() {
  if (!cache.vocabAll) {
    const data = await fetchJson('vocab_all.json');
    cache.vocabAll = data.words || [];
  }
  return cache.vocabAll;
}

async function loadGrammarIndex() {
  if (!cache.grammar) cache.grammar = await fetchJson('grammar_index.json');
  return cache.grammar;
}

function applySettings() {
  const s = getSettings();
  document.documentElement.setAttribute('data-theme', s.theme === 'dark' ? 'dark' : 'light');
  document.documentElement.style.setProperty('--nce-font-scale', String(getFontScaleValue(s.fontScaleIndex)));

  const themeBtn = document.getElementById('nceThemeToggle');
  if (themeBtn) {
    themeBtn.textContent = s.theme === 'dark' ? '☀️ 米色' : '🌙 黑色';
  }
  updatePointsPill();
}

function updatePointsPill() {
  const pill = document.getElementById('ncePointsPill');
  if (!pill) return;
  const pts = getPointsState();
  const lv = getLevelInfo(pts.total);
  pill.textContent = `⭐ ${pts.total} 积分 · ${lv.name}`;
}

function updateActiveNav() {
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.nav === state.page);
  });
}

function navigate(page, extra = {}) {
  state.page = page;
  Object.assign(state, extra);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function render() {
  applySettings();
  updateActiveNav();
  const app = document.getElementById('app');
  try {
    if (state.page === 'home') app.innerHTML = await renderHome();
    else if (state.page === 'courses') app.innerHTML = await renderCourses();
    else if (state.page === 'vocab') app.innerHTML = await renderVocabPage();
    else if (state.page === 'grammar') app.innerHTML = await renderGrammarPage();
    else if (state.page === 'records') app.innerHTML = renderRecordsPage();
    bindPageEvents();
  } catch (err) {
    app.innerHTML = `<div class="card"><h2>加载出错</h2><p>${escapeHtml(err.message)}</p></div>`;
  }
}

/* ==================== 1. HOME ==================== */
async function renderHome() {
  const cat = await loadCatalog();
  const pts = getPointsState();
  const lv = getLevelInfo(pts.total);
  const done = getDoneLessons();
  const doneCount = Object.keys(done).length;
  const mastery = getVocabMastery();
  const masteredCount = Object.values(mastery).filter(x => x.mastered).length;
  const acc = pts.totalAnswered ? Math.round((pts.totalCorrect / pts.totalAnswered) * 100) : 0;
  const history = getHistory();
  const lastLesson = history.find(h => h.type === 'lesson_view' || h.type === 'lesson_done');

  const bookCards = cat.books.map(b => {
    const prefix = `NCE${b.book}-`;
    const completedInBook = Object.keys(done).filter(k => k.startsWith(prefix)).length;
    const pct = b.count ? Math.round((completedInBook / b.count) * 100) : 0;
    return `
      <div class="card nce-book-card" data-open-book="${b.book}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="nce-kp-badge">第 ${b.book} 册</span>
            <span class="nce-muted">${completedInBook} / ${b.count}</span>
          </div>
          <h2 style="margin-top:8px;">${escapeHtml(b.book_name)}</h2>
          <p class="nce-muted">${escapeHtml(b.subtitle)}</p>
        </div>
        <div>
          <div class="nce-progress-bar"><div class="nce-progress-fill" style="width:${pct}%"></div></div>
          <div style="display:flex;justify-content:space-between;" class="nce-muted">
            <span>生词 ${b.total_vocab}</span>
            <span>进度 ${pct}%</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="stats">
      <div class="stat-card"><div class="num">${pts.total}</div><div class="label">总积分 (${lv.name})</div></div>
      <div class="stat-card"><div class="num">${doneCount}</div><div class="label">已完成课程/单元</div></div>
      <div class="stat-card"><div class="num">${masteredCount}</div><div class="label">已掌握单词</div></div>
      <div class="stat-card"><div class="num">${acc}%</div><div class="label">练习正确率 (${pts.totalAnswered}题)</div></div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <h2>🚀 快速开始</h2>
          <p class="nce-muted">${lastLesson ? `上次学习：${escapeHtml(lastLesson.title || lastLesson.target)}` : '选择一册教材开始学习课文、单词、语法与课后练习'}</p>
        </div>
        <div class="nce-chip-row">
          ${lastLesson ? `<button class="btn btn-primary" data-jump-lesson="${escapeHtml(lastLesson.target)}">继续上次课程</button>` : ''}
          <button class="btn btn-secondary" data-nav="vocab">🔤 分段单词特训</button>
          <button class="btn btn-secondary" data-nav="grammar">🧩 语法专题突破</button>
        </div>
      </div>
    </div>

    <h2 style="margin-bottom:12px;">📚 分册课程选择（共 ${cat.total_lessons} 课 · ${cat.total_vocab} 词）</h2>
    <div class="nce-book-grid">${bookCards}</div>
  `;
}

/* ==================== 2. COURSES ==================== */
async function renderCourses() {
  const cat = await loadCatalog();
  if (state.selectedItemId) {
    return renderLessonDetail();
  }

  const bookMeta = cat.books.find(b => b.book === state.selectedBook) || cat.books[0];
  const done = getDoneLessons();
  const q = state.courseSearch.trim().toLowerCase();
  const items = bookMeta.items.filter(it => {
    if (!q) return true;
    return (
      it.id.toLowerCase().includes(q) ||
      (it.title_en || '').toLowerCase().includes(q) ||
      (it.title_zh || '').toLowerCase().includes(q) ||
      String(it.lesson_no || it.unit_no || '').includes(q)
    );
  });

  const bookTabs = cat.books.map(b => `
    <button class="nce-chip ${b.book === bookMeta.book ? 'active' : ''}" data-select-book="${b.book}">
      第 ${b.book} 册 (${b.count})
    </button>
  `).join('');

  const tiles = items.map(it => {
    const isDone = Boolean(done[it.id]);
    const label = bookMeta.book === 1 ? `Lesson ${it.lesson_pair}` : `Lesson ${it.lesson_no}`;
    return `
      <div class="nce-lesson-tile ${isDone ? 'done' : ''}" data-select-item="${it.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="nce-kp-badge">${label}</span>
          <span>${isDone ? '✅ 已学' : ''}</span>
        </div>
        <div style="font-weight:700;color:var(--text-primary);">${escapeHtml(it.title_en)}</div>
        <div class="nce-muted">${escapeHtml(it.title_zh)}</div>
        <div class="nce-muted" style="font-size:0.8em;margin-top:auto;">
          生词 ${it.vocab_count} · 语法 ${it.kp_count} · 练习 ${it.quiz_count}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <div class="nce-chip-row">${bookTabs}</div>
        <input type="search" class="nce-input" id="nceCourseSearch" style="max-width:280px;" placeholder="搜索课号或中英文标题..." value="${escapeHtml(state.courseSearch)}">
      </div>
      <p class="nce-muted" style="margin-bottom:12px;">${escapeHtml(bookMeta.book_name)} — ${escapeHtml(bookMeta.subtitle)}</p>
      <div class="nce-lesson-grid">${tiles || '<p class="nce-muted">没有匹配的课程</p>'}</div>
    </div>
  `;
}

async function renderLessonDetail() {
  const cat = await loadCatalog();
  const bdata = await loadBook(state.selectedBook);
  const done = getDoneLessons();
  const isBook1 = state.selectedBook === 1;

  const list = isBook1 ? bdata.units : bdata.lessons;
  const idx = list.findIndex(x => (isBook1 ? x.unit_id : x.id) === state.selectedItemId);
  if (idx < 0) {
    state.selectedItemId = null;
    return renderCourses();
  }

  const item = list[idx];
  const itemId = isBook1 ? item.unit_id : item.id;
  const prevId = idx > 0 ? (isBook1 ? list[idx - 1].unit_id : list[idx - 1].id) : null;
  const nextId = idx < list.length - 1 ? (isBook1 ? list[idx + 1].unit_id : list[idx + 1].id) : null;
  const isDone = Boolean(done[itemId]);

  // Audio player
  const audioMeta = item.audio;
  const audioUrl = resolveAudioUrl(audioMeta);
  const audioSlotHtml = `
    <div class="nce-audio-slot">
      <div>
        <strong>🎧 课文原声朗读</strong>
        <div class="nce-muted">
          ${audioMeta?.file_name
            ? `${escapeHtml(audioMeta.file_name)} (${formatDuration(audioMeta.duration_seconds) || '未知时长'})`
            : '暂无音频元数据'}
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;justify-content:flex-end;">
        ${audioUrl
          ? `<button class="btn btn-primary btn-sm" id="nceLessonAudioToggle">▶ 播放课文</button>
             <select class="nce-select" id="nceAudioRate" style="min-height:34px;padding:4px 8px;" title="语速">
               <option value="0.8">0.8x</option>
               <option value="1" selected>1.0x</option>
               <option value="1.2">1.2x</option>
             </select>
             <audio id="nceLessonAudio" controls preload="none" src="${escapeHtml(audioUrl)}"></audio>`
          : `<span class="nce-kp-badge">音频接口已预留 · 待配置地址</span>
             <button class="btn btn-secondary btn-sm" data-nav="records">配置音频基址</button>`}
      </div>
    </div>
  `;

  const tabBtns = [
    { id: 'text', label: '📖 课文' },
    { id: 'vocab', label: '🔤 单词' },
    { id: 'grammar', label: '🧩 语法与笔记' },
    { id: 'quiz', label: '✍️ 课后练习' },
  ].map(t => `<button class="nce-chip ${state.lessonTab === t.id ? 'active' : ''}" data-lesson-tab="${t.id}">${t.label}</button>`).join('');

  let tabBody = '';
  if (state.lessonTab === 'text') {
    tabBody = renderLessonTextTab(item, isBook1);
  } else if (state.lessonTab === 'vocab') {
    tabBody = renderLessonVocabTab(item, isBook1);
  } else if (state.lessonTab === 'grammar') {
    tabBody = renderLessonGrammarTab(item, isBook1);
  } else if (state.lessonTab === 'quiz') {
    tabBody = renderLessonQuizTab(item, itemId);
  }

  const subTitle = isBook1 ? `Unit ${item.unit_no} (Lesson ${item.lesson_pair})` : `Book ${item.book} · Lesson ${item.lesson_no}`;
  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <button class="btn btn-secondary btn-sm" id="nceBackToList">← 返回第${state.selectedBook}册目录</button>
        <div class="nce-chip-row">
          ${prevId ? `<button class="btn btn-secondary btn-sm" data-select-item="${prevId}">‹ 上一课</button>` : ''}
          ${nextId ? `<button class="btn btn-secondary btn-sm" data-select-item="${nextId}">下一课 ›</button>` : ''}
          <button class="btn ${isDone ? 'btn-secondary' : 'btn-primary'} btn-sm" id="nceMarkDoneBtn" data-item-id="${itemId}" data-item-title="${escapeHtml(item.title_en)}">
            ${isDone ? '✅ 已完成打卡' : '✓ 完成本课 (+20积分)'}
          </button>
        </div>
      </div>

      <div class="nce-muted">${subTitle}</div>
      <h2 style="font-size:1.35em;margin:4px 0;">${escapeHtml(item.title_en)} <span style="font-weight:400;color:var(--text-secondary);">${escapeHtml(item.title_zh)}</span></h2>

      ${audioSlotHtml}
      <div class="nce-tabs">${tabBtns}</div>
      <div>${tabBody}</div>
    </div>
  `;
}

function renderSingleLessonText(lesson) {
  const modeBtns = [
    { id: 'bilingual', label: '中英对照' },
    { id: 'en', label: '仅英文' },
    { id: 'zh', label: '仅中文' },
  ].map(m => `<button class="nce-chip ${state.textMode === m.id ? 'active' : ''}" data-text-mode="${m.id}">${m.label}</button>`).join('');

  const listenQ = lesson.listen_question?.en
    ? `<div class="nce-kp-card" style="border-left:4px solid var(--accent);">
         <strong>👂 Listen and answer:</strong> ${escapeHtml(lesson.listen_question.en)}
         ${lesson.listen_question.zh ? `<div class="nce-muted">${escapeHtml(lesson.listen_question.zh)}</div>` : ''}
       </div>`
    : '';

  const imgs = (lesson.images || []).length
    ? `<div style="margin-top:14px;">
         <button class="btn btn-secondary btn-sm" data-toggle-lesson-imgs>🖼️ 显示课文插图 (${lesson.images.length}张)</button>
         <div class="nce-img-strip" style="display:none;margin-top:10px;">
           ${lesson.images.map(p => `<img src="${escapeHtml(resolveImageUrl(p))}" class="nce-lesson-img" loading="lazy" alt="课文插图" data-zoom-img>`).join('')}
         </div>
       </div>`
    : '';

  let bodyHtml = '';
  const pairs = lesson.text_bilingual || [];
  if (pairs.length) {
    bodyHtml = `<div class="nce-sentence-list">
      ${pairs.map(p => `
        <div class="nce-sentence-item">
          ${state.textMode !== 'zh' ? `<div class="nce-en">${escapeHtml(p.en)}</div>` : ''}
          ${state.textMode !== 'en' && p.zh ? `<div class="nce-zh">${escapeHtml(p.zh)}</div>` : ''}
        </div>
      `).join('')}
    </div>`;
  } else {
    bodyHtml = `
      ${state.textMode !== 'zh' && lesson.text_en ? `<div class="nce-sentence-item"><div class="nce-en">${renderRichText(lesson.text_en)}</div></div>` : ''}
      ${state.textMode !== 'en' && lesson.translation_zh ? `<div class="nce-sentence-item" style="margin-top:8px;"><div class="nce-zh">${renderRichText(lesson.translation_zh)}</div></div>` : ''}
    `;
  }

  return `
    <div class="nce-chip-row" style="margin-bottom:12px;">${modeBtns}</div>
    ${listenQ}
    ${bodyHtml || '<p class="nce-muted">本课为句型操练课，请查看“单词”与“语法与笔记”标签页。</p>'}
    ${imgs}
  `;
}

function renderLessonTextTab(item, isBook1) {
  if (!isBook1) return renderSingleLessonText(item);
  return item.lessons.map(l => `
    <div style="margin-bottom:20px;">
      <h3 style="margin-bottom:8px;">Lesson ${l.lesson_no}: ${escapeHtml(l.title_en)} (${escapeHtml(l.title_zh)})</h3>
      ${renderSingleLessonText(l)}
    </div>
  `).join('');
}

function renderLessonVocabTab(item, isBook1) {
  const mastery = getVocabMastery();
  const bookNo = item.book;
  const lessons = isBook1 ? item.lessons : [item];
  const allWords = lessons.flatMap(l => l.vocabulary || []);

  if (!allWords.length) return '<p class="nce-muted">本课暂无生词表。</p>';

  return `
    <p class="nce-muted" style="margin-bottom:12px;">共 ${allWords.length} 个生词，点击右上角可标记“已掌握”。</p>
    <div class="nce-vocab-list">
      ${allWords.map(w => {
        const key = `b${bookNo}:${String(w.word || '').toLowerCase()}`;
        const isMastered = Boolean(mastery[key]?.mastered);
        const ex = (w.examples || [])[0];
        return `
          <div class="nce-vocab-card">
            <div class="nce-word-head">
              <div>
                <span class="nce-word-title">${escapeHtml(w.word)}</span>
                <button class="btn btn-secondary btn-sm" data-speak-word="${escapeHtml(w.word)}" title="点击听发音" style="padding:2px 8px;margin:0 4px;">🔊</button>
                ${w.ipa_ocr ? `<span class="nce-ipa">${escapeHtml(w.ipa_ocr)}</span>` : ''}
                ${w.pos ? `<span class="nce-pos">${escapeHtml(w.pos)}</span>` : ''}
              </div>
              <button class="btn btn-secondary btn-sm" data-toggle-mastered="${escapeHtml(w.word)}" data-book="${bookNo}" data-meaning="${escapeHtml(w.meaning_zh || '')}">
                ${isMastered ? '✅ 已掌握' : '标记掌握'}
              </button>
            </div>
            <div style="font-weight:600;">${escapeHtml(w.meaning_zh || '')}</div>
            ${w.notes ? `<div class="nce-muted" style="font-size:0.85em;">${escapeHtml(w.notes)}</div>` : ''}
            ${ex ? `<div style="font-size:0.85em;border-top:1px solid var(--glass-border);padding-top:6px;margin-top:4px;">
              <div>${escapeHtml(ex.en)}</div>
              <div class="nce-muted">${escapeHtml(ex.zh)}</div>
            </div>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderLessonGrammarTab(item, isBook1) {
  const lessons = isBook1 ? item.lessons : [item];
  const kps = lessons.flatMap(l => l.knowledge_points || []);
  const catNames = {
    grammar: '核心语法',
    key_structures: '关键句型',
    special_difficulties: '重点难点',
    sentence_pattern: '核心句型',
    word_usage: '词汇用法',
    text_note: '课文注释',
  };

  const kpHtml = kps.length
    ? kps.map(kp => {
        const cat = kp.category || kp.type || 'text_note';
        return `
          <div class="nce-kp-card">
            <div>
              <span class="nce-kp-badge">${catNames[cat] || cat}</span>
              <strong>${escapeHtml(kp.title || '')}</strong>
            </div>
            <div class="nce-rich-body">${renderRichText(kp.explanation || '')}</div>
          </div>
        `;
      }).join('')
    : '<p class="nce-muted">本课暂无结构化语法注释。</p>';

  const summaryHtml = item.summary_writing
    ? `<div class="nce-kp-card"><strong>📝 摘要写作 (Summary Writing)</strong><div class="nce-rich-body">${renderRichText(item.summary_writing)}</div></div>`
    : '';

  return kpHtml + summaryHtml;
}

function renderLessonQuizTab(item, itemId) {
  const quiz = item.quiz || {};
  const availableTypes = [
    { id: 'vocab_en_to_zh', label: '单词英译中', count: (quiz.vocab_en_to_zh || []).length },
    { id: 'vocab_zh_to_en', label: '单词拼写', count: (quiz.vocab_zh_to_en || []).length },
    { id: 'sentence_cloze', label: '课文挖空', count: (quiz.sentence_cloze || []).length },
    { id: 'translation', label: '句子互译', count: (quiz.translation || []).length },
    { id: 'textbook_mcq', label: '原书选择题', count: (quiz.textbook_mcq || []).length },
    { id: 'textbook_exercises', label: '原书书面练习', count: (quiz.textbook_exercises || []).length },
  ].filter(t => t.count > 0);

  if (!availableTypes.length) {
    return '<p class="nce-muted">本课暂无课后练习数据。</p>';
  }

  if (!availableTypes.some(t => t.id === state.lessonQuizType)) {
    state.lessonQuizType = availableTypes[0].id;
  }

  const typeChips = availableTypes.map(t => `
    <button class="nce-chip ${state.lessonQuizType === t.id ? 'active' : ''}" data-quiz-type="${t.id}">
      ${t.label} (${t.count})
    </button>
  `).join('');

  const items = quiz[state.lessonQuizType] || [];
  let content = '';

  if (state.lessonQuizType === 'textbook_exercises') {
    content = items.map(ex => `
      <div class="nce-kp-card">
        <strong>Part ${escapeHtml(ex.part || '')}: ${escapeHtml(ex.instruction_en || '')}</strong>
        <div class="nce-muted">${escapeHtml(ex.instruction_zh || '')}</div>
        ${(ex.examples || []).length ? `<div style="margin-top:8px;"><em>例句：</em>${ex.examples.map(e => `<div>• ${escapeHtml(e)}</div>`).join('')}</div>` : ''}
        ${(ex.items || []).length ? `<div style="margin-top:8px;">${ex.items.map((it, i) => `<div>${i + 1}. ${escapeHtml(typeof it === 'string' ? it : JSON.stringify(it))}</div>`).join('')}</div>` : ''}
      </div>
    `).join('');
  } else if (state.lessonQuizType === 'translation') {
    content = items.map((tr, i) => `
      <div class="nce-kp-card">
        <div><strong>${i + 1}.</strong> ${escapeHtml(tr.zh || '')}</div>
        <details style="margin-top:8px;">
          <summary style="cursor:pointer;color:var(--accent);">查看英文参考译文</summary>
          <div style="margin-top:6px;font-weight:600;">${escapeHtml(tr.en || '')}</div>
        </details>
      </div>
    `).join('');
  } else if (state.lessonQuizType === 'textbook_mcq') {
    content = `
      <p class="nce-muted" style="margin-bottom:10px;">原书官方多项选择题（提示：原书正文未附带标准答案，可点击选项自测并结合课文核对）。</p>
      ${items.map((q, idx) => `
        <div class="nce-kp-card">
          <div class="nce-muted">[${escapeHtml(q.section || 'MCQ')}] 第 ${q.no || idx + 1} 题</div>
          <div style="font-weight:600;margin:6px 0 10px;">${escapeHtml(q.prompt || '')}</div>
          <div>
            ${(q.options || []).map(opt => `
              <button class="nce-quiz-opt" data-mcq-select>
                <strong>${escapeHtml(opt.label)}.</strong> ${escapeHtml(opt.text)}
              </button>
            `).join('')}
          </div>
        </div>
      `).join('')}
    `;
  } else {
    // Interactive auto-graded session for vocab_en_to_zh, vocab_zh_to_en, sentence_cloze
    content = renderInteractiveQuizList(items, state.lessonQuizType, itemId);
  }

  return `
    <div class="nce-chip-row" style="margin-bottom:14px;">${typeChips}</div>
    ${content}
  `;
}

function renderInteractiveQuizList(items, type, scopeId) {
  return items.map((q, idx) => {
    if (type === 'vocab_en_to_zh') {
      return `
        <div class="nce-kp-card" data-q-card="${scopeId}-${idx}">
          <div style="font-size:1.15em;font-weight:700;margin-bottom:8px;">
            ${idx + 1}. ${escapeHtml(q.word)}
            <button class="btn btn-secondary btn-sm" data-speak-word="${escapeHtml(q.word)}" title="听发音" style="padding:2px 8px;margin:0 4px;">🔊</button>
            <span class="nce-ipa">${escapeHtml(q.ipa || '')}</span> <span class="nce-pos">${escapeHtml(q.pos || '')}</span>
          </div>
          ${(q.options || []).map((opt, oi) => `
            <button class="nce-quiz-opt" data-auto-opt data-correct="${oi === q.answer_index ? '1' : '0'}" data-word="${escapeHtml(q.word)}" data-ans="${escapeHtml(q.answer_text || '')}">
              <strong>${'ABCD'[oi]}.</strong> ${escapeHtml(opt)}
            </button>
          `).join('')}
          <div class="nce-muted" data-q-feedback style="margin-top:6px;"></div>
        </div>
      `;
    }
    if (type === 'vocab_zh_to_en') {
      return `
        <div class="nce-kp-card" data-q-card="${scopeId}-sp-${idx}">
          <div style="font-weight:600;margin-bottom:8px;">
            ${idx + 1}. ${escapeHtml(q.prompt_zh)} <span class="nce-pos">${escapeHtml(q.pos || '')}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="nce-input" style="flex:1;min-width:180px;" placeholder="输入英文单词..." data-spell-input>
            <button class="btn btn-primary" data-spell-check data-answer="${escapeHtml(q.answer_en)}" data-prompt="${escapeHtml(q.prompt_zh)}">提交 (+5分)</button>
          </div>
          <div class="nce-muted" data-q-feedback style="margin-top:6px;"></div>
        </div>
      `;
    }
    if (type === 'sentence_cloze') {
      return `
        <div class="nce-kp-card" data-q-card="${scopeId}-cl-${idx}">
          <div style="font-weight:600;margin-bottom:4px;">${idx + 1}. ${escapeHtml(q.question_en)}</div>
          <div class="nce-muted" style="margin-bottom:8px;">提示：${escapeHtml(q.hint_zh || '')}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="nce-input" style="flex:1;min-width:180px;" placeholder="填入所缺单词..." data-spell-input>
            <button class="btn btn-primary" data-spell-check data-answer="${escapeHtml(q.answer)}" data-prompt="${escapeHtml(q.question_en)}">核对 (+5分)</button>
          </div>
          <div class="nce-muted" data-q-feedback style="margin-top:6px;"></div>
        </div>
      `;
    }
    return '';
  }).join('');
}

/* ==================== 3. VOCAB RANGE TRAINER ==================== */
async function renderVocabPage() {
  const f = state.vocabFilter;
  const maxLessons = { 1: 144, 2: 96, 3: 60, 4: 48 }[f.book] || 96;

  if (state.vocabSession) {
    return renderVocabSession();
  }

  return `
    <div class="card">
      <h2>🔤 分段课程单词特训</h2>
      <p class="nce-muted" style="margin-bottom:14px;">自由选择某册某段课程的单词进行集中记忆或测验（例如：第2册 第1课 ~ 第20课）。</p>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:14px;">
        <div>
          <label class="nce-muted">选择册数</label>
          <select class="nce-select" id="vBook" style="width:100%;margin-top:4px;">
            <option value="1" ${f.book === 1 ? 'selected' : ''}>第 1 册 (1-144课)</option>
            <option value="2" ${f.book === 2 ? 'selected' : ''}>第 2 册 (1-96课)</option>
            <option value="3" ${f.book === 3 ? 'selected' : ''}>第 3 册 (1-60课)</option>
            <option value="4" ${f.book === 4 ? 'selected' : ''}>第 4 册 (1-48课)</option>
          </select>
        </div>
        <div>
          <label class="nce-muted">起始课号 (1 ~ ${maxLessons})</label>
          <input type="number" class="nce-input" id="vFrom" min="1" max="${maxLessons}" value="${f.fromLesson}" style="margin-top:4px;">
        </div>
        <div>
          <label class="nce-muted">结束课号 (1 ~ ${maxLessons})</label>
          <input type="number" class="nce-input" id="vTo" min="1" max="${maxLessons}" value="${Math.min(f.toLesson, maxLessons)}" style="margin-top:4px;">
        </div>
        <div>
          <label class="nce-muted">练习模式</label>
          <select class="nce-select" id="vMode" style="width:100%;margin-top:4px;">
            <option value="en_to_zh" ${f.mode === 'en_to_zh' ? 'selected' : ''}>英译中四选一</option>
            <option value="zh_to_en" ${f.mode === 'zh_to_en' ? 'selected' : ''}>中译英拼写</option>
            <option value="flashcard" ${f.mode === 'flashcard' ? 'selected' : ''}>单词记忆卡片</option>
          </select>
        </div>
        <div>
          <label class="nce-muted">题量</label>
          <select class="nce-select" id="vCount" style="width:100%;margin-top:4px;">
            <option value="10" ${f.count === 10 ? 'selected' : ''}>10 词</option>
            <option value="15" ${f.count === 15 ? 'selected' : ''}>15 词</option>
            <option value="30" ${f.count === 30 ? 'selected' : ''}>30 词</option>
            <option value="999" ${f.count === 999 ? 'selected' : ''}>全部</option>
          </select>
        </div>
      </div>

      <div class="nce-chip-row" style="margin-bottom:14px;">
        <button class="nce-chip" data-vpreset="1-10">1-10 课</button>
        <button class="nce-chip" data-vpreset="11-20">11-20 课</button>
        <button class="nce-chip" data-vpreset="21-40">21-40 课</button>
        <button class="nce-chip" data-vpreset="1-${maxLessons}">全册</button>
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin-left:8px;">
          <input type="checkbox" id="vOnlyUnmastered" ${f.onlyUnmastered ? 'checked' : ''}>
          <span>仅抽未掌握单词</span>
        </label>
      </div>

      <button class="btn btn-primary" id="vStartBtn">开始单词特训</button>
    </div>
  `;
}

function renderVocabSession() {
  const sess = state.vocabSession;
  if (sess.index >= sess.items.length) {
    const acc = sess.items.length ? Math.round((sess.correct / sess.items.length) * 100) : 0;
    return `
      <div class="card" style="text-align:center;">
        <h2>🎉 本轮单词特训完成！</h2>
        <p style="font-size:1.2em;margin:12px 0;">完成 ${sess.items.length} 词 · 正确 ${sess.correct} 词 (${acc}%)</p>
        <div class="nce-chip-row" style="justify-content:center;">
          <button class="btn btn-primary" id="vExitSession">返回设置</button>
          <button class="btn btn-secondary" id="vRestartSession">再来一轮</button>
        </div>
      </div>
    `;
  }

  const cur = sess.items[sess.index];
  const progressText = `第 ${sess.index + 1} / ${sess.items.length} 词 · 来源：Book ${cur.book} Lesson ${cur.lesson_no}`;

  if (sess.mode === 'flashcard') {
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="nce-muted">${progressText}</span>
          <button class="btn btn-secondary btn-sm" id="vExitSession">结束</button>
        </div>
        <div class="nce-flashcard" id="vFlashcard">
          <div style="display:flex;align-items:center;gap:10px;justify-content:center;">
            <span style="font-size:1.8em;font-weight:700;color:var(--accent);">${escapeHtml(cur.word)}</span>
            <button class="btn btn-secondary btn-sm" data-speak-word="${escapeHtml(cur.word)}" title="听发音">🔊 发音</button>
          </div>
          <div class="nce-ipa" style="margin:6px 0;">${escapeHtml(cur.ipa_ocr || '')} <span class="nce-pos">${escapeHtml(cur.pos || '')}</span></div>
          ${sess.flipped
            ? `<div style="margin-top:14px;font-size:1.2em;font-weight:600;">${escapeHtml(cur.meaning_zh || '')}</div>
               ${(cur.examples || [])[0] ? `<div class="nce-muted" style="margin-top:8px;">${escapeHtml(cur.examples[0].en)}<br>${escapeHtml(cur.examples[0].zh)}</div>` : ''}`
            : `<div class="nce-muted" style="margin-top:16px;">👆 点击卡片翻转查看释义</div>`}
        </div>
        <div class="nce-chip-row" style="justify-content:center;margin-top:16px;">
          <button class="btn btn-secondary" data-fc-rate="0">没记住 (稍后重练)</button>
          <button class="btn btn-primary" data-fc-rate="1">已记住 (+5分)</button>
        </div>
      </div>
    `;
  }

  if (sess.mode === 'en_to_zh') {
    return `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="nce-muted">${progressText}</span>
          <button class="btn btn-secondary btn-sm" id="vExitSession">结束</button>
        </div>
        <div style="font-size:1.5em;font-weight:700;margin-bottom:12px;">
          ${escapeHtml(cur.word)}
          <button class="btn btn-secondary btn-sm" data-speak-word="${escapeHtml(cur.word)}" title="听发音" style="margin:0 6px;">🔊 发音</button>
          <span class="nce-ipa">${escapeHtml(cur.ipa_ocr || '')}</span> <span class="nce-pos">${escapeHtml(cur.pos || '')}</span>
        </div>
        ${cur.options.map((opt, oi) => `
          <button class="nce-quiz-opt ${sess.answered ? (oi === cur.answerIndex ? 'correct' : (oi === sess.pickedIndex ? 'wrong' : '')) : ''}" data-vsess-opt="${oi}" ${sess.answered ? 'disabled' : ''}>
            <strong>${'ABCD'[oi]}.</strong> ${escapeHtml(opt)}
          </button>
        `).join('')}
        ${sess.answered ? `<div style="margin-top:12px;"><button class="btn btn-primary" id="vNextBtn">下一词 ›</button></div>` : ''}
      </div>
    `;
  }

  // zh_to_en
  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span class="nce-muted">${progressText}</span>
        <button class="btn btn-secondary btn-sm" id="vExitSession">结束</button>
      </div>
      <div style="font-size:1.3em;font-weight:700;margin-bottom:12px;">
        ${escapeHtml(cur.meaning_zh)} <span class="nce-pos">${escapeHtml(cur.pos || '')}</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <input type="text" class="nce-input" id="vSpellInput" placeholder="输入英文拼写..." value="${escapeHtml(sess.userInput || '')}" ${sess.answered ? 'disabled' : ''}>
        ${!sess.answered ? `<button class="btn btn-primary" id="vSpellSubmit">提交</button>` : `<button class="btn btn-primary" id="vNextBtn">下一词 ›</button>`}
      </div>
      ${sess.answered ? `<div style="margin-top:10px;font-weight:600;color:${sess.lastOk ? 'var(--success)' : 'var(--error)'};">${sess.lastOk ? '✅ 拼写正确！+5分' : `❌ 正确答案：${escapeHtml(cur.word)}`}</div>` : ''}
    </div>
  `;
}

/* ==================== 4. GRAMMAR SPECIALIST ==================== */
async function renderGrammarPage() {
  const gdata = await loadGrammarIndex();

  if (state.grammarSession) {
    return renderGrammarPracticeSession();
  }

  const f = state.grammarFilter;
  const sq = f.search.trim().toLowerCase();
  const filtered = gdata.items.filter(it => {
    if (f.book && it.book !== f.book) return false;
    if (f.topic && !(it.topics || []).includes(f.topic)) return false;
    if (sq && !it.title.toLowerCase().includes(sq) && !it.explanation.toLowerCase().includes(sq)) return false;
    return true;
  });

  const topicChips = `
    <button class="nce-chip ${!f.topic ? 'active' : ''}" data-gtopic="">全部专题 (${gdata.total})</button>
    ${gdata.topics.map(t => `
      <button class="nce-chip ${f.topic === t.name ? 'active' : ''}" data-gtopic="${escapeHtml(t.name)}">
        ${escapeHtml(t.name)} (${t.count})
      </button>
    `).join('')}
  `;

  const cards = filtered.slice(0, 30).map(it => `
    <div class="nce-kp-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <span class="nce-kp-badge">${escapeHtml(it.lesson_id)}</span>
          <strong>${escapeHtml(it.title)}</strong>
        </div>
        <button class="btn btn-secondary btn-sm" data-jump-lesson="${escapeHtml(it.unit_id || it.lesson_id)}">前往本课</button>
      </div>
      <div class="nce-muted" style="margin-top:4px;">专题：${(it.topics || []).map(t => escapeHtml(t)).join(' / ')}</div>
      <details style="margin-top:8px;">
        <summary style="cursor:pointer;color:var(--accent);">展开语法详解</summary>
        <div class="nce-rich-body">${renderRichText(it.explanation)}</div>
      </details>
    </div>
  `).join('');

  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
        <div>
          <h2>🧩 特定语法专题学习与刷题</h2>
          <p class="nce-muted">选择语法专题查看跨册精讲，或直接抽取对应课程的句子挖空与语法选择题进行专项训练。</p>
        </div>
        <button class="btn btn-primary" id="gStartPracticeBtn" ${filtered.length ? '' : 'disabled'}>
          ⚡ 专项刷题 (匹配 ${filtered.length} 个知识点)
        </button>
      </div>

      <div class="nce-chip-row" style="margin-bottom:12px;">${topicChips}</div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <select class="nce-select" id="gBookFilter">
          <option value="0" ${f.book === 0 ? 'selected' : ''}>全部册数 (1-4册)</option>
          <option value="1" ${f.book === 1 ? 'selected' : ''}>第 1 册</option>
          <option value="2" ${f.book === 2 ? 'selected' : ''}>第 2 册</option>
          <option value="3" ${f.book === 3 ? 'selected' : ''}>第 3 册</option>
          <option value="4" ${f.book === 4 ? 'selected' : ''}>第 4 册</option>
        </select>
        <input type="search" class="nce-input" id="gSearchInput" style="flex:1;min-width:220px;" placeholder="搜索语法关键词，如：时态、被动、定语从句、虚拟..." value="${escapeHtml(f.search)}">
      </div>

      <p class="nce-muted" style="margin-bottom:10px;">共匹配 ${filtered.length} 条语法知识点${filtered.length > 30 ? '（展示前 30 条）' : ''}：</p>
      ${cards || '<p class="nce-muted">没有匹配的语法知识点</p>'}
    </div>
  `;
}

function renderGrammarPracticeSession() {
  const sess = state.grammarSession;
  if (sess.index >= sess.items.length) {
    return `
      <div class="card" style="text-align:center;">
        <h2>🎉 语法专项练习完成！</h2>
        <p style="margin:12px 0;">共练习 ${sess.items.length} 题 · 自动判分正确 ${sess.correct} 题</p>
        <button class="btn btn-primary" id="gExitPractice">返回语法专题</button>
      </div>
    `;
  }
  const cur = sess.items[sess.index];
  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span class="nce-muted">第 ${sess.index + 1} / ${sess.items.length} 题 · 来源：${escapeHtml(cur.lessonId)} (${escapeHtml(cur.topicLabel)})</span>
        <button class="btn btn-secondary btn-sm" id="gExitPractice">结束练习</button>
      </div>
      ${cur.kind === 'cloze'
        ? `
          <div style="font-size:1.15em;font-weight:600;margin-bottom:6px;">${escapeHtml(cur.question_en)}</div>
          <div class="nce-muted" style="margin-bottom:12px;">中文提示：${escapeHtml(cur.hint_zh || '')}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input type="text" class="nce-input" id="gClozeInput" placeholder="输入所缺单词..." value="${escapeHtml(sess.userInput || '')}" ${sess.answered ? 'disabled' : ''}>
            ${!sess.answered ? `<button class="btn btn-primary" id="gClozeSubmit">核对 (+5分)</button>` : `<button class="btn btn-primary" id="gNextBtn">下一题 ›</button>`}
          </div>
          ${sess.answered ? `<div style="margin-top:10px;font-weight:600;color:${sess.lastOk ? 'var(--success)' : 'var(--error)'};">${sess.lastOk ? '✅ 回答正确！' : `❌ 正确答案：${escapeHtml(cur.answer)}`}</div>` : ''}
        `
        : `
          <div class="nce-kp-badge" style="margin-bottom:8px;">原书 Structure 选择题（自测）</div>
          <div style="font-size:1.1em;font-weight:600;margin-bottom:12px;">${escapeHtml(cur.prompt)}</div>
          ${(cur.options || []).map(opt => `
            <button class="nce-quiz-opt" data-mcq-select><strong>${escapeHtml(opt.label)}.</strong> ${escapeHtml(opt.text)}</button>
          `).join('')}
          <div style="margin-top:12px;"><button class="btn btn-primary" id="gNextBtn">下一题 ›</button></div>
        `}
    </div>
  `;
}

/* ==================== 5. RECORDS & SETTINGS ==================== */
function renderRecordsPage() {
  const pts = getPointsState();
  const lv = getLevelInfo(pts.total);
  const wrong = getWrongItems();
  const history = getHistory();
  const settings = getSettings();

  return `
    <div class="card">
      <h2>🏆 积分与等级</h2>
      <p style="font-size:1.2em;font-weight:700;margin:6px 0;">当前积分：${pts.total} · ${lv.name}</p>
      <p class="nce-muted">${lv.nextMin ? `距离下一等级还差 ${lv.nextMin - pts.total} 积分` : '已达到最高等级！'} · 连续打卡 ${pts.streakDays || 0} 天</p>
      <div style="margin-top:12px;max-height:200px;overflow-y:auto;">
        ${(pts.log || []).slice(0, 15).map(l => `
          <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--glass-border);">
            <span>${escapeHtml(l.reason)}</span>
            <strong style="color:var(--success);">+${l.delta}</strong>
          </div>
        `).join('') || '<p class="nce-muted">暂无积分记录，完成课程或练习即可获得积分。</p>'}
      </div>
    </div>

    <div class="card">
      <h2>❌ 错题与生词本 (${wrong.length})</h2>
      ${wrong.length ? wrong.slice(0, 30).map(w => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--glass-border);">
          <div>
            <strong>${escapeHtml(w.prompt)}</strong>
            <div class="nce-muted">参考答案：${escapeHtml(w.answer || '')} (错 ${w.count || 1} 次)</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-remove-wrong="${escapeHtml(w.key)}">已掌握</button>
        </div>
      `).join('') : '<p class="nce-muted">太棒了，当前没有错题记录！</p>'}
    </div>

    <div class="card">
      <h2>🎧 音频接口与数据管理</h2>
      <p class="nce-muted" style="margin-bottom:8px;">音频文件上传到 Cloudflare R2 或本地服务器后，可在此填入基址 URL（如 <code>https://your-r2.dev/audio_nce</code>），课程页将自动显示播放器。</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <input type="url" class="nce-input" id="nceAudioRootInput" style="flex:1;min-width:240px;" placeholder="https://.../audio_nce (留空表示暂未启用)" value="${escapeHtml(settings.audioRoot || '')}">
        <button class="btn btn-primary" id="nceSaveAudioRoot">保存音频接口</button>
      </div>
      <div class="nce-chip-row">
        <button class="btn btn-secondary" id="nceExportBtn">导出学习记录 (JSON)</button>
        <button class="btn btn-secondary" id="nceClearBtn">清空学习记录</button>
      </div>
    </div>

    <div class="card">
      <h2>🕒 最近学习记录</h2>
      ${history.slice(0, 20).map(h => `
        <div style="padding:6px 0;border-bottom:1px solid var(--glass-border);" class="nce-muted">
          ${new Date(h.at).toLocaleString()} — ${escapeHtml(h.title || h.target || h.type)}
        </div>
      `).join('') || '<p class="nce-muted">暂无学习记录</p>'}
    </div>
  `;
}

/* ==================== EVENTS ==================== */
function bindGlobalControls() {
  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });
  document.getElementById('nceThemeToggle')?.addEventListener('click', () => {
    const s = getSettings();
    saveSettings({ theme: s.theme === 'dark' ? 'light' : 'dark' });
    applySettings();
  });
  document.getElementById('nceFontDec')?.addEventListener('click', () => {
    stepFontSize(-1);
    applySettings();
  });
  document.getElementById('nceFontInc')?.addEventListener('click', () => {
    stepFontSize(1);
    applySettings();
  });

  const viewer = document.getElementById('imgViewer');
  viewer?.addEventListener('click', () => {
    viewer.style.display = 'none';
  });
}

function bindPageEvents() {
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.onclick = () => navigate(el.dataset.nav);
  });

  document.querySelectorAll('[data-open-book]').forEach(el => {
    el.onclick = () => navigate('courses', { selectedBook: Number(el.dataset.openBook), selectedItemId: null });
  });

  document.querySelectorAll('[data-jump-lesson]').forEach(el => {
    el.onclick = () => {
      const id = el.dataset.jumpLesson;
      const m = id.match(/^NCE(\d)/i);
      const book = m ? Number(m[1]) : 1;
      navigate('courses', { selectedBook: book, selectedItemId: id, lessonTab: 'text' });
    };
  });

  document.querySelectorAll('[data-select-book]').forEach(el => {
    el.onclick = () => {
      state.selectedBook = Number(el.dataset.selectBook);
      state.selectedItemId = null;
      render();
    };
  });

  document.getElementById('nceCourseSearch')?.addEventListener('input', e => {
    state.courseSearch = e.target.value;
    render();
  });

  document.querySelectorAll('[data-select-item]').forEach(el => {
    el.onclick = () => {
      state.selectedItemId = el.dataset.selectItem;
      state.lessonTab = 'text';
      pushHistory({ type: 'lesson_view', target: state.selectedItemId, title: `查看 ${state.selectedItemId}` });
      render();
    };
  });

  document.getElementById('nceBackToList')?.addEventListener('click', () => {
    state.selectedItemId = null;
    render();
  });

  const lessonAudio = document.getElementById('nceLessonAudio');
  const lessonAudioToggle = document.getElementById('nceLessonAudioToggle');
  if (lessonAudio && lessonAudioToggle) {
    lessonAudioToggle.onclick = () => {
      if (lessonAudio.paused) {
        lessonAudio.play().catch(() => {});
      } else {
        lessonAudio.pause();
      }
    };
    lessonAudio.onplay = () => { lessonAudioToggle.textContent = '⏸ 暂停课文'; };
    lessonAudio.onpause = () => { lessonAudioToggle.textContent = '▶ 播放课文'; };
    lessonAudio.onended = () => { lessonAudioToggle.textContent = '▶ 播放课文'; };
  }
  document.getElementById('nceAudioRate')?.addEventListener('change', e => {
    if (lessonAudio) lessonAudio.playbackRate = Number(e.target.value) || 1;
  });

  document.querySelectorAll('[data-speak-word]').forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation(); // prevent flipping flashcard when clicking pronunciation button
      playWordPronunciation(btn.dataset.speakWord, btn);
    };
  });

  document.querySelectorAll('[data-toggle-lesson-imgs]').forEach(btn => {
    btn.onclick = () => {
      const strip = btn.nextElementSibling;
      if (!strip) return;
      const hidden = strip.style.display === 'none';
      strip.style.display = hidden ? 'flex' : 'none';
      btn.textContent = btn.textContent.replace(hidden ? '显示' : '隐藏', hidden ? '隐藏' : '显示');
    };
  });

  document.getElementById('nceMarkDoneBtn')?.addEventListener('click', e => {
    const id = e.currentTarget.dataset.itemId;
    const title = e.currentTarget.dataset.itemTitle;
    markLessonDone(id, { title });
    render();
  });

  document.querySelectorAll('[data-lesson-tab]').forEach(el => {
    el.onclick = () => {
      state.lessonTab = el.dataset.lessonTab;
      render();
    };
  });

  document.querySelectorAll('[data-text-mode]').forEach(el => {
    el.onclick = () => {
      state.textMode = el.dataset.textMode;
      render();
    };
  });

  document.querySelectorAll('[data-zoom-img]').forEach(img => {
    img.onclick = () => {
      const viewer = document.getElementById('imgViewer');
      const vImg = document.getElementById('imgViewerImg');
      if (viewer && vImg) {
        vImg.src = img.src;
        viewer.style.display = 'flex';
      }
    };
  });

  document.querySelectorAll('[data-toggle-mastered]').forEach(btn => {
    btn.onclick = () => {
      toggleVocabMastered(Number(btn.dataset.book), btn.dataset.toggleMastered, btn.dataset.meaning);
      render();
    };
  });

  document.querySelectorAll('[data-quiz-type]').forEach(btn => {
    btn.onclick = () => {
      state.lessonQuizType = btn.dataset.quizType;
      render();
    };
  });

  // In-lesson MCQ & Auto-graded options
  document.querySelectorAll('[data-mcq-select]').forEach(btn => {
    btn.onclick = () => {
      const parent = btn.parentElement;
      parent.querySelectorAll('[data-mcq-select]').forEach(b => b.classList.remove('correct'));
      btn.classList.add('correct');
    };
  });

  document.querySelectorAll('[data-auto-opt]').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('[data-q-card]');
      if (!card || card.dataset.locked) return;
      card.dataset.locked = '1';
      const ok = btn.dataset.correct === '1';
      card.querySelectorAll('[data-auto-opt]').forEach(b => {
        b.disabled = true;
        if (b.dataset.correct === '1') b.classList.add('correct');
      });
      if (!ok) btn.classList.add('wrong');
      const fb = card.querySelector('[data-q-feedback]');
      if (fb) fb.textContent = ok ? '✅ 回答正确！+5 积分' : `❌ 正确答案：${btn.dataset.ans}`;
      recordQuizAnswer({
        isCorrect: ok,
        points: 5,
        reason: `单词练习答对 (${btn.dataset.word})`,
        wrongItem: ok ? null : { kind: 'vocab', prompt: btn.dataset.word, answer: btn.dataset.ans },
      });
      updatePointsPill();
    };
  });

  document.querySelectorAll('[data-spell-check]').forEach(btn => {
    btn.onclick = () => {
      const card = btn.closest('[data-q-card]');
      const input = card?.querySelector('[data-spell-input]');
      if (!card || !input || card.dataset.locked) return;
      card.dataset.locked = '1';
      const ok = normalizeEnglish(input.value) === normalizeEnglish(btn.dataset.answer);
      input.disabled = true;
      btn.disabled = true;
      const fb = card.querySelector('[data-q-feedback]');
      if (fb) fb.textContent = ok ? '✅ 回答正确！+5 积分' : `❌ 正确答案：${btn.dataset.answer}`;
      recordQuizAnswer({
        isCorrect: ok,
        points: 5,
        reason: '拼写/填空答对',
        wrongItem: ok ? null : { kind: 'spell', prompt: btn.dataset.prompt, answer: btn.dataset.answer },
      });
      updatePointsPill();
    };
  });

  // Vocab range trainer events
  document.getElementById('vBook')?.addEventListener('change', e => {
    state.vocabFilter.book = Number(e.target.value);
    state.vocabFilter.fromLesson = 1;
    state.vocabFilter.toLesson = Math.min(20, { 1: 144, 2: 96, 3: 60, 4: 48 }[state.vocabFilter.book]);
    render();
  });
  document.getElementById('vFrom')?.addEventListener('change', e => { state.vocabFilter.fromLesson = Number(e.target.value) || 1; });
  document.getElementById('vTo')?.addEventListener('change', e => { state.vocabFilter.toLesson = Number(e.target.value) || 20; });
  document.getElementById('vMode')?.addEventListener('change', e => { state.vocabFilter.mode = e.target.value; });
  document.getElementById('vCount')?.addEventListener('change', e => { state.vocabFilter.count = Number(e.target.value); });
  document.getElementById('vOnlyUnmastered')?.addEventListener('change', e => { state.vocabFilter.onlyUnmastered = e.target.checked; });

  document.querySelectorAll('[data-vpreset]').forEach(btn => {
    btn.onclick = () => {
      const [a, b] = btn.dataset.vpreset.split('-').map(Number);
      state.vocabFilter.fromLesson = a;
      state.vocabFilter.toLesson = b;
      render();
    };
  });

  document.getElementById('vStartBtn')?.addEventListener('click', startVocabSession);
  document.getElementById('vRestartSession')?.addEventListener('click', startVocabSession);
  document.getElementById('vExitSession')?.addEventListener('click', () => {
    state.vocabSession = null;
    render();
  });

  document.getElementById('vFlashcard')?.addEventListener('click', () => {
    if (state.vocabSession) {
      state.vocabSession.flipped = !state.vocabSession.flipped;
      render();
    }
  });
  document.querySelectorAll('[data-fc-rate]').forEach(btn => {
    btn.onclick = () => {
      const ok = btn.dataset.fcRate === '1';
      const sess = state.vocabSession;
      const cur = sess.items[sess.index];
      recordVocabResult(cur.book, cur.word, ok, cur);
      if (ok) {
        sess.correct += 1;
        addPoints(5, `单词卡片掌握：${cur.word}`);
      }
      sess.index += 1;
      sess.flipped = false;
      render();
    };
  });

  document.querySelectorAll('[data-vsess-opt]').forEach(btn => {
    btn.onclick = () => {
      const sess = state.vocabSession;
      if (!sess || sess.answered) return;
      const oi = Number(btn.dataset.vsessOpt);
      const cur = sess.items[sess.index];
      const ok = oi === cur.answerIndex;
      sess.answered = true;
      sess.pickedIndex = oi;
      if (ok) sess.correct += 1;
      recordVocabResult(cur.book, cur.word, ok, cur);
      recordQuizAnswer({
        isCorrect: ok,
        points: 5,
        reason: `分段单词特训：${cur.word}`,
        wrongItem: ok ? null : { kind: 'vocab', prompt: cur.word, answer: cur.meaning_zh },
      });
      render();
    };
  });

  document.getElementById('vSpellSubmit')?.addEventListener('click', () => {
    const sess = state.vocabSession;
    const inp = document.getElementById('vSpellInput');
    if (!sess || !inp || sess.answered) return;
    const cur = sess.items[sess.index];
    const ok = normalizeEnglish(inp.value) === normalizeEnglish(cur.word);
    sess.userInput = inp.value;
    sess.answered = true;
    sess.lastOk = ok;
    if (ok) sess.correct += 1;
    recordVocabResult(cur.book, cur.word, ok, cur);
    recordQuizAnswer({
      isCorrect: ok,
      points: 5,
      reason: `单词拼写特训：${cur.word}`,
      wrongItem: ok ? null : { kind: 'spell', prompt: cur.meaning_zh, answer: cur.word },
    });
    render();
  });

  document.getElementById('vNextBtn')?.addEventListener('click', () => {
    if (!state.vocabSession) return;
    state.vocabSession.index += 1;
    state.vocabSession.answered = false;
    state.vocabSession.userInput = '';
    render();
  });

  // Grammar events
  document.querySelectorAll('[data-gtopic]').forEach(btn => {
    btn.onclick = () => {
      state.grammarFilter.topic = btn.dataset.gtopic;
      render();
    };
  });
  document.getElementById('gBookFilter')?.addEventListener('change', e => {
    state.grammarFilter.book = Number(e.target.value);
    render();
  });
  document.getElementById('gSearchInput')?.addEventListener('input', e => {
    state.grammarFilter.search = e.target.value;
    render();
  });
  document.getElementById('gStartPracticeBtn')?.addEventListener('click', startGrammarPractice);
  document.getElementById('gExitPractice')?.addEventListener('click', () => {
    state.grammarSession = null;
    render();
  });
  document.getElementById('gClozeSubmit')?.addEventListener('click', () => {
    const sess = state.grammarSession;
    const inp = document.getElementById('gClozeInput');
    if (!sess || !inp || sess.answered) return;
    const cur = sess.items[sess.index];
    const ok = normalizeEnglish(inp.value) === normalizeEnglish(cur.answer);
    sess.userInput = inp.value;
    sess.answered = true;
    sess.lastOk = ok;
    if (ok) sess.correct += 1;
    recordQuizAnswer({
      isCorrect: ok,
      points: 5,
      reason: `语法专项填空 (${cur.lessonId})`,
      wrongItem: ok ? null : { kind: 'grammar_cloze', prompt: cur.question_en, answer: cur.answer },
    });
    render();
  });
  document.getElementById('gNextBtn')?.addEventListener('click', () => {
    if (!state.grammarSession) return;
    state.grammarSession.index += 1;
    state.grammarSession.answered = false;
    state.grammarSession.userInput = '';
    render();
  });

  // Records & Settings events
  document.querySelectorAll('[data-remove-wrong]').forEach(btn => {
    btn.onclick = () => {
      removeWrongItem(btn.dataset.removeWrong);
      render();
    };
  });
  document.getElementById('nceSaveAudioRoot')?.addEventListener('click', () => {
    const val = document.getElementById('nceAudioRootInput')?.value || '';
    saveSettings({ audioRoot: val.trim() });
    alert('音频接口基址已保存！');
    render();
  });
  document.getElementById('nceExportBtn')?.addEventListener('click', () => {
    const blob = new Blob([exportAllData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `nce_learning_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });
  document.getElementById('nceClearBtn')?.addEventListener('click', () => {
    if (confirm('确定要清空所有本地学习记录和积分吗？此操作不可撤销。')) {
      clearAllProgress();
      render();
    }
  });
}

async function startVocabSession() {
  const words = await loadVocabAll();
  const f = state.vocabFilter;
  const mastery = getVocabMastery();
  const from = Math.min(f.fromLesson, f.toLesson);
  const to = Math.max(f.fromLesson, f.toLesson);

  let pool = words.filter(w => w.book === f.book && w.lesson_no >= from && w.lesson_no <= to);
  if (f.onlyUnmastered) {
    pool = pool.filter(w => !mastery[`b${w.book}:${String(w.word).toLowerCase()}`]?.mastered);
  }
  if (!pool.length) {
    alert('当前课程范围内没有符合条件的单词！');
    return;
  }

  const picked = shuffleArray(pool).slice(0, f.count >= 999 ? pool.length : f.count);
  const meaningPool = words.map(w => w.meaning_zh).filter(Boolean);

  const items = picked.map(w => {
    if (f.mode !== 'en_to_zh') return w;
    const distractors = [];
    let guard = 0;
    while (distractors.length < 3 && guard < 100) {
      guard++;
      const cand = meaningPool[Math.floor(Math.random() * meaningPool.length)];
      if (cand && cand !== w.meaning_zh && !distractors.includes(cand)) {
        distractors.push(cand);
      }
    }
    const opts = shuffleArray([w.meaning_zh, ...distractors]);
    return {
      ...w,
      options: opts,
      answerIndex: opts.indexOf(w.meaning_zh),
    };
  });

  state.vocabSession = {
    mode: f.mode,
    items,
    index: 0,
    correct: 0,
    answered: false,
    flipped: false,
    userInput: '',
  };
  render();
}

async function startGrammarPractice() {
  const gdata = await loadGrammarIndex();
  const f = state.grammarFilter;
  const sq = f.search.trim().toLowerCase();
  const matchedKps = gdata.items.filter(it => {
    if (f.book && it.book !== f.book) return false;
    if (f.topic && !(it.topics || []).includes(f.topic)) return false;
    if (sq && !it.title.toLowerCase().includes(sq) && !it.explanation.toLowerCase().includes(sq)) return false;
    return true;
  });

  const targetLessons = new Map();
  for (const kp of matchedKps) {
    const key = kp.unit_id || kp.lesson_id;
    if (!targetLessons.has(key)) {
      targetLessons.set(key, { book: kp.book, id: key, topicLabel: (kp.topics || [])[0] || '语法' });
    }
  }

  const booksNeeded = [...new Set([...targetLessons.values()].map(x => x.book))];
  await Promise.all(booksNeeded.map(b => loadBook(b)));

  const questions = [];
  for (const info of targetLessons.values()) {
    const bdata = cache.books[String(info.book)];
    const item = info.book === 1
      ? bdata.units.find(u => u.unit_id === info.id)
      : bdata.lessons.find(l => l.id === info.id);
    if (!item || !item.quiz) continue;

    for (const cl of (item.quiz.sentence_cloze || []).slice(0, 2)) {
      questions.push({ kind: 'cloze', lessonId: info.id, topicLabel: info.topicLabel, ...cl });
    }
    for (const mcq of (item.quiz.textbook_mcq || []).filter(m => /structure/i.test(m.section || '')).slice(0, 2)) {
      questions.push({ kind: 'mcq', lessonId: info.id, topicLabel: info.topicLabel, ...mcq });
    }
  }

  if (!questions.length) {
    alert('当前筛选的语法知识点暂无对应可抽取的练习题，请尝试放宽筛选条件。');
    return;
  }

  state.grammarSession = {
    items: shuffleArray(questions).slice(0, 15),
    index: 0,
    correct: 0,
    answered: false,
    userInput: '',
  };
  render();
}

// Init
bindGlobalControls();
render();
