/**
 * help-shots.mjs — 生成「使用说明」里的界面截图（无头浏览器）
 *
 * 打开工坊主页面，照面板上的真实操作载入示例、切换纸张与模式，等画面稳定、提示条隐去之后截图，
 * 存到 src/help/：
 *   ui-compose.png  成篇：一首绝句，纸面随窗口
 *   ui-a4.png       成篇：长文按 A4 横向分页，带界栏与书眉
 *   ui-write.png    手写：写了一个「永」字示例
 * 截图时关掉纸纹与墨粒（肉眼几乎看不见的细颗粒），画面干净、文件也小；界面的其余部分与日常用时一样。
 * 改了界面之后重跑一遍，说明页里的图就跟着更新。
 *
 * 用法：node src/tools/help-shots.mjs
 * 产物：src/help/*.png（三张，2 倍像素，说明页里可以点开看原大）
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
const outDir = path.resolve(web, 'help');
fs.mkdirSync(outDir, { recursive: true });

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const file = path.join(web, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(web) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(res => server.listen(0, '127.0.0.1', res));
const base = `http://127.0.0.1:${server.address().port}/index.html?print=1`;

const browser = [
  [process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'],
  [process.env['PROGRAMFILES(X86)'], 'Google/Chrome/Application/chrome.exe'],
  [process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'],
  [process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe']
].map(([dir, p]) => dir && path.join(dir, p)).find(p => p && fs.existsSync(p));
if (!browser) { console.error('没有找到 Chrome 或 Edge，无法截图。'); server.close(); process.exit(2); }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maobizi-shots-'));
const child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions',
  `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
const shutdown = code => {
  try { child.kill(); } catch (e) { /* 浏览器已经退出 */ }
  setTimeout(() => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* 目录已删 */ } server.close(); }, 600);
  process.exit(code);
};
let port = 0;
for (let i = 0; i < 200 && !port; i++) {
  try { port = +fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await new Promise(r => setTimeout(r, 100)); }
}
if (!port) {
  try { child.kill(); } catch (e) { /* 没起来 */ }
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* 已删 */ }
  server.close(); console.error('浏览器没有开调试端口。'); process.exit(2);
}
const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let seq = 0; const waiting = new Map(); let errors = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
};
const send = (method, params = {}) => new Promise(res => { const id = ++seq; waiting.set(id, res); ws.send(JSON.stringify({ id, method, params })); });
const ev = async expr => {
  const m = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || m.result.exceptionDetails.text);
  return m.result.result.value;
};
const until = async (expr, ms = 30000) => {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await new Promise(r => setTimeout(r, 150))) if (await ev(expr)) return true;
  return false;
};
await send('Runtime.enable');
await send('Page.enable');
// 每次打开都从默认状态起步；T 是页面里的操作手（照面板上的控件去点）
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  try { localStorage.removeItem('maobizi.v2'); } catch (e) {}
  window.T = {
    q: s => document.querySelector(s),
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    seg(sel, v) { this.q(sel + ' button[data-v="' + v + '"]').click(); },
    sample(id) { const el = this.q('#selSample'); el.value = id; el.dispatchEvent(new Event('change')); },
    click(s) { this.q(s).click(); },
    ready() { return !!window.__maobizi && !document.getElementById('loader') && !!document.querySelector('#selSample optgroup'); },
    quiet() { return !document.getElementById('toast').classList.contains('show') && !document.getElementById('loader'); },
    /** 关掉纸纹与墨粒：只影响截图的细颗粒，版面与字形不变 */
    plain() {
      const paint = BrushEngine.Scene.prototype.paint;
      BrushEngine.Scene.prototype.paint = function (ctx, W, H, opt) {
        const th = this.theme;
        this.theme = Object.assign({}, th, { paperGrain: 0, inkGrain: 0 });
        try { return paint.call(this, ctx, W, H, opt); } finally { this.theme = th; }
      };
    }
  };` });

// 场景：w、h 是浏览器窗口的大小；steps 在页面里执行（照面板控件操作）
const SHOTS = [
  { name: 'ui-compose', w: 1366, h: 800, steps: "T.click('#styleList .style[data-id=\"103\"]'); T.sample('dengguanquelou');" },
  { name: 'ui-a4', w: 1366, h: 1180, steps: "T.sample('zuiwengtingji'); T.seg('#segPaper', 'a4l'); T.seg('#segGridC', 'rule');" },
  // 手写那张窗口拉高一些，面板里「手写」一段才露得全
  { name: 'ui-write', w: 1366, h: 1130, steps: "T.click('#modes button[data-mode=\\'write\\']'); T.click('#btnSample');" }
];
const made = [];
for (const sc of SHOTS) {
  errors = [];
  await send('Emulation.setDeviceMetricsOverride', { width: sc.w, height: sc.h, deviceScaleFactor: 2, mobile: false });
  await send('Page.navigate', { url: base + '&t=' + Date.now() });
  if (!(await until('window.T && T.ready()'))) { console.error(`✗ ${sc.name}：页面没有加载完`); made.push(false); continue; }
  await ev(`(async () => { T.plain(); ${sc.steps}; await T.sleep(2200); window.__maobizi.flush(); await T.sleep(300); })()`);
  if (!(await until('T.quiet()', 10000))) console.error(`提醒：${sc.name} 截图时提示条还没有隐去`);
  const info = await ev('(() => { const m = window.__maobizi, b = m.getBook(); return { mode: m.state.mode, pages: b.pages.length, style: m.state.styleId }; })()');
  const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: sc.w, height: sc.h, scale: 1 } });
  const file = path.join(outDir, `${sc.name}.png`);
  fs.writeFileSync(file, Buffer.from(shot.result.data, 'base64'));
  const ok = errors.length === 0;
  made.push(ok);
  console.log(`${ok ? '✓' : '✗'} ${sc.name}.png：${sc.w} × ${sc.h}（2 倍像素），${info.mode === 'write' ? '手写' : '成篇 ' + info.pages + ' 页'}，${(fs.statSync(file).size / 1024).toFixed(0)} KB${errors.length ? '  报错：' + errors[0].slice(0, 200) : ''}`);
}
shutdown(made.every(Boolean) ? 0 : 1);
