// 首页：课程卡片列表
import { loadCatalog } from '../data.js';
import { lectureProgress, getDiagnose, gameInfo } from '../storage.js';

export async function renderHome(app) {
  const catalog = await loadCatalog();

  // 汇总每讲进度（读 localStorage）
  const cards = catalog.lectures.map(l => {
    const diag = getDiagnose(l.slug);
    const tierLine = Object.entries(l.tier_dist).map(([k, v]) => `${k.replace('篇', '')}${v}`).join(' · ');
    return `
      <div class="card lec-card" data-slug="${l.slug}">
        <div class="lec-head">
          <span class="lec-grade">${l.grade} 年级</span>
          <span class="lec-title">${l.lecture_no}. ${l.title}</span>
        </div>
        <div class="lec-method">${l.method}</div>
        <div class="lec-meta">
          <span>${l.problem_count} 题</span><span>${tierLine}</span>
          <span class="lec-stars">${'★'.repeat(Math.round(avgStar(l.star_dist)))}☆</span>
          ${diag ? `<span class="tag ${diag.score >= 80 ? 't1' : 't3'}">摸底 ${diag.score} 分</span>` : ''}
        </div>
        <div class="lec-progress"><i style="width:${0}%"></i></div>
        <div class="lec-meta"><span class="progress-label">加载中…</span></div>
      </div>`;
  }).join('');

  const g = gameInfo();
  app.innerHTML = `
    <h1 class="page-title">计算巧算 · 12 讲专项训练营</h1>
    <p class="page-sub">高思导引 3~6 年级 · 383 道原书题 · 学技巧 → 摸底 → 针对性练。当前积分 <b style="color:var(--gold)">${g.points}</b> · 最高连对 ${g.best_streak} 🔥</p>
    <div class="grid-cards">${cards}</div>
    <p style="margin-top:18px;color:#6b7a99;font-size:13px">💡 建议：先点进课件学「技巧套路」→ 做「学前摸底」→ 只练薄弱技巧。想换口味就玩「综合挑战」或「双人对战」。</p>`;

  // 异步填充进度
  import('../data.js').then(async ({ loadLecture }) => {
    for (const card of app.querySelectorAll('.lec-card')) {
      const slug = card.dataset.slug;
      const lec = await loadLecture(slug);
      const prog = lectureProgress(lec.problems.map(p => p.id));
      const bar = card.querySelector('.lec-progress > i');
      const label = card.querySelector('.progress-label');
      if (bar) bar.style.width = `${prog.pct}%`;
      if (label) label.textContent = prog.done ? `已练 ${prog.done}/${prog.total} 题 · 答对率 ${prog.total ? Math.round(prog.correct / Math.max(1, prog.done) * 100) : 0}%` : `未开始 · 共 ${prog.total} 题`;
    }
  });

  app.querySelectorAll('.lec-card').forEach(el => {
    el.onclick = () => { location.hash = `#/lecture/${el.dataset.slug}`; };
  });
}

function avgStar(starDist) {
  let sum = 0, n = 0;
  for (const [s, c] of Object.entries(starDist)) { sum += Number(s) * c; n += c; }
  return n ? sum / n : 0;
}
