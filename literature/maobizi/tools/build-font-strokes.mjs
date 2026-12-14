/**
 * build-font-strokes.mjs — 从 TrueType 毛笔字体构建「中线 + 逐点半宽」底本数据
 *
 * 输入：一款 glyf（TrueType）字体的 TTF；字表取 src/data/strokes-1.json 的键（常用 3755 字）。
 * 输出：底本数据 JSON（每字每笔 [[x, y, w]…]；坐标与楷书笔形同帧：1024 em、y 轴向上、
 *       基线 y=0、主体上缘 y=900；w 为半宽，em 单位），加一份构建报告（IoU 分位与拒收清单）。
 *
 * 管线：sfnt 解析 → 轮廓拍平 → 栅格化（非零绕组）→ Zhang-Suen 细化 → 毛刺修剪 →
 *       图上拆笔（交叉点按切向续接成最大路径）→ 平滑与等弧长重采样 → 距离变换量逐点半宽
 *       → 笔尖延伸 → 圆刷重渲染与原字形算 IoU → 低于门槛的字不收（运行时回退楷书底）。
 *
 * 用法：node build-font-strokes.mjs <font.ttf> <out.json> <report.json> [--grid=192]
 *       [--iou=0.5] [--name=行草] [--limit=N] [--spur=3] [--smooth=2]
 * 注意：脚本与数据分目录存放，路径以参数传入；不要在数据目录内运行。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------- 参数
const opt = { grid: 192, iou: 0.5, name: '', limit: 0, spur: 3, smooth: 2, step: 7 };
const pos = [];
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([a-z]+)=(.*)$/);
  if (m) opt[m[1]] = Number.isNaN(+m[2]) ? m[2] : +m[2];
  else pos.push(a);
}
const [fontPath, outPath, reportPath] = pos;
if (!fontPath || !outPath || !reportPath) {
  console.error('usage: node build-font-strokes.mjs <font.ttf> <out.json> <report.json> [--grid=192] [--iou=0.5] [--name=行草] [--limit=N]');
  process.exit(2);
}
opt.name = opt.name || path.basename(outPath).replace(/^strokes-|\.json$/g, '');
const G = opt.grid;                       // 栅格边长（像素/em）
const STEP_PX = opt.step * G / 1024;      // 中线重采样步长（像素）；opt.step 是 1/1024 em，与引擎 GSTEP 同源

// ---------------------------------------------------------------- sfnt 与 cmap
const buf = fs.readFileSync(fontPath);
if (buf.readUInt32BE(0) !== 0x00010000) throw new Error('不是 glyf TrueType（sfnt 头不符）');
const nTables = buf.readUInt16BE(4);
const T = {};
for (let i = 0; i < nTables; i++) {
  const o = 12 + i * 16;
  T[String.fromCharCode(...buf.subarray(o, o + 4))] = { off: buf.readUInt32BE(o + 8), len: buf.readUInt32BE(o + 12) };
}
for (const t of ['head', 'maxp', 'cmap', 'loca', 'glyf']) if (!T[t]) throw new Error('缺表 ' + t);
const upem = buf.readUInt16BE(T.head.off + 18);
const numGlyphs = buf.readUInt16BE(T.maxp.off + 4);
const locaLong = buf.readInt16BE(T.head.off + 50) !== 0;

function parseCmap() {
  const n = buf.readUInt16BE(T.cmap.off + 2);
  let best = null, rank = -1;
  for (let i = 0; i < n; i++) {
    const rec = T.cmap.off + 4 + i * 8;
    const pid = buf.readUInt16BE(rec), eid = buf.readUInt16BE(rec + 2), off = T.cmap.off + buf.readUInt32BE(rec + 4);
    const fmt = buf.readUInt16BE(off);
    const r = fmt === 12 ? 4 : fmt === 4 && pid === 3 && (eid === 1 || eid === 0) ? 3 : fmt === 4 ? 2 : fmt === 6 ? 1 : 0;
    if (r > rank) { rank = r; best = off; }
  }
  const off = best, fmt = buf.readUInt16BE(off), map = new Map();
  if (fmt === 4) {
    const seg = buf.readUInt16BE(off + 6) / 2, endO = off + 14, startO = endO + seg * 2 + 2, deltaO = startO + seg * 2, rangeO = deltaO + seg * 2;
    for (let i = 0; i < seg; i++) {
      const end = buf.readUInt16BE(endO + i * 2), start = buf.readUInt16BE(startO + i * 2), delta = buf.readInt16BE(deltaO + i * 2);
      const ro = buf.readUInt16BE(rangeO + i * 2);
      if (ro === 0) {
        for (let c = start; c <= end && c !== 0xffff; c++) { const g = (c + delta) & 0xffff; if (g) map.set(c, g); }
      } else {
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const gi = rangeO + i * 2 + ro + (c - start) * 2;
          if (gi + 1 >= buf.length) continue;
          const g = buf.readUInt16BE(gi);
          if (g) map.set(c, (g + delta) & 0xffff);
        }
      }
    }
  } else if (fmt === 12) {
    const ng = buf.readUInt32BE(off + 12);
    for (let i = 0; i < ng; i++) {
      const o = off + 16 + i * 12, s = buf.readUInt32BE(o), e = buf.readUInt32BE(o + 4), g0 = buf.readUInt32BE(o + 8);
      for (let c = s; c <= e && c < 0x110000; c++) map.set(c, g0 + (c - s));
    }
  } else if (fmt === 6) {
    const first = buf.readUInt16BE(off + 6), cnt = buf.readUInt16BE(off + 8);
    for (let i = 0; i < cnt; i++) map.set(first + i, buf.readUInt16BE(off + 10 + i * 2));
  } else throw new Error('不支持的 cmap 格式 ' + fmt);
  return map;
}
const cmap = parseCmap();

// ---------------------------------------------------------------- glyf 轮廓（简单 + 复合）
function readGlyph(gid, depth = 0) {
  const i = gid * (locaLong ? 4 : 2);
  let a = locaLong ? buf.readUInt32BE(T.loca.off + i) : buf.readUInt16BE(T.loca.off + i) * 2;
  let b = locaLong ? buf.readUInt32BE(T.loca.off + i + 4) : buf.readUInt16BE(T.loca.off + i + 2) * 2;
  if (b <= a || depth > 8) return [];
  const o = T.glyf.off + a, nc = buf.readInt16BE(o);
  if (nc >= 0) return simpleGlyph(o, nc);
  return compositeGlyph(o, depth);
}
function simpleGlyph(o, nc) {
  const ends = [];
  for (let i = 0; i < nc; i++) ends.push(buf.readUInt16BE(o + 10 + i * 2));
  const nPts = ends[nc - 1] + 1;
  let p = o + 10 + nc * 2;
  const insLen = buf.readUInt16BE(p); p += 2 + insLen;
  const flags = [];
  while (flags.length < nPts) {
    const f = buf[p++];
    flags.push(f);
    if (f & 8) { const r = buf[p++]; for (let i = 0; i < r && flags.length < nPts; i++) flags.push(f); }
  }
  const xs = [], ys = [];
  let x = 0, y = 0;
  for (let i = 0; i < nPts; i++) {
    const f = flags[i];
    if (f & 2) { const d = buf[p++]; x += (f & 16) ? d : -d; }
    else if (!(f & 16)) { x += buf.readInt16BE(p); p += 2; }
    xs.push(x);
  }
  for (let i = 0; i < nPts; i++) {
    const f = flags[i];
    if (f & 4) { const d = buf[p++]; y += (f & 32) ? d : -d; }
    else if (!(f & 32)) { y += buf.readInt16BE(p); p += 2; }
    ys.push(y);
  }
  const contours = [];
  let s = 0;
  for (const e of ends) {
    const pts = [];
    for (let i = s; i <= e; i++) pts.push({ x: xs[i], y: ys[i], on: flags[i] & 1 });
    s = e + 1;
    if (pts.length >= 3) contours.push(flatten(pts));
  }
  return contours;
}
function quadTo(out, a, c, b) {
  const plen = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y);
  const m = Math.min(48, Math.max(2, Math.ceil(plen / 2)));
  for (let t = 1; t <= m; t++) {
    const u = 1 - t / m, v = t / m;
    out.push([u * u * a.x + 2 * u * v * c.x + v * v * b.x, u * u * a.y + 2 * u * v * c.y + v * v * b.y]);
  }
}
/** on/off 点序列 → 闭合展平折线（TrueType 二次贝塞尔） */
function flatten(pts) {
  const n = pts.length;
  if (n < 3) return [];
  if (!pts[0].on) {                                       // 起点规范化：旋转到 on 点，或补中点
    if (pts[n - 1].on) pts.push(pts.shift());
    else pts.splice(0, 0, { x: (pts[0].x + pts[n - 1].x) / 2, y: (pts[0].y + pts[n - 1].y) / 2, on: true });
  }
  const clean = [];                                       // off-off 之间插中点，保证 on/off 交替
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    clean.push(p);
    if (!p.on && !q.on) clean.push({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, on: true });
  }
  const out = [[clean[0].x, clean[0].y]];
  let cur = clean[0], k = 1;
  while (k <= clean.length) {
    const idx = k % clean.length;
    if (idx === 0) break;
    const q = clean[idx];
    if (q.on) { out.push([q.x, q.y]); cur = q; k++; continue; }
    const r = clean[(k + 1) % clean.length];
    if (!r.on) break;                                     // 规范化后不应发生
    quadTo(out, cur, q, r);
    cur = r; k += 2;
  }
  return out;
}
function compositeGlyph(o, depth) {
  const contours = [];
  let p = o + 10, flags;
  do {
    flags = buf.readUInt16BE(p); p += 2;
    const gid = buf.readUInt16BE(p); p += 2;
    const sub = readGlyph(gid, depth + 1);
    let a = 1, b = 0, c = 0, d = 1, dx = 0, dy = 0;
    if (flags & 1) { dx = buf.readInt16BE(p); p += 2; } else { dx = buf.readInt8(p); p += 1; }
    if (flags & 2) { dy = buf.readInt16BE(p); p += 2; } else { dy = buf.readInt8(p); p += 1; }
    if (flags & 8) { a = d = buf.readInt16BE(p) / 16384; p += 2; }
    else if (flags & 0x40) { a = buf.readInt16BE(p) / 16384; d = buf.readInt16BE(p + 2) / 16384; p += 4; }
    else if (flags & 0x80) { a = buf.readInt16BE(p) / 16384; b = buf.readInt16BE(p + 2) / 16384; c = buf.readInt16BE(p + 4) / 16384; d = buf.readInt16BE(p + 6) / 16384; p += 8; }
    for (const poly of sub) contours.push(poly.map(([x, y]) => [a * x + c * y + dx, b * x + d * y + dy]));
  } while (flags & 0x20);
  return contours;
}

