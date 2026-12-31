// 通用 UI：KaTeX 渲染、题目卡、toast

export function renderMath(el) {
  if (!el) return;
  const tryRender = () => {
    if (window.renderMathInElement) {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true },
          { left: '$$', right: '$$', display: true },
        ],
        throwOnError: false,
      });
      return true;
    }
    return false;
  };
  if (!tryRender()) {
    const handler = () => { if (tryRender()) document.removeEventListener('katex-ready', handler); };
    document.addEventListener('katex-ready', handler);
  }
}

const TIER_TAG = { '兴趣篇': 't1', '拓展篇': 't2', '超越篇': 't3' };

/** 收缩超宽的块级 KaTeX 公式（打印两栏时防溢出重叠），逐步缩小字号直到适配 */
export function fitKatex(root, minPct = 55) {
  if (!root) return;
  root.querySelectorAll('.katex-display').forEach(el => {
    el.style.fontSize = '';
    let size = 100, guard = 0;
    while (el.scrollWidth > el.clientWidth + 1 && size > minPct && guard++ < 12) {
      size -= 5;
      el.style.fontSize = size + '%';
    }
  });
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** 题目头部标签行 */
export function problemTags(p) {
  return `
    <span class="tag ${TIER_TAG[p.tier] || 'gray'}">${esc(p.tier)}</span>
    <span class="tag star">${'★'.repeat(p.stars || 0)}${'☆'.repeat(Math.max(0, 5 - (p.stars || 0)))}</span>
    <span class="tag gray">${esc(p.lecture_title)}</span>`;
}

/** markdown 极简渲染：段落 + 图片 + <center> + HTML 表格透传（OCR 产出已是安全 HTML 表格） */
export function renderMarkdown(md) {
  if (!md) return '';
  let html = md
    // 图片
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (m, alt, src) => {
      if (src.startsWith('data/images/')) return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`;
      return '';
    })
    .replace(/<center>/g, '<div class="figcap" style="text-align:center;color:#6b7a99;font-size:13px">')
    .replace(/<\/center>/g, '</div>');
  // 按空行分段
  html = html.split(/\n\s*\n/).map(seg => {
    const t = seg.trim();
    if (!t) return '';
    if (/^<(div|table|img|ul|ol)/.test(t)) return t;
    return `<p>${t.replace(/\n/g, '<br>')}</p>`;
  }).join('');
  return html;
}

/** 生成一道题的答题区（自动判分输入框或自评按钮） */
export function answerZoneHTML(p) {
  const j = p.judge;
  if (!j || (j.mode === 'manual')) {
    return `
      <div class="q-anszone">
        <div class="self-judge">
          <button class="btn ok self-yes">✓ 我做对了</button>
          <button class="btn danger self-no">✗ 不会 / 做错了</button>
        </div>
      </div>`;
  }
  const n = j.answers.length;
  const labels = (j.labels && j.labels.length) ? j.labels : j.answers.map((_, i) => `(${i + 1})`);
  const inputs = n === 1
    ? `<input class="ans-input" placeholder="输入答案" autocomplete="off">`
    : j.answers.map((_, i) => `
        <span class="ans-label">${esc(labels[i] || `(${i + 1})`)}</span>
        <input class="ans-input" data-blank="${i}" style="width:110px" autocomplete="off">`).join('');
  const hint = j.note ? `<span style="color:#6b7a99;font-size:13px">${esc(j.note)}</span>` : '';
  return `
    <div class="q-anszone">
      ${inputs} ${hint}
      <button class="btn primary q-submit">提交</button>
    </div>`;
}

export function solutionHTML(p) {
  const j = p.judge;
  // 错位题：原书 OCR 解答不展示，用程序校验的答案与提示替代
  if (p.answer_suspect) {
    const ans = j && Array.isArray(j.answers) && j.answers.length
      ? j.answers.map((a, i) => `(${i + 1}) ${a}`).join('　')
      : (p.answer_short || '（待补充）');
    return `
      <div class="q-solution" data-solution>
        <p class="suspect-note">⚠️ 本题原书 OCR 解答文本疑似错位（题不对版），以下为程序校验的正确答案。</p>
        <p><b>正确答案：</b>${esc(ans)}</p>
        ${j && j.note ? `<p><b>提示：</b>${esc(j.note)}</p>` : ''}
        ${j && j.answer_source === 'ai' ? `<p style="color:#9aa7c2;font-size:12px">（答案经 AI 解题并验算校准）</p>` : ''}
      </div>`;
  }
  if (!p.solution_markdown && !p.answer_short) {
    // 原书答案缺失但已由 AI 补答：展示校验答案与提示
    if (j && j.answer_source === 'ai' && Array.isArray(j.answers) && j.answers.length) {
      const ans = j.answers.length > 1
        ? j.answers.map((a, i) => `(${i + 1}) ${a}`).join('　')
        : String(j.answers[0]);
      return `
        <div class="q-solution" data-solution>
          <p><b>正确答案：</b>${esc(ans)}</p>
          ${j.note ? `<p><b>提示：</b>${esc(j.note)}</p>` : ''}
          <p style="color:#9aa7c2;font-size:12px">（本题原书答案缺失，由 AI 解题验算补充）</p>
        </div>`;
    }
    return '';
  }
  const src = p.solution_markdown || (p.answer_short ? `<p><b>答案：</b>${esc(p.answer_short)}</p>` : '');
  return `
    <div class="q-solution" data-solution>
      ${p.answer_short && p.solution_markdown ? `<p><b>答案：</b>${esc(p.answer_short)}</p>` : ''}
      ${renderMarkdown(src)}
      ${j && j.answer_source === 'ai' ? `<p style="color:#9aa7c2;font-size:12px">（本题原书答案缺失，答案由 AI 解题验算补充）</p>` : ''}
    </div>`;
}

export function toast(msg, ms = 1800) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), ms);
}
