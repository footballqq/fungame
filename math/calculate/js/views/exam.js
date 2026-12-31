// 试卷模式：筛选题目 → A4 排版预览 → 打印（题目间留计算空间，末页可选参考答案）
import { loadCatalog, loadLectureFull, allProblems } from '../data.js';
import { shuffle } from '../engine.js';
import { renderMath, renderMarkdown, esc, fitKatex } from '../ui.js';

const COUNTS = [5, 8, 10, 12, 15, 20];

export async function renderExam(app, params) {
  const mode = params.get('mode') || 'lecture';
  const slug = params.get('slug');
  const tier = params.get('tier') || '';
  const minStar = Number(params.get('minStar') || 1);
  const maxStar = Number(params.get('maxStar') || 5);
  let count = Number(params.get('count') || 10);
  if (!COUNTS.includes(count)) count = 10;

  // 组卷池
  let pool, paperTitle;
  if (mode === 'lecture') {
    const { lec } = await loadLectureFull(slug);
    pool = lec.problems.filter(p => (!tier || p.tier === tier) && p.stars >= minStar && p.stars <= maxStar);
    paperTitle = `${lec.title}（${lec.method}）`;
  } else {
    const catalog = await loadCatalog();
    const grade = params.get('grade') || '';
    pool = (await allProblems()).filter(p =>
      p.judge && p.judge.mode !== 'manual'
      && (!grade || p.grade === Number(grade))
      && (!tier || p.tier === tier) && p.stars >= minStar && p.stars <= maxStar);
    paperTitle = `综合挑战卷 · ${catalog.lectures.length} 讲混排`;
  }
  if (!pool.length) {
    app.innerHTML = `<div class="card result-hero"><p>该条件下没有题目，请放宽筛选。</p><a class="btn ghost" href="#/">返回</a></div>`;
    return;
  }
  pool = pool.filter(p => p.judge && p.judge.mode !== 'manual'); // 试卷只用可核对答案的题
  if (!pool.length) {
    app.innerHTML = `<div class="card result-hero"><p>该条件下没有可核对答案的题目。</p><a class="btn ghost" href="#/">返回</a></div>`;
    return;
  }

  const metaBits = [
    tier || '全部篇目',
    minStar === maxStar ? `${'★'.repeat(minStar)}` : `${'★'.repeat(minStar)}~${'★'.repeat(maxStar)}`,
  ].join(' · ');

  app.innerHTML = `
    <div class="exam-toolbar no-print">
      <a class="btn ghost sm" href="${mode === 'lecture' ? `#/lecture/${slug}` : '#/mix'}">← 返回</a>
      <label>题数</label>
      <select id="e-count">${COUNTS.map(c => `<option value="${c}" ${c === count ? 'selected' : ''}>${c} 题</option>`).join('')}</select>
      <label><input type="checkbox" id="e-answers" checked> 附参考答案页</label>
      <button class="btn" id="e-reshuffle">🔄 换一批</button>
      <button class="btn primary" id="e-print">🖨 打印试卷</button>
      <span style="color:#6b7a99;font-size:13px">池中共 ${pool.length} 题 · A4 排版 · 题间已留计算空间</span>
    </div>
    <div id="paper-mount"></div>`;

  const mount = document.getElementById('paper-mount');
  let current = [];
  const build = () => {
    const showAns = document.getElementById('e-answers').checked;
    current = shuffle(pool).slice(0, Math.min(count, pool.length)).sort((a, b) => a.stars - b.stars);
    const items = current.map((p, i) => {
      const blankH = p.problem_images?.length ? 26 : 40; // 有图题留白小一些(mm)
      return `
        <div class="exam-item">
          <div class="q-no">${i + 1}.</div>
          <div class="q-body">${renderMarkdown(p.problem_markdown)}</div>
          <div class="exam-blank" style="height:${blankH}mm"></div>
        </div>`;
    }).join('');
    const answers = current.map((p, i) => {
      const j = p.judge;
      const a = j?.answers?.length
        ? (j.answers.length > 1 ? j.answers.map((x, k) => `(${k + 1}) ${x}`).join('  ') : String(j.answers[0]))
        : (p.answer_short || '—');
      return `<li>${esc(a)}</li>`;
    }).join('');
    mount.innerHTML = `
      <div class="paper">
        <div class="paper-head">
          <div class="paper-title">计算巧算练习卷 · ${esc(paperTitle)}</div>
          <div class="paper-meta">
            <span>${metaBits}</span><span>共 ${current.length} 题</span>
            <span>姓名：__________</span><span>日期：__________</span>
            <span>用时：______</span><span>对：____ 错：____</span>
          </div>
        </div>
        <div class="exam-list">${items}</div>
        <div class="exam-answers" id="e-answer-page" style="${showAns ? '' : 'display:none'}">
          <h3 class="ans-title">参考答案</h3>
          <div class="ans-hint">参考答案（已倒置印刷 —— 将试卷旋转 180° 查看，正面做题时看不到答案）</div>
          <ol class="ans-list">${answers}</ol>
        </div>
      </div>`;
    renderMath(mount);
    fitKatex(mount);
  };
  build();

  document.getElementById('e-count').onchange = e => { count = Number(e.target.value); build(); };
  document.getElementById('e-reshuffle').onclick = build;
  document.getElementById('e-answers').onchange = e => {
    document.getElementById('e-answer-page').style.display = e.target.checked ? '' : 'none';
  };
  document.getElementById('e-print').onclick = () => window.print();
}