// ---------------------------------------------------------------- 栅格化（非零绕组，二值）
function rasterize(contours, upem) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const poly of contours) for (const [x, y] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x0 > x1 || y0 > y1) return null;
  const pad = 4, W = Math.ceil((x1 - x0) / upem * G) + pad * 2, H = Math.ceil((y1 - y0) / upem * G) + pad * 2;
  if (W < 8 || H < 8 || W * H > 1400 * 1400) return null;
  const mask = new Uint8Array(W * H);
  const px = poly => poly.map(([x, y]) => [(x - x0) / upem * G - 0.5, H - 0.5 - (y - y0) / upem * G]);   // 像素系：x=列、y=行（向下），与 mask 索引一致
  for (let row = 0; row < H; row++) {
    const fy = H - 1 - row + 0.5;                        // 该行中心（像素系 y 向上）
    const xs = [];
    for (const raw of contours) {
      const poly = px(raw), m = poly.length;
      for (let i = 0; i < m; i++) {
        const A = poly[i], B = poly[(i + 1) % m];
        const ya = A[1], yb = B[1];
        if ((ya <= fy && yb > fy) || (yb <= fy && ya > fy)) {
          const t = (fy - ya) / (yb - ya);
          xs.push([A[0] + (B[0] - A[0]) * t, yb > ya ? 1 : -1]);
        }
      }
    }
    if (!xs.length) continue;
    xs.sort((u, v) => u[0] - v[0]);
    let wind = 0;
    for (let i = 0; i < xs.length - 1; i++) {
      wind += xs[i][1];
      if (wind === 0) continue;
      const c0 = Math.max(0, Math.ceil(xs[i][0] + 0.5)), c1 = Math.min(W - 1, Math.floor(xs[i + 1][0] + 0.5));
      for (let col = c0; col <= c1; col++) mask[row * W + col] = 1;
    }
  }
  return { mask, W, H, x0, y0 };
}

