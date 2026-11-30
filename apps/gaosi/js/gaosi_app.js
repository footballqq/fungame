import { starBadge, renderRichMarkdown, gradeGaosiAnswer, renderMath, resolveImageUrl } from './gaosi_utils.js';
import { getProgress, getHistory, getDone, getWrong, recordGaosiAnswer, markWrongMastered } from './gaosi_store.js';

const DATA_ROOT = 'data_gaosi';
let indexCache = null;
const gradeCache = {};
let currentPage = 'home';
let practiceState = null; // { problems, index, results, showSolution }
let setupFilters = {
  grades: [3, 4],
  categories: [],
  lectures: [], // ["3-8", "4-1", ...]
  showAllLectures: true,
  tiers: [],
  stars: [1, 2, 3, 4, 5],
  mode: 'ladder',
  excludeDone: true,
  count: 10,
};

const TIER_ORDER = { '兴趣篇': 1, '拓展篇': 2, '超越篇': 3 };

async function loadIndex() {
  if (indexCache) return indexCache;
  const resp = await fetch(`${DATA_ROOT}/index.json`);
  indexCache = await resp.json();
  return indexCache;
}

async function loadGrade(grade) {
  const key = String(grade);
  if (gradeCache[key]) return gradeCache[key];
  const resp = await fetch(`${DATA_ROOT}/grade${grade}.json`);
  const data = await resp.json();
  gradeCache[key] = data.problems || [];
  return gradeCache[key];
}

async function loadProblemsByGrades(grades) {
  const list = await Promise.all(grades.map(g => loadGrade(g)));
  return list.flat();
}

function navigate(page, params = {}) {
  currentPage = page;
  render(params);
}

