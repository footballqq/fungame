// 错题本：列出做错的题，点击进错题重做
import { allProblems } from '../data.js';
import { wrongProblemIds } from '../storage.js';
import { esc } from '../ui.js';

export async function renderWrong(app) {
  const ids = wrongProblemIds();
  if (!ids.length) {
    app.innerHTML = `<div class="card result-hero"><div class="big">🎉</div><p>错题本是空的，太厉害了！</p><a class="btn primary" href="#/">回课程</a></div>`;
    return;
  }
  const all = await allProblems();
  const byId = new Map(all.map(p => [p.id, p]));
  const rows = ids.map(id => {
    const p = byId.get(id);
    if (!p) return '';
    return `
      <div class="card wrong-item" data-id="${esc(id)}">
        <span class="tag star">${'★'.repeat(p.stars)}</span>
        <span class="tag gray">${esc(p.lecture_title)}</span>
        <span class="qsnippet">${esc(p.problem_markdown
          .replace(/!?\[[^\]]*\]\([^)]*\)/g, '')
          .replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\pm/g, '±')
          .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
          .replace(/\\cdot/g, '·').replace(/\\dots|\\ldots/g, '…')
          .replace(/\\\(|\\\)|\\\[|\\\]/g, '').replace(/<[^>]+>/g, '')
          .replace(/\s+/g, ' ').trim().slice(0, 60))}</span>
        <span class="btn sm">重做 →</span>
      </div>`;
  }).join('');
  app.innerHTML = `
    <h1 class="page-title">错题本</h1>
    <p class="page-sub">${ids.length} 道攻克目标 · 点击进入重做</p>
    ${rows}
    <div style="margin-top:14px"><a class="btn primary" href="#/practice?mode=wrong">一键全部重做</a></div>`;
  app.querySelectorAll('.wrong-item').forEach(el => {
    el.onclick = () => { location.hash = `#/practice?mode=wrong` }; // 简化：统一重做全部错题
  });
}
