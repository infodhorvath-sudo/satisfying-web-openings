// Renders the hero and diagrams from cards.html, and screenshots the case-study pages.
// Usage: node render-cards.js <p1.png> <p2.png> <p3.png>   (phone frames for the hero)
const puppeteer = require('puppeteer-core');
const path = require('path');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.resolve(__dirname, '..');
const IMG = path.join(ROOT, 'docs/images');
const wait = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const [p1, p2, p3] = process.argv.slice(2).map(f => 'file://' + path.resolve(f));
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 2 });
  for (const card of ['hero', 'anatomy', 'devices']) {
    const u = new URL('file://' + path.join(__dirname, 'cards.html'));
    u.searchParams.set('card', card); if (p1) { u.searchParams.set('p1', p1); u.searchParams.set('p2', p2); u.searchParams.set('p3', p3); }
    await p.goto(u.href, { waitUntil: 'networkidle0' }); await p.evaluate(() => document.fonts.ready); await wait(200);
    const el = await p.$('#' + card); await el.screenshot({ path: path.join(IMG, card + '.png') });
    console.log('card', card);
  }
  // the case-study research page, top of it, wide
  const q = await b.newPage(); await q.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
  await q.goto('file://' + path.join(ROOT, 'examples/mainmast/index.html'), { waitUntil: 'networkidle0' }); await wait(2500);
  await q.screenshot({ path: path.join(IMG, 'case-study-research-page.png') });
  // the brand book's motion section, if available locally (not part of the repo)
  const bb = process.env.BRANDBOOK;
  if (bb) {
    await q.goto('file://' + bb, { waitUntil: 'networkidle0' }); await wait(800);
    await q.screenshot({ path: path.join(IMG, 'case-study-brand-book.png') });
  }
  await b.close();
})();
