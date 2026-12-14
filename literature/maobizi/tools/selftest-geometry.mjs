/**
 * selftest-geometry.mjs — 笔形几何自检（Node，无需浏览器）
 *
 * 检查 brush-engine 生成的轮廓多边形：
 *   1. 朝向一律顺时针（画布坐标 y 向下，鞋带公式为正）——两笔相叠时 nonzero 填充
 *      才不会把重叠处抵消成白洞；
 *   2. 轮廓与补片不含 NaN / Infinity；
 *   3. 文字笔形（楷书轮廓）各笔朝向一致；
 *   4. 笔宽比：十六家手写的基准宽都在成篇平均墨宽的 1.05–1.45 倍之间（去掉方向调制后比）。
 * 轮廓是否真有白洞，以浏览器里的栅格检查为准（raster-check.mjs）。
 *
 * 用法：node src/tools/selftest-geometry.mjs [strokes-1.json]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataFile = process.argv[2] || path.join(here, '..', 'data', 'strokes-1.json');
await import(pathToFileURL(path.join(here, '..', 'js', 'brush-engine.js')).href);
const BE = globalThis.BrushEngine;

const signedArea = p => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a / 2; };
const finite = p => { for (let i = 0; i < p.length; i++) if (!Number.isFinite(p[i])) return false; return true; };

let fails = 0;
function check(name, polys, quiet) {
  let ok = true, why = '';
  for (const p of polys) {
    if (!finite(p)) { ok = false; why = '含 NaN/Infinity'; break; }
    if (p.length >= 6 && signedArea(p) <= 0) { ok = false; why = '朝向不是顺时针'; break; }
  }
  if (!ok) fails++;
  if (!ok || !quiet) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${why ? '：' + why : ''}（${polys.length} 个多边形，${polys.reduce((s, p) => s + p.length / 2, 0)} 点）`);
  return ok;
}

// ---- 手写笔画：各种急转，正反两个行笔方向都查
const P = arr => arr.map(([x, y], i) => ({ x, y, t: i * 16, p: 0.5 }));
const unit = 200;
const paths = {
  '横': [[40, 100], [60, 100], [90, 99], [120, 100], [150, 100]],
  '竖折（接撇）': [[90, 40], [90, 70], [90, 100], [90, 124], [76, 144], [58, 168]],
  '之字折': [[40, 30], [70, 46], [100, 60], [66, 94], [110, 126], [140, 144]],
  '直角折': [[40, 60], [70, 60], [100, 60], [100, 90], [100, 120]],
  '发夹弯': [[40, 60], [80, 60], [120, 60], [120, 62], [80, 72], [40, 82]],
  '小圆圈': Array.from({ length: 13 }, (_, i) => [100 + 18 * Math.cos(i / 12 * 2 * Math.PI), 100 + 18 * Math.sin(i / 12 * 2 * Math.PI)]),
  '小钩': [[100, 40], [100, 80], [100, 120], [100, 150], [92, 158], [80, 152]],
  '顿点': [[100, 100], [100, 100], [101, 101]],
  '锯齿': [[40, 60], [55, 40], [70, 60], [85, 40], [100, 60], [115, 40], [130, 60]]
};
const variants = { 原: p => p, 反: p => [...p].reverse(), 上: p => p.map(([x, y]) => [200 - x, y]) };
const styles = [['王羲之', {}], ['最粗', { futosa: 48, yokuyou: 0 }], ['方笔', { futosa: 20, koudo: 1, nando: 0 }], ['圆笔', { futosa: 24, nando: 1, koudo: 0 }]];
let cases = 0;
for (const [sn, sp] of styles) for (const [vn, vf] of Object.entries(variants)) for (const [pn, raw] of Object.entries(paths)) {
  for (const live of [false, true]) {
    const prm = BE.norm(sp);
    const st = BE.handStroke(P(vf(raw)), prm, unit, 7, live);
    const r = BE.ribbonParts(st, prm);
    cases++;
    if (!r) { fails++; console.log('FAIL 无轮廓：', sn, vn, pn); continue; }
    check(`手写 ${sn} ${vn} ${pn}${live ? ' 书写中' : ''}`, [r.poly, ...r.discs], true);
  }
}

// ---- 文字笔形：各笔朝向一致（洞与外轮廓相反，故只要求同号）
if (fs.existsSync(dataFile)) {
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  let chars = 0, bad = 0, polys = 0;
  for (const ch of Object.keys(data.strokes).filter((_, i) => i % 97 === 0).slice(0, 400)) {
    const g = BE.prepareGlyph(data.strokes[ch]);
    for (const prm of [{}, { futosa: 30 }, { kuzushi: 3 }, { tiltLeft: 1, keisha: 5, liftRight: 1 }]) {
      const list = BE.styleGlyph(g, prm, 200, 100, 100, 3).polys;
      chars++;
      if (!check(`字 ${ch}`, list, true)) bad++;
      polys += list.length;
    }
  }
  console.log(`文字笔形：${chars} 例、${polys} 个多边形，朝向${bad ? `有问题 ${bad} 例` : '一致'}`);

  // ---- 笔宽比：手写的基准宽 / 同一书家成篇的平均墨宽（各去掉横细竖粗的方向调制，按弧长加权）
  // 手写的基准宽原取 0.10 × 格长，量出来是成篇的 2.09 倍：笔画多的字糊成一块，各家的肥瘦也分不出来；现为 1.25 倍上下
  const stylesFile = path.join(here, '..', 'data', 'styles.json');
  if (fs.existsSync(stylesFile)) {
    const neutral = (st, prm) => {
      const cf = BE.contrast(prm.yokuyou);
      let sum = 0, len = 0;
      for (let i = 0; i < st.length; i++) {
        const a = st[Math.max(0, i - 1)], b = st[Math.min(st.length - 1, i + 1)];
        const L = Math.hypot(b.x - a.x, b.y - a.y);
        sum += (st[i].wl + st[i].wr) / cf(BE.dirT(b.x - a.x, b.y - a.y)) * L; len += L;
      }
      return len ? sum / len : 0;
    };
    const line = P(Array.from({ length: 13 }, (_, i) => [20 + 180 * i / 12, 100]));     // 匀速长横画：取中段，避开起笔与收笔
    const sample = Object.keys(data.strokes).filter((_, i) => i % 97 === 0).slice(0, 160).map(ch => [ch, BE.prepareGlyph(data.strokes[ch])]);
    const ratios = [];
    for (const s of JSON.parse(fs.readFileSync(stylesFile, 'utf8')).styles) {
      const prm = BE.norm(s.params);
      const hs = BE.handStroke(line, prm, unit, 7, false), h = neutral(hs.slice(Math.floor(hs.length * 0.3), Math.ceil(hs.length * 0.8)), prm);
      let sum = 0, len = 0;
      for (const [ch, g] of sample) for (const st of BE.styleGlyph(g, prm, unit, 0, 0, BE.hashSeed(ch.codePointAt(0), 7)).strokes) {
        const m = neutral(st, prm), l = BE.arcLengths(st), L = l[l.length - 1];
        sum += m * L; len += L;
      }
      const r = h / (sum / len);
      ratios.push(`${s.name} ${r.toFixed(2)}`);
      if (r < 1.05 || r > 1.45) { fails++; console.log(`FAIL 笔宽比 ${s.name}：${r.toFixed(2)}（应在 1.05–1.45）`); }
    }
    console.log(`笔宽比（手写基准宽 / 成篇平均墨宽）：${ratios.join('  ')}`);
  }
}

// ---- 牵丝
for (const k of [0, 20, 50]) {
  const l = BE.linkStroke({ x: 40, y: 60 }, { x: 90, y: 70 }, BE.norm({ kousai: k, kuzushi: 2 }), unit, BE.mulberry32(3));
  if (l) check(`牵丝 kousai=${k}`, [BE.linkPoly(l)]);
}

console.log(`手写笔画 ${cases} 例；${fails ? `未通过：${fails}` : '全部通过'}`);
process.exit(fails ? 1 : 0);