// ---------------------------------------------------------------- Zhang-Suen 细化
function thin(mask, W, H) {
  const img = Uint8Array.from(mask);
  const clr = new Uint8Array(W * H);
  const at = (x, y) => (x >= 0 && x < W && y >= 0 && y < H) ? img[y * W + x] : 0;
  let changed = true, rounds = 0;
  while (changed && rounds < 200) {
    changed = false; rounds++;
    for (const step of [0, 1]) {
      clr.fill(0);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (!img[i]) continue;
        const p = [at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1)];
        const B = p[0] + p[1] + p[2] + p[3] + p[4] + p[5] + p[6] + p[7];
        if (B < 2 || B > 6) continue;
        let A = 0;
        for (let k = 0; k < 8; k++) if (p[k] === 0 && p[(k + 1) % 8] === 1) A++;
        if (A !== 1) continue;
        if (step === 0) { if (p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) continue; }
        else { if (p[0] * p[2] * p[6] || p[0] * p[4] * p[6]) continue; }
        clr[i] = 1;
      }
      for (let i = 0; i < clr.length; i++) if (clr[i]) { img[i] = 0; changed = true; }
    }
  }
  return img;
}

// ---------------------------------------------------------------- 骨架图
function makeGraph(skel, W, H) {
  const deg = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!skel[y * W + x]) continue;
    let d = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const tx = x + dx, ty = y + dy;
      if (tx >= 0 && tx < W && ty >= 0 && ty < H && skel[ty * W + tx]) d++;
    }
    deg[y * W + x] = d;
  }
  return deg;
}
/** 毛刺修剪：从端点走到交叉点，链短于 spur 像素则剪去 */
function prune(skel, W, H, spur) {
  for (let round = 0; round < 6; round++) {
    const deg = makeGraph(skel, W, H);
    let cut = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!skel[i] || deg[i] !== 1) continue;
      const chain = [[x, y]];
      let px = x, py = y, cx = x, cy = y;
      while (true) {
        let nx = -1, ny = -1;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const tx = cx + dx, ty = cy + dy;
          if ((tx === px && ty === py) || !skel[ty * W + tx]) continue;
          nx = tx; ny = ty; break;
        }
        if (nx < 0) break;
        px = cx; py = cy; cx = nx; cy = ny;
        chain.push([cx, cy]);
        const d = deg[cy * W + cx];
        if (d === 1) break;                              // 孤立小段：整条剪
        if (d >= 3) {
          if (chain.length <= spur + 1) for (const [qx, qy] of chain) if (!(qx === cx && qy === cy)) { skel[qy * W + qx] = 0; cut++; }
          break;
        }
        if (chain.length > spur + 4) break;
      }
    }
    if (!cut) break;
  }
}

