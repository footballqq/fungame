// 高思导引工具函数：IMG_ROOT 解析、富文本渲染、星级展示、多问判分

export function getImgRoot() {
  try {
    const params = new URLSearchParams(location.search);
    const q = params.get('imgRoot');
    if (q) return q.replace(/\/+$/, '');
  } catch {}
  if (typeof window !== 'undefined' && window.IMG_ROOT) {
    return String(window.IMG_ROOT).replace(/\/+$/, '');
  }
  try {
    if (typeof location !== 'undefined' && location.hostname.endsWith('.pages.dev')) {
      return 'https://pub-bdfae4d0af3a482494691abe07411e09.r2.dev';
    }
  } catch {}
  return '';
}

export function resolveImageUrl(relPath) {
  if (!relPath) return '';
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const clean = String(relPath).replace(/^\/+/, '');
  const root = getImgRoot();
  return root ? `${root}/${clean}` : clean;
}

export function starBadge(stars) {
  if (!stars) return '<span class="gs-stars" title="星级未标注">☆</span>';
  const n = Math.max(1, Math.min(5, Number(stars)));
  return `<span class="gs-stars" title="${n}星难度">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
}

export function renderRichMarkdown(md) {
  if (!md) return '';
  let html = String(md);
  // Render markdown image links ![alt](path)
  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, path) => {
    const src = resolveImageUrl(path.trim());
    return `<img src="${src}" alt="${alt || '配图'}" class="gs-inline-img" loading="lazy">`;
  });
  // Preserve line breaks outside HTML tables
  const parts = html.split(/(<table[\s\S]*?<\/table>)/gi);
  return parts
    .map(part => {
      if (/^<table/i.test(part)) return part;
      return part
        .replace(/\n{2,}/g, '</p><p>')
        .replace(/\n/g, '<br>');
    })
    .join('');
}

export function normalizeAns(ans) {
  if (!ans) return '';
  return String(ans)
    .trim()
    .replace(/\s+/g, '')
    .replace(/，/g, ',')
    .replace(/；/g, ';')
    .replace(/：/g, ':')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/[０-９]/g, s => String.fromCharCode(s.charCodeAt(0) - 65248))
    .replace(/[＋－×÷＝]/g, s => ({ '＋': '+', '－': '-', '×': '*', '÷': '/', '＝': '=' }[s] || s))
    .toLowerCase();
}

export function gradeGaosiAnswer(userAns, answerShort) {
  if (!answerShort || !String(answerShort).trim()) {
    return { correct: null, msg: '该题暂无自动判分标准答案，请对照解析核对' };
  }
  const ua = normalizeAns(userAns);
  const ca = normalizeAns(answerShort);
  if (!ua) return { correct: false, msg: '未作答' };
  if (ua === ca) return { correct: true, msg: '回答正确！' };

  // Strip numbered sub-question labels like "(1)100;(2)300" -> ["100", "300"]
  const splitSub = s =>
    s
      .split(/[;,、]/)
      .map(x => x.replace(/^\(\d+\)/, '').trim())
      .filter(Boolean);

  const cParts = splitSub(ca);
  const uParts = splitSub(ua);
  if (cParts.length > 1 && uParts.length === cParts.length) {
    const ok = uParts.every((u, i) => u === cParts[i]);
    return { correct: ok, msg: ok ? '回答正确！' : '部分或全部答案有误，请查看解析' };
  }

  return { correct: false, msg: '答案有误，请查看解析' };
}

export function renderMath(el) {
  if (typeof window !== 'undefined' && window.renderMathInElement && el) {
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      throwOnError: false,
    });
  }
}
