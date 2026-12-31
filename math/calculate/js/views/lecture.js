// 课件页：本讲方法论讲解 + 各练习入口（含学前摸底）
import { loadLectureFull } from '../data.js';
import { renderMath, esc, solutionHTML } from '../ui.js';
import { getDiagnose } from '../storage.js';

export async function renderLecture(app, slug) {
  const { lec, methods } = await loadLectureFull(slug);
  const diag = getDiagnose(slug);

  const methodHTML = methods
    ? methods.methods.map(m => `
      <div class="card method-card">
        <div class="method-head">
          <span class="method-badge">${esc(m.id)}</span>
          <span class="method-name">${esc(m.name)}</span>
        </div>
        <div class="method-essence">${esc(m.essence)}</div>
        <ol class="method-steps">${m.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        <div class="method-example"><b>例</b> ${esc(m.example?.brief || '')}
          ${m.example?.problem_id ? `<button class="btn ghost sm" data-pid="${esc(m.example.problem_id)}">看原题</button>` : ''}</div>
        <div class="method-warning">⚠️ ${esc(m.warning || '')}</div>
        <div class="method-go"><a class="btn sm" href="#/practice?mode=method&slug=${slug}&mid=${esc(m.id)}">练这个技巧（${(methods.problem_method_map && Object.values(methods.problem_method_map).filter(x => x.includes(m.id)).length) || (m.problem_ids || []).length} 题）→</a></div>
      </div>`).join('')
    : `<div class="card">本讲方法论数据生成中，先做整讲练习。</div>`;

  app.innerHTML = `
    <a class="btn ghost sm" href="#/">← 返回课程</a>
    <h1 class="page-title">${lec.grade} 年级第 ${lec.lecture_no} 讲 · ${lec.title}</h1>
    <p class="page-sub">${esc(methods?.intro || lec.method)} · 共 ${lec.problem_count} 题</p>

    <div class="card" style="margin-bottom:16px">
      <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <b>怎么学这一讲？</b>
        <a class="btn primary" href="#/practice?mode=diagnose&slug=${slug}">${diag ? '再测一次摸底' : '🎯 学前摸底（5~6 题）'}</a>
        ${diag ? `<span style="color:#6b7a99;font-size:13.5px">上次摸底 ${diag.score} 分${diag.weak?.length ? `，薄弱：${diag.detail.filter(d => d.weak).map(d => d.name).join('、')}` : '，掌握不错，可直接挑战高星题'}</span>` : ''}
      </div>
    </div>

    <h2 class="page-sub" style="font-size:17px;color:var(--ink);font-weight:800">📐 本讲技巧套路</h2>
    <div class="method-list">${methodHTML}</div>

    <h2 class="page-sub" style="font-size:17px;color:var(--ink);font-weight:800">📝 整讲练习</h2>
    <div class="card">
      <div class="filters">
        <label>篇目</label>
        <select id="f-tier">
          <option value="">全部</option><option>兴趣篇</option><option>拓展篇</option><option>超越篇</option>
        </select>
        <label>星级</label>
        <select id="f-star-min">
          <option value="1">★</option><option value="2">★★</option><option value="3">★★★</option>
          <option value="4">★★★★</option><option value="5">★★★★★</option>
        </select>
        <span style="color:#6b7a99">至</span>
        <select id="f-star-max">
          <option value="1">★</option><option value="2">★★</option><option value="3">★★★</option>
          <option value="4">★★★★</option><option value="5" selected>★★★★★</option>
        </select>
        <a class="btn primary" id="f-go">开始练习</a>
        <a class="btn" id="f-exam" title="按当前筛选生成可打印的 A4 试卷">🖨 生成试卷</a>
        <span style="color:#6b7a99;font-size:13px" id="f-count"></span>
      </div>
    </div>`;

  renderMath(app);

  // 例题按钮 → 顺手给出解答弹层（用 practice 单题模式太重，这里内联展示）
  const pidBtn = app.querySelectorAll('[data-pid]');
  pidBtn.forEach(btn => {
    btn.onclick = () => {
      const p = lec.problems.find(x => x.id === btn.dataset.pid);
      if (!p) return;
      const box = document.createElement('div');
      box.className = 'card method-example';
      box.style.marginTop = '10px';
      box.innerHTML = `<b>原题</b><div class="q-body">${p.problem_markdown}</div><b>解答</b><div class="q-solution open">${solutionHTML(p)}</div>`;
      btn.closest('.method-example').after(box);
      renderMath(box);
      btn.disabled = true;
    };
  });

  // 筛选练习（星级为范围：min ~ max）
  const tierSel = document.getElementById('f-tier');
  const starMin = document.getElementById('f-star-min');
  const starMax = document.getElementById('f-star-max');
  const countEl = document.getElementById('f-count');
  const clampRange = () => {
    if (Number(starMin.value) > Number(starMax.value)) starMax.value = starMin.value;
  };
  const updateCount = () => {
    clampRange();
    const tier = tierSel.value, lo = Number(starMin.value), hi = Number(starMax.value);
    const n = lec.problems.filter(p => (!tier || p.tier === tier) && p.stars >= lo && p.stars <= hi).length;
    countEl.textContent = `共 ${n} 题`;
  };
  tierSel.onchange = starMin.onchange = starMax.onchange = updateCount;
  updateCount();
  document.getElementById('f-go').onclick = () => {
    clampRange();
    const tier = tierSel.value, lo = starMin.value, hi = starMax.value;
    location.hash = `#/practice?mode=lecture&slug=${slug}${tier ? `&tier=${tier}` : ''}&minStar=${lo}&maxStar=${hi}`;
  };
  document.getElementById('f-exam').onclick = () => {
    clampRange();
    const tier = tierSel.value, lo = starMin.value, hi = starMax.value;
    location.hash = `#/exam?mode=lecture&slug=${slug}${tier ? `&tier=${tier}` : ''}&minStar=${lo}&maxStar=${hi}`;
  };
}
