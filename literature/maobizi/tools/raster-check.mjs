/**
 * raster-check.mjs — 笔迹缺墨栅格检查（无头浏览器跑 raster-holes.html，结果落盘）
 *
 * 检查 brush-engine 的笔形轮廓交给画布按 nonzero 规则填充后，笔迹里有没有不该有的露白
 * （起笔帽错序、急弯翻卷、两笔绕向相抵）。原理见 raster-holes.html 开头的说明。
 *
 * 用法：node src/tools/raster-check.mjs [每种「风格 × 路形」的随机例数，默认 40]
 * 产物：logs/raster-check.json（逐项缺墨量，修复前 / 修复后）
 *       logs/raster-check.png（缺墨最多的几例，露白处标红）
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
const logs = path.resolve(web, '..', 'logs');
const n = Math.max(1, Math.min(400, +(process.argv[2] || 40)));
const budget = 10 * 60 * 1000;

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const file = path.join(web, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(web) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const url = `http://127.0.0.1:${server.address().port}/tools/raster-holes.html?n=${n}`;

const browser = [
  [process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'],
  [process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe'],
  [process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'],
  [process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe']
].map(([dir, p]) => dir && path.join(dir, p)).find(p => p && fs.existsSync(p));
if (!browser) { console.error('没有找到 Chrome 或 Edge，无法跑栅格检查。'); server.close(); process.exit(2); }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maobizi-raster-'));
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
let port = 0;
for (let i = 0; i < 200 && !port; i++) {
  try { port = +fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await new Promise(r => setTimeout(r, 100)); }
}
if (!port) {
  await new Promise(res => { child.once('exit', res); child.kill(); setTimeout(res, 3000); });
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch { /* 浏览器没起来，目录多半已删掉 */ }
  server.close(); console.error('浏览器没有开调试端口。'); process.exit(2);
}
const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const waiting = new Map(), errors = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text + ' ' + (m.params.exceptionDetails.exception?.description || ''));
};
const send = (method, params = {}) => new Promise(res => { const id = ++seq; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const readOut = () => new Promise(res => {
  const timer = setTimeout(() => res(''), 2500);           // 页面忙着算时不等
  send('Runtime.evaluate', { expression: "document.getElementById('out') ? document.getElementById('out').textContent : ''", returnByValue: true })
    .then(m => { clearTimeout(timer); res(m.result && m.result.result ? m.result.result.value : ''); });
});
await send('Runtime.enable');
await send('Page.navigate', { url });
let text = '';
for (const t0 = Date.now(); Date.now() - t0 < budget; await new Promise(r => setTimeout(r, 150))) {
  text = await readOut();
  if (/^[\[{]|^ERR/.test(text)) break;
}
// 收尾：请浏览器自己退出，等它退完再删临时目录。Windows 上刚 kill 完，浏览器的子进程还占着文件，目录删不掉
send('Browser.close');
await new Promise(res => { const t = setTimeout(res, 5000); child.once('exit', () => { clearTimeout(t); setTimeout(res, 400); }); });
if (child.exitCode === null) child.kill();
try { ws.close(); } catch { /* 早已断开 */ }
server.close();
let cleaned = false;
for (let i = 0; i < 12 && !cleaned; i++) { try { fs.rmSync(profile, { recursive: true, force: true }); cleaned = true; } catch { await new Promise(r => setTimeout(r, 500)); } }
if (!cleaned) console.error(`浏览器的临时目录没删掉，可以手动删：${profile}`);

if (!text.startsWith('{')) { console.error(text.slice(0, 2000) || '没拿到检查结果。' + errors.join('\n')); process.exit(1); }
const out = JSON.parse(text);
fs.mkdirSync(logs, { recursive: true });
fs.writeFileSync(path.join(logs, 'raster-check.png'), Buffer.from(out.sheet.split(',')[1], 'base64'));
delete out.sheet;
fs.writeFileSync(path.join(logs, 'raster-check.json'), JSON.stringify(out, null, 1));

const top = bag => Object.entries(bag).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join('；') || '无';
console.log(`用例 ${out.cases} 例（3 倍放大栅格），耗时 ${Object.values(out.ms).join(' + ')} 毫秒`);
console.log(`修复前：缺墨合计 ${out.total.before}，单例最多 ${out.max.before}`);
console.log(`  ${top(out.before)}`);
console.log(`修复后：缺墨合计 ${out.total.after}，单例最多 ${out.max.after}`);
console.log(`  ${top(out.after)}`);
const pass = out.total.after <= out.cases;
console.log(pass ? 'PASS 平均每例缺墨不到 1 像素' : 'FAIL 平均每例缺墨超过 1 像素');
process.exit(pass ? 0 : 1);
