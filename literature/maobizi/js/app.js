/**
 * app.js — 毛笔字工坊 界面逻辑
 *
 * 两种用法：
 *   手写：落笔即成字，边写边显示，始终以当前书家笔法呈现；
 *   成篇：输入诗文 → 竖排 / 横排版面 → 以当前书家笔法写成，可叠加手写落款、钤印；
 *         纸面可随窗口，也可按 A4 逐页排——长文（醉翁亭记、长恨歌一类）自动分成多页，
 *         带版心、界格、书眉、页码，落款钤印收在末页，一键打印或存成 PDF。
 * 纸色有「宣纸」（米色，默认）与「夜墨」（暗色）两种；存图、打印默认另用纯白底，见 THEMES.white。
 */
(function () {
  'use strict';
  const BE = window.BrushEngine;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const TAU = Math.PI * 2;
  const KAI = '"Kaiti SC", STKaiti, KaiTi, "楷体", "TW-Kai", "AR PL UKai CN", "Songti SC", SimSun, serif';
  const REF = 220;                       // 笔形缓存参考字号（实际字号按比例缩放）
  const SIGN_K = 0.58;                   // 落款字号相对正文字号
  const MM = 96 / 25.4;                  // 1 毫米 = 多少 css 像素
  const A4 = { w: 210 * MM, h: 297 * MM };
  const PAGE = { top: 26 * MM, bottom: 22 * MM, side: 20 * MM };   // A4 版心：天头（含书眉）、地脚（含页码）、左右边
  const PITCH = { l: 17, m: 13, s: 10, xs: 8.2 };                  // A4 字径（格距，毫米）：格 = 字身 + 字距
  const PITCH_NAME = { l: '大', m: '中', s: '小', xs: '特小' };
  const PRINT_K = 3;                     // 打印时每页画布的倍率（约 288 dpi）
  const PRINT_ONLY = new URLSearchParams(location.search).get('print') === '1';   // 只排版、不弹打印窗口（自动校验用）

  const THEMES = {
    xuan: { paper: '#f7f1e3', ink: '#211c17', grid: 'rgba(176,120,84,0.40)', gridSoft: 'rgba(176,120,84,0.24)', seal: '#b3271e', paperGrain: 0.05, inkGrain: 0.11 },
    ye: { paper: '#1c1812', ink: '#e9dfc6', grid: 'rgba(214,186,132,0.28)', gridSoft: 'rgba(214,186,132,0.15)', seal: '#c8402f', paperGrain: 0.04, inkGrain: 0.11 },
    // 存图、打印用的「白纸」：没有纸纹的纯白底，墨、格线、印色同宣纸。夜墨纸上的内容印出来也是白纸黑字
    white: { paper: '#ffffff', ink: '#211c17', grid: 'rgba(176,120,84,0.40)', gridSoft: 'rgba(176,120,84,0.24)', seal: '#b3271e', paperGrain: 0, inkGrain: 0.11 }
  };
  const OUT_NAME = { white: '白纸', paper: '同纸面' };
  const DEFAULT_TEXT = '白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。';
  const DEFAULT_SIGN = '登鹳雀楼 唐 王之涣';
  // 示例库在 data/samples.json（分组的古文、唐诗、宋词），启动时读入；落款取「篇名 朝代 作者」

  // ---------------------------------------------------------------- 状态
  const state = {
    theme: 'xuan', mode: 'write', styleId: 103, over: {}, text: DEFAULT_TEXT, out: 'white',
    write: { grid: 'mi', cell: 0.3 },
    compose: { vertical: true, punct: 'auto', grid: 'none', gap: 0.24, size: 0.18, inkVar: true, sign: DEFAULT_SIGN, seal: true, sealText: '墨趣', paper: 'fit', pSize: 'auto' }
  };
  (function restore() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem('maobizi.v2') || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') return;
    for (const k of ['theme', 'mode', 'styleId', 'text', 'over', 'out']) if (s[k] !== undefined) state[k] = s[k];
    if (s.write) Object.assign(state.write, s.write);
    if (s.compose) Object.assign(state.compose, s.compose);
  })();
  // 早先「标点」是一个开关：开着的改作「自动」，关着的照旧不显示
  if (typeof state.compose.punct !== 'string') state.compose.punct = state.compose.punct === false ? 'off' : 'auto';
  if (!OUT_NAME[state.out]) state.out = 'white';
  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem('maobizi.v2', JSON.stringify(state)); } catch (e) { /* 隐私模式等：忽略 */ }
    }, 250);
  }

  // 存下的书风与作品存档：与页面状态分开，各存一份列表。读坏了就当没有，不让页面起不来
  const LS_PRESETS = 'maobizi.presets.v1', LS_WORKS = 'maobizi.works.v1', LS_WELCOMED = 'maobizi.welcomed.v1';
  function lsGet(key) {
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function lsSet(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); return true; }
    catch (e) { toast('存不进本地存储：空间可能已满，或在隐私模式下'); return false; }
  }
  let PRESETS = lsGet(LS_PRESETS), WORKS = lsGet(LS_WORKS);

  // ---------------------------------------------------------------- 数据
  let STYLES = null;                     // data/styles.json
  let SAMPLES = { groups: [] };         // data/samples.json：{ groups: [{ name, items: [{ id, name, by, text }] }] }
  const sampleById = id => SAMPLES.groups.flatMap(g => g.items).find(x => x.id === id);
  const STROKES = {};                    // 字 → 笔画数组
  let busyTasks = 0;
  function showBusy(title, sub) {
    busyTasks++;
    const ov = $('#busyOverlay');
    if (!ov) return;
    $('#busyTitle').textContent = title;
    $('#busySub').textContent = sub || '';
    ov.hidden = false;
  }
  function hideBusy() {
    busyTasks = Math.max(0, busyTasks - 1);
    const ov = $('#busyOverlay');
    if (ov && busyTasks === 0) ov.hidden = true;
  }

  let tier2 = 'idle';                    // 次常用字笔形：idle | loading | done | failed
  function needTier2() {
    if (tier2 !== 'idle') return;
    tier2 = 'loading';
    showBusy('正在加载补充字库…', '当前篇目含次常用字，首次需下载约 18 MB 笔形数据');
    fetch('data/strokes-2.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
      Object.assign(STROKES, j.strokes);
      tier2 = 'done';
      hideBusy();
      redraw(true);
    }).catch(() => { tier2 = 'failed'; hideBusy(); toast('补充字库加载失败', 2400); });
  }

  // 底本：楷书笔形之外，可切换由开源毛笔字体提取的「中线 + 半宽」骨架（懒加载，读不到整底回退楷书）
  const BASES = {
    kai: { name: '楷书' },
    xing: { name: '行草', file: 'data/strokes-xing.json', font: 'Zhi Mang Xing' },
    cao: { name: '草书', file: 'data/strokes-cao.json', font: 'Liu Jian Mao Cao' },
    mkai: { name: '毛笔楷', file: 'data/strokes-mkai.json', font: 'Ma Shan Zheng' }
  };
  const FONTSTROKES = {};                // 底本 → { 字: [每笔的 base85 字符串] }
  const fontState = {};                  // 底本 → idle | loading | done | failed
  function ensureBase(base) {
    const b = BASES[base];
    if (!b || !b.file) return;
    if (fontState[base] === 'done') return;
    if (fontState[base] === 'loading') {
      showBusy(`正在下载「${b.name}」字库…`, '首次切换需加载约 18 MB 笔形数据，请稍候');
      return;
    }
    fontState[base] = 'loading';
    showBusy(`正在下载「${b.name}」字库…`, '首次切换需加载约 18 MB 笔形数据，请稍候');
    fetch(b.file).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
      FONTSTROKES[base] = j.strokes || {};
      fontState[base] = 'done';
      hideBusy();
      redraw(true);
      if (state.base === base) toast(`已切换为「${b.name}」底本`);
    }).catch(() => {
      fontState[base] = 'failed';
      hideBusy();
      if (state.base === base) toast(`「${b.name}」字库加载失败，暂用楷书底本`, 2600);
    });
  }
  if (!BASES[state.base]) state.base = 'kai';

  function styleOf(id) { return STYLES.styles.find(s => s.id === id) || STYLES.styles[0]; }
  const PARAM_KEYS = Object.keys(BE.DEFAULTS);
  function effParams() {
    const s = styleOf(state.styleId);
    return BE.norm(Object.assign({}, s.params, state.over[state.styleId] || {}));
  }
  const styleKeyOf = prm => PARAM_KEYS.map(k => prm[k]).join(',');

  // ---------------------------------------------------------------- 底本笔形
  // 底本数据：每笔一个 base85 字符串（5 字符一点：x:10bit、y:10bit、半宽×2:8bit），坐标与楷书同帧
  const B85 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.!?:#$%&()*+-<=>@^_{}|~';
  const B85I = new Int16Array(128).fill(-1);
  for (let i = 0; i < 85; i++) B85I[B85.charCodeAt(i)] = i;
  function decodeStroke(s) {
    const out = new Array(s.length / 5 | 0);
    for (let k = 0; k < out.length; k++) {
      // 编码时串首是最低位（v%85）：从串尾做 Horner，v 最大 85^5-1 ≈ 4.4e9，超出 32 位，不能用 >> 位运算
      let v = 0;
      for (let j = 4; j >= 0; j--) { const c = B85I[s.charCodeAt(k * 5 + j)]; v = v * 85 + (c < 0 ? 0 : c); }
      out[k] = { x: Math.floor(v / 262144) % 1024, y: Math.floor(v / 256) % 1024, w: (v % 256) / 2 };
    }
    return out;
  }
  const fontGEOM = new Map();            // 底本|字 → 与风格无关的几何描述（中线 + 左右墨宽，无轮廓绑定）
  function fontGeomOf(base, ch) {
    const k = base + '|' + ch;
    let g = fontGEOM.get(k);
    if (!g) {
      g = {
        strokes: FONTSTROKES[base][ch].map(s => {
          const c = decodeStroke(s);
          return { c: c.map(p => ({ x: p.x, y: 900 - p.y })), wl: c.map(p => p.w), wr: c.map(p => p.w), o: [] };   // 楷书帧 y 向上 → 纸面帧 y 向下（上缘 900 同 parseOutline）；无轮廓绑定：styleGlyph 只出笔墨中线
        })
      };
      if (fontGEOM.size > 1500) fontGEOM.delete(fontGEOM.keys().next().value);
      fontGEOM.set(k, g);
    }
    return g;
  }
  const glyphCacheF = new Map();         // 底本|字|风格 → REF 字号下的笔墨
  const areaSign = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a > 0 ? 1 : -1; };
  /** 字体底本的字：styleGlyph 照常施加书家笔墨（洒脱、草书化、斜切、肥瘦、抑扬……），轮廓由带宽度中线现画 */
  function fontGlyphData(ch, prm, key) {
    const base = state.base;
    if (!FONTSTROKES[base] || !FONTSTROKES[base][ch]) return glyphData(ch, prm, key);   // 字缺或底未就绪：回退楷书底
    const ck = base + '|' + ch + '|' + key;
    let g = glyphCacheF.get(ck);
    if (g) { glyphCacheF.delete(ck); glyphCacheF.set(ck, g); return g; }
    const r = BE.styleGlyph(fontGeomOf(base, ch), prm, REF, 0, 0, BE.hashSeed(ch.codePointAt(0), 7));
    const rnd = BE.mulberry32(BE.hashSeed(ch.codePointAt(0), 11)), kasure = (prm.kasure || 0) / 100;
    const rp = { koudo: prm.koudo, nando: prm.nando };
    g = { polys: [], lines: [], dry: [], start: null, end: null };
    const tmpLines = [], tmpDry = [];
    r.strokes.forEach((st, k) => {
      if (k) {
        const prev = r.strokes[k - 1];
        const l = BE.linkStroke(prev[prev.length - 1], st[0], prm, REF, rnd);
        if (l) g.polys.push(BE.linkPoly(l));
      }
      const parts = BE.ribbonParts(st, rp);
      if (parts) {
        const sgn = areaSign(parts.poly);
        g.polys.push(parts.poly);
        for (const d of parts.discs) { if (areaSign(d) !== sgn) d.reverse(); g.polys.push(d); }   // 补片与笔画同向，nonzero 才不互抵成洞
      }
      for (const w of BE.whiskers(st, prm, REF, rnd)) tmpLines.push({ pts: [{ x: w.x1, y: w.y1 }, { x: w.x2, y: w.y2 }], w: w.w, a: 0.8 });
      for (const d of BE.dryTrails(st, kasure, REF, rnd)) tmpDry.push(d);
    });
    const first = r.strokes[0], last = r.strokes[r.strokes.length - 1];
    if (first && last) { g.start = first[0]; g.end = last[last.length - 1]; }
    const at = g.polys.length;                    // 散锋与飞白挂在该字全部笔形之后穿插绘制
    for (const l of tmpLines) g.lines.push({ pts: l.pts, w: l.w, a: l.a, at });
    for (const d of tmpDry) g.dry.push({ pts: d.pts, w: d.w, a: d.a, at });
    if (glyphCacheF.size > 2400) glyphCacheF.delete(glyphCacheF.keys().next().value);
    glyphCacheF.set(ck, g);
    return g;
  }
  /** 当前底本取字的笔墨：楷书走轮廓绑定，字体底走中线现画 */
  const glyphFor = (ch, prm, key) => (state.base === 'kai' ? glyphData : fontGlyphData)(ch, prm, key);

  // ---------------------------------------------------------------- 视图
  /**
   * 纸是一张一张画的（sheets）。纸面「随窗口」时只有一张，就是 #paper；
   * 选了 A4 则一页一张，各画在 #pages 里的一块画布上，缩小到整页可见、自上而下排开。
   * 每张纸：{ canvas, ctx 画布；base, g 底图（纸色、格线与字，内容变了才重画）；
   *          W, H 纸面大小（css 像素）；k 画布倍率；kb 底图倍率；index 页序；
   *          book 分页结果（随窗口时为 null）；layout 版面信息；deco 格线、代书、钤印；scene 字与笔墨 }。
   */
  const canvas = $('#paper'), ctx = canvas.getContext('2d');
  const stage = $('#stage'), pagesHost = $('#pages');
  let sheets = [];
  let baseDirty = true, frame = 0, redrawTimer = 0;
  let drawing = null;                    // 书写中的笔画 { id, sheet, pts, seed, unit }
  const inkWrite = [];                   // 手写模式的笔画
  const inkCompose = [];                 // 成篇模式叠加的手写笔画
  const useBook = () => state.mode === 'compose' && state.compose.paper !== 'fit';

  function newSheet(c) {
    const base = document.createElement('canvas');
    return { canvas: c, ctx: c.getContext('2d'), base, g: base.getContext('2d'), W: 0, H: 0, k: 1, kb: 1, index: 0, book: null, layout: null, deco: null, scene: null };
  }
  /** 定纸面大小与倍率；底图的像素尺寸变了才需要重画底图（A4 页缩放显示时底图不动） */
  function setSheetSize(s, W, H, k, kb) {
    const bw = Math.max(1, Math.round(W * kb)), bh = Math.max(1, Math.round(H * kb));
    const cw = Math.max(1, Math.round(W * k)), ch = Math.max(1, Math.round(H * k));
    if (s.W !== W || s.H !== H || s.base.width !== bw || s.base.height !== bh) baseDirty = true;
    s.W = W; s.H = H; s.k = k; s.kb = kb;
    if (s.base.width !== bw) s.base.width = bw;
    if (s.base.height !== bh) s.base.height = bh;
    if (s.canvas.width !== cw) s.canvas.width = cw;
    if (s.canvas.height !== ch) s.canvas.height = ch;
  }
  /** 按窗口大小、页数对齐画布；页数没变就不重建画布 */
  function syncSheets() {
    const r = stage.getBoundingClientRect();
    const sw = Math.max(1, Math.round(r.width)), sh = Math.max(1, Math.round(r.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const book = STYLES && useBook() ? getBook() : null;
    if (book && sheets.length && sheets[0].canvas === canvas) sheets = [];      // 随窗口 → A4：#paper 让位
    if (!book) {
      if (!sheets.length || sheets[0].canvas !== canvas) {
        pagesHost.innerHTML = ''; drawing = null;
        sheets = [newSheet(canvas)];
        canvas.hidden = false; pagesHost.hidden = true;
        baseDirty = true;
      }
      sheets[0].book = null; sheets[0].index = 0;
      setSheetSize(sheets[0], sw, sh, dpr, dpr);
      return;
    }
    if (sheets.length !== book.pages.length) {
      pagesHost.innerHTML = ''; drawing = null;
      sheets = book.pages.map(() => { const s = newSheet(document.createElement('canvas')); s.canvas.className = 'page'; pagesHost.appendChild(s.canvas); return s; });
      canvas.hidden = true; pagesHost.hidden = false;
      baseDirty = true;
    }
    const sc = clamp(Math.min((sw - 64) / book.page.w, (sh - 64) / book.page.h), 0.25, 1);
    const kb = dpr * sc <= 1 ? 1.25 : dpr * sc <= 1.6 ? 1.6 : 2;                // 底图倍率分三档，窗口拖动时不致页页重画
    sheets.forEach((s, i) => {
      s.book = book; s.index = i;
      setSheetSize(s, book.page.w, book.page.h, dpr * sc, kb);
      s.canvas.style.width = (book.page.w * sc) + 'px';
      s.canvas.style.height = (book.page.h * sc) + 'px';
    });
  }

  function requestRender() { if (!frame) frame = requestAnimationFrame(render); }
  /** 有改动，要重画。A4 多页时略等一等（连着输入时不逐字重排）；now 为真则立即 */
  function redraw(now) {
    baseDirty = true;
    clearTimeout(redrawTimer); redrawTimer = 0;
    if (useBook() && !now) redrawTimer = setTimeout(() => { redrawTimer = 0; requestRender(); }, 60);
    else requestRender();
  }
  function render() {
    frame = 0;
    if (!STYLES) return;
    syncSheets();
    if (baseDirty) { rebuild(); baseDirty = false; }
    for (const s of sheets) {
      s.ctx.setTransform(1, 0, 0, 1, 0, 0);
      s.ctx.imageSmoothingQuality = 'high';
      s.ctx.drawImage(s.base, 0, 0, s.canvas.width, s.canvas.height);
    }
    const d = drawing;                   // 书写中的笔画：每帧现算，始终可见
    if (d && sheets.includes(d.sheet)) {
      const prm = effParams();
      const sc = new BE.Scene(THEMES[state.theme]);
      addStrokeInk(sc, BE.handStroke(d.pts, prm, d.unit, d.seed, true), prm, d.unit, d.seed ^ 0x51ed270b);
      d.sheet.ctx.setTransform(d.sheet.k, 0, 0, d.sheet.k, 0, 0);
      sc.paint(d.sheet.ctx, d.sheet.W, d.sheet.H, { dpr: d.sheet.k, noPaper: true });
    }
  }
  function flush() {                     // 立即画到最新（导出、打印之前）
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    clearTimeout(redrawTimer); redrawTimer = 0;
    render();
  }

  // ---------------------------------------------------------------- 笔形缓存
  const GEOM = new Map();                // 字 → 轮廓与中线的几何描述（与书家无关）
  function geomOf(ch) {
    let g = GEOM.get(ch);
    if (!g) {
      g = BE.prepareGlyph(STROKES[ch]);
      if (GEOM.size > 1500) GEOM.delete(GEOM.keys().next().value);
      GEOM.set(ch, g);
    }
    return g;
  }
  const glyphCache = new Map();          // 字|风格 → REF 字号下的笔墨
  function glyphData(ch, prm, key) {
    const ck = ch + '|' + key;
    let g = glyphCache.get(ck);
    if (g) { glyphCache.delete(ck); glyphCache.set(ck, g); return g; }
    const r = BE.styleGlyph(geomOf(ch), prm, REF, 0, 0, BE.hashSeed(ch.codePointAt(0), 7));
    const rnd = BE.mulberry32(BE.hashSeed(ch.codePointAt(0), 11)), kasure = (prm.kasure || 0) / 100;
    g = { polys: r.polys, lines: [], dry: [], start: null, end: null };
    r.strokes.forEach((st, k) => {
      if (k) {                                                 // 笔顺相邻、起收相近处以牵丝连带
        const l = BE.linkStroke(r.strokes[k - 1][r.strokes[k - 1].length - 1], st[0], prm, REF, rnd);
        if (l) g.polys.push(BE.linkPoly(l));                       // 牵丝与笔画同为轮廓，同批落墨
      }
      for (const w of BE.whiskers(st, prm, REF, rnd)) g.lines.push({ pts: [{ x: w.x1, y: w.y1 }, { x: w.x2, y: w.y2 }], w: w.w, a: 0.8 });
      for (const d of BE.dryTrails(st, kasure, REF, rnd)) g.dry.push(d);
    });
    g.start = r.strokes[0][0]; g.end = r.strokes[r.strokes.length - 1].slice(-1)[0];
    if (glyphCache.size > 2400) glyphCache.delete(glyphCache.keys().next().value);
    glyphCache.set(ck, g);
    return g;
  }

  /** 把缓存的字按字号缩放、略作大小欹正之变后落到纸上；返回首笔起、末笔收的位置。
   *  solo：字体底的中线现画笔形逐条独立填充（自交路径合并 nonzero 会把缠绕的环绕数抵消成洞） */
  function addGlyph(scene, g, size, cx, cy, grp, jit, solo) {
    let k = size / REF, cos = 1, sin = 0, dx = cx, dy = cy;
    if (jit) { k *= jit.s; cos = jit.cos; sin = jit.sin; dx += jit.x * size; dy += jit.y * size; }
    const a = cos, b = sin;             // x、y 已乘 k，此处只作旋转
    for (const p of g.polys) {
      const q = new Float64Array(p.length);
      for (let i = 0; i < p.length; i += 2) { const x = p[i] * k, y = p[i + 1] * k; q[i] = a * x - b * y + dx; q[i + 1] = b * x + a * y + dy; }
      scene.addPoly(q, grp, 0, 0, solo);
    }
    const T = p => { const x = p.x * k, y = p.y * k; return { x: a * x - b * y + dx, y: b * x + a * y + dy }; };
    for (const l of g.lines) scene.addLine(l.pts.map(T), l.w * k, l.a);
    for (const d of g.dry) scene.addDry(d.pts.map(T), d.w * k, d.a);
    return { start: T(g.start), end: T(g.end) };
  }
  /** 字字大小欹正微异，行气生动；洒脱越高变化越大 */
  function jitterOf(prm, seed) {
    const j = clamp(prm.kuzushi / 4, 0.15, 1), r = BE.mulberry32(seed);
    const rot = (r() * 2 - 1) * 0.024 * j;
    return { s: 1 + (r() * 2 - 1) * 0.05 * j, cos: Math.cos(rot), sin: Math.sin(rot), x: (r() * 2 - 1) * 0.035 * j, y: (r() * 2 - 1) * 0.035 * j };
  }

  /** 一笔（中线 + 笔宽）→ 轮廓、散锋、飞白 */
  function addStrokeInk(scene, st, prm, unit, seed) {
    scene.addStroke(st, prm);           // 轮廓与急弯补片同向，相叠处不出白洞
    const rnd = BE.mulberry32(seed);
    for (const w of BE.whiskers(st, prm, unit, rnd)) scene.addLine([{ x: w.x1, y: w.y1 }, { x: w.x2, y: w.y2 }], w.w, 0.8);
    for (const d of BE.dryTrails(st, (prm.kasure || 0) / 100, unit, rnd)) scene.addDry(d.pts, d.w, d.a);
  }

  /**
   * 手写笔画依次落纸；同格内前后笔相近则以牵丝连带。
   * 笔画以「版面坐标」存放（相对版面原点、以字号为单位），所以按当前字号、原点还原：
   * 纸面大小变了，字与格子重新排，手写的笔画跟着走，不会留在原地错位。
   */
  function addHandInk(scene, list, prm, size, origin) {
    const toPaper = p => ({ x: origin.ox + p.x * size, y: origin.oy + p.y * size, t: p.t, p: p.p });
    let prev = null;
    for (const rec of list) {
      const st = BE.handStroke(rec.pts.map(toPaper), prm, size, rec.seed, false);
      if (prev && prev.col === rec.col && prev.row === rec.row) {
        const l = BE.linkStroke(prev.end, st[0], prm, size, BE.mulberry32(rec.seed ^ 0x9e3779b9));
        if (l) scene.addPoly(BE.linkPoly(l));
      }
      addStrokeInk(scene, st, prm, size, rec.seed ^ 0x51ed270b);
      prev = { end: st[st.length - 1], col: rec.col, row: rec.row };
    }
  }

  // ---------------------------------------------------------------- 场景
  /** 存图、打印用的配色：默认白纸（纯白底，不带纸纹），也可以与屏幕上的纸色一致 */
  const outTheme = () => (state.out === 'paper' ? THEMES[state.theme] : THEMES.white);
  /** 一张纸上的格线、字、笔墨（纸色底与钤印画的时候才上）。th 是这张纸用的配色：屏幕上的用当前纸色，导出的用 outTheme() */
  function buildSheet(sh, th) {
    th = th || THEMES[state.theme];
    sh.th = th;
    sh.deco = { grids: [], texts: [], seal: null, hint: '', missing: null };
    sh.scene = new BE.Scene(th);
    if (state.mode === 'compose') buildCompose(sh.scene, sh); else buildWrite(sh.scene, sh);
  }
  function rebuild() {                   // 每张纸的底图重画一遍
    const miss = new Set();
    for (const sh of sheets) {
      buildSheet(sh);
      sh.g.setTransform(sh.kb, 0, 0, sh.kb, 0, 0);
      sh.scene.paint(sh.g, sh.W, sh.H, { dpr: sh.kb, under: g => drawUnder(g, sh), over: g => drawOver(g, sh) });
      if (sh.deco.missing) for (const ch of sh.deco.missing) miss.add(ch);
    }
    $('#missing').textContent = miss.size ? '暂无笔形数据，以楷体代书：' + [...miss].join(' ') : '';
    $('#pageNote').textContent = pageNote();
  }

  // ---- 成篇 ------------------------------------------------------------
  const MARK = { ',': '，', '.': '。', ';': '；', ':': '：' };
  const PUNCT_BR = new Set([...'，。、；：,.;:']);                       // 句读：以笔形画出，各占一格
  const PUNCT_CELL = new Set([...'？！“”‘’（）《》〈〉【】「」『』…—·・!?“”‘’()[]']);   // 其余标点、符号：各占一格，以楷体代书
  const CLAUSE_END = new Set([...'，。；,.;？！?!']);                    // 句读：一句到此为止
  // 竖排时引号、括号、书名号换作竖排字形：占半格，开的贴右上，合的贴左下
  const VFORM = { '“': '﹃', '”': '﹄', '‘': '﹁', '’': '﹂', '「': '﹁', '」': '﹂', '『': '﹃', '』': '﹄', '（': '︵', '）': '︶', '《': '︽', '》': '︾', '〈': '︿', '〉': '﹀', '【': '︻', '】': '︼', '〔': '︹', '〕': '︺', '—': '︱', '…': '︙' };
  const AUTO_LIMIT = 60;                                                // 「自动」：这个字数以内（绝句、律诗、小令）不显示句读
  /**
   * 标点怎么处理：on 全显示；off 全不显示；poem 只收起句读，间隔号、引号、括号照旧。
   * 「自动」按字数定：短诗收起句读（一句一行，无需标点），长文全显示。
   */
  function punctMode() {
    const p = state.compose.punct;
    if (p === 'on' || p === 'off') return p;
    let n = 0;
    for (const ch of String(state.text || '')) if (ch !== '　' && !PUNCT_BR.has(ch) && !PUNCT_CELL.has(ch) && !/\s/.test(ch)) n++;
    return n > AUTO_LIMIT ? 'on' : 'poem';
  }
  /**
   * 全文分作若干段，每段是一串 token：char 字；blank 全角空格；mark 句读；cellp 其余标点；
   * skip 不显示的标点——它是句读时仍带着 stop，句界不因收起标点而丢。
   */
  function tokenize(text, mode) {
    if (mode === true) mode = 'on'; else if (mode === false) mode = 'off';
    const paras = [];
    for (const raw of String(text || '').replace(/\r/g, '').split('\n')) {
      const toks = [];
      for (const ch of raw) {
        if (ch === '　') { toks.push({ ch, kind: 'blank' }); continue; }
        if (/\s/.test(ch)) continue;
        if (PUNCT_BR.has(ch) || PUNCT_CELL.has(ch)) {
          const hide = mode === 'off' || (mode === 'poem' && (PUNCT_BR.has(ch) || CLAUSE_END.has(ch)));
          toks.push(hide ? { ch, kind: 'skip', stop: CLAUSE_END.has(ch) } : { ch, kind: PUNCT_BR.has(ch) ? 'mark' : 'cellp' });
        } else toks.push({ ch, kind: 'char' });
      }
      if (toks.some(t => t.kind !== 'skip')) paras.push(toks);
    }
    return paras;
  }
  const occupies = t => t.kind === 'char' || t.kind === 'cellp' || t.kind === 'blank' || t.kind === 'mark';

  /** 一段文字分作若干行时，各行字数均衡（如五字分两行作三二，而非四一） */
  function lineLengths(n, per) {
    const k = Math.max(1, Math.ceil(n / per)), base = Math.floor(n / k), extra = n - base * k;
    return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0));
  }

  /** 一段中占格的 token，并标出句读处（其后可以断行） */
  function clauseCells(toks) {
    const cells = [];
    for (const t of toks) {
      if (t.kind === 'skip') { if (t.stop && cells.length) cells[cells.length - 1].stop = true; continue; }
      if (occupies(t)) cells.push({ tok: t, stop: CLAUSE_END.has(t.ch) });
    }
    return cells;
  }
  /** 全篇最长的一句（格数；标点显示时连标点一并计入） */
  function longestClause(paras) {
    let M = 1;
    for (const p of paras) {
      let c = 0;
      for (const x of clauseCells(p)) { c++; if (x.stop) { M = Math.max(M, c); c = 0; } }
      M = Math.max(M, c);
    }
    return M;
  }
  /**
   * 分行：每行至多 per 格。各句都放得下则整句成行（一句一列，短句可并）；
   * 有长句时在近行尾的句读处断开；全无句读则各行字数均衡。
   * flow（稿纸式）：排满一行再换；行尾末一两个字恰是句读，则在那里断（再早断就留出一截空格）。
   * oneClause：句读不显示时为真——一句一行，不并句，并了就分不出句界。
   */
  function planLines(toks, per, flow, oneClause) {
    const cells = clauseCells(toks), n = cells.length, out = [], clauses = [];
    let c = 0;
    for (const x of cells) { c++; if (x.stop) { clauses.push(c); c = 0; } }
    if (c) clauses.push(c);
    if (flow) {
      for (let i = 0; i < n;) {
        let take = n - i <= per ? n - i : per;
        if (n - i > per) for (let j = Math.max(i, i + per - 2); j < i + per; j++) if (cells[j].stop) take = j + 1 - i;
        out.push(take); i += take;
      }
      return kinsoku(fixOrphan(out, cells, per), cells, per);
    }
    if (clauses.length <= 1) return lineLengths(n, per);
    if (Math.max(...clauses) <= per) {
      if (oneClause) return clauses;
      let cur = 0;
      for (const L of clauses) { if (cur && cur + L > per) { out.push(cur); cur = 0; } cur += L; }
      if (cur) out.push(cur);
      return out;
    }
    let i = 0;
    while (i < n) {
      if (n - i <= per) { out.push(n - i); break; }
      let cut = 0;
      for (let j = Math.max(i, i + per - 2); j < i + per; j++) if (cells[j].stop) cut = j + 1 - i;
      if (!cut) cut = per;
      out.push(cut); i += cut;
    }
    return kinsoku(fixOrphan(out, cells, per), cells, per);
  }
  /** 末行只剩一两个字时，与上一行重新分作两行：在居中的句读处断开，没有句读则对半 */
  function fixOrphan(out, cells, per) {
    const last = out.length - 1;
    if (last < 1 || out[last] >= per * 0.3) return out;
    const T = out[last] + out[last - 1];
    let at = 0;
    for (let i = 0; i < last - 1; i++) at += out[i];
    let cut = Math.ceil(T / 2), best = Infinity;
    for (let j = at + 2; j <= at + T - 2; j++) if (cells[j - 1].stop && Math.abs(j - at - T / 2) < best) { best = Math.abs(j - at - T / 2); cut = j - at; }
    out[last - 1] = cut; out[last] = T - cut;
    return out;
  }
  // 禁则：行首不得是收尾的标点（，。？！”等），行尾不得是开引号、开括号
  const NO_START = new Set([...'，。、；：,.;:？！?!…·”’）)》〉】」』']);
  const NO_END = new Set([...'“‘（(《〈【「『']);

  /** 行尾的字顺次移到下一行以守禁则；移动之后超长的行同样把末字下移 */
  function kinsoku(cut, cells, per) {
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (let i = 0, at = 0; i < cut.length - 1; i++) {
        let b = at + cut[i];
        while (cut[i] > 1 && (cut[i] > per || NO_START.has(cells[b].tok.ch) || NO_END.has(cells[b - 1].tok.ch))) { cut[i]--; cut[i + 1]++; b--; moved = true; }
        at = b;
      }
      const last = cut.length - 1;
      if (cut[last] > per) { cut.push(cut[last] - per); cut[last] = per; moved = true; }
      if (!moved) break;
    }
    return cut;
  }

  /**
   * 在 box 内排一个块。竖排：列自右向左、字自上而下；横排：行自上而下、字自左向右。
   * anchorB：每行（列）之内靠头（上 / 左）或靠尾（下 / 右）对齐。
   * paraGap：段间空隙（缺省半个字）；flow：稿纸式逐格排（见 planLines）；oneClause：句读不显示时一句一行（见 planLines）。
   * 每个字记下 b（自行列之头的偏移），分页重排时据此落位。标点各占一格。
   */
  function layoutBlock(paras, size, gap, vertical, box, anchorB, paraGap, flow, oneClause) {
    const empty = { cells: [], lines: [], span: 0, across: 0, size };
    if (!paras.length) return empty;
    const pitch = size * (1 + gap), pad = size * gap;
    const per = Math.max(1, Math.floor(((vertical ? box.h : box.w) + pad + 1e-6) / pitch));
    const plans = paras.map(p => ({ toks: p, cut: planLines(p, per, flow, oneClause) })).filter(pl => pl.cut.length);
    if (!plans.length) return empty;
    paraGap = paraGap == null ? size * 0.5 : paraGap;
    const span = plans.reduce((a, pl) => a + pl.cut.length, 0) * pitch - pad + (plans.length - 1) * paraGap;
    const across = Math.max(...plans.reduce((a, pl) => a.concat(pl.cut), [])) * pitch - pad;
    const cells = [], lines = [];
    let baseLine = 0;
    plans.forEach(({ toks, cut }, pi) => {
      let li = 0, used = 0, aCur = 0, bStart = 0, last = null;
      const close = () => { if (last) { lines[lines.length - 1].brk = !!last.stop; last = null; } };   // 此行（列）止于句读或段落：此后可断
      for (const t of toks) {
        if (t.kind === 'skip') continue;
        while (li < cut.length - 1 && used >= cut[li]) { close(); li++; used = 0; }
        if (!used) {                                             // 起一行（列）
          const off = (baseLine + li) * pitch + pi * paraGap;
          aCur = vertical ? box.x + box.w - off - size / 2 : box.y + off + size / 2;
          bStart = anchorB === 'end' ? (vertical ? box.y + box.h : box.x + box.w) - (cut[li] * pitch - pad) : (vertical ? box.y : box.x);
          lines.push(vertical ? { x: aCur - size / 2, y: bStart, len: cut[li], para: pi, size } : { x: bStart, y: aCur - size / 2, len: cut[li], para: pi, size });
        }
        const b = used * pitch + size / 2;                      // 自行（列）之头的偏移
        const c = { tok: t, b, size, line: baseLine + li, si: cells.length, para: pi, stop: t.kind === 'mark' || (t.kind === 'cellp' && CLAUSE_END.has(t.ch)), cx: (vertical ? aCur : bStart + b), cy: (vertical ? bStart + b : aCur) };
        cells.push(c);
        last = c; used++;
      }
      if (last) last.stop = true;                                // 段落之间可断
      close();
      baseLine += cut.length;
    });
    return { cells, lines, span, across, size };
  }

  /** 落款以空格分节：竖排时一节一列（如「登鹳雀楼」与「唐王之涣」各成一列），横排时同排而空一格；
   *  单字的一节（朝代）并入后一节 */
  function signParasOf(vertical, hasText) {
    const segs = [];
    if (hasText) for (const s of state.compose.sign.trim().split(/\s+/).filter(Boolean)) {
      if (segs.length && [...segs[segs.length - 1]].length === 1) segs[segs.length - 1] += s; else segs.push(s);
    }
    return segs.length ? (vertical ? segs.flatMap(s => tokenize(s, true)) : tokenize(segs.join('　'), true)) : [];
  }
  /** 随窗口的版面（W、H 为纸面大小）。opt.size 指定起始字号，opt.box 指定版心 */
  function computeCompose(W, H, opt) {
    opt = opt || {};
    const o = state.compose, vertical = o.vertical, mode = punctMode(), oneClause = mode !== 'on';
    const paras = tokenize(state.text, mode);
    const signParas = signParasOf(vertical, paras.length > 0);
    const margin = Math.min(W, H) * 0.075;
    const box = opt.box || { x: margin, y: margin, w: Math.max(10, W - margin * 2), h: Math.max(10, H - margin * 2) };
    const none = { cells: [], main: null, sign: null, sealRect: null, vertical, size: opt.size || Math.min(W, H) * o.size, grids: [], pageNo: null, head: null, anchor: null };
    none.anchor = { size: none.size, ox: W / 2, oy: H / 2 };
    if (!paras.length) return none;
    const hasSeal = o.seal && !![...o.sealText.trim()].length;
    let size = opt.size || Math.min(W, H) * o.size, main = null, nat = null;
    const M = longestClause(paras);                                // 诗句式：让最长的一句恰好占满一行
    if (M >= 2 && M <= 8) size = Math.min(size, (vertical ? box.h : box.w) / (M * (1 + o.gap) - o.gap));
    const gap = () => ({ sign: size * (vertical ? 0.7 : 0.55), seal: size * (vertical ? 0.22 : 0.18), sealS: size * 0.8 });
    const room = k => (hasSeal ? k.sealS + k.seal : 0);             // 落款之末给钤印留出的位置
    const bottom = box.y + box.h;
    let sealLeft = false;                                          // 无落款时：末列下方放不下钤印，则另占左侧一位
    for (let it = 0; it < 6; it++) {                             // 放不下则整体缩小
      main = layoutBlock(paras, size, o.gap, vertical, box, 'start', undefined, false, oneClause);
      const k = gap(), pitch = size * (1 + o.gap);
      let need = main.span;
      if (signParas.length) {
        // 横排落款右齐于正文，试排时即按正文宽度（并让开钤印），免得正式排时折行而多出一行
        const right = box.x + (main.across < box.w ? (box.w + main.across) / 2 : box.w);
        const sbox = vertical ? { x: box.x, y: box.y, w: box.w, h: box.h - room(k) }
          : { x: box.x, y: box.y, w: Math.max(size * SIGN_K, right - box.x - (hasSeal ? k.sealS + k.seal : 0)), h: Math.max(size, box.h - main.span - k.sign) };
        nat = layoutBlock(signParas, size * SIGN_K, o.gap, vertical, sbox, 'end');
        need += k.sign + nat.span + (hasSeal ? (vertical ? Math.max(0, k.sealS - size * SIGN_K) / 2 : 0.12 * k.sealS) : 0);   // 竖排钤印比落款一列宽，两侧各探出一些
      } else if (hasSeal) {
        if (vertical) {
          const last = main.lines[main.lines.length - 1];
          sealLeft = last.y + last.len * pitch - size * o.gap + k.seal + k.sealS > bottom + 0.5;
          if (sealLeft) need += k.seal + k.sealS;
        } else need += k.seal + k.sealS;                           // 横排：钤印在末行之下
      }
      const avail = vertical ? box.w : box.h;
      if (need <= avail + 0.5 || it === 5) break;
      size *= Math.max(0.2, avail / need);
    }
    const k = gap(), ss = size * SIGN_K, pitch = size * (1 + o.gap), pad = size * o.gap;
    const x1 = l => l.x + l.len * pitch - pad, y1 = l => l.y + l.len * pitch - pad;
    let sign = null, sealRect = null;
    if (signParas.length) {
      if (vertical) {                                            // 落款居主文之左，下端与钤印相接
        const dx = Math.max(0, (box.w - (main.span + k.sign + nat.span)) / 2);   // 整组在纸上居中
        const mainBox = { x: box.x + dx, y: box.y, w: Math.max(main.span + k.sign, box.w - dx * 2), h: box.h };   // 竖排自右缘起排：右缘左移 dx，整组才居中
        main = layoutBlock(paras, size, o.gap, true, mainBox, 'start', undefined, false, oneClause);
        const bx = mainBox.x + mainBox.w - main.span - k.sign;
        sign = layoutBlock(signParas, ss, o.gap, true, { x: box.x, y: box.y, w: Math.max(ss, bx - box.x), h: box.h - room(k) }, 'end');
        if (hasSeal) {
          const last = sign.lines[sign.lines.length - 1];
          if (last) sealRect = { x: last.x + (ss - k.sealS) / 2, y: bottom - k.sealS, size: k.sealS };
        }
      } else {                                                   // 落款居主文之下、右齐；钤印缀于落款末尾之右
        const mainBox = main.across < box.w ? { x: box.x + (box.w - main.across) / 2, y: box.y, w: main.across, h: box.h } : box;
        main = layoutBlock(paras, size, o.gap, false, mainBox, 'start', undefined, false, oneClause);
        const right = mainBox.x + main.across, by = box.y + main.span + k.sign;
        const sw = right - box.x - (hasSeal ? k.sealS + k.seal : 0);
        sign = layoutBlock(signParas, ss, o.gap, false, { x: box.x, y: by, w: Math.max(ss, sw), h: Math.max(ss, bottom - by) }, 'end');
        if (hasSeal) sealRect = { x: right - k.sealS, y: by + sign.span - 0.88 * k.sealS, size: k.sealS };
      }
    } else {
      const extra = hasSeal && sealLeft ? k.seal + k.sealS : 0;
      const dx = vertical ? Math.max(0, (box.w - (main.span + extra)) / 2) : Math.max(0, (box.w - main.across) / 2);
      main = dx > 0.5 || extra ? layoutBlock(paras, size, o.gap, vertical, { x: box.x + dx + extra, y: box.y, w: box.w - dx * (vertical ? 2 : 1) - extra, h: box.h }, 'start', undefined, false, oneClause) : main;   // 竖排挪右缘、横排挪左缘
      if (hasSeal) {                                             // 无落款：钤印随末行（列）之尾
        const last = main.lines[main.lines.length - 1];
        if (vertical) {
          sealRect = sealLeft ? { x: Math.min(...main.lines.map(l => l.x)) - k.seal - k.sealS, y: bottom - k.sealS, size: k.sealS }
            : { x: last.x + (size - k.sealS) / 2, y: y1(last) + k.seal, size: k.sealS };
        } else sealRect = { x: x1(last) - k.sealS, y: Math.min(Math.max(...main.lines.map(l => l.y + size)) + k.seal, bottom - k.sealS), size: k.sealS };
      }
    }
    if (opt.card && main.lines.length) {                             // 单页成幅：整幅在版心内居中，竖排落款收到正文末行之下
      const shift = (blk, dx, dy) => { if (!blk) return; for (const l of blk.lines) { l.x += dx; l.y += dy; } for (const c of blk.cells) { c.cx += dx; c.cy += dy; } };
      if (vertical && sign && sign.lines.length) {
        const mb = Math.max(...main.lines.map(l => l.y + l.len * pitch)) - pad;
        const dy = Math.max(mb - bottom, box.y - Math.min(...sign.lines.map(l => l.y)));
        shift(sign, 0, dy);
        if (sealRect) sealRect.y += dy;
      }
      const rects = [];
      for (const blk of [main, sign]) if (blk) for (const l of blk.lines) rects.push(vertical ? { x: l.x, y: l.y, w: l.size, h: l.len * l.size * (1 + o.gap) - l.size * o.gap } : { x: l.x, y: l.y, w: l.len * l.size * (1 + o.gap) - l.size * o.gap, h: l.size });
      if (sealRect) rects.push({ x: sealRect.x, y: sealRect.y, w: sealRect.size, h: sealRect.size });
      const x0 = Math.min(...rects.map(r => r.x)), y0 = Math.min(...rects.map(r => r.y));
      const x1 = Math.max(...rects.map(r => r.x + r.w)), y1 = Math.max(...rects.map(r => r.y + r.h));
      const dx = Math.max(box.x - x0, box.x + (box.w - (x1 - x0)) / 2 - x0), dy = Math.max(box.y - y0, box.y + (box.h - (y1 - y0)) / 2 - y0);   // 放得下就居中，放不下贴边
      shift(main, dx, dy); shift(sign, dx, dy);
      if (sealRect) { sealRect.x += dx; sealRect.y += dy; }
    }
    if (sealRect) { sealRect.x = clamp(sealRect.x, 6, W - sealRect.size - 6); sealRect.y = clamp(sealRect.y, 6, H - sealRect.size - 6); }
    return { cells: main.cells.concat(sign ? sign.cells : []), main, sign, sealRect, vertical, size, grids: lineGrids(main, vertical, size, o.gap), pageNo: null, head: null, anchor: anchorOf(main, vertical, size, o.gap, W, H) };
  }
  /** 格线按「字身＋字距」连排，字居格心；每行（列）一条 */
  function lineGrids(main, vertical, size, gap) {
    const pitch = size * (1 + gap), h = size * gap / 2, out = [];
    for (const ln of (main ? main.lines : [])) out.push(vertical ? { x: ln.x - h, y: ln.y - h, cell: pitch, cols: 1, rows: ln.len, vert: true } : { x: ln.x - h, y: ln.y - h, cell: pitch, cols: ln.len, rows: 1, vert: false });
    return out;
  }
  /** 手写的锚点：正文上缘中点。以它为原点、字号为单位存放的笔画，纸面怎么变都贴着正文 */
  function anchorOf(main, vertical, size, gap, W, H) {
    const lines = main ? main.lines : [], pitch = size * (1 + gap);
    if (!lines.length) return { size, ox: W / 2, oy: H / 2 };
    const xEnd = l => (vertical ? l.x + size : l.x + l.len * pitch - size * gap);
    return { size, ox: (Math.min(...lines.map(l => l.x)) + Math.max(...lines.map(xEnd))) / 2, oy: Math.min(...lines.map(l => l.y)) };
  }

  function buildCompose(scene, sh) {
    const prm = effParams(), key = styleKeyOf(prm), o = state.compose, d = sh.deco;
    const L = sh.book ? sh.book.pages[sh.index] : computeCompose(sh.W, sh.H);
    sh.layout = L.anchor;
    if (o.grid !== 'none') for (const e of L.grids) d.grids.push(Object.assign({ mi: o.grid === 'mi', rule: o.grid === 'rule' }, e));
    drawCells(scene, d, L.cells, prm, key, L.vertical);
    addHandInk(scene, inkCompose.filter(r => (r.page || 0) === sh.index), prm, L.size, L.anchor);
    d.seal = L.sealRect || null;
    if (L.pageNo) pageNumber(scene, d, prm, key, L.pageNo, L.size, sh.W, sh.H);
    if (L.head) brushHead(scene, d, L.head, L.size, sh.W, prm, key);
  }
  /** 示例库读入后填进下拉框：按组（五言绝句、宋词、古文……）分列 */
  function fillSamples() {
    const sel = $('#selSample');
    if (!sel || !Array.isArray(SAMPLES.groups)) return;
    for (const g of SAMPLES.groups) {
      const og = document.createElement('optgroup');
      og.label = g.name;
      for (const s of g.items || []) { const op = document.createElement('option'); op.value = s.id; op.textContent = s.name; og.appendChild(op); }
      if (og.children.length) sel.appendChild(og);
    }
  }

  /** 一格一格落字：标点以笔形画，无笔形数据的字以系统楷体代书，余者按当前书家笔法写 */
  function drawCells(scene, d, cells, prm, key, vertical) {
    const rndTone = BE.mulberry32(BE.hashSeed(91, state.styleId | 0));
    const miss = new Set();
    let prev = null;
    for (const c of cells) {
      const t = c.tok;
      if (t.kind === 'blank') { prev = null; continue; }
      if (t.kind === 'mark') {                                   // 标点：以笔形画出，与全篇同一副笔墨
        const at = MARK_AT[vertical ? 'vertical' : 'horizontal'];
        addMark(scene, MARK[t.ch] || t.ch, c.cx + at[0] * c.size, c.cy + at[1] * c.size, c.size);
        prev = null; continue;
      }
      if (!STROKES[t.ch]) {                                      // 无笔形数据：以系统楷体代书
        d.texts.push({ ch: vertical ? (VFORM[t.ch] || t.ch) : t.ch, x: c.cx, y: c.cy, size: c.size * 0.9 });
        if (/[\u3400-\u9fff\uf900-\ufaff]/.test(t.ch)) miss.add(t.ch);
        prev = null; continue;
      }
      const seed = BE.hashSeed(c.si, t.ch.codePointAt(0), 5);
      const tone = state.compose.inkVar ? 0.84 + 0.16 * rndTone() : 1;   // 墨韵：字字浓淡微异
      const pl = addGlyph(scene, glyphFor(t.ch, prm, key), c.size, c.cx, c.cy, tone < 0.995 ? scene.group(tone) : null, jitterOf(prm, seed), state.base !== 'kai');
      if (prev && prev.line === c.line) {                        // 字间牵丝（连绵诸体方见）
        const l = BE.linkStroke(prev.end, pl.start, prm, c.size, BE.mulberry32(seed ^ 0x5bd1e995));
        if (l) scene.addPoly(BE.linkPoly(l));
      }
      prev = { end: pl.end, line: c.line };
    }
    if (miss.size) { needTier2(); d.missing = [...miss]; }
  }

  // ---- A4 分页 --------------------------------------------------------
  /**
   * 把全文排进一页页 A4（page 为纸面大小）。正文按匀齐的格子逐页排：竖排自右上起、先列后行；
   * 满页换页，换页处尽量落在句读或段落之间；落款接在正文末了，钤印缀后，都收在末页。
   * 一页放得下时不铺格子，按随窗口的排法把整组摆好。
   */
  function makeBook(pitchKey, page) {
    const o = state.compose, vertical = o.vertical, mode = punctMode(), oneClause = mode !== 'on';
    const pitch = PITCH[pitchKey] * MM, size = pitch / (1 + o.gap), pad = pitch - size;
    const box = { x: PAGE.side, y: PAGE.top, w: page.w - PAGE.side * 2, h: page.h - PAGE.top - PAGE.bottom };
    const raw = tokenize(state.text, mode);
    const INDENT = vertical ? [{ ch: '　', kind: 'blank' }] : [{ ch: '　', kind: 'blank' }, { ch: '　', kind: 'blank' }];
    const paras = raw.map((p, i) => (i ? INDENT.concat(p) : p));                 // 次段起首空格，段间不另留空
    const per = Math.max(1, Math.floor(((vertical ? box.h : box.w) + 1e-6) / pitch));    // 每行（列）字数：按整格计，整版格子不出版心，也不随字距变
    const rows = Math.max(1, Math.floor(((vertical ? box.w : box.h) + 1e-6) / pitch));   // 每页行（列）数
    const info = { page, pitchKey, per, cols: rows };
    const title = String(state.text || '').split('\n')[0].trim(), ts = [...title];
    // 首段是题目：短短一行，没有句读、没有空格（「沁园春·雪」这类带间隔号的词牌也算）
    const head = raw.length > 1 && ts.length >= 2 && ts.length <= 16 && ![...title].some(ch => PUNCT_BR.has(ch) || ch === '　') ? title : null;   // 书眉
    const blank = () => ({ cells: [], main: null, sign: null, sealRect: null, vertical, size, grids: [], pageNo: null, head: null, anchor: { size, ox: page.w / 2, oy: page.h / 2 } });
    if (!paras.length) return Object.assign({ pages: [blank()] }, info);

    const signParas = signParasOf(vertical, true);
    const hasSeal = o.seal && !![...o.sealText.trim()].length;
    const ss = size * SIGN_K, sp = ss * (1 + o.gap);
    const k = { sign: size * (vertical ? 0.7 : 0.55), seal: size * (vertical ? 0.22 : 0.18), sealS: size * 0.8 };
    const room = k.sealS + k.seal;                                               // 落款之末给钤印留出的位置
    const total = paras.reduce((a, p) => a + p.filter(t => occupies(t)).length, 0);
    const wide = { x: 0, y: 0, w: vertical ? (total + paras.length + 2) * pitch : per * pitch - pad, h: vertical ? per * pitch - pad : (total + paras.length + 2) * pitch };
    const L = layoutBlock(paras, size, o.gap, vertical, wide, 'start', 0, true, oneClause); // 全文先排成连绵不断的行（列），再切成页
    const N = L.lines.length;
    // 整页的格子：匀齐，居版心之中（竖排是 rows 列 × per 字，横排是 rows 行 × per 字）
    const lw = (vertical ? rows : per) * pitch, lh = (vertical ? per : rows) * pitch, lx = box.x + (box.w - lw) / 2, ly = box.y + (box.h - lh) / 2;
    const fx = lx + pad / 2, fy = ly + pad / 2;                                   // 首行（列）首字所在格的左上角
    const right = fx + (per - 1) * pitch + size, bottom = fy + (per - 1) * pitch + size;   // 首行（列）末字的右缘 / 下缘
    const avail = (vertical ? lw : lh) - pad;                                     // 一页沿纸宽（高）可排的长度
    const extent = t => (t ? (t - 1) * pitch + size : 0);                         // t 行（列）沿纸宽（高）占的长度
    // 末页上落款、钤印要占的位置
    let reserve = 0, sealUnder = false;
    if (signParas.length) {
      const nat = vertical ? layoutBlock(signParas, ss, o.gap, true, { x: 0, y: 0, w: (signParas.length + 2) * sp, h: Math.max(ss, lh - pad / 2 - room) }, 'end')
                           : layoutBlock(signParas, ss, o.gap, false, { x: 0, y: 0, w: Math.max(ss, right - fx - room), h: (signParas[0].length + 2) * sp }, 'end');
      reserve = k.sign + nat.span + (hasSeal ? Math.max(0, k.sealS - ss) / 2 : 0);
    } else if (hasSeal) {
      if (vertical) { sealUnder = N > 0 && L.lines[N - 1].len < per; reserve = sealUnder ? 0 : pitch; }   // 钤印落在末列末字之下；放不下则另占左邻一格
      else reserve = k.seal + k.sealS;                                            // 横排：钤印在末行之下
    }
    if (N <= rows && extent(N) + reserve <= avail + 0.5) {                        // 一页放得下：整组摆好，不铺格子
      return Object.assign({ pages: [computeCompose(page.w, page.h, { size, box, card: true })] }, info);
    }
    const capLast = Math.max(1, Math.min(rows, Math.floor((avail + 0.5 - reserve - size) / pitch) + 1));   // 末页放得下落款钤印时最多能排的行（列）数
    // 均分时从第 f 行（列）起、还剩 left 页时这一页排多少：末页不超过 capLast，其余各页平摊
    const evenTake = (f, left) => {
      const last = Math.min(capLast, Math.ceil((N - f) / left));
      return left <= 1 ? N - f : Math.min(rows, Math.ceil((N - f - last) / (left - 1)));
    };
    // 切页：每页至多 rows 行（列）。even：各页行数均分
    const partsOf = even => {
      const parts = [], P = even ? Math.max(2, Math.ceil((N - capLast) / rows) + 1) : 0;
      const roomLast = even ? Math.max(Math.ceil(N / P), (() => { let f = 0; for (let q = 0; q < P - 1; q++) f += evenTake(f, P - q); return N - f; })()) : 0;   // 末页至多比均分目标多一行
      let from = 0;
      for (let p = 0; from < N; p++) {
        const left = even ? Math.max(1, P - p) : Math.ceil((N - from) / rows);
        let take = even ? Math.min(N - from, evenTake(from, left)) : Math.min(rows, N - from);
        if (from + take >= N) while (take > 1 && extent(take) + reserve > avail + 0.5) take--;                        // 末页：给落款钤印让位
        else {
          // 换页落在句读或段落之间；让出的行后面的页还接得住（末页仍放得下落款）才让
          const fits = t => {
            if (!even) return N - from - t <= (left - 1) * rows;
            let f = from + t;
            for (let q = p + 1; f < N; q++) { const lft = P - q; if (lft < 1) return false; const tk = evenTake(f, lft); if (tk > (lft <= 1 ? Math.min(capLast, roomLast) : rows)) return false; f += tk; }   // 让行之后末页反而更满，就不让
            return true;
          };
          for (let t = take - 1; t >= Math.max(2, take - 2); t--) if (L.lines[from + t - 1].brk && fits(t)) { take = t; break; }
        }
        parts.push({ from, take });
        from += take;
      }
      return parts;
    };
    let parts = partsOf(false);
    if (parts.length > 1) {
      const prev = parts[parts.length - 2], lastPart = parts[parts.length - 1];
      if (lastPart.take > 0 && lastPart.take < 3 && prev.take > 4) {
        const move = Math.min(3 - lastPart.take, prev.take - 4, capLast - lastPart.take);
        if (move > 0) { prev.take -= move; lastPart.from -= move; lastPart.take += move; }
      }
    }
    if (extent(parts[parts.length - 1].take) + reserve > avail + 0.5) parts.push({ from: N, take: 0 });              // 落款实在放不下：另起一页
    const out = parts.map(({ from, take }) => {
      const main = { cells: [], lines: [], span: extent(take), across: 0, size };
      for (let j = 0; j < take; j++) {
        const ln = L.lines[from + j];
        main.lines.push(vertical ? { x: fx + (rows - 1 - j) * pitch, y: fy, len: ln.len, para: ln.para, size }
                                 : { x: fx, y: fy + j * pitch, len: ln.len, para: ln.para, size });
        main.across = Math.max(main.across, ln.len * pitch - pad);
      }
      for (const c of L.cells) if (c.line >= from && c.line < from + take) {
        const j = c.line - from;
        main.cells.push(vertical ? Object.assign({}, c, { line: j, cx: fx + (rows - 1 - j) * pitch + size / 2, cy: fy + c.b })
                                 : Object.assign({}, c, { line: j, cx: fx + c.b, cy: fy + j * pitch + size / 2 }));
      }
      return { cells: [], main, sign: null, sealRect: null, vertical, size, grids: [], pageNo: null, head: null };
    });
    // 落款、钤印收在末页
    const last = out[out.length - 1], take = last.main.lines.length;
    const x1 = l => l.x + l.len * pitch - pad, y1 = l => l.y + l.len * pitch - pad, lb = ly + lh - pad / 2;
    if (signParas.length) {
      if (vertical) {                                            // 落款紧接正文之左，底端与格子底边相接，钤印在其下
        const bx = fx + (rows - 1) * pitch + size - extent(take) - k.sign;      // 落款右缘
        last.sign = layoutBlock(signParas, ss, o.gap, true, { x: lx, y: fy, w: Math.max(ss, bx - lx), h: Math.max(ss, lb - room - fy) }, 'end');
        if (hasSeal) { const l = last.sign.lines[last.sign.lines.length - 1]; last.sealRect = { x: l.x + (ss - k.sealS) / 2, y: lb - k.sealS, size: k.sealS }; }
      } else {                                                   // 落款在正文之下、右齐；钤印缀于落款末尾之右
        const by = fy + extent(take) + k.sign;
        last.sign = layoutBlock(signParas, ss, o.gap, false, { x: fx, y: by, w: Math.max(ss, right - fx - room), h: Math.max(ss, lb - by) }, 'end');
        if (hasSeal) last.sealRect = { x: right - k.sealS, y: by + last.sign.span - 0.88 * k.sealS, size: k.sealS };
      }
    } else if (hasSeal) {
      const l = last.main.lines[last.main.lines.length - 1];
      if (vertical) last.sealRect = sealUnder ? { x: l.x + (size - k.sealS) / 2, y: y1(l) + k.seal, size: k.sealS }
                                              : { x: fx + (rows - 1 - take) * pitch + (size - k.sealS) / 2, y: lb - k.sealS, size: k.sealS };
      else last.sealRect = { x: x1(l) - k.sealS, y: l.y + size + k.seal, size: k.sealS };
    }
    const lattice = vertical ? { x: lx, y: ly, cell: pitch, cols: rows, rows: per, vert: true } : { x: lx, y: ly, cell: pitch, cols: per, rows: rows, vert: false };
    out.forEach((pg, i) => {
      pg.cells = pg.main.cells.concat(pg.sign ? pg.sign.cells : []);
      pg.grids = [lattice];
      pg.anchor = anchorOf(pg.main, vertical, size, o.gap, page.w, page.h);
      pg.pageNo = out.length > 1 ? { n: i + 1, total: out.length } : null;
      pg.head = i ? head : null;                                 // 书眉次页起才标：首页正文里就有题目
      if (pg.sealRect) { pg.sealRect.x = clamp(pg.sealRect.x, 6, page.w - pg.sealRect.size - 6); pg.sealRect.y = clamp(pg.sealRect.y, 6, page.h - pg.sealRect.size - 6); }
    });
    return Object.assign({ pages: out }, info);
  }

  let bookCache = null;
  /** 当前的分页结果（按内容缓存）。纸面随窗口时也照 A4 排一遍：打印与页数提示都用它 */
  function getBook() {
    const o = state.compose;
    const paper = o.paper === 'fit' ? 'a4p' : o.paper;
    const key = JSON.stringify([state.text, o.sign, o.seal, o.sealText, o.vertical, o.punct, o.gap, paper, o.pSize]);
    if (bookCache && bookCache.key === key) return bookCache.book;
    const page = paper === 'a4l' ? { w: A4.h, h: A4.w } : A4, order = ['l', 'm', 's', 'xs'], build = k => makeBook(k, page);
    // 短篇：照随窗口的排法把整幅摆满一页，字径随纸面放大
    const natural = () => {
      const L = computeCompose(page.w, page.h, { box: { x: PAGE.side, y: PAGE.top, w: page.w - PAGE.side * 2, h: page.h - PAGE.top - PAGE.bottom }, card: true });
      return Object.assign({ pages: [L], natural: true, pitchKey: null, per: Math.max(1, Math.floor((page.h - PAGE.top - PAGE.bottom + L.size * o.gap) / (L.size * (1 + o.gap)))), cols: 0 }, { page });
    };
    let book, auto = false;
    if (PITCH[o.pSize]) book = build(o.pSize);
    else {                                  // 自动：短篇排满一页；长文一页放得下就取能放进一页的最大字径，再取三页以内最大的，更长取八页以内最大的
      auto = true;
      const nat = natural();
      if (nat.pages[0].size >= PITCH.s * MM / (1 + o.gap)) book = nat;
      else {
        const k = order.find(k => (k === 'l' || k === 'm') && build(k).pages.length === 1) || order.find(k => build(k).pages.length <= 3) || order.find(k => build(k).pages.length <= 8) || 'xs';
        book = build(k); book.pitchKey = k;
      }
    }
    book.auto = auto; book.landscape = paper === 'a4l';
    bookCache = { key, book };
    return book;
  }
  /** 面板上的页数提示 */
  function pageNote() {
    if (state.mode !== 'compose') return '';
    const o = state.compose, book = getBook(), pg = book.page;
    if (!tokenize(state.text, punctMode()).length) return '';
    const n = book.pages.length, form = `${pg.w > pg.h ? 'A4 横' : 'A4 竖'} · ${n > 1 ? `共 ${n} 页` : '共一页'}`;
    if (o.paper === 'fit') return `打印时排成 ${form}`;
    if (book.natural) return `${form} · 整幅排满，字径随纸面放大`;
    return `${form}${n > 1 ? ` · 每页 ${book.cols} ${o.vertical ? '列' : '行'} × ${book.per} 字` : ''} · 字径${book.auto ? '自动取' : ''}「${PITCH_NAME[book.pitchKey]}」`;
  }

  const CNUM = '一二三四五六七八九';
  const cnNum = n => n < 10 ? CNUM[n - 1] : n < 20 ? '十' + (n % 10 ? CNUM[n % 10 - 1] : '') : n < 100 ? CNUM[(n / 10 | 0) - 1] + '十' + (n % 10 ? CNUM[n % 10 - 1] : '') : String(n);
  /** 页码「二 / 三」：地脚居中，以当前书家笔法书写，墨色略淡 */
  function pageNumber(scene, d, prm, key, no, size, W, H) {
    const s = clamp(size * 0.3, 12, 19), gap = s * 0.2, cy = H - PAGE.bottom * 0.5, grp = scene.group(0.72);
    const chars = [...cnNum(no.n), '/', ...cnNum(no.total)], wid = ch => (ch === '/' ? s * 0.45 : s + gap);
    let x = W / 2 - chars.reduce((a, ch) => a + wid(ch), 0) / 2;
    for (const ch of chars) {
      const w = wid(ch);
      if (ch === '/') {
        const st = BE.handStroke([{ x: x + w / 2 + 0.13 * s, y: cy - s * 0.5 }, { x: x + w / 2 - 0.13 * s, y: cy + s * 0.5 }], prm, s * 0.9, 20261212, false);
        scene.addStroke(st, prm);
      } else if (STROKES[ch]) addGlyph(scene, glyphFor(ch, prm, key), s, x + w / 2, cy, grp, null, state.base !== 'kai');
      else d.texts.push({ ch, x: x + w / 2, y: cy, size: s * 0.9, a: 0.72 });
      x += w;
    }
  }
  /** 书眉（篇名）：天头之右，字小而淡 */
  function brushHead(scene, d, text, size, W, prm, key) {
    const s = clamp(size * 0.36, 10, 15), pitch = s * 1.3, cs = [...text], cy = PAGE.top * 0.52, grp = scene.group(0.6);
    cs.forEach((ch, i) => {
      const x = W - PAGE.side - (cs.length - 1 - i) * pitch;
      if (STROKES[ch]) addGlyph(scene, glyphFor(ch, prm, key), s, x, cy, grp, null, state.base !== 'kai');
      else d.texts.push({ ch, x, y: cy, size: s * 0.9, a: 0.6 });
    });
  }

  /**
   * 标点在自己那一格里的位置（相对格心，以字号计）：竖排落在右侧偏上，横排落在下方居中，都不贴着邻字。
   * 竖排标点原先挤在四个字相交的角上（右下离前字 0.37、右 0.33），四周的字都顶得到它；各占一格后才离得开。
   * 竖排时前字在上一格（y −0.74）、右邻在右一列（x +0.74），楷书字的墨迹约到格心外 0.44，标点的墨迹须收在这两道线之内。
   */
  const MARK_AT = { vertical: [0.17, -0.08], horizontal: [-0.06, 0.20] };
  /** 标点笔形：以「相对字号的 em 坐标」描一段短线，w0 → w1 由粗而细。大小约为格子的三分之一 */
  function addMark(scene, ch, cx, cy, size) {
    const put = (pts, ox, oy, w0, w1) => {
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.012));
        for (let k = 0; k < m; k++) { const t = k / m; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      }
      out.push(pts[pts.length - 1]);
      let L = 0; const s = [0];
      for (let i = 1; i < out.length; i++) { L += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); s.push(L); }
      const st = out.map((p, i) => { const w = size * (w1 + (w0 - w1) * Math.pow(1 - s[i] / (L || 1), 0.85)) / 2; return { x: cx + (p[0] + ox) * size, y: cy + (p[1] + oy) * size, wl: w, wr: w }; });
      scene.addPoly(BE.ribbon(st, BE.norm({ koudo: 0, nando: 0 })));
    };
    const comma = (ox, oy) => put([[0.05, -0.17], [0.042, -0.108], [0.015, -0.052], [-0.027, -0.004], [-0.072, 0.031], [-0.112, 0.046]], ox, oy, 0.12, 0.006);
    if (ch === '，' || ch === '、') {
      if (ch === '，') comma(0, 0); else put([[0.048, -0.095], [0.021, -0.037], [-0.013, 0.016], [-0.053, 0.072]], 0, 0, 0.105, 0.006);
    } else if (ch === '。') {
      const ring = [];
      for (let i = 0; i <= 28; i++) { const a = -Math.PI / 2 + TAU * i / 28; ring.push([Math.cos(a) * 0.098, Math.sin(a) * 0.098]); }
      put(ring, 0, 0, 0.046, 0.046);
    } else if (ch === '：') { put([[0, -0.032], [0, 0.032]], 0, -0.15, 0.085, 0.085); put([[0, -0.032], [0, 0.032]], 0, 0.08, 0.085, 0.085); }
    else if (ch === '；') { put([[0, -0.03], [0, 0.03]], 0.005, -0.18, 0.08, 0.08); comma(0.005, 0.09); }
  }

  // ---- 手写 ------------------------------------------------------------
  function writeGrid(W, H) {
    const cell = clamp(Math.min(W, H) * state.write.cell, 36, 640);
    const m = cell * 0.3;
    const nCols = Math.max(1, Math.floor((W - 2 * m) / cell)), nRows = Math.max(1, Math.floor((H - 2 * m) / cell));
    return { cell, nCols, nRows, x0: (W - nCols * cell) / 2, y0: (H - nRows * cell) / 2 };
  }
  const cellCenter = (G, col, row) => ({ cx: G.x0 + (G.nCols - 1 - col) * G.cell + G.cell / 2, cy: G.y0 + row * G.cell + G.cell / 2 });
  const cellAt = (G, x, y) => ({ col: clamp(G.nCols - 1 - Math.floor((x - G.x0) / G.cell), 0, G.nCols - 1), row: clamp(Math.floor((y - G.y0) / G.cell), 0, G.nRows - 1) });

  function buildWrite(scene, sh) {
    const prm = effParams(), key = styleKeyOf(prm);
    const G = writeGrid(sh.W, sh.H);
    sh.layout = { grid: G };
    if (state.write.grid !== 'none') sh.deco.grids.push({ x: G.x0, y: G.y0, cell: G.cell, cols: G.nCols, rows: G.nRows, mi: state.write.grid === 'mi' });
    const link = (a, b, unit, seed) => { const l = BE.linkStroke(a, b, prm, unit, BE.mulberry32(seed ^ 0x9e3779b9)); if (l) scene.addPoly(BE.linkPoly(l)); };
    let prev = null;
    const unit = G.cell * 0.92;                                    // 笔画相对格心、以格长存放：格子随纸面伸缩，笔画跟着走
    for (const rec of inkWrite) {
      if (rec.glyph) {                                           // 示例字：取楷书笔形，按当前书家笔法写出
        if (!STROKES[rec.glyph]) continue;
        const c = cellCenter(G, clamp(rec.col, 0, G.nCols - 1), clamp(rec.row, 0, G.nRows - 1));
        const size = G.cell * 0.9;
        addGlyph(scene, glyphData(rec.glyph, prm, key), size, c.cx, c.cy, null, jitterOf(prm, BE.hashSeed(rec.seed, 3)));
        prev = null;
      } else {
        const c = cellCenter(G, clamp(rec.col, 0, G.nCols - 1), clamp(rec.row, 0, G.nRows - 1));
        const st = BE.handStroke(rec.pts.map(p => ({ x: c.cx + p.x * G.cell, y: c.cy + p.y * G.cell, t: p.t, p: p.p })), prm, unit, rec.seed, false);
        if (prev && prev.col === rec.col && prev.row === rec.row) link(prev.end, st[0], unit, rec.seed);
        addStrokeInk(scene, st, prm, unit, rec.seed ^ 0x51ed270b);
        prev = { end: st[st.length - 1], col: rec.col, row: rec.row };
      }
    }
    if (!inkWrite.length) sh.deco.hint = '在此落笔 · 写出即是所选书家的笔意';
  }

  // ---------------------------------------------------------------- 纸面装饰（格线、代书、钤印、提示）
  function drawGrid(g, e, th, k) {
    const { x, y, cell, cols, rows } = e, w = cols * cell, h = rows * cell, rule = !!e.rule;
    g.save();
    g.lineWidth = Math.max(1, 1 / Math.min(g.getTransform().a, k || Infinity));   // 纸面缩得小时线条不细过一像素
    g.strokeStyle = th.grid;
    g.beginPath();
    for (let i = 0; i <= cols; i++) {                             // 界栏（rule）：只留与行（列）平行的栏线，另一向只留边框
      if (rule && !e.vert && i && i < cols) continue;
      const X = Math.round(x + i * cell) + 0.5; g.moveTo(X, y); g.lineTo(X, y + h);
    }
    for (let j = 0; j <= rows; j++) {
      if (rule && e.vert && j && j < rows) continue;
      const Y = Math.round(y + j * cell) + 0.5; g.moveTo(x, Y); g.lineTo(x + w, Y);
    }
    g.stroke();
    if (rule) { g.lineWidth *= 1.5; g.strokeRect(x, y, w, h); }              // 边框略粗
    if (e.mi) {                                                  // 米字格：自中心向四角、四边中点作虚线
      g.strokeStyle = th.gridSoft; g.setLineDash([5, 5]);
      g.beginPath();
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const mx = x + (i + 0.5) * cell, my = y + (j + 0.5) * cell, hx = cell / 2;
        for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(mx, my); g.lineTo(mx + dx * hx, my + dy * hx); }
      }
      g.stroke();
    }
    g.restore();
  }
  function drawUnder(g, sh) {
    const th = sh.th || THEMES[state.theme];
    for (const e of sh.deco.grids) drawGrid(g, e, th, sh.k);
    if (sh.deco.texts.length) {
      g.save();
      g.fillStyle = th.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const t of sh.deco.texts) { g.globalAlpha = t.a || 1; g.font = `${t.size}px ${KAI}`; g.fillText(t.ch, t.x, t.y); }
      g.restore();
    }
  }
  function drawOver(g, sh) {
    const th = sh.th || THEMES[state.theme];
    if (sh.deco.seal) {
      const k = Math.max(1, g.getTransform().a);
      g.drawImage(sealSprite(sh.deco.seal, th, k), sh.deco.seal.x, sh.deco.seal.y, sh.deco.seal.size, sh.deco.seal.size);
    }
    if (sh.deco.hint) {
      g.save();
      g.globalAlpha = 0.5; g.fillStyle = th.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `17px ${KAI}`; g.fillText(sh.deco.hint, sh.W / 2, sh.H - 44);
      g.restore();
    }
  }

  // ---- 钤印
  function sealGlyphs(text, s) {                // 印文布局：一字居中、二字直列、三字品足、四字田字（右上起读）
    const cs = [...text.trim()].slice(0, 4), n = cs.length, c = s / 2, u = s * 0.235;
    const fs = s * (n <= 1 ? 0.62 : n === 2 ? 0.42 : 0.38);
    const pos = n <= 1 ? [[c, c]] : n === 2 ? [[c, c - u], [c, c + u]]
      : n === 3 ? [[c - u, c - u], [c + u, c - u], [c, c + u]]
      : [[c + u, c - u], [c + u, c + u], [c - u, c - u], [c - u, c + u]];
    return cs.map((ch, i) => ({ ch, x: pos[i][0], y: pos[i][1], fs }));
  }
  let sealCache = null;
  function sealSprite(s, th, k) {               // 画成小图再上纸，便于做出印泥的残缺
    const key = [k, s.size, s.x, s.y, state.compose.sealText, th.seal, th.paper].join('|');
    if (sealCache && sealCache.key === key) return sealCache.c;
    const c = document.createElement('canvas');
    c.width = c.height = Math.max(8, Math.ceil(s.size * k));
    const g = c.getContext('2d');
    g.scale(k, k);
    g.fillStyle = th.seal;
    const r = s.size * 0.09;
    g.beginPath(); g.moveTo(r, 0); g.lineTo(s.size - r, 0); g.quadraticCurveTo(s.size, 0, s.size, r); g.lineTo(s.size, s.size - r); g.quadraticCurveTo(s.size, s.size, s.size - r, s.size); g.lineTo(r, s.size); g.quadraticCurveTo(0, s.size, 0, s.size - r); g.lineTo(0, r); g.quadraticCurveTo(0, 0, r, 0); g.fill();
    g.fillStyle = th.paper; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const q of sealGlyphs(state.compose.sealText, s.size)) { g.font = `700 ${q.fs}px ${KAI}`; g.fillText(q.ch, q.x, q.y); }
    const rnd = BE.mulberry32(BE.hashSeed(Math.round(s.x), Math.round(s.y), 3));
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 22; i++) {              // 边缘剥蚀
      const t = rnd() * 4, e = Math.floor(t), f = t - e, d = rnd() * s.size * 0.05, rr = s.size * (0.008 + rnd() * 0.03);
      const S = s.size;
      const [x, y] = e === 0 ? [f * S, d] : e === 1 ? [S - d, f * S] : e === 2 ? [S - f * S, S - d] : [d, S - f * S];
      g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill();
    }
    sealCache = { key, c };
    return c;
  }
  function sealSVG(s, th) {
    const f = v => +v.toFixed(1), S = s.size, r = S * 0.09;
    const path = `M${f(s.x + r)} ${f(s.y)}H${f(s.x + S - r)}Q${f(s.x + S)} ${f(s.y)} ${f(s.x + S)} ${f(s.y + r)}V${f(s.y + S - r)}Q${f(s.x + S)} ${f(s.y + S)} ${f(s.x + S - r)} ${f(s.y + S)}H${f(s.x + r)}Q${f(s.x)} ${f(s.y + S)} ${f(s.x)} ${f(s.y + S - r)}V${f(s.y + r)}Q${f(s.x)} ${f(s.y)} ${f(s.x + r)} ${f(s.y)}Z`;
    let out = `<g><path d="${path}" fill="${th.seal}" fill-opacity="0.92"/>`;
    for (const q of sealGlyphs(state.compose.sealText, S)) out += `<text x="${f(s.x + q.x)}" y="${f(s.y + q.y)}" font-family='${KAI}' font-weight="700" font-size="${f(q.fs)}" fill="${th.paper}" text-anchor="middle" dominant-baseline="central">${esc(q.ch)}</text>`;
    return out + '</g>\n';
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------- 导出
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 30000);   // 大文件（多页 PDF）要读一会儿，晚些再撤
  }
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`; };
  const fileName = (ext, i, n) => `毛笔字·${styleOf(state.styleId).name}-${stamp()}${n > 1 ? '-' + (i + 1) : ''}.${ext}`;
  /** 把一页画到一块新画布上（导出、打印用）：k 为倍率 */
  function paintPage(W, H, k, index, book) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(W * k)); c.height = Math.max(1, Math.round(H * k));
    const sh = { W, H, k, kb: k, index, book, canvas: c, layout: null, deco: null, scene: null };
    buildSheet(sh, outTheme());
    const g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    sh.scene.paint(g, W, H, { dpr: k, under: x => drawUnder(x, sh), over: x => drawOver(x, sh), pooled: false });
    return c;
  }
  function exportPNG() {
    flush();
    const n = sheets.length;
    Promise.all(sheets.map(sh => new Promise(r => paintPage(sh.W, sh.H, 2, sh.index, sh.book).toBlob(r, 'image/png')))).then(blobs => {   // 各页同时画，画完按页序逐个存
      if (blobs.some(b => !b)) return toast('存图失败');
      blobs.forEach((b, i) => download(b, fileName('png', i, n)));
      toast(n > 1 ? `已存为 ${n} 张图片` : '已存为图片');
    });
  }
  /** 格线的矢量画法（与 drawGrid 同一规则） */
  function gridSVG(e, th) {
    const f = v => +v.toFixed(1);
    const { x, y, cell, cols, rows } = e, w = cols * cell, h = rows * cell, rule = !!e.rule;
    let d = '';
    for (let i = 0; i <= cols; i++) { if (rule && !e.vert && i && i < cols) continue; d += `M${f(x + i * cell)} ${f(y)}V${f(y + h)}`; }
    for (let j = 0; j <= rows; j++) { if (rule && e.vert && j && j < rows) continue; d += `M${f(x)} ${f(y + j * cell)}H${f(x + w)}`; }
    let out = `<path d="${d}" fill="none" stroke="${th.grid}" stroke-width="1"/>\n`;
    if (rule) out += `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="none" stroke="${th.grid}" stroke-width="1.5"/>\n`;
    if (e.mi) {
      let m = '';
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
        const mx = x + (i + 0.5) * cell, my = y + (j + 0.5) * cell, hx = cell / 2;
        for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) m += `M${f(mx)} ${f(my)}L${f(mx + dx * hx)} ${f(my + dy * hx)}`;
      }
      out += `<path d="${m}" fill="none" stroke="${th.gridSoft}" stroke-width="1" stroke-dasharray="5 5"/>\n`;
    }
    return out;
  }
  function exportSVG() {
    flush();
    const th = outTheme(), f = v => +v.toFixed(1), n = sheets.length;
    sheets.forEach((sh, i) => {
      const tmp = { W: sh.W, H: sh.H, index: sh.index, book: sh.book, layout: null, deco: null, scene: null };
      buildSheet(tmp, th);
      let under = '';
      for (const e of tmp.deco.grids) under += gridSVG(e, th);
      for (const t of tmp.deco.texts) under += `<text x="${f(t.x)}" y="${f(t.y)}" font-family='${KAI}' font-size="${f(t.size)}" fill="${th.ink}" fill-opacity="${t.a || 1}" text-anchor="middle" dominant-baseline="central">${esc(t.ch)}</text>\n`;
      const svg = tmp.scene.toSVG(sh.W, sh.H, { underSVG: under, overSVG: tmp.deco.seal ? sealSVG(tmp.deco.seal, th) : '' });
      download(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), fileName('svg', i, n));
    });
    toast(n > 1 ? `已存为 ${n} 张矢量图` : '已存为矢量图');
  }

  // ---------------------------------------------------------------- 打印
  /** 排出要印的各页画布：成篇一页一张 A4（随窗口时也照 A4 排）；手写把整张纸面缩到一页 A4 上 */
  function printPages() {
    if (state.mode === 'compose') {
      const book = getBook(), k = book.pages.length > 8 ? 2 : PRINT_K;
      return { pages: book.pages.map((pg, i) => paintPage(book.page.w, book.page.h, k, i, book)), landscape: book.landscape, note: `共 ${book.pages.length} 页` };
    }
    const sh = sheets[0], land = sh.W > sh.H, PW = land ? A4.h : A4.w, PH = land ? A4.w : A4.h, m = 12 * MM;
    const s = Math.min((PW - 2 * m) / sh.W, (PH - 2 * m) / sh.H), ks = PRINT_K * s;
    const th = outTheme(), t = document.createElement('canvas');     // 纸面按导出配色、目标分辨率先画一遍，再贴到 A4 上
    t.width = Math.max(1, Math.round(sh.W * ks)); t.height = Math.max(1, Math.round(sh.H * ks));
    const tg = t.getContext('2d');
    tg.setTransform(ks, 0, 0, ks, 0, 0);
    const tmp = { W: sh.W, H: sh.H, k: sh.k, index: sh.index, book: null, layout: null, deco: null, scene: null };
    buildSheet(tmp, th);
    tmp.scene.paint(tg, sh.W, sh.H, { dpr: ks, under: g => drawUnder(g, tmp), over: g => drawOver(g, tmp), pooled: false });
    const c = document.createElement('canvas');
    c.width = Math.round(PW * PRINT_K); c.height = Math.round(PH * PRINT_K);
    const g = c.getContext('2d');
    g.scale(PRINT_K, PRINT_K); g.fillStyle = th.paper; g.fillRect(0, 0, PW, PH);
    g.drawImage(t, (PW - sh.W * s) / 2, (PH - sh.H * s) / 2, sh.W * s, sh.H * s);
    return { pages: [c], landscape: land, note: '手写一页' };
  }
  /** 排好版送打印（打印窗口里可另存为 PDF） */
  function printAll() {
    if (!STYLES) return;
    flush();
    const root = $('#printRoot'), { pages, landscape, note } = printPages();
    root.innerHTML = ''; root.classList.toggle('landscape', landscape);
    for (const c of pages) { const d = document.createElement('div'); d.className = 'pg'; d.appendChild(c); root.appendChild(d); }
    $('#pageRule').textContent = `@page { size: A4 ${landscape ? 'landscape' : 'portrait'}; margin: 0; }`;
    if (PRINT_ONLY) { document.documentElement.dataset.printReady = '1'; return; }   // 自动校验：只排版
    toast(`${note}：可以打印，或在打印窗口里「另存为 PDF」`);
    setTimeout(() => window.print(), 350);
  }
  /** A4 纸面按「点」计（1/72 英寸）：PDF 的页面尺寸用它 */
  const PT = { w: 595.28, h: 841.89 };
  /**
   * 把排好的各页拼成一个 PDF：每页一幅 JPEG 铺满一张 A4。自己写 PDF 而不借打印窗口，
   * 是为了纸面底色、格线一定印得出来，页数再多也是一个文件。
   */
  function buildPDF(pages, imgs, landscape, title) {
    const W = landscape ? PT.h : PT.w, H = landscape ? PT.w : PT.h, n = pages.length;
    const enc = new TextEncoder(), chunks = [], offs = [];
    let pos = 0;
    const put = bytes => { chunks.push(bytes); pos += bytes.length; };
    put(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));   // 文件头：第二行是标明含二进制的四个高位字节
    const f = v => v.toFixed(2);
    pages.forEach((c, i) => {                 // 每页三个对象：图、页内容、页
      const img = 3 * i + 1, cs = 3 * i + 2, pg = cs + 1, name = `Im${i + 1}`, body = `q ${f(W)} 0 0 ${f(H)} 0 0 cm /${name} Do Q`;
      offs[img] = pos;
      put(enc.encode(`${img} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgs[i].byteLength} >>\nstream\n`));
      put(new Uint8Array(imgs[i]));
      put(enc.encode('\nendstream\nendobj\n'));
      offs[cs] = pos;
      put(enc.encode(`${cs} 0 obj\n<< /Length ${body.length} >>\nstream\n${body}\nendstream\nendobj\n`));
      offs[pg] = pos;
      put(enc.encode(`${pg} 0 obj\n<< /Type /Page /Parent ${3 * n + 1} 0 R /MediaBox [0 0 ${f(W)} ${f(H)}] /Resources << /XObject << /${name} ${img} 0 R >> >> /Contents ${cs} 0 R >>\nendobj\n`));
    });
    const tree = 3 * n + 1, cat = tree + 1, info = cat + 1;
    offs[tree] = pos;
    put(enc.encode(`${tree} 0 obj\n<< /Type /Pages /Kids [${pages.map((_, i) => `${3 * i + 3} 0 R`).join(' ')}] /Count ${n} >>\nendobj\n`));
    offs[cat] = pos;
    put(enc.encode(`${cat} 0 obj\n<< /Type /Catalog /Pages ${tree} 0 R >>\nendobj\n`));
    let hex = 'FEFF';                         // 标题写成带 BOM 的 UTF-16 十六进制串，阅读器里中文才不乱
    for (let i = 0; i < title.length; i++) hex += title.charCodeAt(i).toString(16).padStart(4, '0');
    offs[info] = pos;
    put(enc.encode(`${info} 0 obj\n<< /Title <${hex}> /Producer (MaoBiZi) >>\nendobj\n`));
    const xref = pos, size = info + 1;        // 交叉索引表：每个对象一行，固定 20 字节
    let x = `xref\n0 ${size}\n0000000000 65535 f \n`;
    for (let i = 1; i < size; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    put(enc.encode(`${x}trailer\n<< /Size ${size} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
    return new Blob(chunks, { type: 'application/pdf' });
  }
  /** 直接存成一个多页 A4 的 PDF 文件 */
  async function exportPDF() {
    if (!STYLES) return;
    flush();
    const { pages, landscape, note } = printPages();
    const blobs = await Promise.all(pages.map(c => new Promise(r => c.toBlob(r, 'image/jpeg', 0.94))));
    if (blobs.some(b => !b)) return toast('生成 PDF 失败，请改用「打印」');
    const imgs = await Promise.all(blobs.map(b => b.arrayBuffer()));
    download(buildPDF(pages, imgs, landscape, `毛笔字·${styleOf(state.styleId).name}`), fileName('pdf', 0, 1));
    toast(`${note}：已存为 PDF`);
  }

  // ---------------------------------------------------------------- 面板
  const segSyncs = [];                   // 各分段开关的同步函数：存档调出后要整体刷新一遍
  const snap = o => JSON.parse(JSON.stringify(o));
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const dateLabel = ts => { const d = new Date(ts), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const SLIDERS = [
    ['kuzushi', '洒脱', 0, 20, 1, '字形偏离楷则、纵逸洒脱的程度'],
    ['futosa', '肥瘦', 4, 40, 1, '笔画粗细'],
    ['fudemmyaku', '提按', 0, 30, 1, '行笔中一顿一提带来的粗细起伏'],
    ['renmen', '牵丝', 0, 50, 1, '前后笔之间细若游丝的连带'],
    ['yokuyou', '抑扬', 0, 100, 5, '横细竖粗、缓按急提的对比'],
    ['karumi', '轻盈', 0, 30, 1, '笔身收细，字姿显得轻'],
    ['keisha', '倾侧', 0, 5, 1, '字势向一侧倾侧的角度'],
    ['kasure', '飞白', 0, 100, 5, '枯笔擦出的露白'],
  ];
  const TOGGLES = [
    ['soukoka', '草书化', '化解方折，笔势连带'],
    ['soukinka', '瘦金', '笔锋瘦硬'],
    ['hige', '散锋', '出锋处散出细毫'],
    ['koudo', '方笔', '起收方正，棱角分明'],
    ['nando', '圆笔', '转折圆转，丰润'],
    ['tiltLeft', '左倾', '字势向左侧倾'],
    ['liftRight', '抗肩', '横画右耸'],
    ['kuzushiKana', '假名笔意', '假名连绵的摆动节奏'],
    ['kuzushiEndKeep', '端点保持', '洒脱时起笔收笔位置不动'],
    ['kuzushiSmallBend', '细微屈曲', '加强小处的屈曲'],
    ['kuzushiShortWeak', '短画收敛', '短画少作变形'],
    ['renmenDiagonal', '斜行牵丝', '牵丝取斜势'],
  ];
  // 界面分组：书体为一类，书家按时代先后（原程序分三组，此处并为两组）
  const UI_GROUPS = [
    ['书体', [100, 101, 106, 110, 107, 108]],
    ['书家', [103, 109, 111, 112, 113, 114, 115, 102, 104, 105]]
  ];

  function setOverride(key, v) {
    const base = styleOf(state.styleId).params[key];
    const o = Object.assign({}, state.over[state.styleId] || {});
    if (v === (base === undefined ? BE.DEFAULTS[key] : base)) delete o[key]; else o[key] = v;
    state.over[state.styleId] = o;
    syncBrush(); redraw(); save();
  }
  function sliderRow(key, label, min, max, step, tip, onInput) {
    const row = document.createElement('label');
    row.className = 'slider'; row.dataset.key = key; row.title = tip || '';
    row.innerHTML = `<span class="lb">${label}</span><input type="range" min="${min}" max="${max}" step="${step}"><span class="val"></span>`;
    const input = row.querySelector('input');
    input.addEventListener('input', () => onInput(+input.value));
    return row;
  }
  function setSlider(host, key, value, text) {
    const row = host.querySelector(`.slider[data-key="${key}"]`);
    if (!row) return;
    row.querySelector('input').value = value;
    row.querySelector('.val').textContent = text === undefined ? value : text;
  }
  function buildPanel() {
    const hs = $('#sliders');
    for (const [key, label, min, max, step, tip] of SLIDERS) hs.appendChild(sliderRow(key, label, min, max, step, tip, v => setOverride(key, v)));
    const ht = $('#toggles');
    for (const [key, label, tip] of TOGGLES) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.key = key; b.title = tip; b.textContent = label;
      b.addEventListener('click', () => setOverride(key, effParams()[key] ? 0 : 1));
      ht.appendChild(b);
    }
    const hc = $('#composeSliders');
    hc.appendChild(sliderRow('gap', '字距', 0.05, 0.8, 0.01, '字与字之间的疏密', v => { state.compose.gap = v; changed(); }));
    hc.appendChild(sliderRow('size', '字号', 0.08, 0.6, 0.01, '放不下时自动缩小以适配纸面', v => { state.compose.size = v; changed(); }));
    const hw = $('#writeSliders');
    hw.appendChild(sliderRow('cell', '格子', 0.12, 0.6, 0.01, '格子相对纸面短边的比例', v => { state.write.cell = v; changed(); }));
  }
  function buildStyleList() {
    const list = $('#styleList');
    for (const [cap, ids] of UI_GROUPS) {
      const grp = document.createElement('div');
      grp.className = 'style-group';
      const two = cap === '书家';
      grp.innerHTML = `<div class="cap">${cap}</div><div class="style-grid${two ? ' two' : ''}"></div>`;
      const grid = grp.querySelector('.style-grid');
      for (const id of ids) {
        const s = styleOf(id);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'style'; b.dataset.id = id;
        b.innerHTML = `<span class="nm">${esc(s.name)}</span>` + (s.era ? `<span class="era">${esc(s.era)}</span>` : '');
        b.title = s.motto;
        b.addEventListener('click', () => {
          state.styleId = id;
          syncStyle(); redraw(); save();
        });
        grid.appendChild(b);
      }
      list.appendChild(grp);
    }
  }

  /** 可搜索的下拉框：输入即过滤，点选执行，行内的 × 删除。items 是 {label, sub, pick, del}。彼此互斥：开一个收其余 */
  const comboClosers = [];
  function makeCombo(host, getItems, noneText) {
    const input = host.querySelector('input');
    let pop = null;
    const close = () => { if (pop) { pop.remove(); pop = null; } };
    comboClosers.push(close);
    const open = () => {
      for (const other of comboClosers) if (other !== close) other();
      close();
      const q = input.value.trim().toLowerCase();
      const items = getItems().filter(it => !q || it.label.toLowerCase().includes(q));
      pop = document.createElement('div');
      pop.className = 'combo-pop';
      if (!items.length) {
        const none = document.createElement('div');
        none.className = 'combo-none';
        none.textContent = q ? '没有匹配的' : noneText;
        pop.appendChild(none);
      }
      for (const it of items) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'work';
        b.title = `${it.label}${it.sub ? '　' + it.sub : ''}，点击选用`;
        b.innerHTML = `<span class="nm">${esc(it.label)}</span>` + (it.sub ? `<span class="meta">${esc(it.sub)}</span>` : '') + (it.del ? `<span class="del" title="删除">×</span>` : '');
        b.addEventListener('click', () => { close(); input.value = ''; it.pick(); });
        const del = b.querySelector('.del');
        if (del) del.addEventListener('click', e => { e.stopPropagation(); it.del(); });
        pop.appendChild(b);
      }
      host.appendChild(pop);
    };
    input.addEventListener('focus', open);
    input.addEventListener('input', open);
    input.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.addEventListener('pointerdown', e => { if (pop && !host.contains(e.target)) close(); });
    return { refresh: () => { if (pop) open(); } };
  }

  /** 我存的书风：整取整换——点一下回到所依的书家，并把存下的笔法改动一并摆回去。两种模式共享 */
  let presetCombo = null;
  function refreshPresets() {
    $('#presetEmpty').hidden = !!PRESETS.length;
    if (presetCombo) presetCombo.refresh();
  }
  const presetItems = () => PRESETS.map(p => ({
    label: p.name,
    sub: `${styleName(p.base)} · ${dateLabel(p.ts)}`,
    pick: () => loadPreset(p),
    del: () => {
      PRESETS = PRESETS.filter(x => x.id !== p.id);
      if (lsSet(LS_PRESETS, PRESETS)) { refreshPresets(); toast(`已删除书风「${p.name}」`); }
    }
  }));
  const styleName = id => (STYLES && STYLES.styles.find(s => s.id === id) || {}).name || '（不在名单）';
  function loadPreset(p) {
    if (!STYLES || !STYLES.styles.some(s => s.id === p.base)) return toast('这一书风所依的书家不在名单里了');
    state.styleId = p.base;
    state.over[p.base] = snap(p.over || {});
    syncStyle(); redraw(); save();
    toast(`已换用书风「${p.name}」`);
  }
  function savePreset() {
    if (!STYLES) return;
    askName('存为书风', styleOf(state.styleId).name, name => {
      const p = { id: newId(), name, base: state.styleId, over: snap(state.over[state.styleId] || {}), ts: Date.now() };
      PRESETS.unshift(p);
      if (lsSet(LS_PRESETS, PRESETS)) { refreshPresets(); toast(`已存为书风「${name}」`); } else PRESETS.shift();
    });
  }

  /** 起名的小窗：确定后把名字交给 cb，取消或清空不动作 */
  function askName(title, def, cb) {
    const dlg = $('#dlg'), inp = $('#dlgInput');
    $('#dlgTitle').textContent = title;
    inp.value = def;
    dlg.returnValue = '';
    const onClose = () => { dlg.removeEventListener('close', onClose); if (dlg.returnValue === 'ok') cb(inp.value.trim() || def); };
    dlg.addEventListener('close', onClose);
    dlg.showModal();
    inp.focus(); inp.select();
  }

  /** 存档：手写存笔路，成篇存诗文与落款，连同书家、纸色等设置一起收进，随时调出重写 */
  const cleanPts = pts => (pts || []).map(p => ({ x: Math.round(p.x * 1e4) / 1e4, y: Math.round(p.y * 1e4) / 1e4, t: Math.round(p.t || 0), p: p.p == null ? 0.5 : Math.round(p.p * 1e3) / 1e3 }));
  const cleanStrokes = list => (list || []).map(r => {
    const o = { seed: r.seed };
    if (r.glyph) o.glyph = r.glyph; else o.pts = cleanPts(r.pts);
    if (r.col != null) { o.col = r.col; o.row = r.row; }
    if (r.page != null) o.page = r.page;
    return o;
  });
  /** 存档下拉：手写与成篇各自一份，互相看不见，各在对应模式的段落里调出 */
  let composeCombo = null, writeCombo = null;
  const workItems = kind => WORKS.filter(w => w.kind === kind).map(w => ({
    label: w.name,
    sub: dateLabel(w.ts),
    pick: () => loadWork(w),
    del: () => {
      WORKS = WORKS.filter(x => x.id !== w.id);
      if (lsSet(LS_WORKS, WORKS)) { refreshWorks(); toast(`已删除存档「${w.name}」`); }
    }
  }));
  function refreshWorks() {
    if (composeCombo) composeCombo.refresh();
    if (writeCombo) writeCombo.refresh();
  }
  function snapshotWork(kind) {
    return {
      v: 1, id: newId(), kind, name: '', ts: Date.now(),
      theme: state.theme, base: state.base, styleId: state.styleId, over: snap(state.over),
      text: String(state.text),
      write: snap(state.write), compose: snap(state.compose),
      strokes: cleanStrokes(kind === 'write' ? inkWrite : inkCompose)
    };
  }
  function saveWork() {
    const kind = state.mode;
    if (kind === 'write' && !inkWrite.length) return toast('纸上还没有笔画');
    if (kind === 'compose' && !String(state.text).trim() && !inkCompose.length) return toast('还没有诗文或手写，存不下什么');
    let def = '手书';
    if (kind === 'compose') {
      const line = String(state.text).split('\n').map(s => s.trim()).find(Boolean);
      def = line ? [...line].slice(0, 12).join('') : '无题';
    }
    askName(kind === 'write' ? '保存手书' : '保存成篇', def, name => {
      const w = snapshotWork(kind);
      w.name = name;
      WORKS.unshift(w);
      if (lsSet(LS_WORKS, WORKS)) { refreshWorks(); toast(`已存入「${name}」`); } else WORKS.shift();
    });
  }
  function loadWork(w) {
    try {
      if (THEMES[w.theme] && w.theme !== 'white') { state.theme = w.theme; document.documentElement.dataset.theme = w.theme; }
      if (BASES[w.base]) { state.base = w.base; ensureBase(w.base); }
      state.over = snap(w.over || {});
      if (STYLES && STYLES.styles.some(s => s.id === w.styleId)) state.styleId = w.styleId;
      if (w.write) Object.assign(state.write, w.write);
      if (w.compose) Object.assign(state.compose, w.compose);
      if (w.kind === 'compose' && typeof w.text === 'string') state.text = w.text;
      const list = w.kind === 'write' ? inkWrite : inkCompose;
      list.length = 0;
      for (const r of w.strokes || []) list.push(snap(r));
      if (state.mode !== w.kind) setMode(w.kind);
      syncInputs();
      syncStyle();
      changed();
      toast(`已调出「${w.name}」`);
    } catch (e) { toast('这份存档读不出来'); }
  }
  /** 存档调出后把控件全部对到状态上：输入框、勾选、分段开关、滑块 */
  function syncInputs() {
    $('#textInput').value = state.text;
    $('#signInput').value = state.compose.sign;
    $('#sealText').value = state.compose.sealText;
    $('#ckInk').checked = !!state.compose.inkVar;
    $('#ckSeal').checked = !!state.compose.seal;
    for (const f of segSyncs) f();
    setSlider($('#composeSliders'), 'gap', state.compose.gap);
    setSlider($('#composeSliders'), 'size', state.compose.size);
    setSlider($('#writeSliders'), 'cell', state.write.cell);
  }

  function syncStyle() {
    for (const b of $$('.style')) b.setAttribute('aria-pressed', +b.dataset.id === state.styleId ? 'true' : 'false');
    const s = styleOf(state.styleId);
    $('#styleNote').innerHTML = `<b>${esc(s.name)}</b>${s.era ? ' · ' + esc(s.era) : ''}　${esc(s.motto)}`;
    syncBrush();
  }
  function syncBrush() {
    const prm = effParams(), o = state.over[state.styleId] || {};
    for (const row of $$('#sliders .slider')) {
      const key = row.dataset.key;
      setSlider($('#sliders'), key, prm[key]);
      row.classList.toggle('is-over', key in o);
    }
    for (const b of $$('#toggles .chip')) {
      b.setAttribute('aria-pressed', prm[b.dataset.key] ? 'true' : 'false');
      b.classList.toggle('is-over', b.dataset.key in o);
    }
  }
  /** A4 时字径改由「字径」一栏决定，字号滑块收起 */
  function syncPaper() {
    const a4 = state.compose.paper !== 'fit';
    $('#rowPitch').hidden = !a4;
    const row = $('#composeSliders .slider[data-key="size"]');
    if (row) row.hidden = a4;
  }
  function changed() { redraw(); syncPaper(); save(); }

  function bindSeg(sel, get, set) {
    const el = $(sel);
    const sync = () => { for (const b of el.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.v === String(get()) ? 'true' : 'false'); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      set(b.dataset.v); sync();
    });
    sync();
    return sync;
  }
  function bindControls() {
    segSyncs.push(bindSeg('#segDir', () => state.compose.vertical ? 1 : 0, v => { state.compose.vertical = v === '1'; changed(); }));
    const syncPaperSeg = bindSeg('#segPaper', () => state.compose.paper, v => { state.compose.paper = v; changed(); });
    segSyncs.push(syncPaperSeg);
    segSyncs.push(bindSeg('#segPitch', () => state.compose.pSize, v => { state.compose.pSize = v; changed(); }));
    segSyncs.push(bindSeg('#segGridC', () => state.compose.grid, v => { state.compose.grid = v; changed(); }));
    segSyncs.push(bindSeg('#segGridW', () => state.write.grid, v => { state.write.grid = v; changed(); }));
    segSyncs.push(bindSeg('#segBase', () => state.base, v => { state.base = v; ensureBase(v); changed(); }));
    segSyncs.push(bindSeg('#themes', () => state.theme, v => setTheme(v)));
    segSyncs.push(bindSeg('#themesMob', () => state.theme, v => setTheme(v)));
    $$('#modes button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));

    const ta = $('#textInput');
    ta.value = state.text;
    ta.addEventListener('input', () => { state.text = ta.value; changed(); });
    const sign = $('#signInput');
    sign.value = state.compose.sign;
    sign.addEventListener('input', () => { state.compose.sign = sign.value; changed(); });
    const st = $('#sealText');
    st.value = state.compose.sealText;
    st.addEventListener('input', () => { state.compose.sealText = st.value; changed(); });
    bindSeg('#segPunct', () => state.compose.punct, v => { state.compose.punct = v; changed(); });
    bindSeg('#segOut', () => state.out, v => { state.out = v; changed(); });
    const ck = (id, key) => { const el = $(id); el.checked = !!state.compose[key]; el.addEventListener('change', () => { state.compose[key] = el.checked; changed(); }); };
    ck('#ckInk', 'inkVar'); ck('#ckSeal', 'seal');

    const sel = $('#selSample');                  // 示例：载入后长文自动改按 A4 分页
    sel.innerHTML = '<option value="" disabled selected hidden>载入示例…</option>';
    sel.addEventListener('change', () => {
      const s = sampleById(sel.value);
      sel.value = '';
      if (!s) return;
      state.text = s.text; state.compose.sign = `${s.name} ${s.by}`;
      $('#textInput').value = s.text; $('#signInput').value = state.compose.sign;
      let paged = false;
      if (state.compose.paper === 'fit' && [...s.text.replace(/\s/g, '')].length > 60) { state.compose.paper = 'a4p'; paged = true; syncPaperSeg(); }
      changed();
      toast(`已载入「${s.name}」${paged ? '，按 A4 分页' : ''}`);
    });

    $('#btnReset').addEventListener('click', () => { delete state.over[state.styleId]; syncBrush(); redraw(); save(); toast('已还原为' + styleOf(state.styleId).name + '原貌'); });
    $('#btnPreset').addEventListener('click', savePreset);
    $('#btnSaveCompose').addEventListener('click', saveWork);
    $('#btnSaveWrite').addEventListener('click', saveWork);
    $('#dlgCancel').addEventListener('click', () => $('#dlg').close(''));
    presetCombo = makeCombo($('#comboPreset'), presetItems, '还没有书风');
    composeCombo = makeCombo($('#comboCompose'), () => workItems('compose'), '还没有存档');
    writeCombo = makeCombo($('#comboWrite'), () => workItems('write'), '还没有存档');
    $('#btnUndo').addEventListener('click', undo);
    $('#btnClear').addEventListener('click', () => {
      (state.mode === 'write' ? inkWrite : inkCompose).length = 0;
      changed(); toast('已清空手写笔画');
    });
    $('#btnSample').addEventListener('click', () => {
      const sh = sheets[0];
      if (!sh) return;
      const G = writeGrid(sh.W, sh.H);
      let best = null, bd = Infinity;
      for (let r = 0; r < G.nRows; r++) for (let c = 0; c < G.nCols; c++) {       // 取最靠中间的空格
        if (inkWrite.some(x => x.col === c && x.row === r)) continue;
        const d = Math.hypot(c - (G.nCols - 1) / 2, r - (G.nRows - 1) / 2);
        if (d < bd) { bd = d; best = { col: c, row: r }; }
      }
      if (!best) return toast('纸上已无空格');
      inkWrite.push({ glyph: '永', seed: (Math.random() * 0xffffffff) >>> 0, col: best.col, row: best.row });
      changed();
    });
    $('#btnPng').addEventListener('click', exportPNG);
    $('#btnSvg').addEventListener('click', exportSVG);
    $('#btnPdf').addEventListener('click', exportPDF);
    $('#btnPrint').addEventListener('click', printAll);
    window.addEventListener('afterprint', () => { $('#printRoot').innerHTML = ''; });
    $('#btnPanel').addEventListener('click', () => $('#panel').classList.toggle('hidden'));
    $('#btnPanelClose').addEventListener('click', () => $('#panel').classList.add('hidden'));
    $('#panelBackdrop').addEventListener('click', () => $('#panel').classList.add('hidden'));

    const moreWrap = $('#moreWrap'), btnMore = $('#btnMore'), morePop = $('#morePop');
    const closeMore = () => {
      if (!morePop.hidden) { morePop.hidden = true; btnMore.setAttribute('aria-expanded', 'false'); }
    };
    btnMore.addEventListener('click', e => {
      e.stopPropagation();
      const open = morePop.hidden;
      morePop.hidden = !open;
      btnMore.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    morePop.addEventListener('click', e => {
      const trig = e.target.closest('[data-trigger]');
      if (trig) {
        closeMore();
        const targetBtn = document.getElementById(trig.dataset.trigger);
        if (targetBtn) targetBtn.click();
        return;
      }
      if (e.target.closest('a')) closeMore();
    });
    document.addEventListener('pointerdown', e => { if (!moreWrap.contains(e.target)) closeMore(); });
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeMore();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)) { e.preventDefault(); undo(); }
    });
  }
  function undo() {
    const list = state.mode === 'write' ? inkWrite : inkCompose;
    if (!list.length) return toast('没有可撤销的笔画');
    list.pop();
    changed();
  }
  function setMode(m) {
    state.mode = m; drawing = null;
    for (const b of $$('#modes button')) b.setAttribute('aria-pressed', b.dataset.mode === m ? 'true' : 'false');
    $('#secCompose').hidden = m !== 'compose';
    $('#secWrite').hidden = m !== 'write';
    changed();
  }
  function setTheme(t) {
    if (!THEMES[t]) return;
    state.theme = t;
    document.documentElement.dataset.theme = t;
    for (const b of $$('#themes button, #themesMob button')) b.setAttribute('aria-pressed', b.dataset.v === t ? 'true' : 'false');
    changed();
  }
  let toastTimer = 0;
  function toast(msg, ms = 1600) {
    const el = $('#toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  // ---------------------------------------------------------------- 书写
  function brushUnit(sh) {
    if (state.mode === 'write') return writeGrid(sh.W, sh.H).cell * 0.92;
    return (sh.layout && sh.layout.size) || Math.min(sh.W, sh.H) * 0.2;
  }
  function evPt(e, sh) {                 // 画布可能缩放显示（A4 整页可见）：换算回纸面坐标
    const r = sh.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * sh.W / r.width, y: (e.clientY - r.top) * sh.H / r.height, t: e.timeStamp, p: e.pointerType === 'pen' ? e.pressure || 0.5 : 0.5 };
  }
  function bindPointer() {
    const sheetOf = t => sheets.find(s => s.canvas === t) || null;
    stage.addEventListener('pointerdown', e => {
      const sh = sheetOf(e.target);
      if (!sh || !STYLES || drawing || !e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
      sh.canvas.setPointerCapture(e.pointerId);
      drawing = { id: e.pointerId, sheet: sh, pts: [evPt(e, sh)], seed: (Math.random() * 0xffffffff) >>> 0, unit: brushUnit(sh) };
      requestRender();
      e.preventDefault();
    });
    stage.addEventListener('pointermove', e => {
      if (!drawing || e.pointerId !== drawing.id) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      if (evs && evs.length) for (const ev of evs) drawing.pts.push(evPt(ev, drawing.sheet));
      else drawing.pts.push(evPt(e, drawing.sheet));
      requestRender();
    });
    stage.addEventListener('pointerup', e => {
      if (!drawing || e.pointerId !== drawing.id) return;
      const d = drawing, sh = d.sheet; drawing = null;
      const rec = { pts: d.pts, seed: d.seed };
      if (state.mode === 'write') {                               // 以格心为原点、格长为单位存放
        const G = writeGrid(sh.W, sh.H), at = cellAt(G, d.pts[0].x, d.pts[0].y), c = cellCenter(G, at.col, at.row);
        Object.assign(rec, at);
        rec.pts = d.pts.map(p => ({ x: (p.x - c.cx) / G.cell, y: (p.y - c.cy) / G.cell, t: p.t, p: p.p }));
      } else {                                                    // 以正文上缘中点为原点、字号为单位存放；A4 时记下在第几页
        const o = sh.layout || { size: brushUnit(sh), ox: sh.W / 2, oy: sh.H / 2 };
        rec.page = useBook() ? sh.index : 0;
        rec.pts = d.pts.map(p => ({ x: (p.x - o.ox) / o.size, y: (p.y - o.oy) / o.size, t: p.t, p: p.p }));
      }
      (state.mode === 'write' ? inkWrite : inkCompose).push(rec);
      redraw(true);
    });
    stage.addEventListener('pointercancel', e => { if (drawing && e.pointerId === drawing.id) { drawing = null; requestRender(); } });
  }

  // ---------------------------------------------------------------- 启动
  async function boot() {
    document.documentElement.dataset.theme = state.theme;
    if (window.innerWidth <= 900) $('#panel').classList.add('hidden');
    buildPanel(); bindControls(); bindPointer();
    refreshPresets(); refreshWorks();
    ensureBase(state.base);
    for (const b of $$('#modes button')) b.setAttribute('aria-pressed', b.dataset.mode === state.mode ? 'true' : 'false');
    $('#secCompose').hidden = state.mode !== 'compose';
    $('#secWrite').hidden = state.mode !== 'write';
    syncPaper();
    new ResizeObserver(requestRender).observe(stage);
    window.addEventListener('resize', requestRender);
    try {
      const [st, s1] = await Promise.all([
        fetch('data/styles.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
        fetch('data/strokes-1.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      ]);
      STYLES = st;
      Object.assign(STROKES, s1.strokes);
    } catch (e) {
      $('#loader').innerHTML = '<span>字库加载失败：请通过本地 HTTP 服务器打开</span>';
      return;
    }
    if (!STYLES.styles.some(s => s.id === state.styleId)) state.styleId = STYLES.styles[0].id;
    fetch('data/samples.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(j => { SAMPLES = j; fillSamples(); })
      .catch(() => { /* 示例库读不到：下拉框留空，不影响书写 */ });
    buildStyleList();
    syncStyle();
    redraw(true);
    if (PRINT_ONLY) window.__maobizi = { state, printAll, exportPDF, getBook, flush, pageNote, changed, punctMode, outTheme, sheets: () => sheets, glyphFor, effParams, styleKeyOf,   // 供自动校验驱动
      glyphProbe: ch => { const prm = effParams(); const g = glyphFor(ch, prm, styleKeyOf(prm)); const xs = []; let pts = 0; for (const p of g.polys) for (let i = 0; i < p.length; i += 2) { xs.push(p[i]); pts++; } return { polys: g.polys.length, polyPts: pts, lines: g.lines.length, dry: g.dry.length, xmin: xs.length ? Math.min(...xs).toFixed(1) : null, xmax: xs.length ? Math.max(...xs).toFixed(1) : null, start: g.start ? [g.start.x.toFixed(1), g.start.y.toFixed(1)].join(',') : null }; } };
    const lo = $('#loader');
    lo.classList.add('hide');
    setTimeout(() => lo.remove(), 500);
    maybeShowWelcome();
  }
  function maybeShowWelcome() {
    if (PRINT_ONLY) return;
    let welcomed = false;
    try { welcomed = localStorage.getItem(LS_WELCOMED) === '1'; } catch (e) { welcomed = false; }
    if (welcomed) return;
    const wd = $('#welcomeDlg');
    if (!wd || typeof wd.showModal !== 'function') return;
    const markWelcomed = () => { try { localStorage.setItem(LS_WELCOMED, '1'); } catch (e) {} };
    $('#welcomeOk').addEventListener('click', () => { markWelcomed(); wd.close(); });
    wd.addEventListener('close', markWelcomed, { once: true });
    wd.showModal();
  }
  boot().catch(e => {
    console.error(e);
    const lo = $('#loader');
    if (lo) lo.innerHTML = `<span>启动失败：${esc(e.message)}</span>`;
  });
})();
