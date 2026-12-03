// Loads the sound board, presses every pad (errors, overflow) and measures every sound offline.
// Prints a markdown table. Usage: node test-sounds.js
const puppeteer = require('puppeteer-core');
const path = require('path');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = 'file://' + path.resolve(__dirname, '../examples/sounds/index.html');

(async () => {
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  for (const w of [390, 1280]) {
    const p = await b.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.setViewport({ width: w, height: 844 }); await p.goto(url, { waitUntil: 'load' });
    const pads = await p.$$('.pad');
    for (const pad of pads) { await pad.click(); }
    await new Promise(r => setTimeout(r, 900));
    const st = await p.evaluate(() => ({ sets: document.querySelectorAll('.set').length, pads: document.querySelectorAll('.pad').length, overflow: document.documentElement.scrollWidth - innerWidth }));
    console.log(w, JSON.stringify(st), 'errors:', errs);
    if (w === 1280) {
      await p.screenshot({ path: path.resolve(__dirname, '../docs/images/sound-board.png'), clip: { x: 0, y: 0, width: 1280, height: 800 } });
      const rows = await p.evaluate(async () => {
        const S = window.SatisfyingSounds, out = [];
        for (const set of S.sets) for (const n of set.sounds) {
          if (n === 'page' && set.key !== 'glide') continue;
          const variants = set.key === 'wood' ? [['computer', false], ['phone', true]] : [['', false]];
          for (const [lab, ph] of variants) { const m = await S.measure(n, set.key, { phone: ph }); out.push([set.name + (lab ? ' (' + lab + ')' : ''), n, m.ms, m.peak, m.clips]); }
        }
        return out;
      });
      console.log('| Set | Sound | Length (ms) | Peak | Clips |\n|---|---|---|---|---|');
      rows.forEach(r => console.log('| ' + r.join(' | ') + ' |'));
    }
    await p.close();
  }
  await b.close();
})();