// ---------------------------------------------------------------- 图 → 最大路径（交叉点切向续接）
function tracePaths(skel, W, H) {
  const deg = makeGraph(skel, W, H);
  const used = new Uint8Array(W * H);
  const paths = [];
  const walk = (x0, y0, x1, y1) => {                     // 从 (x0,y0) 经 (x1,y1) 沿链走到底
    const chain = [[x0, y0]];
    used[y0 * W + x0] = 1;
    let px = x0, py = y0, cx = x1, cy = y1;
    while (true) {
      chain.push([cx, cy]);
      used[cy * W + cx] = 1;
      if (deg[cy * W + cx] !== 2) break;
      let nx = -1, ny = -1;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const tx = cx + dx, ty = cy + dy;
        if ((tx === px && ty === py) || !skel[ty * W + tx] || used[ty * W + tx]) continue;
        nx = tx; ny = ty; break;
      }
      if (nx < 0) break;
      px = cx; py = cy; cx = nx; cy = ny;
      if (chain.length > W * H) break;
    }
    return chain;
  };
  const openNbr = (x, y) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const tx = x + dx, ty = y + dy;
      if (tx >= 0 && tx < W && ty >= 0 && ty < H && skel[ty * W + tx] && !used[ty * W + tx]) return [tx, ty];
    }
    return null;
  };
  // 1. 端点（deg 1）出发
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!skel[i] || used[i] || deg[i] !== 1) continue;
    const n = openNbr(x, y);
    if (n) paths.push(walk(x, y, n[0], n[1]));
    else used[i] = 1;
  }
  // 2. 交叉点（deg ≥ 3）：邻边按方向配对，最直的续接合并为一条穿过路径
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!skel[i] || used[i] || deg[i] < 3) continue;
    const nbrs = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const tx = x + dx, ty = y + dy;
      if (tx >= 0 && tx < W && ty >= 0 && ty < H && skel[ty * W + tx] && !used[ty * W + tx]) nbrs.push([tx, ty, Math.atan2(ty - y, tx - x)]);
    }
    used[i] = 1;
    if (nbrs.length === 1) { paths.push(walk(x, y, nbrs[0][0], nbrs[0][1])); continue; }
    const rest = nbrs.slice();
    while (rest.length >= 2) {
      let bi = 0, bj = 1, bd = -Infinity;
      for (let a = 0; a < rest.length; a++) for (let b = a + 1; b < rest.length; b++) {
        let d = Math.abs(rest[a][2] - rest[b][2]);
        if (d > Math.PI) d = 2 * Math.PI - d;
        if (d > bd) { bd = d; bi = a; bj = b; }
      }
      const A = rest[bi], B = rest[bj];
      rest.splice(bj, 1); rest.splice(bi, 1);
      if (used[A[1] * W + A[0]] || used[B[1] * W + B[0]]) continue;
      const c1 = walk(x, y, A[0], A[1]).reverse();
      const c2 = walk(x, y, B[0], B[1]);
      paths.push(c1.concat(c2.slice(1)));
    }
    for (const a of rest) if (!used[a[1] * W + a[0]]) paths.push(walk(x, y, a[0], a[1]));
  }
  // 3. 剩余未访问像素：纯环（度全 2）
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!skel[i] || used[i]) continue;
    const n = openNbr(x, y);
    if (n) paths.push(walk(x, y, n[0], n[1]));
    else used[i] = 1;
  }
  return paths.filter(p => p.length >= 3);
}

