// Drives the starter at phone and desktop width: real pointer press, checks errors, overflow and the end state.
const puppeteer = require('puppeteer-core');
const path = require('path');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = 'file://' + path.resolve(__dirname, '../examples/starter/index.html');
const out = process.argv[2] || path.resolve(__dirname, 'frames');

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] });
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const p = await b.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.setViewport({ width: w, height: h });
    await p.goto(url, { waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 700));
    await p.screenshot({ path: `${out}/starter-${w}-1-round.png` });
    await p.mouse.move(w / 2, h * 0.46); await p.mouse.down();
    await new Promise(r => setTimeout(r, 300));
    await p.screenshot({ path: `${out}/starter-${w}-2-press.png` });
    await p.mouse.up();
    await new Promise(r => setTimeout(r, 750));
    await p.screenshot({ path: `${out}/starter-${w}-3-open.png` });
    await new Promise(r => setTimeout(r, 2600));
    await p.screenshot({ path: `${out}/starter-${w}-4-page.png` });
    const st = await p.evaluate(() => ({
      overlay: !!document.querySelector('.so'),
      cls: document.documentElement.className,
      overflow: document.documentElement.scrollWidth - innerWidth,
      logoVisible: getComputedStyle(document.querySelector('[data-opening-target]')).visibility
    }));
    // second load in the same session: must not play again
    await p.reload({ waitUntil: 'load' }); await new Promise(r => setTimeout(r, 400));
    const again = await p.evaluate(() => !!document.querySelector('.so'));
    console.log(w, JSON.stringify(st), 'replayed on reload:', again, 'errors:', errs);
    await p.close();
  }
  // untouched: must finish by itself
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844 });
  await p.goto(url + '?opening=1'); await new Promise(r => setTimeout(r, 8000));
  console.log('auto finished:', !(await p.evaluate(() => !!document.querySelector('.so'))));
  // reduced motion: no overlay at all
  const q = await b.newPage(); await q.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await q.goto(url + '?opening=1'); await new Promise(r => setTimeout(r, 500));
  console.log('reduced motion shows page at once:', !(await q.evaluate(() => !!document.querySelector('.so'))));
  await b.close();
})();
