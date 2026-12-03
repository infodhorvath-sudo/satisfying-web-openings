// Records each opening as frames (Chrome screencast) while a scripted "finger" performs the act.
// Output: frames/<name>/NNNN.png + frames/<name>/list.txt (ffmpeg concat with real durations).
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(__dirname, 'frames');
const W = 390, H = 640;
const wait = ms => new Promise(r => setTimeout(r, ms));

const FINGER = `(() => {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(17,17,17,.16);border:2px solid rgba(17,17,17,.35);pointer-events:none;z-index:2147483647;opacity:0;transition:transform .12s ease,opacity .2s ease';
  document.documentElement.appendChild(d);
  addEventListener('pointermove', e => { d.style.opacity = 1; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; }, true);
  addEventListener('pointerdown', e => { d.style.opacity = 1; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; d.style.transform = 'scale(.72)'; }, true);
  addEventListener('pointerup', () => { d.style.transform = 'none'; setTimeout(() => d.style.opacity = 0, 350); }, true);
})()`;

async function glide(m, a, b, ms, steps = 18) {
  for (let i = 1; i <= steps; i++) { const p = i / steps; await m.move(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p); await wait(ms / steps); }
}

const SHOTS = {
  'o1-landing': { url: 'examples/mainmast/demo.html?embed=1&o=1', len: 4300, act: async () => {} },
  'o2-press': { url: 'examples/mainmast/demo.html?embed=1&o=2', len: 5600, act: async (p, m) => {
    await wait(1300); const c = await p.evaluate(() => { const r = document.querySelector('#intro .disc').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await glide(m, { x: c.x + 70, y: c.y + 150 }, c, 300); await wait(120); await m.down(); await wait(520); await m.up(); } },
  'o3-run': { url: 'examples/mainmast/demo.html?embed=1&o=3', len: 5600, act: async (p, m) => {
    await wait(1300); const r = await p.evaluate(() => { const b = document.getElementById('big').getBoundingClientRect(); return { l: b.left, r: b.right, y: b.top + b.height * .72 }; });
    await glide(m, { x: r.l - 30, y: r.y + 60 }, { x: r.l - 12, y: r.y }, 250, 8); await glide(m, { x: r.l - 12, y: r.y }, { x: r.r + 12, y: r.y }, 900, 40); } },
  'o4-pull': { url: 'examples/mainmast/demo.html?embed=1&o=4', len: 5600, act: async (p, m) => {
    await wait(1400); const s = { x: W * .62, y: H * .42 };
    await glide(m, { x: s.x + 40, y: s.y + 120 }, s, 250, 8); await m.down(); await glide(m, s, { x: s.x - 120, y: s.y + 190 }, 700, 30); await wait(150); await m.up(); } },
  'o5-switch': { url: 'examples/mainmast/demo.html?embed=1&o=5', len: 4800, act: async (p, m) => {
    await wait(1300); const c = await p.evaluate(() => { const r = document.querySelector('#intro .sw').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await glide(m, { x: c.x + 60, y: c.y + 120 }, c, 300); await wait(100); await m.down(); await wait(90); await m.up(); } },
  'starter': { url: 'examples/starter/index.html?opening=1', len: 5200, act: async (p, m) => {
    await wait(1100); const c = { x: W / 2, y: H * .46 };
    await glide(m, { x: c.x + 70, y: c.y + 150 }, c, 300); await wait(120); await m.down(); await wait(500); await m.up(); } }
};

(async () => {
  const only = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  for (const [name, s] of Object.entries(SHOTS)) {
    if (only.length && !only.includes(name)) continue;
    const dir = path.join(OUT, name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const p = await b.newPage(); await p.setViewport({ width: W, height: H, deviceScaleFactor: 2 });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.evaluateOnNewDocument(`addEventListener('DOMContentLoaded', () => ${FINGER})`);
    const cdp = await p.createCDPSession();
    const frames = [];
    cdp.on('Page.screencastFrame', f => { frames.push({ t: f.metadata.timestamp, data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await p.goto('file://' + path.join(ROOT, s.url), { waitUntil: 'load' });
    await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1, maxWidth: W * 2, maxHeight: H * 2 });
    const t0 = Date.now();
    await s.act(p, p.mouse);
    await wait(Math.max(0, s.len - (Date.now() - t0)));
    await cdp.send('Page.stopScreencast');
    let list = '';
    frames.forEach((f, i) => {
      const fn = String(i).padStart(4, '0') + '.png';
      fs.writeFileSync(path.join(dir, fn), Buffer.from(f.data, 'base64'));
      const d = i < frames.length - 1 ? Math.max(0.02, frames[i + 1].t - f.t) : 1.2;
      list += `file '${fn}'\nduration ${d.toFixed(3)}\n`;
    });
    list += `file '${String(frames.length - 1).padStart(4, '0')}.png'\n`;
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    console.log(name, frames.length, 'frames', errs.length ? 'ERRORS ' + errs : 'no errors');
    await p.close();
  }
  await b.close();
})();