// ---------------------------------------------------------------- 平滑、重采样、宽度、延伸
function smoothPath(path, r) {
  if (r <= 0) return path;
  const n = path.length, out = [];
  for (let i = 0; i < n; i++) {
    let sx = 0, sy = 0, c = 0;
    for (let k = -r; k <= r; k++) { const j = Math.min(n - 1, Math.max(0, i + k)); sx += path[j][0]; sy += path[j][1]; c++; }
    out.push([sx / c, sy / c]);
  }
  return out;
}
function resample(path, step) {
  const out = [path[0].slice()];
  let ax = path[0][0], ay = path[0][1], rest = step;
  for (let i = 1; i < path.length; i++) {
    const bx = path[i][0], by = path[i][1];
    let L = Math.hypot(bx - ax, by - ay);
    while (L >= rest) {
      const t = rest / L;
      ax += (bx - ax) * t; ay += (by - ay) * t;
      out.push([ax, ay]);
      L -= rest; rest = step;
    }
    rest -= L; ax = bx; ay = by;
  }
  const last = out[out.length - 1];
  if (Math.hypot(path[path.length - 1][0] - last[0], path[path.length - 1][1] - last[1]) > step * 0.4) out.push(path[path.length - 1].slice());
  return out;
}
/** Felzenszwalb 欧氏距离变换：每个像素到最近边界像素（笔画内到轮廓）的距离 */
function edt(mask, W, H) {
  const INF = 1e12, M = Math.max(W, H);
  const f = new Float64Array(M), d = new Float64Array(M), v = new Int32Array(M), z = new Float64Array(M + 1);
  const cols = new Float64Array(W * H).fill(INF);
  const isEdge = (x, y) => !mask[y * W + x] ? false
    : x === 0 || y === 0 || x === W - 1 || y === H - 1 || !mask[y * W + x - 1] || !mask[y * W + x + 1] || !mask[(y - 1) * W + x] || !mask[(y + 1) * W + x];
  const pass1 = (len, get, put) => {
    let n = 0;
    v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) {
      const fq = get(q) + q * q;
      let s = (fq - (get(v[n]) + v[n] * v[n])) / (2 * q - 2 * v[n]);
      while (s <= z[n]) { n--; s = (fq - (get(v[n]) + v[n] * v[n])) / (2 * q - 2 * v[n]); }
      n++; v[n] = q; z[n] = s; z[n + 1] = INF;
    }
    n = 0;
    for (let q = 0; q < len; q++) {
      while (z[n + 1] < q) n++;
      put(q, (q - v[n]) * (q - v[n]) + get(v[n]));
    }
  };
  for (let x = 0; x < W; x++) pass1(H, q => isEdge(x, q) ? 0 : INF, (q, val) => { cols[q * W + x] = val; });
  for (let y = 0; y < H; y++) pass1(W, q => cols[y * W + q], (q, val) => { cols[y * W + q] = val; });
  const dist = new Float64Array(W * H);
  for (let i = 0; i < dist.length; i++) dist[i] = Math.sqrt(cols[i]);
  return dist;
}
const median = arr => { const a = arr.slice().sort((x, y) => x - y); return a[a.length >> 1]; };
function widthsFor(path, dist, W) {
  const raw = path.map(([x, y]) => {
    const xi = Math.round(x), yi = Math.round(y);
    const v = (xi >= 0 && yi >= 0 && xi < W && yi < dist.length / W) ? dist[yi * W + xi] : NaN;
    return v > 0 && Number.isFinite(v) ? v : 0.35;
  });
  return raw.map((_, i) => median(raw.slice(Math.max(0, i - 2), i + 3)));
}
/** 笔尖端沿切向延伸，直至宽度低于阈值（补回细化吃掉的尖端） */
function extendTips(path, dist, W, H, maxSteps = 6) {
  for (const atEnd of [false, true]) {
    const n = path.length;
    const a = path[atEnd ? n - 1 : 0], b = path[atEnd ? n - 2 : 1];
    let dx = a[0] - b[0], dy = a[1] - b[1];
    const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    if (!atEnd) { dx = -dx; dy = -dy; }
    let x = a[0], y = a[1];
    let w = dist[Math.round(y) * W + Math.round(x)] || 0;
    const add = [];
    for (let s = 0; s < maxSteps && w > 0.9; s++) {
      x += dx; y += dy;
      const xi = Math.round(x), yi = Math.round(y);
      if (xi < 0 || yi < 0 || xi >= W || yi >= H) break;
      w = dist[yi * W + xi] || 0;
      add.push([x, y, w]);
    }
    if (atEnd) path.push(...add); else path.unshift(...add.reverse());
  }
}

