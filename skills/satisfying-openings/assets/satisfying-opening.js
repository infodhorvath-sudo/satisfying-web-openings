/*!
 * satisfying-opening.js: "The press", a page opening the visitor does with one touch.
 * No dependencies, no downloads, about 9 KB. MIT licence.
 *
 * The visitor presses a round with your mark in it. It gives under the finger while a ring fills.
 * On release it pops and opens into your name, an accent flicks in, and the name flies to its place
 * in the navigation. Sound and a tap in the hand answer the touch where the device allows it.
 *
 * Use:
 *   <script>window.SATISFYING_OPENING = { word: 'Acme Studio', accent: '#ff5a1f' };</script>
 *   <script src="satisfying-opening.js" defer></script>
 * Mark the nav logo with data-opening-target and the parts of the first screen that should
 * rise in afterwards with data-opening-in.
 *
 * Built in: plays once per visit (sessionStorage), ?opening=1 forces it, finishes by itself
 * after 4.2 s, Skip link, keyboard (Space/Enter), reduced motion shows the page at once,
 * sound only after the first touch, sound switch saved in localStorage.
 */
(function () {
  'use strict';

  var C = Object.assign({
    word: '',                 // the name that opens; default: the target's text or the page title
    mark: '',                 // what sits in the round; default: the first letter of word
    ink: '#111111',
    accent: '#2E6BFF',
    paper: '#ffffff',
    font: 'inherit',
    weight: 800,
    target: '[data-opening-target]',
    hint: 'Press and hold.',
    skip: 'Skip',
    label: 'Press to open',
    auto: 4200,               // untouched, it presses itself after this many ms
    hold: 560,                // a full press fills the ring in this many ms
    once: true,               // once per visit
    sound: true,
    haptics: true,
    key: 'satisfying-opening'
  }, window.SATISFYING_OPENING || {});

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  function r(n) { return Math.round(n * 100) / 100; }

  /* ---------- sound: made in the browser, soft, short, never before the first touch ---------- */
  var AC = null, out = null;
  var PH = window.matchMedia('(pointer:coarse)').matches;   /* a phone speaker cannot play low notes: there the sounds sit an octave higher, a little louder */
  var soundOn = C.sound && localStorage.getItem(C.key + ':sound') !== 'off';
  function unlock() {
    try {
      if (!AC) {
        var Ctor = window.AudioContext || window.webkitAudioContext; if (!Ctor) return;
        AC = new Ctor(); out = AC.createGain(); out.gain.value = PH ? 1 : 0.7;
        var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5;
        out.connect(lp); lp.connect(AC.destination);
      }
      if (AC.state !== 'running') AC.resume();
    } catch (e) { /* no sound is a valid outcome */ }
  }
  /* touchend matters: on an iPhone the engine only wakes as the finger lifts */
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, unlock, true); });
  function tone(f0, f1, t, dur, vol, sweep) {
    var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (sweep || dur));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, type, freq) {
    var n = Math.ceil(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(out); s.start(t);
  }
  /* the "wood" set. More sets (glide, drop, block, thock, bright) are in satisfying-sounds.js */
  var SND = {
    tick: function (t, f) { f = f || 330; if (PH) { f = Math.min(f * 1.7, 1150); tone(f, f * 0.8, t, 0.07, 0.2); } else { f = Math.min(f, 880); tone(f, f * 0.8, t, 0.075, 0.11); } },
    knock: function (t) { if (PH) { tone(340, 185, t, 0.19, 0.42, 0.1); tone(680, 410, t, 0.08, 0.18); noise(t, 0.035, 0.09, 'lowpass', 950); } else { tone(165, 88, t, 0.2, 0.34, 0.11); tone(330, 200, t, 0.09, 0.12); noise(t, 0.04, 0.05, 'lowpass', 420); } },
    click: function (t) { if (PH) { tone(660, 530, t, 0.05, 0.16); tone(450, 320, t + 0.04, 0.09, 0.22); } else { tone(400, 320, t, 0.05, 0.09); tone(270, 190, t + 0.04, 0.09, 0.14); } }
  };
  /* on an iPhone the engine wakes a moment after the finger lifts: the sound waits for it instead of being dropped */
  function sfx(name, arg) {
    if (!soundOn || !AC) return;
    function go() { try { SND[name](AC.currentTime + 0.002, arg); } catch (e) {} }
    if (AC.state === 'running') go();
    else { try { var p = AC.resume(); if (p && p.then) p.then(function () { if (AC.state === 'running') go(); }, function () {}); } catch (e) {} }
  }
  /* touch in the hand. Android: the vibration motor. iPhone: Safari gives its own small tap when a system switch
     is flipped (iOS 17.4+), so one hidden switch is flipped: once for a light press, twice for a strong one,
     and only as the finger lifts. Felt on an iPhone 17 Pro Max, December 2026; undocumented, so it may change. */
  var lastBuzz = 0, lastStrong = false, fingerDown = false;
  document.addEventListener('pointerdown', function () { fingerDown = true; setTimeout(function () { fingerDown = false; }, 0); }, true);
  function flip() {
    try {
      var l = document.createElement('label'), i = document.createElement('input');
      l.setAttribute('aria-hidden', 'true'); l.style.display = 'none'; i.type = 'checkbox'; i.setAttribute('switch', '');
      l.appendChild(i); document.head.appendChild(l); l.click(); document.head.removeChild(l);
    } catch (e) {}
  }
  function buzz(p) {
    if (!C.haptics) return;
    if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} return; }
    if (fingerDown) return;
    var now = Date.now(), strong = p >= 12;
    if (now - lastBuzz < 70) { if (strong && !lastStrong) { lastStrong = true; setTimeout(flip, 110); } return; }
    lastBuzz = now; lastStrong = strong; flip(); if (strong) setTimeout(flip, 110);
  }
  function setSound(on) { soundOn = !!on; localStorage.setItem(C.key + ':sound', on ? 'on' : 'off'); }

  /* ---------- small helpers other parts of the site can reuse ---------- */
  /* a thing that gives under the finger: sinks at once, pops on release */
  function press(el, down, up) {
    down = down || 0.94; up = up || 1.05;
    if (!navigator.vibrate) el.addEventListener('click', function () { buzz(8); });   /* iPhone: the tap comes as the finger lifts */
    el.addEventListener('pointerdown', function () {
      sfx('tick', 330); buzz(8);
      if (!reduce) el.animate({ transform: ['scale(1)', 'scale(' + down + ')'] }, { duration: 150, easing: 'ease-out', fill: 'forwards' });
    });
    function rel() { if (!reduce) el.animate({ transform: ['scale(' + down + ')', 'scale(' + up + ')', 'scale(1)'] }, { duration: 240, easing: 'ease-out', fill: 'forwards' }); }
    el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel);
    el.addEventListener('pointerleave', function (e) { if (e.buttons) rel(); });
  }
  /* a panel that opens with weight: grows, goes a little too far, settles */
  function unfold(el) {
    if (reduce) return;
    var h = el.getBoundingClientRect().height;
    el.style.overflow = 'hidden';
    el.animate([{ height: '0px', opacity: 0 }, { height: r(h * 1.03) + 'px', opacity: 1, offset: 0.7 }, { height: r(h) + 'px', opacity: 1 }],
      { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.then(function () { el.style.overflow = ''; }, function () {});
  }

  window.SatisfyingOpening = { play: play, sfx: sfx, buzz: buzz, press: press, unfold: unfold, setSound: setSound, get soundOn() { return soundOn; } };

  /* ---------- the opening ---------- */
  var CSS =
    '.so{position:fixed;inset:0;z-index:2147483000;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}' +
    '.so-bg{position:absolute;inset:0}' +
    '.so-word{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);white-space:nowrap;line-height:1;pointer-events:none;transform-origin:0 0}' +
    '.so-word span{display:inline-block;white-space:pre}' +
    '.so-bar{position:absolute;left:0;right:0;bottom:-.14em;height:.09em;border-radius:99px;transform-origin:0 50%}' +
    '.so-disc{position:absolute;left:50%;top:46%;border:0;padding:0;margin:0;border-radius:50%;cursor:pointer;display:grid;place-items:center;line-height:1;font:inherit}' +
    '.so-disc:focus-visible{outline:3px solid currentColor;outline-offset:6px}' +
    '.so-ring{position:absolute;left:50%;top:46%;overflow:visible;pointer-events:none}' +
    '.so-hint{position:absolute;left:0;right:0;margin:0;text-align:center;font:500 16px/1.3 system-ui,sans-serif;opacity:.75;pointer-events:none}' +
    '.so-skip{position:absolute;right:clamp(16px,4vw,48px);top:clamp(12px,2vw,28px);font:500 15px/1 system-ui,sans-serif;background:none;border:0;padding:.7em .2em;cursor:pointer;text-decoration:underline;text-underline-offset:.25em}' +
    'html.so-on [data-opening-target]{visibility:hidden}' +
    'html.so-pre [data-opening-in]{opacity:0;transform:translateY(24px)}' +
    '[data-opening-in]{transition:opacity .7s ease,transform .8s cubic-bezier(.2,.7,.2,1)}' +
    '@media (prefers-reduced-motion:reduce){[data-opening-in]{transition:none}}';

  var run = 0;
  function play() {
    var old = document.querySelector('.so'); if (old) old.remove();
    var id = ++run, target = document.querySelector(C.target);
    var word = C.word || (target && target.textContent.trim()) || document.title;
    var mark = C.mark || word.charAt(0);
    var font = C.weight + ' clamp(44px,11vw,128px)/1 ' + (C.font === 'inherit' ? getComputedStyle(document.body).fontFamily : C.font);

    if (!document.getElementById('so-css')) { var st = document.createElement('style'); st.id = 'so-css'; st.textContent = CSS; document.head.appendChild(st); }
    root.classList.add('so-on', 'so-pre');

    var I = document.createElement('div'); I.className = 'so'; I.style.color = C.ink;
    I.innerHTML = '<div class="so-bg"></div><div class="so-word" aria-hidden="true"></div>' +
      '<svg class="so-ring" aria-hidden="true"><circle fill="none" stroke-width="5" stroke-linecap="round"/></svg>' +
      '<button type="button" class="so-disc"></button><p class="so-hint"></p><button type="button" class="so-skip"></button>';
    document.body.appendChild(I);
    var bg = I.querySelector('.so-bg'), W = I.querySelector('.so-word'), ring = I.querySelector('.so-ring'), circle = ring.firstChild,
        disc = I.querySelector('.so-disc'), hint = I.querySelector('.so-hint'), skip = I.querySelector('.so-skip');
    bg.style.background = C.paper;
    W.style.font = font;
    word.split('').forEach(function (ch) { var s = document.createElement('span'); s.textContent = ch; s.style.opacity = 0; W.appendChild(s); });
    var bar = document.createElement('i'); bar.className = 'so-bar'; bar.style.background = C.accent; bar.style.transform = 'scaleX(0)'; W.appendChild(bar);
    var letters = [].slice.call(W.querySelectorAll('span'));
    skip.textContent = C.skip; skip.style.color = C.ink;
    disc.setAttribute('aria-label', C.label); disc.textContent = mark;
    hint.textContent = C.hint;

    /* sizes come from the word, so any name works; a long name shrinks to fit the screen */
    var wr = W.getBoundingClientRect(), room = innerWidth * 0.86;
    if (wr.width > room) { W.style.fontSize = r(parseFloat(getComputedStyle(W).fontSize) * room / wr.width) + 'px'; wr = W.getBoundingClientRect(); }
    var cx = wr.left + wr.width / 2, cy = wr.top + wr.height / 2;
    var Dm = Math.max(132, Math.min(200, wr.height * 1.9)), R = Dm / 2 + 12, Cf = 2 * Math.PI * R;
    disc.style.cssText = 'width:' + r(Dm) + 'px;height:' + r(Dm) + 'px;margin:' + r(-Dm / 2) + 'px 0 0 ' + r(-Dm / 2) + 'px;background:' + C.ink + ';color:' + C.paper + ';font:' + C.weight + ' ' + r(Dm * 0.5) + 'px/1 ' + (C.font === 'inherit' ? getComputedStyle(document.body).fontFamily : C.font);
    ring.setAttribute('width', r(2 * R + 8)); ring.setAttribute('height', r(2 * R + 8));
    ring.style.cssText = 'margin:' + r(-R - 4) + 'px 0 0 ' + r(-R - 4) + 'px;transform:rotate(-90deg);opacity:0';   /* hidden until pressed: an empty round-capped ring still draws a dot */
    circle.setAttribute('cx', r(R + 4)); circle.setAttribute('cy', r(R + 4)); circle.setAttribute('r', r(R)); circle.setAttribute('stroke', C.accent);
    circle.style.strokeDasharray = r(Cf); circle.style.strokeDashoffset = r(Cf);
    hint.style.top = r(cy + R + 30) + 'px';

    var state = 0, t0 = 0, holdT, autoT, go;
    var ended = new Promise(function (res) { go = res; });
    function alive() { return id === run; }
    function sleep(ms) { return new Promise(function (res, rej) { setTimeout(function () { alive() ? res() : rej('stopped'); }, ms); }); }

    function finish() {
      clearTimeout(holdT); clearTimeout(autoT);
      document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('keyup', keyUp);
      root.classList.remove('so-on', 'so-pre'); I.remove();
    }
    skip.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    skip.addEventListener('click', function () { run++; finish(); });

    /* the round arrives with a spring; the hint fades in later */
    disc.animate({ transform: ['scale(0)', 'scale(1)'] }, { duration: 460, easing: 'cubic-bezier(.3,1.35,.5,1)', fill: 'both' });
    hint.animate({ opacity: [0, 0.75] }, { duration: 400, delay: 450, fill: 'backwards' });

    function squeeze(a, d) { return disc.animate({ transform: a.map(function (s) { return 'scale(' + s + ')'; }) }, { duration: d, easing: 'ease-out', fill: 'forwards' }); }
    function down(e) {
      if (state || (e && e.target === skip)) return;
      state = 1; t0 = performance.now(); clearTimeout(autoT);
      hint.animate({ opacity: [0.75, 0] }, { duration: 250, fill: 'forwards' });
      sfx('tick', 330); buzz(8);                      /* answer on touch-down, never on release */
      squeeze([1, 0.9], 150);
      ring.style.opacity = 1;
      circle.animate({ strokeDashoffset: [Cf, 0] }, { duration: C.hold, easing: 'linear', fill: 'forwards' });
      holdT = setTimeout(up, C.hold);
    }
    function up() {
      if (state !== 1) return; state = 2; clearTimeout(holdT);
      setTimeout(go, Math.max(0, 130 - (performance.now() - t0)));   /* a quick tap still shows the squeeze */
    }
    function keyDown(e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } }
    function keyUp(e) { if (e.key === ' ' || e.key === 'Enter') up(); }
    I.addEventListener('pointerdown', down);
    document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    disc.addEventListener('keydown', keyDown); document.addEventListener('keyup', keyUp);
    autoT = setTimeout(function () { down(); setTimeout(up, 330); }, C.auto);
    try { disc.focus({ preventScroll: true }); } catch (e) {}

    ended.then(function () {
      if (!alive()) throw 'stopped';
      document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.removeEventListener('keyup', keyUp);
      /* the hit: several answers at the same instant */
      sfx('knock'); buzz(16);
      ring.animate([{ opacity: 1, transform: 'rotate(-90deg) scale(1)' }, { opacity: 0, transform: 'rotate(-90deg) scale(1.35)' }], { duration: 380, easing: 'ease-out', fill: 'forwards' });
      return squeeze([0.9, 1.13, 1], 240).finished;
    }).then(function () {
      if (!alive()) throw 'stopped';
      /* the round opens into the name: it shrinks while every letter springs out from its centre */
      disc.animate({ transform: ['scale(1)', 'scale(0)'], opacity: [1, 0] }, { duration: 420, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' });
      var last;
      letters.forEach(function (s) {
        var b = s.getBoundingClientRect(), dx = cx - (b.left + b.width / 2), dist = Math.abs(dx);
        last = s.animate([
          { opacity: 0, transform: 'translateX(' + r(dx) + 'px) scale(.2)' },
          { opacity: 1, transform: 'translateX(' + r(-dx * 0.06) + 'px) scale(1.06)', offset: 0.7 },
          { opacity: 1, transform: 'none' }
        ], { duration: 620, delay: 60 + dist * 0.12, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' });
      });
      return last.finished;
    }).then(function () {
      if (!alive()) throw 'stopped';
      /* the accent flicks in last: the small, light second beat */
      sfx('tick', 660); buzz(6);
      bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.08)', offset: 0.55 }, { transform: 'scaleX(.97)', offset: 0.8 }, { transform: 'scaleX(1)' }],
        { duration: 520, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' });
      return sleep(1000);
    }).then(function () {
      /* the handoff: the name flies to its place in the nav and the page rises in under it */
      root.classList.remove('so-pre');
      bg.animate({ opacity: [1, 0] }, { duration: 600, easing: 'ease', fill: 'forwards' });
      skip.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' });
      bar.animate({ opacity: [1, 0] }, { duration: 300, fill: 'forwards' });
      var a = W.getBoundingClientRect(), b = target && target.getBoundingClientRect(), anim;
      if (b && b.width && b.height) {
        var k = b.height / a.height;
        anim = W.animate([{ transform: 'translate(' + r(a.left) + 'px,' + r(a.top) + 'px) scale(1)' }, { transform: 'translate(' + r(b.left) + 'px,' + r(b.top) + 'px) scale(' + r(k) + ')' }],
          { duration: 850, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' });
        W.style.left = '0'; W.style.top = '0';
      } else {
        anim = W.animate({ opacity: [1, 0], transform: ['translate(-50%,-50%)', 'translate(-50%,-58%)'] }, { duration: 600, easing: 'ease', fill: 'forwards' });
      }
      return anim.finished;
    }).then(function () { if (alive()) finish(); }).catch(function (e) {
      if (e !== 'stopped' && !(e && e.name === 'AbortError')) { console.error(e); finish(); }
    });
  }

  function start() {
    var force = /[?&]opening=1/.test(location.search);
    if (reduce) return;                                           /* the still page is the opening */
    if (C.once && !force && sessionStorage.getItem(C.key)) return;
    sessionStorage.setItem(C.key, '1');
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(play, play);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
