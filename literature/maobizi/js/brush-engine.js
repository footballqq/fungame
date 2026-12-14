/**
 * brush-engine.js — 毛笔字渲染引擎（零依赖）
 *
 * 统一表示：一笔 = 中线采样序列，每点带「左侧笔宽 / 右侧笔宽」。
 *   手写笔画：由方向（横细竖粗）、速度、起收笔规则推算笔宽；
 *   文字笔形：由楷书笔形数据量得笔宽，再套用书家风格。
 * 书家风格参数对两种输入一视同仁：肥瘦（太さ）、提按（筆脈）、牵丝（連綿）、抑扬（抑揚）、轻盈（軽み）、
 *   散锋（ヒゲ付け）、飞白（掠れ）……；洒脱（崩し）是字形层面的变形，只用于成篇的字形，手写的笔画中线即是笔路。
 *
 * 坐标约定：屏幕坐标（y 向下）。行笔方向左侧法线 = (dy, -dx)。
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const EM = 1024, TOP = 900;                 // 楷书笔形数据：1024 em、y 轴向上、字框 y∈[-124,900]
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  // ---------------------------------------------------------------- 随机
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashSeed() {
    let h = 0x811c9dc5;
    for (let i = 0; i < arguments.length; i++) {
      let v = arguments[i] | 0;
      for (let k = 0; k < 4; k++) { h ^= v & 0xff; h = Math.imul(h, 0x01000193); v >>>= 8; }
    }
    return h >>> 0;
  }

  // ---------------------------------------------------------------- 参数
  const DEFAULTS = {
    futosa: 12, kuzushi: 1, yokuyou: 60, fudemmyaku: 4, renmen: 0, karumi: 0, kasure: 0,
    soukoka: 0, soukinka: 0, hige: 0, koudo: 0, nando: 0, keisha: 0, tiltLeft: 0, liftRight: 0,
    tensetsuKeep: 0, kuzushiKana: 0, kuzushiEndKeep: 0, kuzushiSmallBend: 0, kuzushiShortWeak: 0,
    renmenDiagonal: 0, endSoften: 0
  };
  const norm = prm => Object.assign({}, DEFAULTS, prm || {});

  // ---------------------------------------------------------------- 几何工具
  function arcLengths(pts) {
    const s = new Float64Array(pts.length);
    for (let i = 1; i < pts.length; i++) s[i] = s[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    return s;
  }

  /**
   * 样条加密：按 step 取样，fields 中的数值字段沿本段线性插值。
   * 用向心参数化（Catmull-Rom 的 Barry–Goldman 形式）：采样点稀疏、拐急弯时曲线不会冲出折线——
   * 均匀参数的样条在 30°~60° 的急弯处能外鼓十几像素，写出来的钩、挑就对不上笔路。
   * 采点稀疏时（段长与 step 相当或更长）每段至少细分成 4 段，样条的弧度才画得出来；
   * 否则一段只取两端点，中线仍是折线，快速画的小圈会显出棱角。采点很密时照旧，不多取样。
   */
  function densify(src, step, fields) {
    const n = src.length;
    if (n < 2) return src.map(p => Object.assign({}, p));
    fields = fields || [];
    const d4 = (a, b) => Math.pow(Math.hypot(b.x - a.x, b.y - a.y), 0.25);      // 节点间隔取距离的 1/4 次幂
    const mix = (ta, tb, a, b, t) => { const k = (t - ta) / (tb - ta); return a + (b - a) * k; };
    const out = [];
    for (let i = 0; i < n - 1; i++) {
      const p0 = src[Math.max(0, i - 1)], p1 = src[i], p2 = src[i + 1], p3 = src[Math.min(n - 1, i + 2)];
      const t0 = 0, t1 = t0 + Math.max(1e-3, d4(p0, p1)), t2 = t1 + Math.max(1e-3, d4(p1, p2)), t3 = t2 + Math.max(1e-3, d4(p2, p3));
      const seg = Math.hypot(p2.x - p1.x, p2.y - p1.y), m = Math.max(seg >= step * 0.35 ? 4 : 1, Math.ceil(seg / step));
      for (let j = 0; j < m; j++) {
        const u = j / m, t = t1 + (t2 - t1) * u, o = {};
        for (const f of ['x', 'y']) {
          const a1 = mix(t0, t1, p0[f], p1[f], t), a2 = mix(t1, t2, p1[f], p2[f], t), a3 = mix(t2, t3, p2[f], p3[f], t);
          o[f] = mix(t1, t2, mix(t0, t2, a1, a2, t), mix(t1, t3, a2, a3, t), t);
        }
        for (const f of fields) o[f] = p1[f] + (p2[f] - p1[f]) * u;
        out.push(o);
      }
    }
    const last = Object.assign({}, src[n - 1]);
    out.push(last);
    return out;
  }

  function smoothPts(pts, r) {
    if (pts.length < 3 || r <= 0) return pts;
    const out = new Array(pts.length);
    for (let i = 0; i < pts.length; i++) {
      let x = 0, y = 0, c = 0;
      for (let k = -r; k <= r; k++) { const j = i + k; if (j < 0 || j >= pts.length) continue; const w = r + 1 - Math.abs(k); x += pts[j].x * w; y += pts[j].y * w; c += w; }
      out[i] = Object.assign({}, pts[i], { x: x / c, y: y / c });
    }
    return out;
  }

  /** 行笔方向 → t∈[0,0.5]：竖直 0，水平 0.5 */
  function dirT(dx, dy) {
    const deg = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI);
    return (Math.abs(deg - 90) - 90) / 180 + 0.5;
  }

  /** 抑扬：竖粗横细，整体平均宽度保持不变 */
  function contrast(yokuyou) {
    const c = 0.36 * yokuyou / 100;
    return t => (1 + c * (1 - 2 * t)) / (1 + 0.5 * c);
  }

  // ---------------------------------------------------------------- 骨架变形（洒脱）
  /**
   * 洒脱：造一片平缓的位移场——两三个波长在 0.6~1.8 字宽之间的行波——让笔画的走向
   * 略略游走，如同手写时笔锋的自然偏移，而不是逐点抖动。
   * 同一个字的各笔共用一片场（见 styleGlyph），相邻的笔画一同偏移，间架因此不散。
   * 只用于成篇的字形；手写的笔画就是笔路本身，不套这片场。
   * 幅度随洒脱值饱和：再放得开，也不至于把笔画拧成麻花。
   */
  function makeFlow(rnd, prm, unit) {
    if (!(prm.kuzushi > 0)) return null;
    const amp = unit * 0.030 * Math.tanh(prm.kuzushi / 4) * (prm.soukoka ? 1.15 : 1);
    const waves = [];
    const add = (f, a) => {
      const ang = rnd() * TAU;
      waves.push({ kx: Math.cos(ang) * f, ky: Math.sin(ang) * f, ph: rnd() * TAU, a, dx: -Math.sin(ang), dy: Math.cos(ang) });
    };
    add(TAU * (0.55 + rnd() * 0.5) / unit, 0.75 + rnd() * 0.5);
    add(TAU * (1.1 + rnd() * 0.8) / unit, 0.4 + rnd() * 0.3);
    if (prm.kuzushiKana) add(TAU * (2.6 + rnd() * 0.8) / unit, 0.22);         // 假名笔意：多一丝细碎的屈曲
    else if (prm.kuzushiSmallBend) add(TAU * (2.6 + rnd() * 0.8) / unit, 0.16);  // 细微屈曲
    return (x, y) => {
      let px = 0, py = 0;
      for (const w of waves) { const s = Math.sin(w.kx * x + w.ky * y + w.ph) * w.a; px += w.dx * s; py += w.dy * s; }
      return [px * amp, py * amp];
    };
  }
  // ---------------------------------------------------------------- 笔形（中线 + 左右笔宽 → 轮廓）
  const MITER = 2.2;                    // 外侧尖角最长（半宽的倍数），再尖则斜切
  /**
   * 中线各采样的左右墨宽 → 轮廓，恒为顺时针。两笔相叠时绕向一致，nonzero 填充才不会
   * 把重叠处抵消成白洞（交叉的笔画、相接的笔头都靠这一点）。
   * 方笔平出方收，其余圆头回锋；出锋末端收于一点。
   * 转折处：外侧取尖角（过尖则斜切），内侧沿以采样为心、墨宽为半径的弧圆转；
   * 急弯、发夹弯处另补圆片（discs），轮廓不在弯内翻卷。
   * 返回 { poly: 轮廓, discs: 补片[] }，补片与轮廓同向，合并填充即为实心。
   */
  function ribbonParts(st, prm) {
    const q = [];                       // 去掉重复采样与非有限值：零长段没有方向，NaN 会毁掉整条路径
    for (const p of st) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) continue;
      const l = q[q.length - 1];
      if (!l || Math.hypot(p.x - l.x, p.y - l.y) > 1e-4) q.push({ x: p.x, y: p.y, wl: Number.isFinite(p.wl) ? p.wl : 0, wr: Number.isFinite(p.wr) ? p.wr : 0 });
    }
    const n = q.length;
    if (n < 2) return null;
    const ux = new Float64Array(n - 1), uy = new Float64Array(n - 1), ll = new Float64Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
      const dx = q[i + 1].x - q[i].x, dy = q[i + 1].y - q[i].y, L = Math.hypot(dx, dy);
      ux[i] = dx / L; uy[i] = dy / L; ll[i] = L;
    }
    const hard = prm.koudo && !prm.nando;
    const L = [], R = [], discs = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 2, i);
      const n1x = uy[a], n1y = -ux[a], n2x = uy[b], n2y = -ux[b];      // 入段、出段的左法线
      const cross = ux[a] * uy[b] - uy[a] * ux[b], dot = ux[a] * ux[b] + uy[a] * uy[b];
      const wl = q[i].wl, wr = q[i].wr, X = q[i].x, Y = q[i].y;
      const theta = Math.atan2(Math.abs(cross), dot);
      let sl, sr;                       // 左、右两侧在转折处的法线序列
      if (theta < 0.02) {               // 直行：取合方向
        let vx = n1x + n2x, vy = n1y + n2y; const vl = Math.hypot(vx, vy) || 1;
        sl = sr = [[vx / vl, vy / vl]];
      } else {
        const sg = cross > 0 ? 1 : -1;  // 法线自入段转到出段的方向；cross>0 即右转（右侧在内）
        const seq = (inner, w) => {
          if (inner) {                  // 内侧圆转；笔越粗弧分得越细，免得显出棱角
            const out = [], K = Math.max(1, Math.ceil(theta / Math.min(Math.PI / 10, Math.max(Math.PI / 48, 2.2 / w))));
            for (let k = 1; k <= K; k++) {
              const phi = sg * theta * k / K, c = Math.cos(phi), s = Math.sin(phi);
              out.push([n1x * c - n1y * s, n1x * s + n1y * c]);
            }
            return out;
          }
          if (dot < -0.97 || (1 + dot) * MITER * MITER < 2) return [[n1x, n1y], [n2x, n2y]];   // 外侧过尖：斜切
          const k = 1 / (1 + dot);      // 外侧尖角：两段偏移线的交点
          return [[(n1x + n2x) * k, (n1y + n2y) * k]];
        };
        sl = seq(sg < 0, wl); sr = seq(sg > 0, wr);
        // 急弯或弯得比墨宽还紧：补一枚圆片，盖住内侧轮廓可能翻卷的地方。
        // 圆片取外切多边形（各边切于椭圆），把弯心周围整个墨宽范围都包住——内接多边形会缩进约 2%，
        // 粗笔急转、转弯后比墨宽还短时，内侧圆弧越过笔尾交出的细缝正好落在这 2% 里。
        if ((theta > 0.3 || Math.max(wl, wr) * 1.3 * theta > (ll[a] + ll[b]) / 2) && wl + wr >= 0.3) {
          let bx = n1x + n2x, by = n1y + n2y; const bl = Math.hypot(bx, by);
          if (bl < 1e-6) { bx = n1x; by = n1y; } else { bx /= bl; by /= bl; }
          const tx = -by, ty = bx, hv = Math.max(1e-3, (wl + wr) / 2), d = [], tg = [];
          for (let k = 0; k < 24; k++) {              // 切点：朝内侧半圈用 wl，朝外侧半圈用 wr，横向半径取两者均值
            const ang = Math.PI / 12 * k, c = Math.cos(ang), s = Math.sin(ang), r = Math.max(c > 0 ? wl : wr, hv * 1e-3);
            tg.push([c / r, s / hv]);                 // 切线 A·u + B·v = 1（沿 b、t 的局部坐标）
          }
          for (let k = 0; k < 24; k++) {              // 相邻切线的交点即多边形的顶点
            const [A1, B1] = tg[k], [A2, B2] = tg[(k + 1) % 24], det = A1 * B2 - A2 * B1, u = (B2 - B1) / det, v = (A1 - A2) / det;
            d.push(X + bx * u + tx * v, Y + by * u + ty * v);
          }
          discs.push(Float64Array.from(d));
        }
      }
      for (const [vx, vy] of sl) L.push(X + vx * wl, Y + vy * wl);
      for (const [vx, vy] of sr) R.push(X - vx * wr, Y - vy * wr);
    }
    const out = [];
    const cap = atEnd => {              // 起端自右绕后至左，末端自左绕前至右
      const e = atEnd ? n - 1 : 0, s = atEnd ? n - 2 : 0;
      const wl = q[e].wl, wr = q[e].wr;
      if (wl + wr < 0.3) return;
      const dx = ux[s], dy = uy[s], nx = dy, ny = -dx, X = q[e].x, Y = q[e].y;
      if (hard) {
        const h = 0.28 * (wl + wr);
        if (atEnd) { out.push(X + nx * wl + dx * h, Y + ny * wl + dy * h); out.push(X - nx * wr + dx * h, Y - ny * wr + dy * h); }
        else { out.push(X - nx * wr - dx * h, Y - ny * wr - dy * h); out.push(X + nx * wl - dx * h, Y + ny * wl - dy * h); }
      } else {
        const K = Math.max(8, Math.min(24, Math.ceil(0.6 * (wl + wr))));   // 圆头：粗笔分得细
        for (let k = 1; k < K; k++) {
          const t = k / K, phi = Math.PI * t, r = atEnd ? lerp(wl, wr, t) : lerp(wr, wl, t), c = Math.cos(phi), sn = Math.sin(phi);
          if (atEnd) out.push(X + r * (nx * c + dx * sn), Y + r * (ny * c + dy * sn));
          else out.push(X + r * (-nx * c - dx * sn), Y + r * (-ny * c - dy * sn));
        }
      }
    };
    cap(false);
    for (let i = 0; i < L.length; i += 2) out.push(L[i], L[i + 1]);
    cap(true);
    for (let i = R.length - 2; i >= 0; i -= 2) out.push(R[i], R[i + 1]);
    const poly = Float64Array.from(out), m = poly.length;
    let area = 0;                       // 统一为顺时针（画布坐标 y 向下，鞋带公式为正）
    for (let i = 0; i < m; i += 2) { const j = (i + 2) % m; area += poly[i] * poly[j + 1] - poly[j] * poly[i + 1]; }
    if (area < 0) for (let i = 0, j = m - 2; i < j; i += 2, j -= 2) {
      for (let k = 0; k < 2; k++) { const t = poly[i + k]; poly[i + k] = poly[j + k]; poly[j + k] = t; }
    }
    return { poly, discs };
  }
  /** 只要轮廓（牵丝、标点等细笔用） */
  function ribbon(st, prm) { const r = ribbonParts(st, prm); return r ? r.poly : null; }

  // ---------------------------------------------------------------- 手写笔画 → 笔形
  /**
   * points: [{x,y,t,p}]；unit: 格子边长（字号）；live: 书写中（笔未离纸：末端不收笔，笔尾不提前变尖）
   * 中线就是笔路：手写的笔画不套洒脱位移场（洒脱只用于成篇的字形），写在哪里就在哪里。
   */
  function handStroke(points, prm, unit, seed, live) {
    prm = norm(prm);
    const rnd = mulberry32(seed);
    if (points.length < 2) { const p = points[0]; points = [{ x: p.x, y: p.y, t: p.t, p: p.p }, { x: p.x + 0.1, y: p.y + 0.1, t: (p.t || 0) + 16, p: p.p }]; }
    const step = Math.max(0.9, unit * 0.03);
    const dense = densify(points, step, ['t', 'p']);
    let pts = smoothPts(dense, 1);
    pts[0] = dense[0]; pts[dense.length - 1] = dense[dense.length - 1];   // 起笔、收笔钉在落笔、提笔处
    let s = arcLengths(pts);
    let L = s[pts.length - 1];
    const isDot = L < unit * 0.2;

    const n = pts.length, v = new Float64Array(n), vs = [];
    let pMin = 1, pMax = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      v[i] = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, (b.t || 0) - (a.t || 0));
      vs.push(v[i]); pMin = Math.min(pMin, pts[i].p ?? 0.5); pMax = Math.max(pMax, pts[i].p ?? 0.5);
    }
    vs.sort((a, b) => a - b);
    const vRef = vs[n >> 1] || 1;
    const realPressure = pMax - pMin > 0.04;
    const cf = contrast(prm.yokuyou);
    // 基准宽合同一书家成篇的平均墨宽的 1.25 倍上下（selftest-geometry 量这一比）：手写笔画是等宽的一段，没有起收笔的轻重，
    // 略粗于成篇才压得住纸；再粗，笔画多的字就糊成一块，各家的肥瘦也分不出来。肥瘦、轻盈、瘦金与文字笔形同一套映射
    const base = unit * 0.06 * clamp(Math.sqrt(prm.futosa / 12), 0.5, 2) * (1 - 0.4 * prm.karumi / 100) * (prm.soukinka ? 0.5 : 1);
    const pulse = rnd() * TAU;
    // 收笔：横画回锋（圆头），其余出锋（尖收）；末段放慢也偏圆头
    const e = n - 1;
    const ex = pts[e].x - pts[Math.max(0, e - 3)].x, ey = pts[e].y - pts[Math.max(0, e - 3)].y;
    const sx = pts[Math.min(n - 1, 3)].x - pts[0].x, sy = pts[Math.min(n - 1, 3)].y - pts[0].y;
    const blunt = Math.abs(sx) > 2.2 * Math.abs(sy) && Math.abs(ex) > 1.6 * Math.abs(ey) || v[e] < vRef * 0.55;
    // 切笔：笔锋一侧先着纸，起端成一斜切——横画上缘先到，竖画左缘先到（楷书顿笔之势）；斜画对称起笔
    let lead = 0;
    if (!isDot) {
      const k0 = Math.min(n - 1, 4), t0x = pts[k0].x - pts[0].x, t0y = pts[k0].y - pts[0].y;
      if (Math.abs(t0x) > 2 * Math.abs(t0y) || Math.abs(t0y) > 2 * Math.abs(t0x)) lead = (t0y - t0x) < 0 ? 1 : -1;   // 1=左缘先到
    }
    const cutLen = base * 0.5;
    const st = new Array(n);
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      const u = L > 0 ? s[i] / L : 0;
      let w;
      if (isDot) {
        w = base * 1.3 * (0.42 + 0.62 * smooth(u / 0.72)) * (u > 0.8 ? lerp(1, 0.55, (u - 0.8) / 0.2) : 1);
      } else {
        w = base * cf(dirT(b.x - a.x, b.y - a.y));
        const rel = clamp(v[i] / vRef, 0, 2);
        w *= lerp(1, clamp(1 + 0.32 * (1 - rel), 0.62, 1.3), prm.yokuyou / 100);    // 缓则按、急则提
        if (realPressure) w *= 0.55 + 0.9 * (pts[i].p ?? 0.5);
        w *= 0.62 + 0.38 * smooth(u / 0.07) * (1 + 0.1 * Math.sin(Math.PI * clamp(u / 0.1, 0, 1)));
        if (!live) {                                               // 提笔之后才收笔：书写中笔尾保持实心，不随笔画生长变尖
          const exitU = smooth((1 - u) / (blunt ? 0.07 : 0.15));
          w *= blunt ? lerp(0.72, 1, exitU) : Math.pow(exitU, 0.85);
        }
        if (prm.fudemmyaku) w *= 1 + 0.016 * prm.fudemmyaku * Math.sin(TAU * 1.5 * s[i] / unit + pulse);
      }
      const h = Math.max(0.3, w) / 2;
      let wl = h, wr = h;
      if (lead && s[i] < cutLen) { const k = 0.15 + 0.85 * smooth(s[i] / cutLen); if (lead > 0) wr = h * k; else wl = h * k; }
      st[i] = { x: pts[i].x, y: pts[i].y, wl, wr };
    }
    return st;
  }

  // ---------------------------------------------------------------- 文字笔形（楷书轮廓 + 中线）
  const GSTEP = 5;                                  // 中线采样步长（1/1024 em）
  const OSTEP = 4;                                  // 轮廓展平步长（1/1024 em）

  /** SVG 路径（M/L/Q/C/Z，y 向上）→ 闭合折线（y 向下，字框 y∈[0,1024]） */
  function parseOutline(d) {
    const toks = d.match(/[MLQCZ]|-?\d+(?:\.\d+)?/g), subs = [];
    let cur = null, cx = 0, cy = 0, i = 0;
    const num = () => +toks[i++];
    const curve = (a, b, c, e) => {                 // 采样到曲线终点（含）
      const plen = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + (e ? Math.hypot(e[0] - c[0], e[1] - c[1]) : 0);
      const m = Math.min(64, Math.max(2, Math.ceil(plen / OSTEP)));
      for (let k = 1; k <= m; k++) {
        const t = k / m, u = 1 - t, u2 = u * u, t2 = t * t;
        if (e) cur.push([u2 * u * a[0] + 3 * u2 * t * b[0] + 3 * u * t2 * c[0] + t2 * t * e[0], TOP - (u2 * u * a[1] + 3 * u2 * t * b[1] + 3 * u * t2 * c[1] + t2 * t * e[1])]);
        else cur.push([u2 * a[0] + 2 * u * t * b[0] + t2 * c[0], TOP - (u2 * a[1] + 2 * u * t * b[1] + t2 * c[1])]);
      }
    };
    while (i < toks.length) {
      const cmd = toks[i++];
      if (cmd === 'M') { cx = num(); cy = num(); cur = [[cx, TOP - cy]]; subs.push(cur); }
      else if (cmd === 'L') { cx = num(); cy = num(); cur.push([cx, TOP - cy]); }
      else if (cmd === 'Q') { const x1 = num(), y1 = num(), x = num(), y = num(); curve([cx, cy], [x1, y1], [x, y]); cx = x; cy = y; }
      else if (cmd === 'C') { const x1 = num(), y1 = num(), x2 = num(), y2 = num(), x = num(), y = num(); curve([cx, cy], [x1, y1], [x2, y2], [x, y]); cx = x; cy = y; }
    }
    return subs.filter(p => p.length >= 3);
  }

  /** 中线折线（y 向上）→ 等弧长采样，步长 GSTEP */
  function centerline(med) {
    const P = (med && med.length ? med : [[512, 448], [512, 440]]).map(p => [p[0], TOP - p[1]]);
    const out = [{ x: P[0][0], y: P[0][1] }];
    let ax = P[0][0], ay = P[0][1], rest = GSTEP;
    for (let i = 1; i < P.length; i++) {
      let bx = P[i][0], by = P[i][1], L = Math.hypot(bx - ax, by - ay);
      while (L >= rest) {
        const t = rest / L;
        ax += (bx - ax) * t; ay += (by - ay) * t;
        out.push({ x: ax, y: ay });
        L -= rest; rest = GSTEP;
      }
      rest -= L; ax = bx; ay = by;
    }
    const last = out[out.length - 1];
    if (Math.hypot(P[P.length - 1][0] - last.x, P[P.length - 1][1] - last.y) > 0.5) out.push({ x: P[P.length - 1][0], y: P[P.length - 1][1] });
    return out;
  }

  /** 切向（前后各 win 个采样的弦方向，转折处标架随之圆转） */
  function tangentsOf(pts, win) {
    const n = pts.length, T = new Float64Array(n * 2);
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - win)], b = pts[Math.min(n - 1, i + win)];
      let dx = b.x - a.x, dy = b.y - a.y;
      if (!dx && !dy) { const p = pts[Math.min(n - 1, i + 1)], q = pts[Math.max(0, i - 1)]; dx = p.x - q.x; dy = p.y - q.y; }
      const L = Math.hypot(dx, dy) || 1;
      T[i * 2] = dx / L; T[i * 2 + 1] = dy / L;
    }
    return T;
  }
  const inPoly = (poly, x, y) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  };
  /** 没有轮廓顶点落到的采样，左右墨宽取前后最近值的平均 */
  function fillExtents(w) {
    const n = w.length, f = new Float64Array(n);
    let last = 0;
    for (let i = 0; i < n; i++) { if (w[i] > 0) last = w[i]; else f[i] = last; }
    last = 0;
    for (let i = n - 1; i >= 0; i--) {
      if (w[i] > 0) { last = w[i]; continue; }
      w[i] = f[i] && last ? (f[i] + last) / 2 : (f[i] || last);
    }
  }

  /**
   * 把一个字的轮廓与中线整理成「与风格无关」的几何描述（可按字缓存）：
   *   strokes[].c      中线采样 [{x,y}]（字框坐标，y 向下）
   *   strokes[].o      若干闭合折线；顶点记作 [采样序号, 法向偏距, 切向偏距]（相对该采样的局部标架）
   *   strokes[].wl/wr  各采样的左右墨宽
   * 轮廓的洞（日、口等）与外轮廓走向相反， nonzero 填充即为实心。
   */
  function prepareGlyph(rec) {
    const strokes = [];
    for (let k = 0; k < rec.s.length; k++) {
      const c = centerline(rec.m[k]), n = c.length, T = tangentsOf(c, 3);
      const subs = parseOutline(rec.s[k]);
      if (!subs.length) continue;
      const wl = new Float64Array(n), wr = new Float64Array(n), parts = [];
      for (const poly of subs) {
        const m = poly.length, J = new Uint16Array(m), A = new Float32Array(m), B = new Float32Array(m);
        let area = 0;
        for (let i = 0; i < m; i++) {
          const p = poly[i], q = poly[(i + 1) % m];
          area += p[0] * q[1] - q[0] * p[1];
          let jb = 0, db = Infinity;                              // 最近的中线采样：先粗后细
          for (let j = 0; j < n; j += 4) { const dx = p[0] - c[j].x, dy = p[1] - c[j].y, d = dx * dx + dy * dy; if (d < db) { db = d; jb = j; } }
          for (let j = Math.max(0, jb - 4), j1 = Math.min(n, jb + 5); j < j1; j++) { const dx = p[0] - c[j].x, dy = p[1] - c[j].y, d = dx * dx + dy * dy; if (d < db) { db = d; jb = j; } }
          const tx = T[jb * 2], ty = T[jb * 2 + 1], dx = p[0] - c[jb].x, dy = p[1] - c[jb].y;
          const a = dx * ty - dy * tx;                            // 左法线 (ty, -tx) 方向的投影
          J[i] = jb; A[i] = a; B[i] = dx * tx + dy * ty;
          if (a > 0) { if (a > wl[jb]) wl[jb] = a; } else if (-a > wr[jb]) wr[jb] = -a;
        }
        parts.push({ J, A, B, area: area / 2, poly });
      }
      const order = parts.map((_, i) => i).sort((a, b) => Math.abs(parts[b].area) - Math.abs(parts[a].area));
      for (let x = 0; x < order.length; x++) {                    // 外轮廓与洞走向相反
        const p = parts[order[x]];
        let depth = 0;
        for (let y = 0; y < x; y++) if (inPoly(parts[order[y]].poly, p.poly[0][0], p.poly[0][1])) depth++;
        if ((depth % 2 === 0) !== (p.area > 0)) { p.J.reverse(); p.A.reverse(); p.B.reverse(); }
      }
      fillExtents(wl); fillExtents(wr);
      for (const p of parts) p.poly = null;
      strokes.push({ c, o: parts, wl, wr });
    }
    return { strokes };
  }

  /**
   * 以书家笔法写出一个字：中线摆动（洒脱）→ 圆转（草书化 / 圆笔）→ 字势 →
   * 轮廓沿中线法向按笔宽系数缩放（肥瘦、抑扬、提按、轻盈、瘦金）。
   * 返回 { polys: 轮廓多边形[], strokes: [{x,y,wl,wr}][] }，均为纸面坐标。
   */
  function styleGlyph(g, prm, size, cx, cy, seed) {
    prm = norm(prm);
    const rnd = mulberry32(seed), u = size / EM, ox = cx - EM / 2 * u, oy = cy - EM / 2 * u;
    const scale = clamp(Math.sqrt(prm.futosa / 12), 0.5, 2) * (1 - 0.45 * prm.karumi / 100) * (prm.soukinka ? 0.56 : 1);
    const cf = contrast(prm.yokuyou), fdm = prm.fudemmyaku;
    const left = prm.tiltLeft ? -1 : 1;                            // 字势：左倾 / 抗肩
    const kx = prm.tiltLeft || prm.keisha ? left * (0.03 + 0.022 * prm.keisha) : 0, ky = prm.liftRight ? -0.05 : 0;
    const F = makeFlow(rnd, prm, EM);                              // 整字共用一片位移场
    const polys = [], strokes = [];
    for (const st of g.strokes) {
      let c = st.c;
      if (F) {
        const s0 = arcLengths(st.c), L0 = s0[s0.length - 1];
        const keep = prm.kuzushiEndKeep, edge = 0.16 * EM, shortK = prm.kuzushiShortWeak ? clamp(L0 / (0.4 * EM), 0.3, 1) : 1;   // 端点保持：起收笔处位移渐减为零；短画收敛：短画少作变形
        c = st.c.map((p, i) => {
          const d = F(p.x, p.y);
          const k = shortK * (keep ? smooth(s0[i] / edge) * smooth((L0 - s0[i]) / edge) : 1);
          return { x: p.x + d[0] * k, y: p.y + d[1] * k };
        });
      }
      if (prm.soukoka) c = smoothPts(smoothPts(c, 3), 3);          // 草书化：化解方折
      else if (prm.nando && !prm.koudo) c = smoothPts(c, 1);      // 圆笔：转折圆转
      const n = c.length, T = tangentsOf(c, 3), s = arcLengths(c), mf = new Float64Array(n), phase = rnd() * TAU;
      for (let j = 0; j < n; j++) {
        let m = scale * cf(dirT(T[j * 2], T[j * 2 + 1]));
        if (fdm) m *= 1 + 0.016 * fdm * Math.sin(TAU * 1.5 * s[j] / EM + phase);   // 提按
        mf[j] = m;
      }
      for (const o of st.o) {
        const q = new Float64Array(o.J.length * 2);
        for (let i = 0; i < o.J.length; i++) {
          const j = o.J[i], tx = T[j * 2], ty = T[j * 2 + 1], a = o.A[i] * mf[j], b = o.B[i];
          let x = c[j].x + ty * a + tx * b, y = c[j].y - tx * a + ty * b;
          q[i * 2] = ox + (x + kx * (EM / 2 - y)) * u;
          q[i * 2 + 1] = oy + (y + ky * (x - EM / 2)) * u;
        }
        polys.push(q);
      }
      strokes.push(c.map((p, j) => ({
        x: ox + (p.x + kx * (EM / 2 - p.y)) * u, y: oy + (p.y + ky * (p.x - EM / 2)) * u,
        wl: st.wl[j] * mf[j] * u, wr: st.wr[j] * mf[j] * u
      })));
    }
    return { polys, strokes };
  }

  // ---------------------------------------------------------------- 牵丝（連綿）
  /**
   * 牵丝：前一笔收笔 → 后一笔起笔之间顺势带出的细线。带弧度，中段略粗，两端收尖
   * （笔宽在两端为 0，用 ribbon 生成轮廓即成尖头）。牵丝越强，够得着的距离越远；
   * 超出便是另一回事的硬拉，不连。
   */
  function linkStroke(a, b, prm, unit, rnd) {
    const ren = prm.renmen || 0;
    if (!ren) return null;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), k = ren / 40;
    const reach = unit * (0.12 + 0.62 * k);
    if (d > reach || d < unit * 0.012) return null;
    if (rnd() > 0.3 + 0.7 * k) return null;
    const bow = (rnd() < 0.5 ? -1 : 1) * d * (0.10 + rnd() * 0.16) * (prm.renmenDiagonal ? 1.3 : 1);
    const cx = (a.x + b.x) / 2 - dy / d * bow, cy = (a.y + b.y) / 2 + dx / d * bow;
    const m = Math.max(6, Math.ceil(d / Math.max(1.2, unit * 0.025)));
    const wmax = unit * (0.007 + 0.022 * prm.futosa / 100);
    const out = [];
    for (let i = 0; i <= m; i++) {
      const t = i / m, it = 1 - t;
      const w = Math.max(0, wmax * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.7 + 0.3 * t)) / 2;
      out.push({ x: it * it * a.x + 2 * it * t * cx + t * t * b.x, y: it * it * a.y + 2 * it * t * cy + t * t * b.y, wl: w, wr: w });
    }
    return out;
  }
  /** 牵丝中线 → 尖头轮廓 */
  const LINK_PRM = { koudo: 0, nando: 0 };
  function linkPoly(l) { return ribbon(l, LINK_PRM); }

  // ---------------------------------------------------------------- 散锋（ヒゲ付け）
  function whiskers(st, prm, unit, rnd) {
    if (!prm.hige || st.length < 4) return [];
    const n = st.length;
    let maxW = 0;
    for (const p of st) maxW = Math.max(maxW, p.wl + p.wr);
    const out = [];
    for (const atEnd of [false, true]) {
      const e = st[atEnd ? n - 1 : 0];
      if (e.wl + e.wr > 0.2 * maxW) continue;                        // 只在尖出的锋端生须
      const q = st[atEnd ? n - 4 : 3];
      let dx = e.x - q.x, dy = e.y - q.y;
      const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      if (!atEnd) { dx = -dx; dy = -dy; }
      const cnt = 1 + (rnd() * 2.4 | 0);
      for (let k = 0; k < cnt; k++) {
        const ang = (rnd() - 0.5) * 0.9, len = unit * (0.018 + rnd() * 0.03);
        out.push({ x1: e.x, y1: e.y, x2: e.x + (dx * Math.cos(ang) - dy * Math.sin(ang)) * len, y2: e.y + (dx * Math.sin(ang) + dy * Math.cos(ang)) * len, w: 0.6 });
      }
    }
    return out;
  }

  // ---------------------------------------------------------------- 飞白
  /** 沿笔画中线的干擦痕；strength 0..1；rnd 决定本笔是否枯、从何处起枯 */
  function dryTrails(st, strength, unit, rnd) {
    if (!strength || st.length < 8) return [];
    if (rnd() > 0.25 + 0.75 * strength) return [];
    const n = st.length, start = 0.35 + rnd() * 0.4;
    const lanes = 3 + (rnd() * 3 | 0), out = [];
    for (let k = 0; k < lanes; k++) {
      const off = (k / (lanes - 1) - 0.5) * 0.7;
      let seg = [], w = unit * 0.006;                      // 每一段擦痕各用一个新数组：结果里存的是引用，就地清空会把已存下的段一并抹掉
      for (let i = Math.floor(n * start); i < n; i++) {
        const a = st[Math.max(0, i - 1)], b = st[Math.min(n - 1, i + 1)];
        const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const nx = (b.y - a.y) / L, ny = -(b.x - a.x) / L;
        w = (st[i].wl + st[i].wr) / 2;
        if (rnd() < 0.82) seg.push({ x: st[i].x + nx * w * off, y: st[i].y + ny * w * off });
        else { if (seg.length > 2) out.push({ pts: seg, w: Math.max(0.8, w * 0.16), a: 0.7 * strength }); seg = []; }
      }
      if (seg.length > 2) out.push({ pts: seg, w: Math.max(0.8, w * 0.16), a: 0.7 * strength });
    }
    return out;
  }

  // ---------------------------------------------------------------- 场景（收集图元 → Canvas / SVG）
  /**
   * 一个 Scene 是一层版面：多边形（笔形）、细线（牵丝/散锋）、擦痕（飞白）。
   * group 用于整字统一墨色：{ tone: 0..1 }，tone<1 时该组整体变淡。
   */
  function Scene(theme) {
    this.polys = [];        // { p: Float64Array, g: group }
    this.lines = [];        // { pts, w, a }
    this.dry = [];          // { pts, w, a }
    this.groups = [];
    this.theme = theme;
  }
  Scene.prototype.group = function (tone) {
    const g = { tone: tone == null ? 1 : tone, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity, used: false };
    this.groups.push(g);
    return g;
  };
  /** dx/dy 非零时生成平移副本（缓存的多边形可反复落在不同位置）；solo 多边形逐条独立填充（自交笔形用） */
  Scene.prototype.addPoly = function (p, g, dx, dy, solo) {
    let q = p;
    if (dx || dy) {
      q = new Float64Array(p.length);
      for (let i = 0; i < p.length; i += 2) { q[i] = p[i] + dx; q[i + 1] = p[i + 1] + dy; }
    }
    if (g) {
      for (let i = 0; i < q.length; i += 2) {
        if (q[i] < g.x0) g.x0 = q[i]; if (q[i] > g.x1) g.x1 = q[i];
        if (q[i + 1] < g.y0) g.y0 = q[i + 1]; if (q[i + 1] > g.y1) g.y1 = q[i + 1];
      }
      g.used = true;
    }
    this.polys.push({ p: q, g: g || null, solo: !!solo });
  };
  const areaSign = p => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a > 0 ? 1 : -1; };
  Scene.prototype.addLine = function (pts, w, a) { if (pts && pts.length > 1) this.lines.push({ pts, w, a: a == null ? 1 : a, at: this.polys.length }); };
  Scene.prototype.addDry = function (pts, w, a) { if (pts && pts.length > 1) this.dry.push({ pts, w, a, at: this.polys.length }); };
  /** 一笔（中线 + 左右笔宽）落墨：轮廓连同急弯处的补片。补片与轮廓同向：nonzero 填充下反向的补片会把重叠的墨抵消成洞 */
  Scene.prototype.addStroke = function (st, prm) {
    const r = ribbonParts(st, prm);
    if (!r) return;
    const sgn = areaSign(r.poly);
    this.addPoly(r.poly);
    for (const d of r.discs) { if (areaSign(d) !== sgn) d.reverse(); this.addPoly(d); }
  };
  Scene.prototype.clear = function () { this.polys.length = 0; this.lines.length = 0; this.dry.length = 0; this.groups.length = 0; };
  Scene.prototype.isEmpty = function () { return !this.polys.length && !this.lines.length; };

  // ---- 纸纹 / 墨粒
  let grainTile = null;
  function grainPattern(ctx) {
    if (!grainTile) {
      grainTile = document.createElement('canvas');
      grainTile.width = grainTile.height = 192;
      const g = grainTile.getContext('2d'), img = g.createImageData(192, 192), rnd = mulberry32(20241211);
      for (let i = 0; i < img.data.length; i += 4) {
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
        img.data[i + 3] = Math.pow(rnd(), 2.2) * 255;
      }
      g.putImageData(img, 0, 0);
    }
    return ctx.createPattern(grainTile, 'repeat');
  }

  const layerPool = [];
  function getLayer(w, h, pooled) {
    w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
    for (const c of layerPool) if (c.width >= w && c.height >= h) return c;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    if (pooled !== false && layerPool.length < 3) layerPool.push(c);
    return c;
  }

  /**
   * 画到 ctx（已按 dpr 缩放，使用 CSS 像素坐标）。
   * opt: { dpr, noPaper, under(ctx), over(ctx), texture, pooled }
   */
  Scene.prototype.paint = function (ctx, W, H, opt) {
    opt = opt || {};
    const th = this.theme;
    const pat = grainPattern(ctx);
    ctx.save();
    if (!opt.noPaper) {
      ctx.fillStyle = th.paper;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = th.paperGrain;
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    if (opt.under) opt.under(ctx);
    if (!this.isEmpty()) {
      const dpr = opt.dpr || 1;
      const off = getLayer(W * dpr, H * dpr, opt.pooled), o = off.getContext('2d');
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.clearRect(0, 0, W, H);
      const P = this.polys, LN = this.lines, DR = this.dry;
      let li = 0, di = 0, curG = null, soloG = null, has = false;
      // 按落笔顺序绘制；淡墨组画完即在其所占范围内减淡，不波及后来之墨
      const erase = g => {
        if (!g) return;
        o.globalCompositeOperation = 'destination-out';
        o.globalAlpha = 1 - g.tone;
        o.fillRect(g.x0 - 1, g.y0 - 1, g.x1 - g.x0 + 2, g.y1 - g.y0 + 2);
        o.globalAlpha = 1;
        o.globalCompositeOperation = 'source-over';
      };
      const flush = () => { if (has) { o.fill('nonzero'); has = false; } };
      o.fillStyle = th.ink;
      o.beginPath();
      for (let i = 0; ; i++) {
        for (;;) {                                                  // 细线（散锋）与擦痕（飞白）各在其所属笔画前后穿插
          const l = li < LN.length && LN[li].at <= i ? LN[li] : null;
          const d = !l && di < DR.length && DR[di].at <= i ? DR[di] : null;
          if (!l && !d) break;
          const it = l || d, pts = it.pts;
          flush(); if (curG) { erase(curG); curG = null; } if (soloG) { erase(soloG); soloG = null; }
          o.lineCap = 'round'; o.lineJoin = 'round';
          o.strokeStyle = l ? th.ink : th.paper;                    // 擦痕以纸色画出：枯笔露白，只落在自己这一笔上，不伤后落之墨
          o.globalAlpha = it.a; o.lineWidth = it.w;
          o.beginPath(); o.moveTo(pts[0].x, pts[0].y);
          for (let k = 1; k < pts.length; k++) o.lineTo(pts[k].x, pts[k].y);
          o.stroke();
          o.globalAlpha = 1;
          o.beginPath();
          if (l) li++; else di++;
        }
        if (i >= P.length) break;
        const it = P[i];
        const g = it.g && it.g.tone < 1 ? it.g : null;
        if (it.solo) {                                              // 自交的笔形（字体底的中线现画）逐条独立填充：与同组
          flush();                                                  // 合并中的多边形（句读、牵丝）先落墨：下面的 beginPath 会把当前路径清掉
          if (curG) { erase(curG); curG = null; }                   // 其它多边形合并 nonzero 会把往复缠绕的环绕数抵消成洞
          if (soloG && soloG !== g) { erase(soloG); soloG = null; }
          const p = it.p;
          o.beginPath();          o.moveTo(p[0], p[1]);
          for (let k = 2; k < p.length; k += 2) o.lineTo(p[k], p[k + 1]);
          o.closePath();
          o.fill('nonzero');
          if (g) soloG = g;                                         // 所属淡墨组的减淡挂到组切换时再做
          continue;
        }
        if (g !== curG) { flush(); erase(curG); if (soloG) { erase(soloG); soloG = null; } curG = g; o.beginPath(); }
        const p = it.p;
        o.moveTo(p[0], p[1]);
        for (let k = 2; k < p.length; k += 2) o.lineTo(p[k], p[k + 1]);
        o.closePath();
        has = true;
      }
      flush();
      if (curG) erase(curG);
      if (soloG) erase(soloG);
      o.beginPath();
      if (opt.texture !== false) {
        o.globalCompositeOperation = 'source-atop';                // 墨粒只落在墨内
        o.globalAlpha = th.inkGrain;
        o.fillStyle = pat;
        o.fillRect(0, 0, W, H);
        o.globalCompositeOperation = 'source-over';
      }
      o.globalAlpha = 1;
      o.globalCompositeOperation = 'source-over';
      ctx.drawImage(off, 0, 0, W * dpr, H * dpr, 0, 0, W, H);
    }
    if (opt.over) opt.over(ctx);
  };

  /**
   * 导出 SVG：矢量轮廓。纸纹、墨粒各用一枚噪点滤镜，仿画布上的效果（白噪点淡覆于纸；同样的噪点裁在墨内、罩于墨上）。
   * 墨色本身不经滤镜：不支持滤镜的软件打开时顶多没有纹理，墨仍是实心的。
   */
  Scene.prototype.toSVG = function (W, H, opt) {
    opt = opt || {};
    const th = this.theme;
    const f = v => (Math.round(v * 100) / 100).toString();
    const NOISE = 'type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7"';
    const dots = g => `type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${(1.6 * g).toFixed(4)} 0 0 0 ${(-0.5 * g).toFixed(4)}"`;   // 白点；浓淡随噪点起伏，总体偏淡，近于画布上的 pow(u, 2.2) × g
    const plain = opt.filter === false;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n`;
    if (!plain) s += '<defs>'
      + `<filter id="papergrain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence ${NOISE}/><feColorMatrix ${dots(th.paperGrain)}/></filter>`
      + `<filter id="inkgrain" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB"><feTurbulence ${NOISE} result="n"/><feColorMatrix in="n" ${dots(th.inkGrain)} result="d"/><feComposite in="d" in2="SourceAlpha" operator="in"/><feBlend in2="SourceGraphic" mode="normal"/></filter>`
      + '</defs>\n';
    s += `<rect width="${W}" height="${H}" fill="${th.paper}"/>\n`;
    if (!plain) s += `<rect width="${W}" height="${H}" fill="${th.paper}" filter="url(#papergrain)"/>\n`;
    if (opt.underSVG) s += opt.underSVG;
    const toneGroups = new Map();
    for (const it of this.polys) {
      const t = it.g && it.g.tone < 1 ? Math.round(it.g.tone * 100) / 100 : 1;
      if (!toneGroups.has(t)) toneGroups.set(t, []);
      toneGroups.get(t).push(it.p);
    }
    for (const [t, list] of toneGroups) {
      s += `<g fill="${th.ink}" stroke="none" fill-rule="nonzero"`;
      if (t < 1) s += ` fill-opacity="${t}"`;
      if (!plain) s += ` filter="url(#inkgrain)"`;
      s += '>\n';
      for (const p of list) {
        s += '<polygon points="';
        for (let i = 0; i < p.length; i += 2) s += (i ? ' ' : '') + f(p[i]) + ',' + f(p[i + 1]);
        s += '"/>\n';
      }
      s += '</g>\n';
    }
    if (this.lines.length || this.dry.length) {
      s += `<g fill="none" stroke-linecap="round">\n`;
      for (const l of this.lines) s += `<path d="${pathD(l.pts)}" stroke="${th.ink}" stroke-width="${f(l.w)}" opacity="${f(l.a)}"/>\n`;
      for (const d of this.dry) s += `<path d="${pathD(d.pts)}" stroke="${th.paper}" stroke-width="${f(d.w)}" opacity="${f(d.a)}"/>\n`;
      s += `</g>\n`;
    }
    if (opt.overSVG) s += opt.overSVG;
    s += `</svg>\n`;
    return s;
  };
  function pathD(pts) {
    const f = v => (Math.round(v * 100) / 100).toString();
    let d = `M${f(pts[0].x)} ${f(pts[0].y)}`;
    for (let i = 1; i < pts.length; i++) d += `L${f(pts[i].x)} ${f(pts[i].y)}`;
    return d;
  }

  global.BrushEngine = {
    EM, TOP, DEFAULTS, norm, mulberry32, hashSeed,
    arcLengths, densify, smoothPts, dirT, contrast, makeFlow, ribbon, ribbonParts,
    handStroke, parseOutline, prepareGlyph, styleGlyph, linkStroke, linkPoly, whiskers, dryTrails,
    Scene
  };
})(typeof window !== 'undefined' ? window : globalThis);