// ---------------------------------------------------------------- 笔序：最右上起、贪心近邻
function orderPaths(paths) {
  const ends = [];
  paths.forEach((p, i) => { ends.push({ i, at: 0, pt: p[0] }, { i, at: p.length - 1, pt: p[p.length - 1] }); });
  let pick = ends[0];
  for (const e of ends) if (e.pt[1] * 4096 + e.pt[0] > pick.pt[1] * 4096 + pick.pt[0]) pick = e;   // y-up：y 大者最上
  const order = [], seen = new Set();
  let cur = pick;
  while (seen.size < paths.length) {
    seen.add(cur.i);
    const p = paths[cur.i];
    const seq = cur.at === 0 ? p : p.slice().reverse();
    order.push(seq);
    const tail = seq[seq.length - 1];
    let best = null, bd = Infinity;
    for (const e of ends) {
      if (seen.has(e.i)) continue;
      const d = Math.hypot(e.pt[0] - tail[0], e.pt[1] - tail[1]);
      if (d < bd) { bd = d; best = e; }
    }
    if (!best) break;
    cur = best;
  }
  return order;
}

// ---------------------------------------------------------------- IoU：圆刷重渲染 vs 原字形
function renderMask(paths, W, H) {
  const m = new Uint8Array(W * H);
  for (const p of paths) {
    for (const [x, y, w] of p) {
      const R = Math.ceil(w + 0.5), R2 = (w + 0.5) * (w + 0.5);
      const x0 = Math.max(0, Math.round(x) - R), x1 = Math.min(W - 1, Math.round(x) + R);
      const y0 = Math.max(0, Math.round(y) - R), y1 = Math.min(H - 1, Math.round(y) + R);
      for (let yy = y0; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) {
        const dx = xx - x, dy = yy - y;
        if (dx * dx + dy * dy <= R2) m[yy * W + xx] = 1;
      }
    }
  }
  return m;
}
function iou(a, b) {
  let inter = 0, uni = 0;
  for (let i = 0; i < a.length; i++) { if (a[i] && b[i]) inter++; if (a[i] || b[i]) uni++; }
  return uni ? inter / uni : 1;
}

