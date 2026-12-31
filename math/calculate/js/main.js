// 入口：路由装配 + 顶栏统计
import { warmAll } from './data.js';
import { gameInfo } from './storage.js';
import { renderHome } from './views/home.js';
import { renderLecture } from './views/lecture.js';
import { renderPractice } from './views/practice.js';
import { renderMix } from './views/mix.js';
import { renderPK } from './views/pk.js';
import { renderWrong } from './views/wrong.js';
import { renderExam } from './views/exam.js';

const app = document.getElementById('app');

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const params = new URLSearchParams(qs || '');
  const segs = path.split('/').filter(Boolean);
  return { segs, params };
}

async function route() {
  const { segs, params } = parseHash();
  // 顶栏高亮
  const navKey = segs[0] || 'home';
  document.querySelectorAll('.topnav a').forEach(a => {
    a.classList.toggle('active', a.dataset.nav === (navKey === 'lecture' || navKey === 'practice' ? 'home' : navKey));
  });
  updateTopStats();

  try {
    if (!segs.length) await renderHome(app);
    else if (segs[0] === 'lecture' && segs[1]) await renderLecture(app, segs[1]);
    else if (segs[0] === 'practice') await renderPractice(app, params);
    else if (segs[0] === 'mix') await renderMix(app);
    else if (segs[0] === 'exam') await renderExam(app, params);
    else if (segs[0] === 'pk') await renderPK(app);
    else if (segs[0] === 'wrong') await renderWrong(app);
    else app.innerHTML = '<div class="loading-card">页面不存在</div>';
  } catch (err) {
    app.innerHTML = `<div class="card result-hero"><div class="big">😵</div>
      <p>加载出错了：${String(err.message || err)}</p>
      <p style="color:#6b7a99;font-size:13px">如果直接双击打开 index.html，请改用本地服务（见 README）。</p>
      <a class="btn primary" href="#/">回首页</a></div>`;
  }
}

function updateTopStats() {
  const g = gameInfo();
  document.getElementById('top-stats').innerHTML =
    `<span>积分 <b>${g.points}</b></span><span>最高连对 <b>${g.best_streak}</b>🔥</span>`;
}

window.addEventListener('hashchange', route);

(async function boot() {
  try { await warmAll(); } catch (e) { /* 单页仍可打开，具体页面会兜底报错 */ }
  route();
})();
