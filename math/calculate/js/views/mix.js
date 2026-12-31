// 综合挑战：跨讲次筛选 + 随机组卷
import { allProblems, loadCatalog, loadMethods } from '../data.js';

export async function renderMix(app) {
  const catalog = await loadCatalog();
  const problems = await allProblems();

  app.innerHTML = `
    <h1 class="page-title">综合挑战</h1>
    <p class="page-sub">跨讲次混排 10 题 · 检验真功夫，防止只会单一套路</p>
    <div class="card">
      <div class="filters">
        <label>年级</label>
        <select id="m-grade"><option value="">全部</option><option>3</option><option>4</option><option>5</option><option>6</option></select>
        <label>篇目</label>
        <select id="m-tier"><option value="">全部</option><option>兴趣篇</option><option>拓展篇</option><option>超越篇</option></select>
        <label>最低星级</label>
        <select id="m-star">
          <option value="1">★+</option><option value="2">★★+</option>
          <option value="3" selected>★★★+</option><option value="4">★★★★+</option><option value="5">★★★★★</option>
        </select>
        <label>题量</label>
        <select id="m-count"><option>5</option><option selected>10</option><option>15</option><option>20</option></select>
        <button class="btn primary" id="m-go">🎯 开始挑战</button>
        <button class="btn" id="m-exam" title="按当前筛选生成可打印的 A4 试卷">🖨 生成试卷</button>
        <span id="m-avail" style="color:#6b7a99;font-size:13px"></span>
      </div>
      <div class="chip-row" id="m-lectures">
        ${catalog.lectures.map(l => `<button class="chip on" data-slug="${l.slug}">${l.grade}·${l.title}</button>`).join('')}
      </div>
    </div>`;

  const sel = new Set(catalog.lectures.map(l => l.slug));
  const chips = app.querySelectorAll('#m-lectures .chip');
  chips.forEach(c => c.onclick = () => {
    const slug = c.dataset.slug;
    if (sel.has(slug)) { if (sel.size > 1) { sel.delete(slug); c.classList.remove('on'); } }
    else { sel.add(slug); c.classList.add('on'); }
    updateAvail();
  });

  const gradeSel = document.getElementById('m-grade');
  const tierSel = document.getElementById('m-tier');
  const starSel = document.getElementById('m-star');
  const countSel = document.getElementById('m-count');
  const availEl = document.getElementById('m-avail');

  function currentPool() {
    return problems.filter(p => sel.has(p.lecture_slug)
      && (!gradeSel.value || p.grade === Number(gradeSel.value))
      && (!tierSel.value || p.tier === tierSel.value)
      && p.stars >= Number(starSel.value)
      && p.judge && p.judge.mode !== 'manual');
  }
  function updateAvail() { availEl.textContent = `可选 ${currentPool().length} 题`; }
  [gradeSel, tierSel, starSel].forEach(s => s.onchange = updateAvail);
  updateAvail();

  document.getElementById('m-go').onclick = () => {
    const pool = currentPool();
    if (!pool.length) { availEl.textContent = '这个条件下没有题，放宽一点吧'; return; }
    // 组卷：先随机，再按星级从易到难排列
    const n = Number(countSel.value);
    const picked = pool.slice().sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => a.stars - b.stars);
    // 通过 sessionStorage 把组卷传给 practice 页
    sessionStorage.setItem('mix_paper', JSON.stringify(picked.map(p => p.id)));
    location.hash = '#/practice?mode=mix';
  };

  document.getElementById('m-exam').onclick = () => {
    const qs = new URLSearchParams({ mode: 'mix', count: countSel.value });
    if (gradeSel.value) qs.set('grade', gradeSel.value);
    if (tierSel.value) qs.set('tier', tierSel.value);
    qs.set('minStar', starSel.value);
    location.hash = `#/exam?${qs}`;
  };
}
