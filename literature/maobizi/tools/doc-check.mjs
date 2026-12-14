/**
 * doc-check.mjs — 「使用说明」「数学报告」两个文档页的实跑校验（无头浏览器）
 *
 * 打开 help.html 与 report.html，核对：
 *   · 全程无脚本报错，脚本、样式、数据、图片没有加载失败（没有 404）；
 *   · 报告里的每一张图都由脚本现算出来：标记为已就绪，画布上确有墨迹，没有出错提示；
 *     拨动图上的控件后能重画，依旧无错；
 *   · 目录锚点都指得到，页内链接指向的文件都存在，说明页里的截图都加载了；
 *   · 页面不横向溢出（宽屏与窄屏各查一遍）；
 *   · 正文不出现不该出现的字样（来源程序的名称等）；
 *   · 三个页面的成对标签开、闭数目相符（不用浏览器，直接数源文件）；
 *   · 文中提到的文件名在工程里找得到（找不到只记提醒，不算失败）。
 * 每页分段截图，报告里的每张图单独截图，供人眼复看。
 *
 * 用法：node src/tools/doc-check.mjs
 * 产物：logs/doc-check.json（逐项结果）
 *       logs/doc-check/<页面>-<段序>.png（整页分段）
 *       logs/doc-check/fig-<名称>.png（报告里的每张图）
 * 需要本机装有 Chrome 或 Edge。自带的静态服务只监听 127.0.0.1 的临时端口，跑完即关；
 * 浏览器用独立的临时配置目录，不碰日常用的那份，跑完即删。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, '..');                      // src/
const root = path.resolve(web, '..');                      // 工程根
const outDir = path.resolve(root, 'logs', 'doc-check');
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.png') || f.endsWith('.json')) fs.rmSync(path.join(outDir, f), { force: true });

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  const file = path.join(web, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(web) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = [
  [process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'],
  [process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe'],
  [process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'],
  [process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe']
].map(([dir, p]) => dir && path.join(dir, p)).find(p => p && fs.existsSync(p));
if (!browser) { console.error('没有找到 Chrome 或 Edge，无法跑文档页校验。'); server.close(); process.exit(2); }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maobizi-doc-'));
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
const shutdown = code => {
  try { child.kill(); } catch { /* 浏览器已经退出 */ }
  setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* 目录已删 */ } server.close(); }, 600);
  process.exit(code);
};
let port = 0;
for (let i = 0; i < 200 && !port; i++) {
  try { port = +fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await new Promise(r => setTimeout(r, 100)); }
}
if (!port) { try { child.kill(); } catch { /* 没起来 */ } try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* 已删 */ } server.close(); console.error('浏览器没有开调试端口。'); process.exit(2); }
const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const waiting = new Map(); let errors = [], badLoads = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !/\/favicon\.ico$/.test(m.params.response.url)) badLoads.push(m.params.response.status + ' ' + m.params.response.url);
  else if (m.method === 'Network.loadingFailed' && !m.params.canceled) badLoads.push('失败 ' + m.params.errorText);
};
const send = (method, params = {}) => new Promise(res => { const id = ++seq; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async expr => {
  const m = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text);
  return m.result.result.value;
};
const until = async (expr, ms = 60000) => {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await new Promise(r => setTimeout(r, 200))) if (await ev(expr)) return true;
  return false;
};
const shot = async (file, clip, scale = 1) => {
  const m = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: Object.assign({ scale }, clip) });
  fs.writeFileSync(path.join(outDir, file), Buffer.from(m.result.data, 'base64'));
};
await send('Runtime.enable');
await send('Page.enable');
await send('Network.enable');

const BANNED = [['ougishi', 'i'], ['(?<![A-Za-z])REA(?![A-Za-z])', ''], ['崩坏', ''], ['変換', '']];   // [正则源码, 修饰符]
const pad = n => String(n).padStart(2, '0'), today = new Date();
const report = { date: `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`, pages: {}, figures: [], problems: [], warnings: [] };   // 记本地日期，不用 UTC
const fail = msg => report.problems.push(msg);

// 工程里现有的一切文件名（查文中提到的文件用）
const names = new Set();
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === '.git' || e.name === 'node_modules' || e.name === 'reference') continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else names.add(e.name); } };
walk(root);