async function render(params = {}) {
  const app = document.getElementById('app');
  try {
    switch (currentPage) {
      case 'home': app.innerHTML = await renderHome(); break;
      case 'practice-setup': app.innerHTML = await renderPracticeSetup(); break;
      case 'practice': app.innerHTML = renderPractice(); break;
      case 'browse': app.innerHTML = await renderBrowse(params); break;
      case 'wrong': app.innerHTML = renderWrongBook(); break;
      default: app.innerHTML = '<div class="card">页面未找到</div>';
    }
    bindEvents();
    renderMath(app);
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="card"><h2>加载出错</h2><p>${e.message}</p></div>`;
  }
}

async function renderHome() {
  const idx = await loadIndex();
  const prog = getProgress();
  const rate = prog.total_answered > 0 ? Math.round((prog.total_correct / prog.total_answered) * 100) : 0;
  const activeWrong = Object.values(getWrong()).filter(w => w.st !== 'mastered').length;
  const recent = getHistory().slice(-8).reverse();

  return `
    <div class="stats">
      <div class="stat-card"><div class="num">${idx.total_problems}</div><div class="label">题库总量</div></div>
      <div class="stat-card"><div class="num">${prog.total_answered}</div><div class="label">已练习</div></div>
      <div class="stat-card"><div class="num">${rate}%</div><div class="label">正确率</div></div>
      <div class="stat-card"><div class="num">${activeWrong}</div><div class="label">待巩固错题</div></div>
    </div>
    <div class="card">
      <h2>快速开始</h2>
      <p style="color:var(--text-secondary);margin-bottom:12px;">覆盖 3–6 年级 96 讲、7 大竞赛知识模块，支持兴趣/拓展/超越分层练习与详细解析。</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary" data-nav="practice-setup">筛选 / 闯关练习</button>
        <button class="btn btn-secondary" data-nav="browse">按章节专题浏览</button>
        <button class="btn btn-secondary" data-nav="wrong">错题本</button>
      </div>
    </div>
    ${recent.length ? `
      <div class="card">
        <h2>最近练习</h2>
        ${recent.map(h => `
          <div class="tree-item" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--glass-border);">
            <span>[${h.id}] ${h.g}年级 第${h.ln}讲《${h.lt}》 ${starBadge(h.stars)}</span>
            <span>${h.ok === true ? '✓' : h.ok === false ? '✗' : '•'}</span>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

async function renderPracticeSetup() {
  const idx = await loadIndex();
  const cats = Object.keys(idx.categories || {});
  const activeGrades = setupFilters.grades.length ? setupFilters.grades : [3, 4, 5, 6];
  const allLectures = [];
  for (const g of activeGrades) {
    const gInfo = idx.grades[String(g)] || { lectures: [] };
    for (const l of gInfo.lectures) {
      if (l.problem_count > 0) {
        allLectures.push({ ...l, grade: g, key: `${g}-${l.lecture_no}` });
      }
    }
  }
  const visibleLectures = setupFilters.categories.length
    ? allLectures.filter(l => setupFilters.categories.includes(l.category))
    : allLectures;

  return `
    <div class="card">
      <h2>筛选练习设置</h2>
      <div style="margin:12px 0;">
        <div style="margin-bottom:6px;font-weight:600;">年级</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${[3, 4, 5, 6].map(g => `<button class="gs-chip ${setupFilters.grades.includes(g) ? 'active' : ''}" data-fg="grades" data-val="${g}">${g}年级</button>`).join('')}
        </div>
      </div>
      <div style="margin:12px 0;">
        <div style="margin-bottom:6px;font-weight:600;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span>知识模块（导引7大总类，不选则全部）</span>
          <button class="btn btn-secondary btn-sm" id="selectAllCatsBtn">全选模块</button>
          <button class="btn btn-secondary btn-sm" id="clearCatsBtn">清空</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${cats.map(c => `<button class="gs-chip ${setupFilters.categories.includes(c) ? 'active' : ''}" data-fg="categories" data-val="${c}">${c}</button>`).join('')}
        </div>
      </div>
      <div style="margin:12px 0;">
        <div style="margin-bottom:6px;font-weight:600;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span>导引分类标题（具体专题，已选 ${setupFilters.lectures.length} 讲，不选则按上方模块）</span>
          <button class="btn btn-secondary btn-sm" id="toggleAllLecturesBtn">
            ${setupFilters.showAllLectures ? '收起专题列表' : `列出全部导引标题 (${visibleLectures.length}讲)`}
          </button>
          ${setupFilters.showAllLectures ? `
            <button class="btn btn-secondary btn-sm" id="selectAllLecturesBtn">全选当前专题</button>
            <button class="btn btn-secondary btn-sm" id="clearLecturesBtn">清空专题</button>
          ` : ''}
        </div>
        ${setupFilters.showAllLectures ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:8px;">
            ${visibleLectures.map(l => {
              const active = setupFilters.lectures.includes(l.key);
              return `
                <div class="card" data-fg="lectures" data-val="${l.key}"
                  style="margin:0;cursor:pointer;padding:10px 12px;border:2px solid ${active ? 'var(--accent)' : 'var(--glass-border)'};background:${active ? 'rgba(99,102,241,0.14)' : 'var(--bg-card)'};">
                  <div style="font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                    <span>${l.grade}年 第${l.lecture_no}讲 · ${l.title}</span>
                    ${active ? '<span style="color:var(--accent);font-weight:700;">✓</span>' : ''}
                  </div>
                  <div style="font-size:0.82rem;color:var(--text-muted);margin-top:4px;">${l.category} · ${l.problem_count} 题</div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
      <div style="margin:12px 0;">
        <div style="margin-bottom:6px;font-weight:600;">篇目（不选则全部）</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${['兴趣篇', '拓展篇', '超越篇'].map(t => `<button class="gs-chip ${setupFilters.tiers.includes(t) ? 'active' : ''}" data-fg="tiers" data-val="${t}">${t}</button>`).join('')}
        </div>
      </div>
      <div style="margin:12px 0;">
        <div style="margin-bottom:6px;font-weight:600;">星级难度</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${[1, 2, 3, 4, 5].map(s => `<button class="gs-chip ${setupFilters.stars.includes(s) ? 'active' : ''}" data-fg="stars" data-val="${s}">${s}★</button>`).join('')}
        </div>
      </div>
      <div style="margin:12px 0;display:flex;gap:16px;flex-wrap:wrap;align-items:center;">
        <label><input type="radio" name="gsMode" value="ladder" ${setupFilters.mode === 'ladder' ? 'checked' : ''}> 阶梯闯关（兴趣→拓展→超越）</label>
        <label><input type="radio" name="gsMode" value="random" ${setupFilters.mode === 'random' ? 'checked' : ''}> 随机抽题</label>
        <label><input type="checkbox" id="gsExcludeDone" ${setupFilters.excludeDone ? 'checked' : ''}> 跳过已做题目</label>
      </div>
      <div style="margin:12px 0;display:flex;gap:8px;align-items:center;">
        <span>题量：</span>
        ${[5, 10, 20, 50].map(n => `<button class="gs-chip ${setupFilters.count === n ? 'active' : ''}" data-count="${n}">${n}题</button>`).join('')}
      </div>
      <div style="margin-top:16px;">
        <button class="btn btn-primary" id="startPracticeBtn">开始练习</button>
      </div>
    </div>
  `;
}

function renderPractice() {
  if (!practiceState || !practiceState.problems.length) {
    return `<div class="card"><p>没有符合条件的题目。</p><button class="btn btn-secondary" data-nav="practice-setup">返回设置</button></div>`;
  }
  const { problems, index, results, showSolution } = practiceState;
  const p = problems[index];
  const res = results[p.id];
  const hasAutoAns = Boolean((p.answer_short || '').trim());
  const hasAnyAns = hasAutoAns || Boolean((p.solution_markdown || '').trim());

  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
        <div>
          <span class="gs-badge">${p.grade}年级 · 第${p.lecture_no}讲《${p.lecture_title}》</span>
          <span class="gs-badge">${p.category}</span>
          <span class="gs-badge">${p.tier}</span>
          ${starBadge(p.stars)}
        </div>
        <div style="color:var(--text-muted);font-size:0.9rem;">第 ${index + 1} / ${problems.length} 题 · ${p.id}</div>
      </div>

      <div class="gs-md" style="margin-bottom:16px;">
        ${renderRichMarkdown(p.problem_markdown)}
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px;">
        <input type="text" id="gsAnswerInput" placeholder="输入你的答案（多问可用分号或逗号隔开）"
          value="${res ? (res.userAns || '') : ''}"
          style="flex:1;min-width:220px;padding:10px 12px;border-radius:8px;border:1px solid var(--glass-border);background:var(--bg-input);color:var(--text-primary);">
        <button class="btn btn-primary" id="submitAnsBtn">提交答案</button>
        <button class="btn btn-secondary" id="toggleSolBtn">${showSolution ? '隐藏解析' : '查看答案与解析'}</button>
      </div>

      ${res ? `
        <div style="margin-bottom:12px;padding:10px 12px;border-radius:8px;background:${res.correct === true ? 'rgba(16,185,129,0.15)' : res.correct === false ? 'rgba(244,63,94,0.15)' : 'rgba(245,158,11,0.15)'};">
          ${res.msg}
        </div>
      ` : ''}

      ${showSolution ? `
        <div class="gs-solution-box">
          <div style="font-weight:600;margin-bottom:8px;">参考答案与详细解析</div>
          ${hasAnyAns ? `
            ${hasAutoAns ? `<div style="margin-bottom:8px;"><strong>标准答案：</strong><div class="gs-md">${renderRichMarkdown(p.answer_short)}</div></div>` : ''}
            ${p.solution_markdown ? `<div class="gs-md">${renderRichMarkdown(p.solution_markdown)}</div>` : ''}
          ` : `
            <p style="color:var(--text-muted);">本题暂无自动匹配解析，请参考原书第${p.grade}年级第${p.lecture_no}讲答案页（约第 ${(p.answer_book_pages || []).join(', ') || '讲次对应'} 页）。</p>
          `}
        </div>
      ` : ''}

      <div style="display:flex;justify-content:space-between;margin-top:16px;">
        <button class="btn btn-secondary" id="prevProbBtn" ${index === 0 ? 'disabled' : ''}>上一题</button>
        <button class="btn btn-primary" id="nextProbBtn" ${index >= problems.length - 1 ? 'disabled' : ''}>下一题</button>
      </div>
    </div>
  `;
}

async function renderBrowse(params = {}) {
  const idx = await loadIndex();
  const grade = Number(params.grade || 3);
  const gInfo = idx.grades[String(grade)] || { lectures: [] };
  const selectedLecture = params.lecture ? Number(params.lecture) : null;
  let lectureProblems = [];
  let currentLectureObj = null;

  if (selectedLecture) {
    currentLectureObj = gInfo.lectures.find(l => l.lecture_no === selectedLecture);
    const all = await loadGrade(grade);
    lectureProblems = all.filter(p => p.lecture_no === selectedLecture);
  }

  return `
    <div class="card">
      <h2>专题浏览</h2>
      <div style="display:flex;gap:8px;margin:10px 0 16px;">
        ${[3, 4, 5, 6].map(g => `<button class="gs-chip ${g === grade ? 'active' : ''}" data-browse-grade="${g}">${g}年级</button>`).join('')}
      </div>
      ${selectedLecture && currentLectureObj ? `
        <div style="margin-bottom:14px;">
          <button class="btn btn-secondary btn-sm" data-browse-grade="${grade}">← 返回${grade}年级目录</button>
          <button class="btn btn-primary btn-sm" id="practiceLectureBtn" data-grade="${grade}" data-lecture="${selectedLecture}" style="margin-left:8px;">练习本讲全部（${lectureProblems.length}题）</button>
          <h3 style="margin-top:12px;">第${currentLectureObj.lecture_no}讲《${currentLectureObj.title}》</h3>
          ${currentLectureObj.overview ? `<div class="gs-overview">${currentLectureObj.overview}</div>` : ''}
        </div>
        ${lectureProblems.map(p => {
          const hasAns = Boolean((p.answer_short || '').trim());
          const hasSol = Boolean((p.solution_markdown || '').trim());
          return `
          <div style="padding:12px 0;border-bottom:1px solid var(--glass-border);">
            <div style="margin-bottom:6px;">
              <span class="gs-badge">${p.tier} #${p.problem_no}</span>
              ${starBadge(p.stars)}
              <span style="color:var(--text-muted);font-size:0.85rem;">${p.id}</span>
            </div>
            <div class="gs-md">${renderRichMarkdown(p.problem_markdown)}</div>
            <details class="gs-solution-box" style="margin-top:8px;padding:10px 12px;">
              <summary style="cursor:pointer;font-weight:600;color:var(--accent-hover);">查看答案与解题思路</summary>
              <div style="margin-top:8px;">
                ${(hasAns || hasSol) ? `
                  ${hasAns ? `<div style="margin-bottom:8px;"><strong>标准答案：</strong><div class="gs-md">${renderRichMarkdown(p.answer_short)}</div></div>` : ''}
                  ${hasSol ? `<div><strong>解题思路：</strong><div class="gs-md">${renderRichMarkdown(p.solution_markdown)}</div></div>` : ''}
                ` : `
                  <p style="color:var(--text-muted);">本题暂无自动匹配解析，请参考原书第${p.grade}年级第${p.lecture_no}讲答案页（约第 ${(p.answer_book_pages || []).join(', ') || '讲次对应'} 页）。</p>
                `}
              </div>
            </details>
          </div>
          `;
        }).join('')}
      ` : `
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;">
          ${gInfo.lectures.map(l => `
            <div class="card" style="margin:0;cursor:pointer;padding:12px;" data-browse-grade="${grade}" data-browse-lecture="${l.lecture_no}">
              <div style="font-weight:600;">第${l.lecture_no}讲 · ${l.title}</div>
              <div style="font-size:0.85rem;color:var(--text-muted);margin-top:4px;">${l.category} · ${l.problem_count} 题</div>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderWrongBook() {
  const wrong = Object.values(getWrong()).filter(w => w.st !== 'mastered');
  if (!wrong.length) {
    return `<div class="card"><h2>错题本</h2><p style="color:var(--text-muted);">太棒了，当前没有待巩固的错题！</p></div>`;
  }
  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h2>错题本（${wrong.length}题）</h2>
        <button class="btn btn-primary btn-sm" id="practiceWrongBtn">重练全部错题</button>
      </div>
      ${wrong.map(w => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--glass-border);">
          <span>[${w.id}] ${w.g}年级 第${w.ln}讲《${w.lt}》 (${w.tier}) ${starBadge(w.stars)}</span>
          <button class="btn btn-secondary btn-sm" data-master-id="${w.id}">标记已掌握</button>
        </div>
      `).join('')}
    </div>
  `;
}

function bindEvents() {
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.onclick = () => navigate(el.dataset.nav);
  });

  document.querySelectorAll('[data-fg]').forEach(el => {
    el.onclick = () => {
      const key = el.dataset.fg;
      const val = key === 'grades' || key === 'stars' ? Number(el.dataset.val) : el.dataset.val;
      const arr = setupFilters[key];
      const i = arr.indexOf(val);
      if (i >= 0) arr.splice(i, 1);
      else arr.push(val);
      // Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render();
    };
  });

  document.querySelectorAll('[data-count]').forEach(el => {
    el.onclick = () => {
      setupFilters.count = Number(el.dataset.count);
      render();
    };
  });

  const selectAllCatsBtn = document.getElementById('selectAllCatsBtn');
  if (selectAllCatsBtn) {
    selectAllCatsBtn.onclick = async () => {
      const idx = await loadIndex();
      setupFilters.categories = Object.keys(idx.categories || {});
      render();
    };
  }
  const clearCatsBtn = document.getElementById('clearCatsBtn');
  if (clearCatsBtn) {
    clearCatsBtn.onclick = () => {
      setupFilters.categories = [];
      render();
    };
  }
  const toggleAllLecturesBtn = document.getElementById('toggleAllLecturesBtn');
  if (toggleAllLecturesBtn) {
    toggleAllLecturesBtn.onclick = () => {
      setupFilters.showAllLectures = !setupFilters.showAllLectures;
      render();
    };
  }
  const selectAllLecturesBtn = document.getElementById('selectAllLecturesBtn');
  if (selectAllLecturesBtn) {
    selectAllLecturesBtn.onclick = () => {
      const keys = Array.from(document.querySelectorAll('[data-fg="lectures"]')).map(el => el.dataset.val);
      setupFilters.lectures = Array.from(new Set([...setupFilters.lectures, ...keys]));
      render();
    };
  }
  const clearLecturesBtn = document.getElementById('clearLecturesBtn');
  if (clearLecturesBtn) {
    clearLecturesBtn.onclick = () => {
      setupFilters.lectures = [];
      render();
    };
  }

  document.querySelectorAll('input[name="gsMode"]').forEach(el => {
    el.onchange = () => { setupFilters.mode = el.value; };
  });

  const exDone = document.getElementById('gsExcludeDone');
  if (exDone) exDone.onchange = () => { setupFilters.excludeDone = exDone.checked; };

  const startBtn = document.getElementById('startPracticeBtn');
  if (startBtn) {
    startBtn.onclick = async () => {
      const grades = setupFilters.grades.length ? setupFilters.grades : [3, 4, 5, 6];
      let pool = await loadProblemsByGrades(grades);
      if (setupFilters.lectures.length) {
        const lecSet = new Set(setupFilters.lectures);
        pool = pool.filter(p => lecSet.has(`${p.grade}-${p.lecture_no}`));
      } else if (setupFilters.categories.length) {
        pool = pool.filter(p => setupFilters.categories.includes(p.category));
      }
      if (setupFilters.tiers.length) {
        pool = pool.filter(p => setupFilters.tiers.includes(p.tier));
      }
      if (setupFilters.stars.length) {
        pool = pool.filter(p => !p.stars || setupFilters.stars.includes(Number(p.stars)));
      }
      if (setupFilters.excludeDone) {
        const done = getDone();
        pool = pool.filter(p => done[p.id] === undefined);
      }
      if (setupFilters.mode === 'ladder') {
        pool.sort((a, b) =>
          a.grade - b.grade ||
          a.lecture_no - b.lecture_no ||
          (TIER_ORDER[a.tier] || 99) - (TIER_ORDER[b.tier] || 99) ||
          (a.stars || 99) - (b.stars || 99) ||
          a.problem_no - b.problem_no
        );
      } else {
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }
      }
      practiceState = { problems: pool.slice(0, setupFilters.count), index: 0, results: {}, showSolution: false };
      navigate('practice');
    };
  }

  const submitBtn = document.getElementById('submitAnsBtn');
  if (submitBtn) {
    submitBtn.onclick = () => {
      const p = practiceState.problems[practiceState.index];
      const userAns = (document.getElementById('gsAnswerInput')?.value || '').trim();
      const graded = gradeGaosiAnswer(userAns, p.answer_short);
      practiceState.results[p.id] = { ...graded, userAns };
      practiceState.showSolution = true;
      recordGaosiAnswer(p, userAns, graded.correct);
      // Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render();
    };
  }

  const solBtn = document.getElementById('toggleSolBtn');
  if (solBtn) {
    solBtn.onclick = () => {
      practiceState.showSolution = !practiceState.showSolution;
      // Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render();
    };
  }

  const prevBtn = document.getElementById('prevProbBtn');
  if (prevBtn) prevBtn.onclick = () => { practiceState.index--; practiceState.showSolution = false; // Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render(); };

  const nextBtn = document.getElementById('nextProbBtn');
  if (nextBtn) nextBtn.onclick = () => { practiceState.index++; practiceState.showSolution = false; // Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render(); };

  document.querySelectorAll('[data-browse-grade]').forEach(el => {
    el.onclick = () => navigate('browse', {
      grade: el.dataset.browseGrade,
      lecture: el.dataset.browseLecture || null,
    });
  });

  const pracLecBtn = document.getElementById('practiceLectureBtn');
  if (pracLecBtn) {
    pracLecBtn.onclick = async () => {
      const all = await loadGrade(Number(pracLecBtn.dataset.grade));
      const probs = all.filter(p => p.lecture_no === Number(pracLecBtn.dataset.lecture));
      practiceState = { problems: probs, index: 0, results: {}, showSolution: false };
      navigate('practice');
    };
  }

  document.querySelectorAll('[data-master-id]').forEach(el => {
    el.onclick = () => {
      markWrongMastered(el.dataset.masterId);
      // Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render();
    };
  });

  const pracWrongBtn = document.getElementById('practiceWrongBtn');
  if (pracWrongBtn) {
    pracWrongBtn.onclick = async () => {
      const wrongIds = new Set(Object.values(getWrong()).filter(w => w.st !== 'mastered').map(w => w.id));
      const all = await loadProblemsByGrades([3, 4, 5, 6]);
      const probs = all.filter(p => wrongIds.has(p.id));
      practiceState = { problems: probs, index: 0, results: {}, showSolution: false };
      navigate('practice');
    };
  }

  // Inline image zoom modal
  const viewer = document.getElementById('imgViewer');
  const viewerImg = document.getElementById('imgViewerImg');
  document.querySelectorAll('.gs-inline-img').forEach(img => {
    img.onclick = () => {
      viewerImg.src = img.src;
      viewer.style.display = 'flex';
    };
  });
  if (viewer) viewer.onclick = () => { viewer.style.display = 'none'; };
}

// Scratchpad init
(function initScratchpad() {
  const pad = document.getElementById('scratchpad');
  const canvas = document.getElementById('scratchCanvas');
  const toggle = document.getElementById('toggleScratch');
  const clear = document.getElementById('clearScratch');
  const close = document.getElementById('closeScratch');
  if (!pad || !canvas || !toggle) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;

  function resize() {
    canvas.width = pad.clientWidth || 360;
    canvas.height = (pad.clientHeight || 320) - 40;
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
  }
  toggle.onclick = () => {
    pad.style.display = pad.style.display === 'none' ? 'block' : 'none';
    if (pad.style.display === 'block') resize();
  };
  if (close) close.onclick = () => { pad.style.display = 'none'; };
  if (clear) clear.onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);

  canvas.onpointerdown = e => { drawing = true; ctx.beginPath(); ctx.moveTo(e.offsetX, e.offsetY); };
  canvas.onpointermove = e => { if (!drawing) return; ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); };
  canvas.onpointerup = () => { drawing = false; };
})();

// Theme init (default warm beige 'light', optional 'dark')
(function initTheme() {
  const saved = localStorage.getItem('gs_theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('gsThemeToggle');
  if (btn) {
    btn.textContent = saved === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'light';
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('gs_theme', next);
      btn.textContent = next === 'dark' ? '☀️ 米色调' : '🌙 黑色调';
    };
  }
})();

render();
