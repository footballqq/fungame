/**
 * print-check.mjs — A4 分页与打印的实跑校验（无头浏览器）
 *
 * 依次载入几篇示例（绝句、律诗、词、长诗、古文），照面板上的真实操作切换纸张、字径、格线、
 * 横竖排、标点、底色，点「打印」把版排出来，再走打印通道生成 PDF，核对：
 *   · 页数、每页画布尺寸与面板上的页数提示是否一致，PDF 的页数、纸张是否为 A4；
 *   · 分页后字序不乱、不丢字（逐页连起来与原文逐字相同，显示着的标点也在其内），没有字落在格子之外，
 *     格线不出版心，字、落款、钤印不出纸（竖排、横排都查）；
 *   · 行首不出现收尾标点、行尾不出现开引号开括号（禁则），落款钤印只落在末页；
 *   · 标点按设置取舍：「自动」时长文全显示、短诗收起句读，「显示」「不显示」各如其名；
 *   · 导出与打印的底色：默认纯白，选「同纸面」则与屏幕纸色一致（宣纸、夜墨各查）；
 *   · 页码、书眉按规则出现；全程无脚本报错；
 *   · 「存图」「矢量」逐页导出的文件数、文件名、内容（导出被截住核对，不真的存盘）；
 *   · 「PDF」直接存出的文件：页数、每页是不是 A4、交叉索引表指得对不对（同样截住核对）；
 *     再挑几篇走一遍真下载，文件落盘后用 qpdf / pdfinfo / pdftoppm 复核并渲染成图
 *     （本机没装这几样就只记录跳过）；
 *   · 「飞白」开满时墨内确有露白（擦痕要以纸色画出来才看得见）。
 * 另把系统缩放设成 200% 各跑一遍，核对纸面四角都是纸色（高分屏上底图是否铺满）。
 * 每页存一张小图，关键几篇存 PDF，供人眼复看。
 *
 * 用法：node src/tools/print-check.mjs
 * 产物：logs/print-check.json（逐项结果）
 *       logs/print-check/<名称>-<页序>.png（每页小图）
 *       logs/print-check/<名称>.pdf（打印通道实际生成的 PDF）
 *       logs/print-check/<名称>-pdf-<页序>.png（「PDF」存出的文件渲染成的图）
 * 需要本机装有 Chrome 或 Edge。自带的静态服务只监听 127.0.0.1 的临时端口，跑完即关；
 * 浏览器用独立的临时配置目录，不碰日常用的那份，跑完即删。
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, '..');                      // src/
const outDir = path.resolve(web, '..', 'logs', 'print-check');
fs.mkdirSync(outDir, { recursive: true });

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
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
if (!browser) { console.error('没有找到 Chrome 或 Edge，无法跑打印校验。'); server.close(); process.exit(2); }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'maobizi-print-'));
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
let seq = 0; const waiting = new Map(), errors = [], dlEvents = [];
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); }
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  else if (m.method === 'Browser.downloadWillBegin' || m.method === 'Browser.downloadProgress') dlEvents.push(Object.assign({ method: m.method }, m.params));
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
// 每次打开都从默认状态起步；T 是页面里的操作手（照面板上的控件去点、去填）
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  try { localStorage.removeItem('maobizi.v2'); } catch (e) {}
  window.T = {
    q: s => document.querySelector(s),
    sleep: ms => new Promise(r => setTimeout(r, ms)),
    seg(sel, v) { this.q(sel + ' button[data-v="' + v + '"]').click(); },
    input(sel, v) { const el = this.q(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); },
    sample(id) { const el = this.q('#selSample'); el.value = id; el.dispatchEvent(new Event('change')); },
    click(s) { this.q(s).click(); },
    ready() { return !!window.__maobizi && !document.getElementById('loader') && !!document.querySelector('#selSample optgroup'); },
    metrics() {
      const m = window.__maobizi, b = m.getBook(), pages = b.pages, o = m.state.compose;
      const PUNCT = '，。、；：,.;:？！“”‘’（）《》〈〉【】「」『』…—·・!?()[]', HIDE = '，。、；：,.;:？！?!';
      const chars = s => [...s].filter(ch => ch !== '　' && !/\\s/.test(ch) && !PUNCT.includes(ch));
      const pm = m.punctMode(), shown = ch => PUNCT.includes(ch) && (pm === 'on' || (pm === 'poem' && !HIDE.includes(ch)));
      const want = chars(m.state.text).join('');
      const cells = pages.map(p => (p.main ? p.main.cells : [])).flat();
      const got = cells.filter(c => c.tok.kind === 'char').map(c => c.tok.ch).join(''), gotAll = cells.filter(c => c.tok.kind !== 'blank').map(c => c.tok.ch).join('');
      const wantAll = [...m.state.text].filter(ch => ch !== '　' && !/\\s/.test(ch) && (!PUNCT.includes(ch) || shown(ch))).join('');
      const g = pages.length > 1 && pages[0].grids[0], lat = g ? { x: g.x, y: g.y, w: g.cell * g.cols, h: g.cell * g.rows } : null;
      const NS = '，。、；：,.;:？！?!…·”’）)》〉】」』', NE = '“‘（(《〈【「『';
      let outside = 0, badStart = 0, badEnd = 0, markCount = 0;
      const lens = [], ends = new Map();
      for (const p of pages) {
        const seen = new Set();
        for (const c of (p.main ? p.main.cells : [])) {
          if (c.tok.kind === 'mark' || c.tok.kind === 'cellp') markCount++;
          if (c.tok.kind !== 'blank') { if (!seen.has(c.line)) { seen.add(c.line); if (NS.includes(c.tok.ch)) badStart++; } ends.set(c.line, c.tok.ch); }
          if (lat && c.tok.kind !== 'blank' && (c.cx < lat.x - 1 || c.cx > lat.x + lat.w + 1 || c.cy < lat.y - 1 || c.cy > lat.y + lat.h + 1)) outside++;
        }
        for (const ch of ends.values()) if (NE.includes(ch)) badEnd++;
        ends.clear();
        for (const l of (p.main ? p.main.lines : [])) lens.push(l.len);
        if (pages.length > 1 && p !== pages[pages.length - 1]) lens.push('|');
      }
      const marksWant = [...m.state.text].filter(shown).length;
      // 书眉应有的文字：首行是题目（短短一行，没有句读、没有空格）且全文不止一段；否则各页都不该有
      const lines = m.state.text.split(String.fromCharCode(10)).map(s => s.trim()), t0 = lines[0] || '', tc = [...t0];
      const headWant = lines.filter(s => chars(s).length).length > 1 && tc.length >= 2 && tc.length <= 16 && !tc.some(ch => '，。、；：,.;:　'.includes(ch)) ? t0 : null;
      // 单页成幅：整幅（正文、落款、钤印）的重心应在版心正中
      let centre = null, centreOk = true;
      if (pages.length === 1 && pages[0].main) {
        const R = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }, g = o.gap, take = (x, y, X, Y) => { R.x0 = Math.min(R.x0, x); R.y0 = Math.min(R.y0, y); R.x1 = Math.max(R.x1, X); R.y1 = Math.max(R.y1, Y); };
        for (const p of pages) for (const blk of [p.main, p.sign]) if (blk) for (const l of blk.lines) take(l.x, l.y, l.x + (o.vertical ? l.size : l.len * l.size * (1 + g) - l.size * g), l.y + (o.vertical ? l.len * l.size * (1 + g) - l.size * g : l.size));
        const sl = pages[0].sealRect; if (sl) take(sl.x, sl.y, sl.x + sl.size, sl.y + sl.size);
        centre = [(R.x0 + R.x1) / 2, (R.y0 + R.y1) / 2];
        const want = [b.page.w / 2, b.page.h / 2 + 7.56];
        centreOk = Math.abs(centre[0] - want[0]) < b.page.w * 0.02 && Math.abs(centre[1] - want[1]) < b.page.h * 0.02;
      }
      // 版面要落在纸内：整页格子不越出版心（上 26、下 22、左右 20 毫米），整幅排满时字与钤印不出版心，
      // 逐行（列）的字框只许多出半个字距；任何东西都不出纸
      const MM = 96 / 25.4, PW = b.page.w, PH = b.page.h, gg = o.gap, side = 20 * MM, top = 26 * MM, bot = 22 * MM;
      let gridOut = 0, offPage = 0, outBox = 0;
      const within = (x, y, X, Y, m) => x >= side - m && y >= top - m && X <= PW - side + m && Y <= PH - bot + m;
      const inPage = (x, y, X, Y) => x >= -0.5 && y >= -0.5 && X <= PW + 0.5 && Y <= PH + 0.5;
      for (const p of pages) {
        for (const e of p.grids) if (!within(e.x, e.y, e.x + e.cell * e.cols, e.y + e.cell * e.rows, e.cols > 1 && e.rows > 1 ? 0.5 : e.cell * gg / (2 * (1 + gg)) + 0.5)) gridOut++;
        for (const blk of [p.main, p.sign]) if (blk) for (const l of blk.lines) {
          const R = [l.x, l.y, l.x + (o.vertical ? l.size : l.len * l.size * (1 + gg) - l.size * gg), l.y + (o.vertical ? l.len * l.size * (1 + gg) - l.size * gg : l.size)];
          if (!within(R[0], R[1], R[2], R[3], 0.5)) outBox++;
          if (!inPage(R[0], R[1], R[2], R[3])) offPage++;
        }
        if (p.sealRect) { const s = p.sealRect; if (!within(s.x, s.y, s.x + s.size, s.y + s.size, 0.5)) outBox++; if (!inPage(s.x, s.y, s.x + s.size, s.y + s.size)) offPage++; }
      }
      // 飞白：粗横画开满飞白，墨内应有像素被擦成纸色（擦痕曾误用墨色画出，画布上看不出效果）。
      // 擦痕自笔长 35% 之后才起，所以只量笔画后半段。亮带 = 红通道在 100–232 之间的像素（墨 33，纸 247）。
      // 读数取比值：（开飞白的亮带 − 不开飞白的亮带）÷ 不开飞白的墨像素。像素数跟笔画粗细走：手写基准宽 0.10 时
      // 完整擦痕是 7020，调细到 0.06 之后只剩 5006，原先「大于 5000」的判据就成了擦着线过。比值在基准宽 0.045–0.10
      // 之间都稳：擦痕完整 0.17–0.22；擦痕只剩每道收笔前的一段（数组别名那次的毛病，把旧函数留着能量出来）0.05–0.08；
      // 擦痕画成墨色是 0。阈值取 0.11。亮带要减掉不开飞白的底数：笔画变细后，上下两条抗锯齿的边落进了量测窗口。
      let dryRatio = 0, dryLit = [0, 0, 0];     // 不开飞白的亮带、开飞白的亮带、不开飞白的墨像素
      {
        const BE = window.BrushEngine, th = { paper: '#f7f1e3', ink: '#211c17', paperGrain: 0.05, inkGrain: 0.11 };
        const sample = (s, withDry) => {
          const sc = new BE.Scene(th), prm = BE.norm({ kasure: 100, futosa: 40, kuzushi: 0, fudemmyaku: 0 });
          const st = BE.handStroke([{ x: 30, y: 60, t: 0, p: 0.5 }, { x: 370, y: 60, t: 300, p: 0.5 }], prm, 300, 1000 + s, false);
          sc.addStroke(st, prm);
          if (withDry) for (const d of BE.dryTrails(st, 1, 300, BE.mulberry32(77 + s))) sc.addDry(d.pts, d.w, d.a);
          const c = document.createElement('canvas'); c.width = 400; c.height = 120;
          sc.paint(c.getContext('2d'), 400, 120, { dpr: 1 });
          const img = c.getContext('2d').getImageData(150, 42, 220, 36).data, o = { lit: 0, ink: 0 };
          for (let i = 0; i < img.length; i += 4) { if (img[i] > 100 && img[i] < 232) o.lit++; else if (img[i] <= 100) o.ink++; }
          return o;
        };
        for (let s = 0; s < 4; s++) {
          const a = sample(s, false), b = sample(s, true);
          dryLit[0] += a.lit; dryLit[1] += b.lit; dryLit[2] += a.ink;
        }
        dryRatio = dryLit[2] ? (dryLit[1] - dryLit[0]) / dryLit[2] : 0;
      }
      // 标点落墨：句读曾字体底上被 solo 绘制分支的 beginPath 清掉（格在、墨无），量标点格心处的墨像素防回归
      let markInkOk = true;
      if (pages.length && pages[0].main && o.theme !== 'ye' && o.paper !== 'fit') {
        const canvases = [...document.querySelectorAll('#printRoot canvas')];
        const at = o.vertical ? [0.17, -0.08] : [-0.06, 0.20];
        for (let pi = 0; pi < pages.length && markInkOk; pi++) {
          const pcx = canvases[pi];
          if (!pcx) break;
          const k = pcx.width / PW, ctx2 = pcx.getContext('2d');
          for (const c of (pages[pi].main.cells || []).filter(c => c.tok.kind === 'mark')) {
            const x = (c.cx + at[0] * c.size) * k, y = (c.cy + at[1] * c.size) * k, r = Math.max(2, c.size * 0.22 * k);
            const img = ctx2.getImageData(Math.max(0, Math.round(x - r)), Math.max(0, Math.round(y - r)), Math.max(1, Math.round(2 * r)), Math.max(1, Math.round(2 * r))).data;
            let ink = 0;
            for (let i = 0; i < img.length; i += 4) if (img[i] <= 150) ink++;
            if (ink < 6) { markInkOk = false; break; }
          }
        }
      }
      const pc = document.querySelector('#printRoot canvas');
      return {
        mode: m.state.mode, paper: o.paper, vertical: o.vertical, grid: o.grid, pitch: b.pitchKey, auto: b.auto, per: b.per, cols: b.cols, punct: pm, out: m.state.out, theme: m.state.theme,
        pages: pages.length, natural: !!b.natural, landscape: !!b.landscape, note: document.getElementById('pageNote').textContent,
        textOk: got === want, chars: want.length, punctOk: gotAll === wantAll, marksOk: markCount === marksWant,
        outside, badStart, badEnd, lens, centre, centreOk, gridOut, outBox, offPage,
        pageNos: pages.map(p => p.pageNo && p.pageNo.n), heads: pages.map(p => p.head), headWant,
        signOn: pages.map(p => !!p.sign), seals: pages.map(p => !!p.sealRect),
        missing: document.getElementById('missing').textContent,
        printPages: document.querySelectorAll('#printRoot .pg').length, printSize: pc ? [pc.width, pc.height] : null,
        printCorner: pc ? [...pc.getContext('2d').getImageData(2, 2, 1, 1).data] : null,
        rule: document.getElementById('pageRule').textContent, ready: document.documentElement.dataset.printReady === '1',
        marks: [markCount, marksWant], markInkOk, dryRatio, dryLit,
        printOk: m.state.mode === 'compose' ? !!pc && Math.abs(pc.width - Math.round(b.page.w * 3)) <= 1 && Math.abs(pc.height - Math.round(b.page.h * 3)) <= 1
                                          : !!pc && Math.max(pc.width, pc.height) === Math.round(1122.52 * 3) && Math.min(pc.width, pc.height) === Math.round(793.7 * 3)
      };
    },
    grab() {                        // 截住导出：记下文件名与内容，不真的存盘
      window.__dl = [];
      HTMLAnchorElement.prototype.click = function () { const rec = { name: this.download }; window.__dl.push(rec); fetch(this.href).then(r => r.blob()).then(b => { rec.blob = b; }); };
    },
    async grabbed() {
      await this.sleep(1200);
      delete HTMLAnchorElement.prototype.click;
      const out = [];
      for (const r of window.__dl) {
        const buf = new Uint8Array(await r.blob.arrayBuffer()), o = { name: r.name, bytes: buf.length };
        if (buf[0] === 0x89 && buf[1] === 0x50) {                  // PNG：尺寸、四角纸色、有墨
          const url = URL.createObjectURL(r.blob), img = new Image();
          await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
          const c = document.createElement('canvas'), k = 300 / Math.max(img.width, img.height);
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
          const d = g.getImageData(0, 0, c.width, c.height).data;
          let dark = 0;
          for (let i = 0; i < d.length; i += 16) if (d[i] < 110 && d[i + 1] < 110 && d[i + 2] < 110) dark++;
          o.png = [img.width, img.height]; o.ink = dark / (d.length / 16);
          o.corners = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]].map(([x, y]) => [...g.getImageData(x, y, 1, 1).data]);
          URL.revokeObjectURL(url);
        } else if (buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46) {   // PDF：页数、每页纸张、交叉索引表、文件尾
          const t = new TextDecoder('latin1').decode(buf), at = +(/startxref\\n(\\d+)\\n%%EOF\\s*$/.exec(t) || [])[1];
          const box = /MediaBox \\[0 0 ([\\d.]+) ([\\d.]+)\\]/.exec(t);
          const rows = at ? t.slice(at).split('\\n') : [], cnt = rows.length > 1 ? +rows[1].split(' ')[1] : 0;
          let xrefOk = cnt > 0 && rows.length >= cnt + 3;      // 「xref」「0 N」两行之后是第 0 项（空位）
          for (let i = 1; i < cnt && xrefOk; i++) {              // 每一项都应指到「序号 0 obj」
            const m = /^(\\d{10}) 00000 n $/.exec(rows[2 + i]);
            xrefOk = !!m && t.slice(+m[1], +m[1] + 20).startsWith(i + ' 0 obj');
          }
          o.pdf = {
            pages: (t.match(/\\/Type\\s*\\/Page(?![a-zA-Z])/g) || []).length, count: +(/\\/Count (\\d+)/.exec(t) || [])[1],
            images: (t.match(/\\/Subtype \\/Image /g) || []).length, boxes: [...new Set([...t.matchAll(/MediaBox \\[0 0 ([\\d.]+) ([\\d.]+)\\]/g)].map(x => x[1] + '×' + x[2]))],
            size: box ? [+box[1], +box[2]] : null, xrefOk, eof: t.trimEnd().endsWith('%%EOF')
          };
        } else {                                                    // SVG：能解析、纸面尺寸对、有墨
          const x = new DOMParser().parseFromString(new TextDecoder().decode(buf), 'image/svg+xml');
          o.svg = [parseFloat(x.documentElement.getAttribute('width')), parseFloat(x.documentElement.getAttribute('height'))];
          o.bad = !!x.querySelector('parsererror');
          o.inkPaths = [...x.querySelectorAll('g')].filter(g => ['#211c17', '#e9dfc6'].includes((g.getAttribute('fill') || '').toLowerCase())).reduce((a, g) => a + g.querySelectorAll('polygon').length, 0);
        }
        out.push(o);
      }
      return out;
    },
    pixels() {                     // 纸面四角与中心的像素（应是纸色）、画布与纸面尺寸
      const s = window.__maobizi.sheets()[0], c = s.canvas, g = c.getContext('2d');
      const at = (x, y) => [...g.getImageData(x, y, 1, 1).data];
      return { tl: at(2, 2), tr: at(c.width - 3, 2), bl: at(2, c.height - 3), br: at(c.width - 3, c.height - 3), c: at(c.width >> 1, c.height >> 1), canvas: [c.width, c.height], sheet: [s.W, s.H, +s.k.toFixed(3)], kb: s.kb };
    }
  };` });

// 场景：steps 在页面里执行（照面板控件操作）；expect 为应有的页数；pdf 为真则走打印通道出 PDF；
//       pdfExport 核对「PDF」存出的文件结构，dl 再走一遍真下载并用外部工具复核；
//       punct 核对「自动」实际取到哪一档；out 为导出底色（缺省是默认的白纸）
const SC = [
  { name: 'dengguanque-lou-a4', pdf: true, shot: true, expect: 1, punct: 'poem', steps: "T.sample('dengguanquelou'); T.seg('#segPaper', 'a4p');" },
  { name: 'xingcao-a4', pdf: true, shot: true, expect: 1, punct: 'poem', steps: "T.sample('dengguanquelou'); T.seg('#segBase', 'xing'); await T.sleep(2500); T.seg('#segPaper', 'a4p');" },
  { name: 'caoshu-fit', shot: true, expect: 1, punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segBase', 'cao'); await T.sleep(2500);" },
  { name: 'jingyesi-kong-luokuan', shot: true, expect: 1, punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4p'); T.input('#signInput', '');" },
  { name: 'dingfengbo-fang', pdf: true, shot: true, expect: 1, punct: 'on', steps: "T.sample('dingfengbo'); T.seg('#segGridC', 'fang');" },
  { name: 'dengguanque-lou-da-mi', pdf: true, shot: true, expect: 1, punct: 'poem', steps: "T.sample('dengguanquelou'); T.seg('#segPaper', 'a4p'); T.seg('#segPitch', 'l'); T.seg('#segGridC', 'mi');" },
  { name: 'niannujiao-da-rule', pdf: true, shot: true, expect: 2, punct: 'on', steps: "T.sample('niannujiao'); T.seg('#segPaper', 'a4p'); T.seg('#segPitch', 'l'); T.seg('#segGridC', 'rule');" },
  { name: 'jingyesi-heng-a4', pdf: true, pdfExport: true, dl: true, natural: true, expect: 1, punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4l');" },
  { name: 'zuiweng-tingji-rule', pdf: true, shot: true, exports: true, pdfExport: true, dl: true, expect: 3, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segGridC', 'rule');" },
  { name: 'zuiweng-tingji-heng', pdf: true, expect: 3, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segPaper', 'a4l'); T.seg('#segGridC', 'fang');" },
  { name: 'jingyesi-hengpai', pdf: true, shot: true, expect: 1, natural: true, punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segDir', '0');" },
  { name: 'zuiweng-tingji-hengpai', pdf: true, shot: true, expect: 3, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segDir', '0');" },
  { name: 'zuiweng-tingji-hengpai-a4l', pdf: true, shot: true, expect: 5, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segDir', '0'); T.seg('#segPaper', 'a4l'); T.seg('#segPitch', 'l'); T.seg('#segGridC', 'rule');" },
  { name: 'zuiweng-tingji-da-mi', expect: 4, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segPitch', 'l'); T.seg('#segGridC', 'mi');" },
  { name: 'zuiweng-tingji-texiao', shot: true, expect: 2, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segPitch', 'xs');" },
  { name: 'zuiweng-tingji-xiao', pdf: true, shot: true, expect: 2, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segPitch', 's'); T.seg('#segGridC', 'fang');" },
  { name: 'dengguanque-lou-da-gap', pdf: true, shot: true, expect: 1, punct: 'poem', steps: "T.sample('dengguanquelou'); T.seg('#segPaper', 'a4p'); T.seg('#segPitch', 'l'); T.input('#composeSliders .slider[data-key=gap] input', '0.8');" },
  { name: 'dengguanque-fit-print', pdf: true, shot: true, exports: true, pdfExport: true, expect: 1, punct: 'poem', steps: "T.sample('dengguanquelou');" },
  // 标点三态：短诗「自动」收起句读、一句一行；选「显示」则标点各占一格；选「不显示」长文也收起
  { name: 'biaodian-shi-on', pdf: true, shot: true, expect: 1, punct: 'on', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4p'); T.seg('#segPunct', 'on');" },
  { name: 'biaodian-shi-off', shot: true, expect: 1, punct: 'off', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4p'); T.seg('#segPunct', 'off');" },
  { name: 'biaodian-lvshi-auto', pdf: true, shot: true, expect: 1, punct: 'poem', steps: "T.sample('denggao'); T.seg('#segPaper', 'a4p');" },
  { name: 'biaodian-ci-auto', pdf: true, shot: true, expect: 1, punct: 'on', steps: "T.sample('shuidiaogetou'); T.seg('#segPaper', 'a4p');" },
  { name: 'biaodian-wen-off', shot: true, expect: 2, punct: 'off', steps: "T.sample('zuiwengtingji'); T.seg('#segPunct', 'off');" },
  // 新增的示例：古文、长诗
  { name: 'yueyanglouji-rule', pdf: true, shot: true, exports: true, pdfExport: true, dl: true, expect: 3, punct: 'on', steps: "T.sample('yueyanglouji'); T.seg('#segGridC', 'rule');" },
  { name: 'chushibiao-heng', pdf: true, shot: true, expect: 3, punct: 'on', steps: "T.sample('chushibiao'); T.seg('#segPaper', 'a4l');" },
  { name: 'changhenge-xiao', shot: true, expect: 4, punct: 'on', steps: "T.sample('changhenge'); T.seg('#segPitch', 's');" },
  { name: 'taohuayuanji-yinhao', shot: true, expect: 2, punct: 'on', steps: "T.sample('taohuayuanji');" },
  { name: 'xingcao-wen-biaodian', shot: true, expect: 3, punct: 'on', steps: "T.sample('yueyanglouji'); T.seg('#segBase', 'xing'); await T.sleep(3000);" },
  // 导出底色：默认白纸（夜墨纸上的内容印出来也是白底）；选「同纸面」则宣纸、夜墨各随其纸色
  { name: 'yemo-baizhi-png', exports: true, shot: true, expect: 1, out: 'white', punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4p'); T.seg('#themes', 'ye');" },
  { name: 'xuanzhi-tong-zhimian-png', exports: true, shot: true, expect: 1, out: 'paper', punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4p'); T.seg('#segOut', 'paper');" },
  { name: 'yemo-tong-zhimian-png', exports: true, shot: true, expect: 1, out: 'paper', dark: true, punct: 'poem', steps: "T.sample('jingyesi'); T.seg('#segPaper', 'a4p'); T.seg('#themes', 'ye'); T.seg('#segOut', 'paper');" },
  { name: 'shouye-print', pdf: true, shot: true, expect: 1, exports: true, pdfExport: true, dl: true, steps: "T.click('#modes button[data-mode=\\'write\\']'); T.click('#btnSample');" },
  { name: 'dpr2-a4', dpr: 2, shot: true, expect: 3, punct: 'on', steps: "T.sample('zuiwengtingji'); T.seg('#segGridC', 'fang');" },
  { name: 'dpr2-fit', dpr: 2, shot: true, expect: 1, punct: 'poem', steps: "T.sample('jingyesi');" },
  { name: 'dpr2-shouye', dpr: 2, shot: true, expect: 1, steps: "T.click('#modes button[data-mode=\\'write\\']'); T.click('#btnSample');" }
];

const results = [];
try { for (const sc of SC) {
  errors.length = 0;
  const t0 = Date.now();
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: sc.dpr || 1, mobile: false });
  await send('Page.navigate', { url: base + '&t=' + Date.now() });
  const ok = await until('window.T && T.ready()');
  if (!ok) { results.push({ name: sc.name, pass: false, why: '页面没有加载完', errors: errors.slice() }); console.log(`✗ ${sc.name}：页面没有加载完`); continue; }
  await ev(`(async () => { ${sc.steps}; await T.sleep(500); window.__maobizi.flush(); })()`);
  const info = await ev('T.metrics()');
  const px0 = await ev('(() => { const s = window.__maobizi.sheets()[0]; return s ? [s.W, s.H] : [0, 0]; })()'), px = sc.dpr ? await ev('T.pixels()') : null;
  if (sc.shot) {
    const s = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, `${sc.name}-screen.png`), Buffer.from(s.result.data, 'base64'));
  }
  await ev('(() => { window.__maobizi.printAll(); return document.documentElement.dataset.printReady; })()');
  await new Promise(r => setTimeout(r, 200));
  const after = await ev('T.metrics()');
  const imgs = await ev(`[...document.querySelectorAll('#printRoot canvas')].map(c => {
    const k = 760 / Math.max(c.width, c.height), w = Math.round(c.width * k), h = Math.round(c.height * k);
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h);
    return t.toDataURL('image/png'); })`);
  imgs.forEach((u, i) => fs.writeFileSync(path.join(outDir, `${sc.name}-p${i + 1}.png`), Buffer.from(u.split(',')[1], 'base64')));
  let pdf = null;
  if (sc.pdf) {
    const r = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true });
    const buf = Buffer.from(r.result.data, 'base64');
    fs.writeFileSync(path.join(outDir, `${sc.name}.pdf`), buf);
    const s = buf.toString('latin1');
    const box = /MediaBox\s*\[\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)\]/.exec(s);
    pdf = { pages: (s.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length, size: box ? [+box[1], +box[2]] : null };
  }
  const wantPrint = sc.name === 'shouye-print' || sc.name.startsWith('dpr2-shouye') ? 1 : info.pages;
  // 导出与打印应有的底色：默认白纸；选了「同纸面」则随屏幕纸色（宣纸米色、夜墨深色）
  const near = (p, c, tol = 3) => !!p && p.slice(0, 3).every((v, i) => Math.abs(v - c[i]) <= tol);
  const outWant = sc.out === 'paper' ? (info.theme === 'ye' ? [28, 24, 18] : [247, 241, 227]) : [255, 255, 255];
  const checks = {
    '页数符合预期': info.pages === wantPrint && (sc.expect == null || info.pages === sc.expect) && (sc.natural == null || info.natural === sc.natural),
    '字序逐字相同': info.textOk,
    '标点按设置取舍': info.marksOk && info.punctOk && (sc.punct == null || info.punct === sc.punct),
    '标点有落墨': info.markInkOk,
    '没有字落在格外': info.outside === 0,
    '版面落在版心内': info.gridOut === 0 && info.outBox === 0 && info.offPage === 0,
    '单页整幅居中': info.centreOk,
    '行首无收尾标点': info.badStart === 0,
    '行尾无开引号括号': info.badEnd === 0,
    '底色符合设置': near(after.printCorner, outWant, 6),
    '落款钤印只在末页': info.signOn.every((v, i) => !v || i === info.pages - 1) && info.seals.every((v, i) => !v || i === info.pages - 1),
    '多页才有页码': info.pageNos.every((v, i) => (info.pages > 1 ? v === i + 1 : v == null)),
    '书眉次页起': info.heads.every((v, i) => (i && info.pages > 1 && info.headWant ? v === info.headWant : v == null)),
    '打印页数一致': after.printPages === wantPrint && after.ready,
    '打印纸为 A4': after.printOk,
    'PDF 页数与纸张': pdf ? pdf.pages === wantPrint && !!pdf.size && (Math.abs(pdf.size[0] - 595) < 2 && Math.abs(pdf.size[1] - 842) < 2 || Math.abs(pdf.size[0] - 842) < 2 && Math.abs(pdf.size[1] - 595) < 2) : true,
    '飞白出效果': info.dryRatio > 0.11,
    '无脚本报错': errors.length === 0
  };
  if (px) {
    const paper = [247, 241, 227], same = p => p && p.slice(0, 3).every((v, i) => Math.abs(v - paper[i]) <= 3);
    checks['高分屏纸面铺满'] = [px.tl, px.tr, px.bl, px.br].every(same);
  }
  let exp = null;
  if (sc.exports) {
    exp = await ev(`(async () => { T.grab(); T.click('#btnPng'); await T.sleep(500); T.click('#btnSvg'); return T.grabbed(); })()`);
    const png = exp.filter(e => e.png), svg = exp.filter(e => e.svg), n = info.pages;
    const num = e => +(e.name.match(/-(\d+)\.(png|svg)$/) || [])[1] || 0;
    checks['导出 PNG 逐页齐全'] = png.length === n && png.every(e => (sc.dark || (e.ink > 0.002 && e.ink < 0.5)) && e.corners.every(c => near(c, outWant, 6)));
    checks['导出 SVG 逐页齐全'] = svg.length === n && svg.every(e => !e.bad && e.inkPaths > (sc.name === 'shouye-print' ? 3 : 20));
    checks['导出文件名规范'] = exp.length === 2 * n && exp.every(e => /^毛笔字·[^\s-]+-\d{8}-\d{4}(-\d+)?\.(png|svg)$/.test(e.name))
      && (n === 1 ? exp.every(e => /^毛笔字·[^\s-]+-\d{8}-\d{4}\.(png|svg)$/.test(e.name)) : png.map(num).join() === [...Array(n).keys()].map(i => i + 1).join() && svg.map(num).join() === [...Array(n).keys()].map(i => i + 1).join());
  }
  let pdfx = null, real = null;
  if (sc.pdfExport) {                        // 「PDF」：排好的各页存成一个多页 A4 文件（截住核对）
    const ex = await ev(`(async () => { T.grab(); await window.__maobizi.exportPDF(); await T.sleep(800); return T.grabbed(); })()`);
    const p = ex.filter(e => e.pdf), d = p[0] && p[0].pdf, land = info.mode === 'compose' ? info.landscape : px0[0] > px0[1], want = land ? [841.89, 595.28] : [595.28, 841.89], n = info.pages;
    checks['导出 PDF 为多页 A4'] = p.length === 1 && d.pages === n && d.count === n && d.images === n && d.xrefOk && d.eof
      && d.boxes.length === 1 && !!d.size && Math.abs(d.size[0] - want[0]) < 0.01 && Math.abs(d.size[1] - want[1]) < 0.01
      && /^毛笔字·[^\s-]+-\d{8}-\d{4}\.pdf$/.test(p[0].name);
    pdfx = p[0] || { missing: ex.map(e => e.name) };
  }
  if (sc.dl) {                                // 真下载（不截住）：文件落盘后交给 qpdf / pdfinfo / pdftoppm 复核
    const dir = path.join(outDir, 'dl');
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    dlEvents.length = 0;
    const set = await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir, eventsEnabled: true });
    if (set.error) real = { error: set.error.message };
    else {
      await ev(`document.getElementById('btnPdf').click()`);
      for (const t1 = Date.now(); Date.now() - t1 < 90000 && !dlEvents.some(e => e.method === 'Browser.downloadProgress' && e.state === 'completed'); await new Promise(r => setTimeout(r, 200)));
      await send('Browser.setDownloadBehavior', { behavior: 'default' });
      const began = dlEvents.find(e => e.method === 'Browser.downloadWillBegin'), prog = dlEvents.filter(e => e.method === 'Browser.downloadProgress').pop();
      const file = fs.readdirSync(dir).find(f => f.toLowerCase().endsWith('.pdf'));
      if (!file) real = { error: '没有收到文件', events: dlEvents.map(e => e.state || e.suggestedFilename) };
      else {
        const full = path.join(dir, file), keep = path.join(outDir, `${sc.name}-export.pdf`);
        fs.rmSync(keep, { force: true }); fs.renameSync(full, keep);
        real = { name: began ? began.suggestedFilename : file, bytes: fs.statSync(keep).size, total: prog ? prog.totalBytes : null };
        const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch { return null; } };   // 没装就记 null
        const q = run('qpdf', ['--check', keep]), pi = run('pdfinfo', [keep]) || '';
        const ps = /Page size:\s+([\d.]+) x ([\d.]+) pts \(([^)]+)\)/.exec(pi);
        real.qpdf = q == null ? null : /No syntax or (stream encoding|warnings) errors/.test(q);
        real.pages = +(/Pages:\s+(\d+)/.exec(pi) || [])[1];
        real.box = ps ? [+ps[1], +ps[2], ps[3]] : null;
        real.title = (/Title:\s+(.+)/.exec(pi) || [])[1];
        const pre = `${sc.name}-pdf`;
        for (const f of fs.readdirSync(outDir)) if (f.startsWith(pre) && f.endsWith('.png')) fs.rmSync(path.join(outDir, f));
        real.rendered = run('pdftoppm', ['-png', '-r', '60', keep, path.join(outDir, pre)]) == null ? 0 : fs.readdirSync(outDir).filter(f => f.startsWith(pre) && f.endsWith('.png')).length;
      }
    }
    checks['PDF 真下载可用'] = !!real && !real.error && real.bytes === real.total && real.qpdf !== false && real.qpdf != null && real.pages === info.pages
      && !!real.box && real.box[2] === 'A4' && real.rendered === info.pages;
  }
  const pass = Object.values(checks).every(Boolean);
  results.push({ name: sc.name, dpr: sc.dpr || 1, pass, ms: Date.now() - t0, checks, exports: exp, pdfExport: pdfx, pdfDownload: real, info: Object.assign(after, { px, pdf }), errors: errors.slice() });
  const bad = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
  console.log(`${pass ? '✓' : '✗'} ${sc.name}：${info.pages} 页（字径 ${info.auto ? '自动→' : ''}${info.natural ? '整幅排满' : info.pitch}，每页 ${info.cols} ${info.vertical ? '列' : '行'} × ${info.per} 字；${info.vertical ? '各列' : '各行'}字数 ${info.lens.join(' ')}）${pdf ? `PDF ${pdf.pages} 页 ${pdf.size && pdf.size.join('×')}` : ''}${exp ? `  导出 PNG ${exp.filter(e => e.png).map(e => e.png.join('×')).join(' ')} · SVG ${exp.filter(e => e.svg).map(e => e.svg.map(Math.round).join('×')).join(' ')}` : ''}${pdfx && pdfx.pdf ? `  存 PDF ${pdfx.pdf.pages} 页 ${pdfx.pdf.boxes.join(' ')} ${(pdfx.bytes / 1048576).toFixed(1)} MB` : pdfx ? `  存 PDF 未成 ${JSON.stringify(pdfx)}` : ''}${real ? `  真下载 ${(real.bytes / 1048576).toFixed(2)} MB qpdf=${real.qpdf} pdfinfo=${real.pages} 页 ${real.box && real.box.slice(0, 2).join('×')} 渲染 ${real.rendered} 张${real.error ? ' ' + real.error + ' ' + JSON.stringify(real.events || '') : ''}` : ''}${info.marksOk ? '' : '  标点 ' + info.marks.join('/')}  标点档 ${info.punct}${exp ? '  底色 ' + exp.filter(e => e.png).map(e => e.corners[0].slice(0, 3).join(',')).join(' ') : ''}${bad.length ? '  未过：' + bad.join('、') : ''}${errors.length ? '  报错：' + errors[0].slice(0, 200) : ''}`);
} } catch (e) {
  errors.length && results.push({ name: '中断', pass: false, why: String(e), errors: errors.slice() });
  console.error('校验中断：' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join('\n') : e));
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

fs.writeFileSync(path.resolve(web, '..', 'logs', 'print-check.json'), JSON.stringify(results, null, 1));
const bad = results.filter(r => !r.pass);
console.log(`\n共 ${results.length} 个场景，通过 ${results.length - bad.length} 个。结果见 logs/print-check.json，每页小图与 PDF 在 logs/print-check/`);
process.exit(bad.length ? 1 : 0);