// 标签配对：多写一个闭标签，浏览器只是默默丢掉，页面上看不出，翻源文件才查得出。成对标签逐个数开、闭
const PAIRED = ['html', 'head', 'body', 'header', 'nav', 'main', 'aside', 'div', 'section', 'details', 'summary', 'figure', 'figcaption', 'table', 'tr', 'th', 'td', 'ul', 'ol', 'li', 'p', 'h1', 'h2', 'h3', 'h4', 'a', 'pre', 'code', 'span', 'strong', 'label', 'button', 'select', 'textarea'];
for (const file of ['index.html', 'help.html', 'report.html']) {
  const src = fs.readFileSync(path.join(web, file), 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/(<(script|style)\b[^>]*>)[\s\S]*?<\/\2>/gi, '$1</$2>');
  for (const t of PAIRED) {
    const open = (src.match(new RegExp(`<${t}(?=[\\s>])`, 'g')) || []).length, close = (src.match(new RegExp(`</${t}>`, 'g')) || []).length;
    if (open !== close) fail(`${file}：标签不配对，${t} 开 ${open} 个、闭 ${close} 个`);
  }
}

async function open(file, width) {
  errors = []; badLoads = [];
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${base}/${file}` });
  if (!(await until('document.readyState === "complete"', 30000))) throw new Error(file + ' 没有加载完');
}

async function checkPage(file, width) {
  await open(file, width);
  if (file === 'report.html') {
    if (!(await until(`[...document.querySelectorAll('.fig[data-fig]')].every(f => f.dataset.ready === '1' || f.querySelector('.fig-note'))`, 90000))) fail(file + '：有图在 90 秒内没有画完');
  }
  if (!(await until('[...document.images].every(i => i.complete)', 15000))) fail(file + '：有截图在 15 秒内没有加载完');
  const info = await ev(`(() => {
    const txt = document.body.innerText + ' ' + document.title, figs = [...document.querySelectorAll('.fig[data-fig]')];
    const ink = cv => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && (d[i] < 236 || d[i + 1] < 236 || d[i + 2] < 236)) n++; return n / (cv.width * cv.height); };   // 画布底是透明的：只数真画了东西又不近于白的点
    const live = f => [...f.querySelectorAll('.fig-ctl [data-k]')].filter(c => c.type === 'range' || c.type === 'checkbox' || c.tagName === 'SELECT' || c.type === 'text').length;   // 有几个控件
    return {
      banned: ${JSON.stringify(BANNED)}.map(([s, f]) => [new RegExp(s, f), s]).filter(([re]) => re.test(txt)).map(([, name]) => name),
      anchors: [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.getElementById(h.slice(1))),
      links: [...new Set([...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h && !h.startsWith('#') && !/^[a-z]+:/i.test(h)))],
      images: [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src')),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      figs: figs.map(f => ({ name: f.dataset.fig, ready: f.dataset.ready === '1', note: (f.querySelector('.fig-note') || {}).textContent || '', ink: f.querySelector('canvas') ? ink(f.querySelector('canvas')) : -1, w: f.querySelector('canvas') ? f.querySelector('canvas').width : 0, h: f.querySelector('canvas') ? f.querySelector('canvas').height : 0, live: live(f) })),
      files: [...new Set((txt.match(/[A-Za-z0-9_.-]+\\.(?:mjs|md|bat|py|css|html|txt|json|js)\\b/g) || []))],
      height: Math.round(document.documentElement.scrollHeight)
    };
  })()`);
  info.banned.forEach(w => fail(file + `：正文出现了不该出现的字样「${w}」`));
  info.anchors.forEach(h => fail(file + `：目录锚点 ${h} 指不到`));
  info.images.forEach(s => fail(file + `：截图 ${s} 没有加载`));
  if (info.overflow > 1) fail(file + `：页面横向溢出 ${info.overflow} 像素（${width}px）`);
  for (const f of info.figs) {
    if (!f.ready) fail(`report.html：图「${f.name}」没有就绪 ${f.note}`);
    else if (f.ink < 0.002) fail(`report.html：图「${f.name}」画布上几乎没有墨迹（${(f.ink * 100).toFixed(2)}%）`);
  }
  for (const n of info.files) if (!names.has(n)) report.warnings.push(`${file}（${width}px）：文中提到的 ${n} 在工程里没有找到`);
  errors.forEach(e => fail(`${file}（${width}px）：脚本报错 ${String(e).split('\n')[0].slice(0, 200)}`));
  badLoads.forEach(e => fail(`${file}（${width}px）：加载失败 ${e}`));
  // 链接逐个请求一遍
  for (const h of info.links) {
    const r = await fetch(`${base}/${h.replace(/[?#].*$/, '')}`);
    if (!r.ok) fail(`${file}：链接 ${h} 请求回来是 ${r.status}`);
  }
  return info;
}

// ---- 宽屏：逐页检查、截图 -----------------------------------------------------
await checkPage('help.html', 1360);
{
  const h = await ev('document.documentElement.scrollHeight');
  let i = 0;
  for (let y = 0; y < h; y += 3200) { await shot(`help-${++i}.png`, { x: 0, y, width: 1360, height: Math.min(3200, h - y) }); }
  report.pages.help = { width: 1360, height: h, shots: i };
}
const rinfo = await checkPage('report.html', 1360);
{
  const h = await ev('document.documentElement.scrollHeight');
  let i = 0;
  for (let y = 0; y < h; y += 3200) { await shot(`report-${++i}.png`, { x: 0, y, width: 1360, height: Math.min(3200, h - y) }); }
  const rects = await ev(`[...document.querySelectorAll('.fig[data-fig]')].map(f => { const r = f.getBoundingClientRect(); return { name: f.dataset.fig, x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; })`);
  for (const r of rects) await shot(`fig-${r.name}.png`, { x: r.x, y: r.y, width: r.width, height: r.height });
  // 拨动每张图的控件：滑块拨到另一端，勾选框翻转，下拉换一项，单字换成另一个字——都要能重画
  const before = await ev(`[...document.querySelectorAll('.fig[data-fig]')].map(f => f.querySelector('canvas').toDataURL())`);
  await ev(`(() => { for (const c of document.querySelectorAll('.fig-ctl [data-k]')) {
    if (c.type === 'range') { c.value = String(+c.max - (+c.value - +c.min)); c.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (c.type === 'checkbox') { c.checked = !c.checked; c.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (c.tagName === 'SELECT') { c.selectedIndex = (c.selectedIndex + 1) % c.options.length; c.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (c.type === 'text') { c.value = c.value === '山' ? '王' : '山'; c.dispatchEvent(new Event('input', { bubbles: true })); }
  } })()`);
  if (!(await until(`[...document.querySelectorAll('.fig[data-fig]')].every(f => f.dataset.ready === '1' || f.querySelector('.fig-note'))`, 60000))) fail('report.html：拨动控件后有图没有重画完');
  const after = await ev(`[...document.querySelectorAll('.fig[data-fig]')].map(f => ({ name: f.dataset.fig, note: (f.querySelector('.fig-note') || {}).textContent || '', url: f.querySelector('canvas').toDataURL() }))`);
  after.forEach((a, i) => {
    if (a.note) fail(`report.html：图「${a.name}」拨动控件后出错 ${a.note}`);
    else if (rinfo.figs[i].live && a.url === before[i]) fail(`report.html：图「${a.name}」拨动控件后画面没有变化`);
  });
  for (const r of rects) await shot(`fig-${r.name}-b.png`, { x: r.x, y: r.y, width: r.width, height: r.height });
  errors.forEach(e => fail(`report.html：拨动控件后脚本报错 ${String(e).split('\n')[0].slice(0, 200)}`));
  const figs = await ev(`[...document.querySelectorAll('.fig[data-fig]')].map(f => { const cv = f.querySelector('canvas'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && (d[i] < 236 || d[i + 1] < 236 || d[i + 2] < 236)) n++; return { name: f.dataset.fig, w: cv.width, h: cv.height, ink: +(n / (cv.width * cv.height)).toFixed(4) }; })`);
  report.figures = figs;
  report.pages.report = { width: 1360, height: h, shots: i, figures: figs.length };
}

// ---- 窄屏：只查溢出与报错 -------------------------------------------------------
for (const file of ['help.html', 'report.html']) {
  const info = await checkPage(file, 760);
  report.pages[file.replace('.html', '')].narrow = { width: 760, overflow: info.overflow };
}

fs.writeFileSync(path.join(root, 'logs', 'doc-check.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(`说明页：${report.pages.help.height} 像素高，${report.pages.help.shots} 段截图`);
console.log(`报告页：${report.pages.report.height} 像素高，${report.pages.report.shots} 段截图，${report.figures.length} 张图`);
for (const f of report.figures) console.log(`  图 ${f.name.padEnd(10)} ${String(f.w).padStart(4)} × ${String(f.h).padStart(3)}，墨迹 ${(f.ink * 100).toFixed(1).padStart(5)}%`);
for (const w of report.warnings) console.log('提醒：' + w);
if (report.problems.length) { console.error(`\n文档页校验未通过，${report.problems.length} 项：`); report.problems.forEach(p => console.error('  ✗ ' + p)); }
else console.log('\n文档页校验通过。');
shutdown(report.problems.length ? 1 : 0);
