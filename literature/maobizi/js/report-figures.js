/* report-figures.js — 「数学报告」里的实时图示。
 * 每一张图都由笔墨引擎（brush-engine.js）当场算出、画在 <canvas> 上，没有预制的图片。
 * 页面里放 <figure class="fig" data-fig="名称" data-h="高度">，内含一个 <canvas>；
 * 可选的 .fig-ctl 里放控件，以 data-k 取值（滑块、勾选框、单行文字、下拉框）。
 * 坐标：各图一律按 830 宽的逻辑画布作画，再整体缩放到画布的实际宽度。 */
(function () {
  'use strict';
  const BE = window.BrushEngine;
  if (!BE) return;
  const EM = BE.EM, TAU = Math.PI * 2, LW = 830, CH = '永';
  const INK = '#211c17', GHOST = '#cdc0a3', ACC = '#a33a2b', BLUE = '#2f6b9a', MUTED = '#7b6b51';
  const GRID = 'rgba(60,45,25,.22)', FAINT = 'rgba(60,45,25,.1)', CURVE = 'rgba(60,45,25,.24)';
  const SANS = (getComputedStyle(document.documentElement).getPropertyValue('--sans') || 'sans-serif').trim();
  const fnt = (px, w) => (w || 400) + ' ' + px + 'px ' + SANS;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const PITCH = { l: 17, m: 13, s: 10, xs: 8.2 }, PITCH_NAME = { l: '大', m: '中', s: '小', xs: '特小' };
  const GAP = 0.24;                                    // 与工坊里「字距」的缺省值一致
  /** 宽度倍率里与方向、弧长无关的那一项：肥瘦、轻盈、瘦金 */
  const SIGMA = over => { const p = BE.norm(over); return clamp(Math.sqrt(p.futosa / 12), 0.5, 2) * (1 - 0.45 * p.karumi / 100) * (p.soukinka ? 0.56 : 1); };

  // ---------------------------------------------------------------- 数据
  const store = { s1: null, styles: null };
  let loading = null, tier2 = null;
  const getJSON = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status + ' ' + url); return r.json(); });
  const load = () => (loading || (loading = getJSON('data/styles.json')
    .then(st => getJSON('data/strokes-1.json').then(s1 => { store.styles = st.styles; store.s1 = s1.strokes; }))));
  const geomCache = new Map();
  function geom(ch) {
    let g = geomCache.get(ch);
    if (!g) { g = BE.prepareGlyph(store.s1[ch]); geomCache.set(ch, g); }
    return g;
  }
  async function ensure(ch) {                          // 用到的字不在常用卷里时，再取次常用卷
    if (store.s1[ch]) return true;
    if (!tier2) tier2 = getJSON('data/strokes-2.json').then(j => Object.assign(store.s1, j.strokes)).catch(() => null);
    await tier2;
    return !!store.s1[ch];
  }
  const seedOf = ch => BE.hashSeed(ch.codePointAt(0), 7);

  // ---------------------------------------------------------------- 字形工具
  /** 切向：前后各 win 个采样的弦方向（与引擎同一算法；引擎未导出，此处照写一份供画中线用） */
  function tangents(pts, win) {
    const n = pts.length, T = new Float64Array(n * 2);
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - win)], b = pts[Math.min(n - 1, i + win)];
      let dx = b.x - a.x, dy = b.y - a.y;
      const L = Math.hypot(dx, dy) || 1;
      T[i * 2] = dx / L; T[i * 2 + 1] = dy / L;
    }
    return T;
  }
  /** 楷书骨架本来的轮廓（字框坐标，y 向下），按笔分组：strokes[笔序][轮廓序号] = [x0, y0, x1, y1, …] */
  function rawPolys(ch) {
    return geom(ch).strokes.map(st => {
      const T = tangents(st.c, 3);
      return st.o.map(o => {
        const q = [];
        for (let i = 0; i < o.J.length; i++) { const j = o.J[i], tx = T[j * 2], ty = T[j * 2 + 1]; q.push(st.c[j].x + ty * o.A[i] + tx * o.B[i], st.c[j].y - tx * o.A[i] + ty * o.B[i]); }
        return q;
      });
    });
  }
  /** 以 prm 写一个字，落在以 (cx, cy) 为字心、边长 size 的字框里 */
  function glyph(ch, over, size, cx, cy) {
    const r = BE.styleGlyph(geom(ch), BE.norm(over), size, cx, cy, seedOf(ch));
    return { polys: r.polys, strokes: r.strokes };
  }
  /** 字字微差：与 app.js 的 jitterOf 同一算法 */
  function jitterOf(prm, seed) {
    const j = clamp(BE.norm(prm).kuzushi / 4, 0.15, 1), r = BE.mulberry32(seed), rot = (r() * 2 - 1) * 0.024 * j;
    return { s: 1 + (r() * 2 - 1) * 0.05 * j, cos: Math.cos(rot), sin: Math.sin(rot), x: (r() * 2 - 1) * 0.035 * j, y: (r() * 2 - 1) * 0.035 * j };
  }
  /** 把以 (0, 0) 为字心写好的字，按字字微差旋转、缩放、平移后落到 (cx, cy) */
  function withJitter(g0, size, cx, cy, j) {
    const dx = cx + j.x * size, dy = cy + j.y * size, k = j.s, a = j.cos, b = j.sin;
    const tr = p => { const x = p.x * k, y = p.y * k; return { x: dx + a * x - b * y, y: dy + b * x + a * y }; };
    return { polys: g0.polys.map(p => { const q = []; for (let i = 0; i < p.length; i += 2) { const t = tr({ x: p[i], y: p[i + 1] }); q.push(t.x, t.y); } return q; }), strokes: [] };
  }
  const view = (x0, y0, w, h, bx) => {                 // 把字框包围盒 bx = [xmin, ymin, xmax, ymax] 居中装进矩形
    const k = Math.min(w / (bx[2] - bx[0]), h / (bx[3] - bx[1]));
    return { k, x: x => x0 + (w - (bx[2] - bx[0]) * k) / 2 + (x - bx[0]) * k, y: y => y0 + (h - (bx[3] - bx[1]) * k) / 2 + (y - bx[1]) * k };
  };
  const bbox = polys => {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const p of polys) for (let i = 0; i < p.length; i += 2) { if (p[i] < a) a = p[i]; if (p[i] > c) c = p[i]; if (p[i + 1] < b) b = p[i + 1]; if (p[i + 1] > d) d = p[i + 1]; }
    return [a, b, c, d];
  };
  const pad = (bx, m) => [bx[0] - m, bx[1] - m, bx[2] + m, bx[3] + m];

  // ---------------------------------------------------------------- 画图工具
  const sub = (g, p) => { g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); };
  function fill(g, polys, color, alpha) {                // 各条轮廓放进同一条路径，按非零环绕规则填充：洞与相叠处才对
    if (!polys.length) return;
    g.save(); g.globalAlpha = alpha == null ? 1 : alpha; g.fillStyle = color; g.beginPath();
    for (const p of polys) sub(g, p);
    g.fill('nonzero'); g.restore();
  }
  function line(g, pts, color, w, dash, alpha) {
    if (!pts || pts.length < 2) return;
    g.save(); g.globalAlpha = alpha == null ? 1 : alpha; if (dash) g.setLineDash(dash);
    g.strokeStyle = color; g.lineWidth = w; g.lineJoin = g.lineCap = 'round';
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.stroke(); g.restore();
  }
  function curve(g, f, x0, x1, n, X, Y, color, w) {
    const pts = []; for (let i = 0; i <= n; i++) { const t = x0 + (x1 - x0) * i / n; pts.push({ x: X(t), y: Y(f(t)) }); }
    line(g, pts, color, w);
  }
  function text(g, str, x, y, o) {
    o = o || {}; g.save(); g.font = fnt(o.size || 12, o.weight); g.fillStyle = o.color || '#5a4c36';
    g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic'; if (o.alpha != null) g.globalAlpha = o.alpha;
    if (o.halo) { g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = '#ffffff'; g.strokeText(str, x, y); }   // 压在格子、线上时描一圈白边
    g.fillText(str, x, y); g.restore();
  }
  function dot(g, x, y, r, color) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = color; g.fill(); }
  function ring(g, x, y, r, color) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.strokeStyle = color; g.lineWidth = 1.6; g.stroke(); }
  function arrow(g, x0, y0, x1, y1, color, w) {
    const a = Math.atan2(y1 - y0, x1 - x0), h = Math.min(5.5, Math.hypot(x1 - x0, y1 - y0) * 0.6);
    line(g, [{ x: x0, y: y0 }, { x: x1, y: y1 }], color, w || 1.2);
    line(g, [{ x: x1 - h * Math.cos(a - 0.45), y: y1 - h * Math.sin(a - 0.45) }, { x: x1, y: y1 }, { x: x1 - h * Math.cos(a + 0.45), y: y1 - h * Math.sin(a + 0.45) }], color, w || 1.2);
  }
  /** 纵向刻度：值、标签、线的浓淡 */
  function yTicks(g, x0, w, Y, list) {
    for (const [v, color] of list) {
      if (color) { g.save(); g.strokeStyle = color; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x0 + w, Y(v)); g.stroke(); g.restore(); }
      text(g, String(v), x0 - 8, Y(v) + 4, { align: 'right', size: 11.5 });
    }
  }

  // ---------------------------------------------------------------- 书家之间的距离
  const CONT = [['futosa', 36], ['kuzushi', 20], ['yokuyou', 100], ['fudemmyaku', 30], ['renmen', 50], ['karumi', 30], ['kasure', 100], ['keisha', 5]];
  const BIN = ['soukoka', 'soukinka', 'hige', 'koudo', 'nando', 'tiltLeft', 'liftRight', 'kuzushiKana', 'kuzushiEndKeep', 'kuzushiSmallBend', 'kuzushiShortWeak', 'renmenDiagonal'];
  /** 连续量按滑块量程归一后取差，开关不同记半个量程；总和除以 (8 + 12 × ½)，落在 0 到 1 之间 */
  function dist(a, b) {
    a = BE.norm(a); b = BE.norm(b);
    let s = 0;
    for (const [k, r] of CONT) s += Math.abs(a[k] - b[k]) / r;
    for (const k of BIN) if (!!a[k] !== !!b[k]) s += 0.5;
    return s / (CONT.length + BIN.length * 0.5);
  }
  const ORDER = [100, 101, 106, 110, 107, 108, 103, 109, 111, 112, 113, 114, 115, 102, 104, 105];   // 与面板上的次序一致：先六种书体，后十位书家

  // ---------------------------------------------------------------- 各图
  const FIGS = {
    /** 图：中线与轮廓 */
    frame(g, c) {
      const raw = rawPolys(CH), k = clamp(+c.get('stroke') || 0, 0, raw.length - 1), st = geom(CH).strokes[k], T = tangents(st.c, 3), n = st.c.length;
      const v = view(16, 14, 506, 318, pad(bbox(raw[k]), 28)), P = (x, y) => ({ x: v.x(x), y: v.y(y) });
      fill(g, raw[k].map(p => p.map((q, i) => (i % 2 ? v.y(q) : v.x(q)))), INK, 0.1);
      const L = st.c.map((p, i) => P(p.x + T[i * 2 + 1] * st.wl[i], p.y - T[i * 2] * st.wl[i]));
      const R = st.c.map((p, i) => P(p.x - T[i * 2 + 1] * st.wr[i], p.y + T[i * 2] * st.wr[i]));
      const C = st.c.map(p => P(p.x, p.y));
      line(g, L, BLUE, 1.5); line(g, R, ACC, 1.5); line(g, C, 'rgba(33,28,23,.8)', 1);
      for (let i = 0; i < n; i += 8) dot(g, C[i].x, C[i].y, 1.7, INK);
      for (let m = 0; m < 7; m++) { const i = Math.min(n - 1, Math.round(n * (m + 0.5) / 7)); line(g, [R[i], C[i]], ACC, 2.8); line(g, [C[i], L[i]], BLUE, 2.8); }
      const i = n >> 1, tx = T[i * 2], ty = T[i * 2 + 1], o = C[i];
      arrow(g, o.x, o.y, o.x + tx * 48, o.y + ty * 48, INK, 1.7); arrow(g, o.x, o.y, o.x + ty * 48, o.y - tx * 48, BLUE, 1.7);
      text(g, 'T', o.x + tx * 58, o.y + ty * 58 + 4, { size: 14, weight: 600, color: INK, align: 'center' });
      text(g, 'N', o.x + ty * 60, o.y - tx * 60 + 4, { size: 14, weight: 600, color: BLUE, align: 'center' });
      line(g, [{ x: 20, y: 347 }, { x: 44, y: 347 }], BLUE, 2.5); text(g, '左沿 γ + wl·N', 50, 351, { size: 12.5 });
      line(g, [{ x: 196, y: 347 }, { x: 220, y: 347 }], ACC, 2.5); text(g, '右沿 γ − wr·N', 226, 351, { size: 12.5 });
      line(g, [{ x: 372, y: 347 }, { x: 396, y: 347 }], 'rgba(33,28,23,.8)', 1.2); text(g, '中线 γ(s)：等弧长采样', 402, 351, { size: 12.5 });
      const u = view(556, 44, 256, 262, pad(bbox(raw.reduce((a, b) => a.concat(b), [])), 24));
      raw.forEach((parts, si) => fill(g, parts.map(p => p.map((q, i2) => (i2 % 2 ? u.y(q) : u.x(q)))), INK, si === k ? 1 : 0.13));
      text(g, '「永」第 ' + (k + 1) + ' 笔', 812, 22, { align: 'right', size: 13 });
    },

    /** 图：肥瘦序列 */
    futosa(g) {
      const list = [4, 8, 12, 18, 26, 40], step = LW / list.length;
      list.forEach((f, i) => {
        const cx = step * (i + 0.5);
        fill(g, glyph('王', { futosa: f }, 126, cx, 100).polys, INK, 1);
        text(g, '肥瘦 ' + f, cx, 186, { align: 'center', size: 13.5 });
        text(g, 'σ = ' + SIGMA({ futosa: f }).toFixed(2), cx, 203, { align: 'center', size: 11.5, color: ACC });
      });
    },

    /** 图：抑扬曲线 */
    async yokuyou(g, c) {
      const k = +c.get('yokuyou'), ch = [...(c.get('char') || '国')][0] || '国';
      const x0 = 60, y0 = 26, w = 320, h = 224, lo = 0.4, hi = 1.3, X = t => x0 + t / 0.5 * w, Y = f => y0 + h - (f - lo) / (hi - lo) * h;
      yTicks(g, x0, w, Y, [[0.5, FAINT], [1, GRID], [1.2, FAINT]]);
      for (const y of [20, 40, 60, 80, 100]) {
        const cf = BE.contrast(y), on = y === k;
        curve(g, cf, 0, 0.5, 50, X, Y, on ? ACC : CURVE, on ? 2.6 : 1.2);
      }
      text(g, '20', X(0.5) + 6, Y(BE.contrast(20)(0.5)) + 4, { size: 11, color: MUTED }); text(g, '100', X(0.5) + 6, Y(BE.contrast(100)(0.5)) + 4, { size: 11, color: MUTED });
      text(g, '宽度倍率 cf（横线为 1：缺省的平均宽度）', x0, 14, { size: 12, weight: 600 });
      text(g, '竖直', x0, y0 + h + 18, { align: 'center', size: 12.5 }); text(g, '水平', x0 + w, y0 + h + 18, { align: 'center', size: 12.5 });
      text(g, '行笔方向 t：0 为竖直，0.5 为水平', x0 + w / 2, y0 + h + 36, { align: 'center', size: 11.5, color: MUTED });
      if (!(await ensure(ch))) return text(g, '字库里没有「' + ch + '」', 650, 150, { align: 'center', size: 14, color: ACC });
      fill(g, glyph(ch, { yokuyou: k }, 236, 650, 156).polys, INK, 1);
      text(g, '抑扬 ' + k + '：竖 ' + BE.contrast(k)(0).toFixed(2) + ' 倍，横 ' + BE.contrast(k)(0.5).toFixed(2) + ' 倍', 650, 292, { align: 'center', size: 12.5 });
    },

    /** 图：提按 */
    fudemmyaku(g, c) {
      const k = +c.get('fudemmyaku'), x0 = 60, y0 = 24, w = 716, h = 100, lo = 0.35, hi = 1.65, phi = 0.7;
      const X = s => x0 + s / (1.2 * EM) * w, Y = f => y0 + h - (f - lo) / (hi - lo) * h, f = (fdm, s) => 1 + 0.016 * fdm * Math.sin(TAU * 1.5 * s / EM + phi);
      yTicks(g, x0, w, Y, [[0.6, FAINT], [1, GRID], [1.4, FAINT]]);
      const lab = [4, 15, 30].filter(q => q !== k).map(y => {        // 灰线：另外两档；红线：当前值
        curve(g, s => f(y, s), 0, 1.2 * EM, 240, X, Y, CURVE, 1.2);
        return { y, end: Y(f(y, 1.2 * EM)), at: Y(f(y, 1.2 * EM)) };
      }).sort((a, b) => a.at - b.at);
      if (lab.length === 2 && lab[1].at - lab[0].at < 14) { const m = (lab[0].at + lab[1].at) / 2; lab[0].at = m - 7; lab[1].at = m + 7; }   // 两个标签挤在一起时上下让开
      lab.forEach(q => {
        if (Math.abs(q.at - q.end) > 0.5) line(g, [{ x: x0 + w, y: q.end }, { x: x0 + w + 4, y: q.at + 3 }], CURVE, 1);
        text(g, String(q.y), x0 + w + 7, q.at + 4, { size: 11, color: MUTED });
      });
      curve(g, s => f(k, s), 0, 1.2 * EM, 240, X, Y, ACC, 2.6);
      for (const q of [0, 0.4, 0.8, 1.2]) text(g, q.toFixed(1), X(q * EM), y0 + h + 16, { align: 'center', size: 11.5 });
      text(g, '弧长 s（单位：字高）', x0 + w / 2, y0 + h + 34, { align: 'center', size: 11.5, color: MUTED });
      text(g, '宽度倍率 1 + 0.016 · 提按 · sin(2π · 1.5 · s / 1024 + φ)，φ 取 0.7', x0, 14, { size: 12, weight: 600 });
      const list = [...new Set([4, k, 30])].sort((a, b) => a - b), step = LW / list.length;
      list.forEach((y, i) => {
        const cx = step * (i + 0.5);
        fill(g, glyph(CH, { fudemmyaku: y }, 120, cx, 222).polys, INK, 1);
        text(g, '提按 ' + y, cx, 296, { align: 'center', size: 13 });
      });
    },

    /** 图：轮廓的四种情形 */
    ribbon(g) {
      const path = (pts, step) => {
        const out = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / step));
          for (let j = 0; j < m; j++) { const t = j / m; out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t }); }
        }
        out.push({ x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] });
        return out;
      };
      const round = { koudo: 0, nando: 0 };
      const hook = (x, y, hard) => path([[x + 20, y + 44], [x + 132, y + 44], [x + 132, y + 232]], 1.5).map(p => Object.assign(p, { wl: 15, wr: 15, hard }));
      const draw = (st, prm, color, alpha) => {
        const r = BE.ribbonParts(st, prm);
        line(g, st.filter((p, i) => i % 6 === 0), 'rgba(60,45,25,.4)', 1, [3, 4]);
        fill(g, [Array.from(r.poly)].concat(r.discs.map(d => Array.from(d))), color, alpha);
        return r;
      };
      // ① 圆头、外侧尖角、内侧圆弧
      let x = 24, y = 10, st = hook(x, y), r = draw(st, round, INK, 0.82);
      const K = { x: x + 132, y: y + 44 }, P = Array.from(r.poly);
      let tip = null;                                     // 外侧尖角：拐角中心 K 附近 40 像素内离 K 最远的轮廓顶点
      for (let i = 0; i < P.length; i += 2) { const d = Math.hypot(P[i] - K.x, P[i + 1] - K.y); if (d < 40 && (!tip || d > tip[0])) tip = [d, P[i], P[i + 1]]; }
      ring(g, tip[1], tip[2], 7, ACC);
      g.save(); g.strokeStyle = '#cfe6f5'; g.lineWidth = 2; g.beginPath(); g.arc(K.x, K.y, 15, Math.PI / 2, Math.PI); g.stroke(); g.restore();
      line(g, [{ x: K.x - 46, y: K.y + 60 }, { x: K.x - 14, y: K.y + 14 }], BLUE, 1);
      text(g, '外侧尖角', tip[1] + 10, tip[2] - 8, { size: 11.5, color: ACC });
      text(g, '内侧圆弧', K.x - 50, K.y + 64, { align: 'right', size: 11.5, color: BLUE });
      text(g, '① 圆头；外侧尖角，内侧圆弧', x + 94, 284, { align: 'center', size: 12 });
      // ② 方笔
      x = 232; st = hook(x, y); draw(st, { koudo: 1, nando: 0 }, INK, 0.82);
      text(g, '② 方笔：平出方收', x + 94, 284, { align: 'center', size: 12 });
      // ③ 出锋
      x = 440; st = path([[x + 18, y + 140], [x + 170, y + 140]], 1.5).map(p => Object.assign(p, { wl: 0, wr: 0 }));
      st.forEach((p, i) => { const u = i / (st.length - 1), w = 17 * Math.pow(Math.cos(Math.PI / 2 * u), 0.7); p.wl = p.wr = w; });
      draw(st, round, INK, 0.82);
      text(g, '③ 出锋：末端收于一点', x + 94, 284, { align: 'center', size: 12 });
      // ④ 急弯：弯的半径（7）比半宽（10）小，内侧的偏移线翻卷
      x = 648; st = path([[x + 30, y + 62], [x + 130, y + 62]], 1.5);
      for (let a = 1; a <= 5; a++) { const t = -Math.PI / 2 + Math.PI * 5 / 6 * a / 5; st.push({ x: x + 130 + 7 * Math.cos(t), y: y + 69 + 7 * Math.sin(t) }); }
      st = st.concat(path([[x + 133.5, y + 75.1], [x + 38.2, y + 130.1]], 1.5)).map(p => Object.assign(p, { wl: 10, wr: 10 }));
      r = BE.ribbonParts(st, round);
      line(g, st.filter((p, i) => i % 4 === 0), 'rgba(60,45,25,.4)', 1, [3, 4]);
      fill(g, [Array.from(r.poly)], INK, 0.5); fill(g, r.discs.map(d => Array.from(d)), ACC, 0.55);
      text(g, '④ 急弯：另补圆片（红）', x + 94, 284, { align: 'center', size: 12 });
      text(g, '④ 弯的半径 7、半宽 10：内侧的偏移线翻了过来，弯心一带另补 ' + r.discs.length + ' 枚圆片才盖得实', LW / 2, 306, { align: 'center', size: 11.5, color: MUTED });
    },

    /** 图：洒脱位移场 */
    kuzushi(g, c) {
      const k = +c.get('kuzushi'), over = { kuzushi: k, soukoka: c.get('soukoka') ? 1 : 0, kuzushiEndKeep: c.get('keep') ? 1 : 0 };
      const S = 326, cx = 214, cy = 196, U = S / EM, X = x => cx + (x - EM / 2) * U, Y = y => cy + (y - EM / 2) * U;
      const F = BE.makeFlow(BE.mulberry32(seedOf(CH)), BE.norm(over), EM);
      if (F) for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) {
        const x = 46.5 + i * 93.1, y = 46.5 + j * 93.1, d = F(x, y);
        arrow(g, X(x), Y(y), X(x) + d[0] * U * 2.6, Y(y) + d[1] * U * 2.6, 'rgba(163,58,43,.5)');
      }
      g.save(); g.strokeStyle = GRID; g.lineWidth = 1; g.strokeRect(X(0), Y(0), S, S); g.restore();
      fill(g, glyph(CH, Object.assign({}, over, { kuzushi: 0 }), S, cx, cy).polys, GHOST, 1);
      fill(g, glyph(CH, over, S, cx, cy).polys, INK, 0.86);
      fill(g, glyph(CH, over, 250, 646, 176).polys, INK, 1);
      text(g, '洒脱 ' + k, 646, 326, { align: 'center', size: 13.5 });
      text(g, 'amp = 30.7 · tanh(' + k + ' / 4)' + (over.soukoka ? ' × 1.15' : '') + ' ≈ ' + Math.round(EM * 0.03 * Math.tanh(k / 4) * (over.soukoka ? 1.15 : 1)) + '（千分之一字高）', 646, 346, { align: 'center', size: 11.5, color: ACC });
      text(g, '灰色为洒脱 0，墨色为位移之后；箭头为位移场 F，放大 2.6 倍', 214, 378, { align: 'center', size: 11.5, color: MUTED });
    },

    /** 图：草书化前后的中线（折角处放大） */
    soukoka(g) {
      const c = geom(CH).strokes[1].c, sm = BE.smoothPts(BE.smoothPts(c, 3), 3), k = 156;   // 「永」第二笔收笔处的折角
      const X = x => 16 + (x - 457) * 10, Y = y => 16 + (y - 853) * 10, W = [16, 16, 400, 260];   // 1 em = 10 像素
      g.save(); g.beginPath(); g.rect(W[0], W[1], W[2], W[3]); g.clip();
      fill(g, rawPolys(CH)[1].map(p => p.map((q, i) => (i % 2 ? Y(q) : X(q)))), INK, 0.07);
      line(g, c.map(p => ({ x: X(p.x), y: Y(p.y) })), 'rgba(60,45,25,.42)', 5);
      for (let i = 150; i <= 162; i++) dot(g, X(c[i].x), Y(c[i].y), 3, MUTED);
      line(g, sm.map(p => ({ x: X(p.x), y: Y(p.y) })), ACC, 2.6);
      g.restore();
      line(g, [{ x: X(c[k].x), y: Y(c[k].y) }, { x: X(sm[k].x), y: Y(sm[k].y) }], BLUE, 1.2);
      dot(g, X(sm[k].x), Y(sm[k].y), 3.5, ACC);
      text(g, (Math.hypot(sm[k].x - c[k].x, sm[k].y - c[k].y)).toFixed(1) + ' em', X(sm[k].x) + 9, Y(sm[k].y) - 8, { size: 11.5, color: BLUE });
      text(g, '楷书原样 γ（点是采样）', X(c[153].x) - 15, Y(c[153].y) - 25, { align: 'right', size: 11.5, color: MUTED });
      text(g, '两次平滑之后', X(sm[158].x) - 7, Y(sm[158].y) + 24, { align: 'right', size: 11.5, color: ACC });
      line(g, [{ x: 30, y: 44 }, { x: 230, y: 44 }], MUTED, 1.2); line(g, [{ x: 30, y: 39 }, { x: 30, y: 49 }], MUTED, 1.2); line(g, [{ x: 230, y: 39 }, { x: 230, y: 49 }], MUTED, 1.2);
      text(g, '20 em（千分之二十字高）', 30, 30, { size: 11, color: MUTED });
      text(g, '「永」第二笔的折角，放大 58 倍', 416, 298, { align: 'right', size: 12, weight: 600, color: INK });
      const base = { futosa: 15, kuzushi: 12, fudemmyaku: 12 };
      fill(g, glyph(CH, base, 176, 548, 134).polys, INK, 1);
      fill(g, glyph(CH, Object.assign({ soukoka: 1 }, base), 176, 738, 134).polys, INK, 1);
      text(g, '洒脱 12', 548, 250, { align: 'center', size: 12.5 }); text(g, '洒脱 12，开草书化', 738, 250, { align: 'center', size: 12.5 });
      text(g, '整字上看不出平滑；看得出的差别来自位移幅度乘 1.15', 643, 298, { align: 'center', size: 11.5, color: MUTED });
    },

    /** 图：字势（剪切） */
    keisha(g, c) {
      const k = +c.get('keisha'), left = c.get('tiltLeft') ? 1 : 0, lift = c.get('liftRight') ? 1 : 0, over = { keisha: k, tiltLeft: left, liftRight: lift };
      const p = BE.norm(over), L = p.tiltLeft ? -1 : 1, kx = p.tiltLeft || p.keisha ? L * (0.03 + 0.022 * p.keisha) : 0, ky = p.liftRight ? -0.05 : 0;
      const S = 250, cx = 172, cy = 148, M = (x, y) => ({ x: cx + (x + kx * (EM / 2 - y) - EM / 2) * S / EM, y: cy + (y + ky * (x - EM / 2) - EM / 2) * S / EM });
      line(g, [M(70, 70), M(954, 70), M(954, 954), M(70, 954), M(70, 70)], GRID, 1, [4, 4]);
      for (const q of [0.25, 0.5, 0.75]) line(g, [M(70, q * EM), M(954, q * EM)], 'rgba(163,58,43,.45)', 1, [2, 3]);
      fill(g, glyph(CH, over, S, cx, cy).polys, INK, 1);
      text(g, 'x′ = x + kx (512 − y)，y′ = y + ky (x − 512)', 20, 320, { size: 13.5, color: INK });
      text(g, 'kx = ' + kx.toFixed(3) + '，ky = ' + ky.toFixed(2) + '：虚线字框与三条水平线随字一同剪切', 20, 342, { size: 12, color: ACC });
      const xs = [476, 552, 628, 704, 780], ks = [0, 1, 2, 3, 5];
      text(g, '左倾 关', 438, 74, { align: 'right', size: 11.5, color: MUTED }); text(g, '抗肩 关', 438, 88, { align: 'right', size: 11.5, color: MUTED });
      text(g, '左倾 开', 438, 192, { align: 'right', size: 11.5, color: MUTED }); text(g, '抗肩 关', 438, 206, { align: 'right', size: 11.5, color: MUTED });
      text(g, '抗肩 开', 438, 310, { align: 'right', size: 11.5, color: MUTED });
      ks.forEach((q, i) => {
        fill(g, glyph(CH, { keisha: q }, 62, xs[i], 72).polys, INK, 1);
        fill(g, glyph(CH, { keisha: q, tiltLeft: 1 }, 62, xs[i], 190).polys, INK, 1);
        text(g, '倾侧 ' + q, xs[i], 118, { align: 'center', size: 11.5 }); text(g, '倾侧 ' + q, xs[i], 236, { align: 'center', size: 11.5 });
      });
      fill(g, glyph(CH, { liftRight: 1 }, 62, 476, 288).polys, INK, 1);
      text(g, '横画右耸', 520, 292, { size: 11.5 });
    },

    /** 图：字字微差 */
    async jitter(g, c) {
      const ch = [...(c.get('char') || CH)][0] || CH, cp = ch.codePointAt(0), N = 8, pitch = (LW - 92) / N;
      if (!(await ensure(ch))) return text(g, '字库里没有「' + ch + '」', LW / 2, 160, { align: 'center', size: 14, color: ACC });
      [[1, 64], [4, 178], [12, 292]].forEach(([k, cy]) => {
        const over = { kuzushi: k };
        text(g, '洒脱 ' + k, 14, cy - 2, { size: 12.5, weight: 600 }); text(g, 'j = ' + clamp(k / 4, 0.15, 1).toFixed(2), 14, cy + 15, { size: 11.5, color: ACC });
        for (let i = 0; i < N; i++) {
          const cx = 96 + pitch * (i + 0.5);
          g.save(); g.strokeStyle = FAINT; g.lineWidth = 1; g.strokeRect(cx - 40, cy - 40, 80, 80); g.restore();
          fill(g, withJitter(glyph(ch, over, 70, 0, 0), 70, cx, cy, jitterOf(over, BE.hashSeed(i, cp, 5))).polys, INK, 1);
        }
      });
    },

    /** 图：牵丝 */
    renmen(g, c) {
      const k = +c.get('renmen'), prm = BE.norm({ renmen: k }), kk = k / 40;
      const x0 = 56, y0 = 26, w = 240, h = 200, X = t => x0 + t * w, Y = v => y0 + h - v / 0.5 * h;
      yTicks(g, x0, w, Y, [[0.25, FAINT], [0.5, FAINT]]);
      curve(g, t => Math.pow(Math.sin(Math.PI * t), 0.7) / 2, 0, 1, 80, X, Y, CURVE, 1.2);
      curve(g, t => (0.7 + 0.3 * t) / 2, 0, 1, 2, X, Y, CURVE, 1.2);
      curve(g, t => Math.pow(Math.sin(Math.PI * t), 0.7) * (0.7 + 0.3 * t) / 2, 0, 1, 80, X, Y, ACC, 2.6);
      text(g, '半宽 wl / wmax（中线一侧的宽度，占最宽处 wmax 的比例）', x0, 14, { size: 12, weight: 600 });
      text(g, '红线 = sin(πt)^0.7 · (0.7 + 0.3t) / 2；灰线是两个因子', x0 + w / 2, y0 + h + 18, { align: 'center', size: 11.5, color: MUTED });
      text(g, '0', x0, y0 + h + 42, { align: 'center', size: 11.5 }); text(g, 't = 1', x0 + w, y0 + h + 42, { align: 'center', size: 11.5 });
      // 中：一条放大的牵丝
      const U = 420, a = { x: 392, y: 62 }, b = { x: 486, y: 262 }, rnd = BE.mulberry32(7), l = BE.linkStroke(a, b, prm, U, rnd);
      const d = Math.hypot(b.x - a.x, b.y - a.y), r2 = BE.mulberry32(7);
      if (k) { if (r2() <= 0.3 + 0.7 * kk) { const bow = (r2() < 0.5 ? -1 : 1) * d * (0.10 + r2() * 0.16); const q = { x: (a.x + b.x) / 2 - (b.y - a.y) / d * bow, y: (a.y + b.y) / 2 + (b.x - a.x) / d * bow };
        line(g, [a, q, b], GRID, 1, [3, 4]); ring(g, q.x, q.y, 4, ACC); } }
      if (l) fill(g, [Array.from(BE.ribbon(l, { koudo: 0, nando: 0 }))], INK, 0.9);
      dot(g, a.x, a.y, 3.5, ACC); dot(g, b.x, b.y, 3.5, ACC);
      text(g, '牵丝 ' + k, 438, 292, { align: 'center', size: 13 });
      text(g, k ? (l ? '两端相距 ' + (d / U).toFixed(2) + ' 字身，够得着' : '这一段够不着') : '牵丝为 0：不连', 438, 311, { align: 'center', size: 11.5, color: MUTED });
      // 右：字内的牵丝
      const r = glyph(CH, { renmen: k }, 250, 676, 160), rnd2 = BE.mulberry32(BE.hashSeed(CH.codePointAt(0), 11));
      fill(g, r.polys, INK, 1);
      for (let i = 1; i < r.strokes.length; i++) { const q = BE.linkStroke(r.strokes[i - 1][r.strokes[i - 1].length - 1], r.strokes[i][0], prm, 250, rnd2); if (q) fill(g, [Array.from(BE.ribbon(q, { koudo: 0, nando: 0 }))], INK, 1); }
      text(g, '够得着的距离 ' + (0.12 + 0.62 * kk).toFixed(2) + ' 字身，连带概率 ' + (0.3 + 0.7 * kk).toFixed(2), 676, 311, { align: 'center', size: 11.5, color: MUTED });
    },

    /** 图：散锋与飞白（上一行原大，下一行是后段放大 2.6 倍） */
    ink(g, c) {
      const hige = c.get('hige') ? 1 : 0;
      const draw = (k, S, tx, ty) => {                      // 同一条笔路按 S 倍画，(tx, ty) 是收笔那一点；时间也乘 S，笔形才不变
        const pts = [];
        for (let j = 0; j <= 24; j++) { const u = j / 24; pts.push({ x: tx - 226 * (1 - u) * S, y: ty - 112 * (1 - u * u * u) * S, t: j * 16 * S }); }
        const prm = BE.norm({ futosa: 16, kasure: k, hige }), st = BE.handStroke(pts, prm, 250 * S, 11, false), r = BE.ribbonParts(st, prm);
        fill(g, [Array.from(r.poly)].concat(r.discs.map(q => Array.from(q))), INK, 1);
        for (const w of BE.whiskers(st, prm, 250 * S, BE.mulberry32(11))) line(g, [{ x: w.x1, y: w.y1 }, { x: w.x2, y: w.y2 }], INK, Math.max(1.1, 0.6 * S), null, 0.9);
        for (const q of BE.dryTrails(st, k / 100, 250 * S, BE.mulberry32(36 ^ 0x51ed270b))) line(g, q.pts, '#ffffff', q.w, null, q.a);   // 散锋与飞白各用一列随机数，开关散锋不影响擦痕
      };
      [0, 50, 100].forEach((k, i) => {
        const x0 = 22 + i * 274;
        draw(k, 1, x0 + 244, 174);
        text(g, '飞白 ' + k, x0 + 126, 212, { align: 'center', size: 13 });
        const bx = x0 + 2, by = 226, bw = 248, bh = 104;
        g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); draw(k, 2.6, bx + 124 + 117, by + 52 + 142); g.restore();
        g.save(); g.strokeStyle = 'rgba(60,45,25,.4)'; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, bw, bh); g.restore();
        text(g, '后段放大 2.6 倍', bx + bw - 8, by + 17, { align: 'right', size: 10.5, color: MUTED });
      });
      text(g, '收尖处细出的毫是「散锋」（上一行，线宽放大到 1.1 像素）；枯笔擦出的浅色断续细痕是「飞白」，以纸色画在笔画上', LW / 2, 352, { align: 'center', size: 11.5, color: MUTED });
    },

    /** 图：手写——速度、压感与笔宽 */
    hand(g, c) {
      const press = c.get('pressure'), yk = +c.get('yokuyou'), prm = BE.norm({ futosa: 16, yokuyou: yk, kuzushi: 1 });
      const pts = [], N = 61;
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1), x = 44 + 742 * u, y = 286 + 8 * Math.sin(TAU * u);
        pts.push({ x, y, t: i * 34 * (1 + 0.85 * Math.cos(TAU * 3 * u)), p: press ? 0.15 + 0.7 * Math.pow(Math.sin(Math.PI * u), 2) : 0.5 });
      }
      const U = 170, step = Math.max(0.9, U * 0.03), dense = BE.densify(pts, step, ['t', 'p']), sm = BE.smoothPts(dense, 1);
      sm[0] = dense[0]; sm[sm.length - 1] = dense[dense.length - 1];
      const n = sm.length, v = [], vs = [];
      for (let i = 0; i < n; i++) { const a = sm[Math.max(0, i - 1)], b = sm[Math.min(n - 1, i + 1)], q = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, (b.t || 0) - (a.t || 0)); v.push(q); vs.push(q); }
      vs.sort((p, q) => p - q);
      const vRef = vs[n >> 1] || 1, st = BE.handStroke(pts, prm, U, 5, false);
      const base = 150;
      g.save(); g.strokeStyle = GRID; g.lineWidth = 1; g.beginPath(); g.moveTo(40, base); g.lineTo(800, base); g.stroke(); g.restore();
      line(g, sm.map((p, i) => ({ x: p.x, y: 62 - 34 * clamp(v[i] / vRef, 0, 2) / 2 })), 'rgba(60,45,25,.5)', 1.4);
      line(g, st.map((p, i) => ({ x: p.x, y: base - (p.wl + p.wr) * 3 })), INK, 2);
      text(g, '灰：行笔速度 v / 中位速度', 48, 20, { size: 12, weight: 600, color: MUTED });
      text(g, '墨：笔宽 w(s)，纵向放大 3 倍（基线为 0）', 300, 20, { size: 12, weight: 600, color: INK });
      const r = BE.ribbonParts(st, prm);
      fill(g, [Array.from(r.poly)].concat(r.discs.map(q => Array.from(q))), INK, 1);
      text(g, press ? '有压感：宽度另乘 0.55 + 0.9p' : '无压感：只看速度——比中位速度慢处加粗，快处收细；抑扬 ' + yk + ' 决定这一层的强弱', LW / 2, 340, { align: 'center', size: 12, color: MUTED });
    },

    /** 图：A4 版心与格子（示意，非实排） */
    layout(g, c) {
      const key = PITCH[c.get('pitch')] ? c.get('pitch') : 'm', vert = !!c.get('vert'), land = !!c.get('land'), k = 1.3;   // 1 毫米 = 1.3 像素
      const W = (land ? 297 : 210) * k, H = (land ? 210 : 297) * k, x0 = 42, y0 = 14;
      const T = 26 * k, B = 22 * k, S = 20 * k, pitch = PITCH[key];
      const bx = x0 + S, by = y0 + T, bw = W - 2 * S, bh = H - T - B;
      const run = vert ? bh : bw, across = vert ? bw : bh;
      const per = Math.max(1, Math.floor((run + 1e-6) / (pitch * k))), rows = Math.max(1, Math.floor((across + 1e-6) / (pitch * k)));
      const p = pitch * k, lw = (vert ? rows : per) * p, lh = (vert ? per : rows) * p, lx = bx + (bw - lw) / 2, ly = by + (bh - lh) / 2;
      g.save(); g.shadowColor = 'rgba(60,40,20,.18)'; g.shadowBlur = 10; g.shadowOffsetY = 2; g.fillStyle = '#fff'; g.fillRect(x0, y0, W, H); g.restore();
      g.save(); g.strokeStyle = 'rgba(60,45,25,.25)'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, W, H); g.restore();
      g.save(); g.strokeStyle = FAINT; g.lineWidth = 1; g.beginPath();
      for (let i = 0; i <= (vert ? rows : per); i++) { const x = lx + i * p; g.moveTo(x, ly); g.lineTo(x, ly + lh); }
      for (let j = 0; j <= (vert ? per : rows); j++) { const y = ly + j * p; g.moveTo(lx, y); g.lineTo(lx + lw, y); }
      g.stroke(); g.strokeStyle = 'rgba(163,58,43,.6)'; g.strokeRect(lx, ly, lw, lh); g.restore();
      // 落款、钤印在末了
      const size = pitch / (1 + GAP) * k, ss = size * 0.58, cx0 = lx + (p - ss) / 2, yb = ly + lh - p;
      g.save(); g.fillStyle = 'rgba(163,58,43,.13)'; g.fillRect(cx0, yb - 4.2 * ss * 1.24, ss, 4.2 * ss * 1.24); g.strokeStyle = ACC; g.lineWidth = 1; g.strokeRect(cx0, yb - 4.2 * ss * 1.24, ss, 4.2 * ss * 1.24); g.strokeRect(cx0 + (ss - size * 0.8) / 2, yb + (p - size * 0.8) / 2, size * 0.8, size * 0.8); g.restore();
      text(g, '落款', cx0 + ss + 6, yb - 4.2 * ss * 1.24 + 12, { size: 11, color: ACC, halo: 1 });
      // 书眉、页码
      text(g, '书眉', x0 + W - S, y0 + T * 0.52 + 4, { align: 'right', size: 11.5, color: ACC, halo: 1 });
      text(g, '二 / 三', x0 + W / 2, y0 + H - B * 0.5 + 4, { align: 'center', size: 11.5, color: ACC, halo: 1 });
      // 尺寸
      const dim = (x1, y1, x2, y2, label, tx2, ty2, align) => { g.save(); g.strokeStyle = BLUE; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore(); text(g, label, tx2, ty2, { size: 11, color: BLUE, align: align || 'center' }); };
      dim(x0 - 7, y0, x0 - 7, y0 + T, String(Math.round(T / k)), x0 - 11, y0 + T / 2 + 4, 'right'); dim(x0 - 7, y0 + H - B, x0 - 7, y0 + H, String(Math.round(B / k)), x0 - 11, y0 + H - B / 2 + 4, 'right');
      dim(x0, y0 + H + 8, x0 + S, y0 + H + 8, String(Math.round(S / k)), x0 + S / 2, y0 + H + 22);
      // 右：算出来的数
      const X = x0 + W + 28; let y = 34;
      const row = (str, o) => { text(g, str, X, y, Object.assign({ size: 13 }, o || {})); y += (o && o.gap) || 26; };
      row((land ? 'A4 横' : 'A4 竖') + ' · ' + (vert ? '竖排' : '横排') + ' · 字径「' + PITCH_NAME[key] + '」', { size: 15, weight: 600, color: INK, gap: 32 });
      row('版心 ' + Math.round(bw / k) + ' × ' + Math.round(bh / k) + ' 毫米：天头 26、地脚 22、左右各 20');
      row('格距 ' + pitch + ' 毫米 = 字身 ' + (pitch / (1 + GAP)).toFixed(1) + ' + 字距 ' + (pitch - pitch / (1 + GAP)).toFixed(1));
      row('每页 ' + (vert ? rows + ' 列 × ' + per + ' 字' : rows + ' 行 × ' + per + ' 字') + '，满页 ' + rows * per + ' 格');
      row(vert ? '自右上角起，一列排满再左移一列' : '自左上角起，一行排满再下一行', { color: MUTED, size: 12.5 });
      y += 6;
      row('换页落在句读或段落之间，至多让出两行', { color: MUTED, size: 12.5 }); row('末页不足四成时，各页行（列）数重新均分', { color: MUTED, size: 12.5 });
      y += 6;
      row('落款字径为正文 0.58；钤印边长为字身 0.8', { color: MUTED, size: 12.5 }); row('页码在地脚居中，书眉（篇名）在天头之右', { color: MUTED, size: 12.5 });
    },

    /** 图：书家空间——十六种书风两两之间的距离 */
    space(g, c, el) {
      const S = ORDER.map(id => store.styles.find(s => s.id === id)), n = S.length, cs = 27, x0 = 92, y0 = 70;
      const D = S.map(a => S.map(b => dist(a.params, b.params))), cs2 = 27;
      let tmax = 1e-9;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && D[i][j] > tmax) tmax = D[i][j];
      const mix = d => 'rgba(163,58,43,' + (0.06 + 0.86 * clamp(d / tmax, 0, 1)).toFixed(3) + ')';   // 色深按实际最远的一对封顶
      S.forEach((a, i) => {
        text(g, a.name, x0 - 8, y0 + i * cs + cs / 2 + 4, { align: 'right', size: 11 });
        g.save(); g.translate(x0 + i * cs + cs / 2 + 4, y0 - 7); g.rotate(-Math.PI / 2); text(g, a.name, 0, 0, { size: 11 }); g.restore();
        S.forEach((b, j) => {
          const d = D[i][j], t = d / tmax;
          g.fillStyle = mix(d); g.fillRect(x0 + j * cs, y0 + i * cs, cs - 1, cs - 1);
          if (i !== j) text(g, d.toFixed(2), x0 + j * cs + cs / 2 - 0.5, y0 + i * cs + cs / 2 + 3.5, { align: 'center', size: 9.5, color: t > 0.62 ? '#fff' : '#4a3d2b' });
        });
      });
      const hov = el._hover;
      if (hov) { g.save(); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x0 + hov[1] * cs - 0.5, y0 + hov[0] * cs - 0.5, cs, cs); g.restore(); }
      // 右：色标、最近与最远
      const gx = 560, gw = 230;
      for (let i = 0; i < gw; i++) { g.fillStyle = 'rgba(163,58,43,' + (0.06 + i / gw * 0.86).toFixed(3) + ')'; g.fillRect(gx + i, 74, 1, 12); }
      text(g, '0：参数全同', gx, 66, { size: 11.5, color: MUTED }); text(g, '最远的一对：' + tmax.toFixed(3), gx + gw, 66, { align: 'right', size: 11.5, color: MUTED });
      const pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([D[i][j], S[i].name, S[j].name]);
      pairs.sort((a, b) => a[0] - b[0]);
      text(g, '最相近的十对', gx, 122, { size: 12.5, weight: 600, color: INK });
      pairs.slice(0, 10).forEach((q, i2) => { text(g, q[1] + ' ↔ ' + q[2], gx, 146 + i2 * 21, { size: 12 }); text(g, q[0].toFixed(2), gx + gw, 146 + i2 * 21, { align: 'right', size: 12, color: ACC }); });
      text(g, '最远的六对', gx, 372, { size: 12.5, weight: 600, color: INK });
      pairs.slice(-6).reverse().forEach((q, i2) => { text(g, q[1] + ' ↔ ' + q[2], gx, 396 + i2 * 21, { size: 12 }); text(g, q[0].toFixed(2), gx + gw, 396 + i2 * 21, { align: 'right', size: 12, color: ACC }); });
      text(g, hov ? S[hov[0]].name + ' ↔ ' + S[hov[1]].name + '：' + D[hov[0]][hov[1]].toFixed(3) : '把鼠标移到格子上可读出数值', gx, 536, { size: 12, color: MUTED });
      const cv = el.querySelector('canvas');
      el.onmousemove = e => {
        const rc = cv.getBoundingClientRect(), s = LW / rc.width, x = (e.clientX - rc.left) * s, y = (e.clientY - rc.top) * s;
        const j = Math.floor((x - x0) / cs), i = Math.floor((y - y0) / cs), next = i >= 0 && i < n && j >= 0 && j < n ? [i, j] : null;
        if (String(next) !== String(el._hover)) { el._hover = next; render(el); }
      };
      el.onmouseleave = () => { if (el._hover) { el._hover = null; render(el); } };
    },

    /** 图：一个字，十六种书风 */
    async sixteen(g, c) {
      const ch = [...(c.get('char') || CH)][0] || CH;
      if (!(await ensure(ch))) return text(g, '字库里没有「' + ch + '」', LW / 2, 200, { align: 'center', size: 14, color: ACC });
      ORDER.forEach((id, i) => {
        const s = store.styles.find(q => q.id === id), cx = 104 + (i % 4) * 207.5, cy = 72 + Math.floor(i / 4) * 136;
        fill(g, glyph(ch, s.params, 96, cx, cy).polys, INK, 1);
        text(g, s.name, cx, cy + 64, { align: 'center', size: 13, weight: 600, color: INK });
        text(g, s.motto, cx, cy + 80, { align: 'center', size: 11.5, color: MUTED });
      });
    }
  };
  FIGS.layout.height = (c, el) => (c.get('land') ? 330 : +el.dataset.h);   // 横向纸矮一截，图框跟着收

  // ---------------------------------------------------------------- 装配
  const figs = Array.from(document.querySelectorAll('.fig[data-fig]'));
  function note(el, msg) {
    let p = el.querySelector('.fig-note');
    if (!p) { p = document.createElement('p'); p.className = 'status fig-note'; el.appendChild(p); }
    p.textContent = '这张图没有画出来：' + (msg && msg.message ? msg.message : msg) + '。图示由脚本现算，需要经本地服务打开页面（双击 start.bat）。';
  }
  function controls(el) {
    const map = new Map();
    for (const ctl of el.querySelectorAll('.fig-ctl [data-k]')) map.set(ctl.dataset.k, ctl);
    return {
      get(k) {
        const ctl = map.get(k);
        if (!ctl) return '';
        if (ctl.type === 'checkbox') return ctl.checked ? 1 : '';
        if (ctl.type === 'range') { const val = ctl.parentNode.querySelector('.val'); if (val) val.textContent = ctl.value; return ctl.value; }
        return ctl.value;
      }
    };
  }
  function render(el) {
    const fn = FIGS[el.dataset.fig], cv = el.querySelector('canvas');
    if (!fn || !cv) return;
    const W = cv.clientWidth || LW, h = (fn.height ? fn.height(controls(el), el) : +el.dataset.h) || 300, H = Math.round(W * h / LW), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + 'px';
    const g = cv.getContext('2d');
    g.setTransform(dpr * W / LW, 0, 0, dpr * W / LW, 0, 0);
    g.clearRect(0, 0, LW, h + 4);
    el.dataset.ready = '';
    try {
      const r = fn(g, controls(el), el);
      if (r && r.then) return r.then(() => { el.dataset.ready = '1'; }, e => note(el, e));
      el.dataset.ready = '1';
    } catch (e) { note(el, e); if (window.console) console.error(e); }
  }
  let timer = 0;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => figs.forEach(render), 150); });
  load().then(() => {
    figs.forEach(el => el.addEventListener('input', () => render(el)));
    figs.forEach(render);
  }).catch(e => { figs.forEach(el => note(el, e)); if (window.console) console.error(e); });
})();