// ---------------------------------------------------------------- 主流程
const charsSrc = JSON.parse(fs.readFileSync(path.resolve(here, '..', 'data', 'strokes-1.json'), 'utf8'));
const allChars = Object.keys(charsSrc.strokes).sort();
const list = opt.limit ? allChars.slice(0, opt.limit) : allChars;
console.log(`字体 ${path.basename(fontPath)}：upem=${upem}，字表 ${allChars.length} 字，本次 ${list.length} 字，栅格 ${G}，重采样步 ${STEP_PX.toFixed(2)}px`);

// 坐标映射：基线对齐楷书（基线 y=0、主体上缘 y=900），x 在字面框内居中
const S = 900 / upem;
const t0 = Date.now();
const kept = {}, rejected = [], ious = [];
for (const ch of list) {
  const gid = cmap.get(ch.codePointAt(0));
  if (!gid || gid >= numGlyphs) { rejected.push({ ch, why: '字体无此字' }); continue; }
  let contours;
  try { contours = readGlyph(gid); } catch (e) { rejected.push({ ch, why: '解析失败' }); continue; }
  if (!contours.length) { rejected.push({ ch, why: '空字形' }); continue; }
  const R = rasterize(contours, upem);
  if (!R) { rejected.push({ ch, why: '字形超界' }); continue; }
  const { mask, W, H, x0, y0 } = R;
  const skel = thin(mask, W, H);
  let any = false;
  for (let i = 0; i < skel.length; i++) if (skel[i]) { any = true; break; }
  if (!any) { rejected.push({ ch, why: '骨架为空' }); continue; }
  prune(skel, W, H, opt.spur);
  const raw = tracePaths(skel, W, H);
  if (!raw.length) { rejected.push({ ch, why: '无路径' }); continue; }
  const dist = edt(mask, W, H);
  const strokes = raw
    .map(p => smoothPath(p, opt.smooth))
    .map(p => resample(p, STEP_PX))
    .filter(p => p.length >= 2);
  for (const p of strokes) extendTips(p, dist, W, H);
  const withW = strokes
    .map(p => { const w = widthsFor(p, dist, W); return p.map((q, i) => [q[0], q[1], Math.max(0.4, w[i])]); })
    .filter(p => p.reduce((a, q) => a + q[2], 0) >= 1.5);
  if (!withW.length) { rejected.push({ ch, why: '无有效笔画' }); continue; }
  const ordered = orderPaths(withW);
  const rm = renderMask(ordered, W, H);
  const v = iou(mask, rm);
  if (opt.dump === ch) {
    const cnt = m => { let n = 0; for (let i = 0; i < m.length; i++) n += m[i]; return n; };
    const art = m => {
      const rows = [];
      for (let y = 0; y < H; y += 2) {
        let line = '';
        for (let x = 0; x < W; x += 2) {
          let v = 0;
          for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) if (m[(y + dy) * W + x + dx]) v = 1;
          line += v ? '#' : '.';
        }
        rows.push(line);
      }
      return rows.join('\n');
    };
    const ws = withW.flatMap(p => p.map(q => q[2]));
    console.log(`【${ch}】mask=${cnt(mask)} render=${cnt(rm)} 骨架像素=${cnt(skel)} 笔画=${withW.length} 点=${ws.length} 宽度 min/med/max=${Math.min(...ws).toFixed(1)}/${median(ws).toFixed(1)}/${Math.max(...ws).toFixed(1)}px IoU=${v.toFixed(3)}`);
    console.log('原字形：\n' + art(mask));
    console.log('重渲染：\n' + art(rm));
  }
  ious.push(v);
  if (v < opt.iou) { rejected.push({ ch, why: 'IoU=' + v.toFixed(2) }); continue; }
  kept[ch] = ordered.map(p => p.map(([x, y, w]) => {
    // y 是栅格行号（0 = bbox 底，见 rasterize 的扫描方向），行 0 对应字体 y0，直接向上累加
    const fx = x0 + (x + 0.5) * upem / G, fy = y0 + (y + 0.5) * upem / G;
    return [Math.round((fx - upem / 2) * S + 512), Math.round(fy * S), Math.round(Math.max(0.35, w * upem / G) * 10) / 10];
  }));
}
const keptN = Object.keys(kept).length;
fs.mkdirSync(path.dirname(outPath), { recursive: true });
// 打包：每点 (x:10bit, y:10bit, w×2:8bit) → 28bit → base85 五字符；app 侧按同一张表解码
const B85 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.!?:#$%&()*+-<=>@^_{}|~';
if (B85.length !== 85) throw new Error('base85 表必须 85 字符');
const encStroke = p => p.map(([x, y, w]) => {
  let v = (Math.max(0, Math.min(1023, x)) << 18) | (Math.max(0, Math.min(1023, y)) << 8) | Math.max(0, Math.min(255, Math.round(w * 2)));
  let s = '';
  for (let k = 4; k >= 0; k--) { s += B85[v % 85]; v = Math.floor(v / 85); }
  return s;
}).join('');
const out = {
  name: opt.name,
  source: path.basename(fontPath),
  license: 'SIL Open Font License 1.1',
  em: 1024, top: 900, enc: 'b85',
  b85: B85,
  note: '每笔一个字符串：5 字符一点，v = Σ B85.indexOf(s[5k+j])×85^(4-j)，x=(v>>18)&1023、y=(v>>8)&1023、w=(v&255)/2（半宽，em）。坐标与楷书笔形同帧：1024 em、y 轴向上、基线 y=0、主体上缘 y=900，x 居字面框中。由 src/tools/build-font-strokes.mjs 从字体骨架提取，低 IoU 字未收（运行时回退楷书底）。',
  strokes: Object.fromEntries(Object.entries(kept).map(([ch, strokes]) => [ch, strokes.map(encStroke)]))
};
fs.writeFileSync(outPath, JSON.stringify(out));
const s = ious.slice().sort((a, b) => a - b);
const q = p => s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0;
const report = {
  font: path.basename(fontPath), upem, grid: G, iouGate: opt.iou,
  charsTotal: list.length, charsKept: keptN, charsRejected: list.length - keptN,
  iou: { min: s[0] || 0, p10: q(0.1), p50: q(0.5), p90: q(0.9), max: s[s.length - 1] || 0 },
  rejected, ms: Date.now() - t0, outBytes: fs.statSync(outPath).size
};
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`完成：收 ${keptN}/${list.length}，IoU 中位 ${q(0.5).toFixed(3)}（p10 ${q(0.1).toFixed(3)}、min ${q(0).toFixed(3)}），输出 ${(report.outBytes / 1048576).toFixed(1)} MB，耗时 ${(report.ms / 1000).toFixed(0)}s`);
console.log(`拒收 ${report.charsRejected} 字：` + rejected.slice(0, 14).map(r => `${r.ch}(${r.why})`).join(' ') + (rejected.length > 14 ? ' …' : ''));
