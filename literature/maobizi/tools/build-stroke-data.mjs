/**
 * build-stroke-data.mjs — 楷书笔形数据构建
 *
 * 输入：hanzi-writer-data（源自 Make Me a Hanzi / Arphic PL KaitiM，ARPHIC 公共许可）
 *      每字一份 JSON：strokes[]（逐笔轮廓的 SVG 路径，坐标 1024 em、y 轴向上、字框 y∈[-124,900]）
 *                    medians[]（逐笔中线折线）
 * 输出：strokes-1.json（一级常用字）/ strokes-2.json（其余）
 *      每字 { s: [轮廓路径…], m: [中线…]}
 *
 * 轮廓原样保留：起收笔、转折、钩挑都是楷书本来的形状；肥瘦、抑扬等风格在运行时
 * 沿中线法向缩放轮廓得到（见 brush-engine.js 的 prepareGlyph / styleGlyph）。
 *
 * 用法：node build-stroke-data.mjs <解包目录/package> <输出目录> <一级字表.txt>
 * 注意：脚本与数据分目录存放，路径以参数传入；不要在数据目录内运行。
 */
import fs from 'node:fs';
import path from 'node:path';

const [, , srcDir, outDir, level1File] = process.argv;
if (!srcDir || !outDir || !level1File) {
  console.error('usage: node build-stroke-data.mjs <srcDir> <outDir> <level1.txt>');
  process.exit(2);
}

const level1 = new Set([...fs.readFileSync(level1File, 'utf8')]);
const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.json') && f !== 'package.json').sort();
const tier1 = {}, tier2 = {};
let bad = 0, strokes = 0, kept = 0;

for (const f of files) {
  const ch = decodeURIComponent(f.slice(0, -5));
  let d;
  try { d = JSON.parse(fs.readFileSync(path.join(srcDir, f), 'utf8')); } catch (e) { bad++; continue; }
  if (!Array.isArray(d.strokes) || !Array.isArray(d.medians) || d.strokes.length !== d.medians.length || !d.strokes.length) { bad++; continue; }
  const s = [];
  let ok = true;
  for (const p of d.strokes) {
    if (typeof p !== 'string' || !/^M/.test(p) || !/Z\s*$/.test(p)) { ok = false; break; }
    s.push(p.trim().replace(/\s+([A-Za-z])\s*/g, '$1').replace(/\s+/g, ' '));
  }
  if (!ok) { bad++; continue; }
  const rec = { s, m: d.medians.map(m => m.map(p => [Math.round(p[0]), Math.round(p[1])])) };
  strokes += s.length;
  // 只收汉字（含兼容区）与日本假名；其余符号用系统字体即可
  if (/^[\u3400-\u9fff\uf900-\ufaff\u3040-\u30ff]$/.test(ch)) {
    kept++;
    (level1.has(ch) ? tier1 : tier2)[ch] = rec;
  }
}

for (const [name, obj] of [['strokes-1.json', tier1], ['strokes-2.json', tier2]]) {
  const body = JSON.stringify({ version: 2, strokes: obj });
  fs.writeFileSync(path.join(outDir, name), body);
  console.log(name, Object.keys(obj).length, '字', (body.length / 1048576).toFixed(2), 'MB');
}
console.log('共', files.length, '文件；收录', kept, '字；弃用', bad, '；笔画', strokes);
