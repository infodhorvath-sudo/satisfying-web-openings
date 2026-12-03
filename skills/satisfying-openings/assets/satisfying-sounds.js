/*!
 * satisfying-sounds.js: small touch sounds for a web page, made by the browser. No files, no dependencies. MIT.
 *
 * Six sets of the same few sounds (a small touch, a hit, something opens, something closes, a switch),
 * a paper page turn, and a touch answer in the hand (Android vibration; on iPhone the system's own tap).
 * These are the sets made for the Mainmast Media site. On that site the opening uses "wood" and
 * everything inside the site uses "glide".
 *
 * Use, without writing code:
 *   <script src="satisfying-sounds.js" defer></script>
 *   <button data-sound="tick">Save</button>
 *   <button data-sound="open" data-sound-set="thock">Menu</button>
 *
 * Use, from code:
 *   SatisfyingSounds.use('glide');             // choose the set for the whole page (default: glide)
 *   SatisfyingSounds.play('open');             // tick | knock | open | shut | click | page  (bright also: note, thud)
 *   SatisfyingSounds.play('tick', 520);        // tick and note take a pitch in Hz
 *   SatisfyingSounds.play('knock', null, 'wood');   // one sound from another set
 *   SatisfyingSounds.buzz(8);                  // a tap in the hand: under 12 = light, 12 and over = strong
 *   SatisfyingSounds.enable(false);            // the visitor's sound switch; remembered
 *   SatisfyingSounds.measure('knock', 'glide') // -> Promise {ms, peak, clips}: check a sound without ears
 *
 * Nothing sounds before the visitor's first touch: browsers do not allow it.
 */
(function () {
  'use strict';
  var KEY = 'satisfying-sounds';
  var AC = null, out = null, raw = null, dst = null;
  /* a phone speaker cannot play low notes: there the wood set sits about an octave higher and a little louder */
  var PH = window.matchMedia('(pointer:coarse)').matches;
  var on = true, current = 'glide';
  try { on = localStorage.getItem(KEY + ':on') !== 'off'; current = localStorage.getItem(KEY + ':set') || current; } catch (e) {}

  function wire(C) {
    out = C.createGain(); out.gain.value = PH ? 1 : 0.7;
    var lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5;   /* soft sets: nothing bright gets through */
    out.connect(lp); lp.connect(C.destination);
    raw = C.createGain(); raw.gain.value = 0.7; raw.connect(C.destination);                                /* the bright set keeps its highs */
  }
  function unlock() {
    try {
      if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); wire(AC); }
      if (AC.state !== 'running') AC.resume();
    } catch (e) {}
  }
  /* touchend matters: on an iPhone the engine only wakes as the finger lifts */
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, unlock, true); });

  /* soft: a 12 ms start, so there is no click at the front. bright: a 4 ms start */
  function tone(f0, f1, t, dur, vol, sweep, type) {
    var C = dst.context, o = C.createOscillator(), g = C.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (sweep || dur));
    if (dst === raw) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); }
    else { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); }
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, vol, type, freq) {
    var C = dst.context, n = Math.ceil(C.sampleRate * dur), b = C.createBuffer(1, n, C.sampleRate), d = b.getChannelData(0), sharp = dst === raw;
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (sharp ? 1 - i / n : Math.sin(Math.PI * i / n));
    var s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(dst); s.start(t);
  }

  var SETS = {
    /* The opening's set. Round, woody, falls a little. Low on a computer, an octave up on a phone. */
    wood: { name: 'Opening wood', about: 'Round and woody; each sound falls a little. Made for one big moment, such as an opening.',
      tick: function (t, f) { f = f || 330; if (PH) { f = Math.min(f * 1.7, 1150); tone(f, f * 0.8, t, 0.07, 0.2); } else { f = Math.min(f, 880); tone(f, f * 0.8, t, 0.075, 0.11); } },
      knock: function (t) { if (PH) { tone(340, 185, t, 0.19, 0.42, 0.1); tone(680, 410, t, 0.08, 0.18); noise(t, 0.035, 0.09, 'lowpass', 950); } else { tone(165, 88, t, 0.2, 0.34, 0.11); tone(330, 200, t, 0.09, 0.12); noise(t, 0.04, 0.05, 'lowpass', 420); } },
      click: function (t) { if (PH) { tone(660, 530, t, 0.05, 0.16); tone(450, 320, t + 0.04, 0.09, 0.22); } else { tone(400, 320, t, 0.05, 0.09); tone(270, 190, t + 0.04, 0.09, 0.14); } } },
    /* The four below come from research on what makes a sound annoying (loudness first, sharpness second):
       quiet, pure tones, nothing bright, a soft start and a short damped tail, only consonant steps,
       nothing under 300 Hz (a phone cannot play it). Up means it opens, down means it closes. */
    glide: { name: 'Glide', about: 'One pure tone that slides: up to open, down to close. The set chosen for everything inside the site.',
      tick: function (t, f) { f = Math.min(Math.max((f || 330) * 1.3, 420), 840); tone(f, f * 1.12, t, 0.05, 0.07, 0.04); },
      knock: function (t) { tone(420, 520, t, 0.1, 0.12, 0.08); },
      open: function (t) { tone(380, 760, t, 0.17, 0.12, 0.13); },
      shut: function (t) { tone(760, 380, t, 0.17, 0.12, 0.13); },
      click: function (t) { tone(560, 700, t, 0.06, 0.09, 0.045); } },
    drop: { name: 'Warm drop', about: 'Two steady notes a fifth apart: low then high to open, high then low to close.',
      tick: function (t, f) { f = Math.min(Math.max((f || 330) * 1.3, 420), 880); tone(f, f * 0.94, t, 0.045, 0.07); },
      knock: function (t) { tone(440, 400, t, 0.1, 0.13, 0.08); },
      open: function (t) { tone(392, 392, t, 0.11, 0.12); tone(587, 587, t + 0.075, 0.16, 0.11); },
      shut: function (t) { tone(587, 587, t, 0.09, 0.1); tone(392, 380, t + 0.07, 0.16, 0.12); },
      click: function (t) { tone(660, 620, t, 0.05, 0.09); } },
    block: { name: 'Soft block', about: 'A small wooden block: a steady note with a quiet octave on top.',
      tick: function (t, f) { f = Math.min(Math.max((f || 330) * 1.5, 500), 990); tone(f, f, t, 0.05, 0.075); tone(f * 2, f * 2, t, 0.025, 0.02); },
      knock: function (t) { tone(494, 494, t, 0.09, 0.13); tone(988, 988, t, 0.035, 0.03); },
      open: function (t) { tone(440, 440, t, 0.09, 0.12); tone(880, 880, t, 0.03, 0.025); tone(660, 660, t + 0.08, 0.14, 0.11); tone(1320, 1320, t + 0.08, 0.035, 0.02); },
      shut: function (t) { tone(660, 660, t, 0.08, 0.1); tone(440, 440, t + 0.075, 0.15, 0.12); tone(880, 880, t + 0.075, 0.03, 0.02); },
      click: function (t) { tone(740, 740, t, 0.06, 0.09); tone(1480, 1480, t, 0.025, 0.02); } },
    thock: { name: 'Thock', about: 'Like a good keyboard key: a very short falling note with a breath of soft noise.',
      tick: function (t, f) { f = Math.min(Math.max((f || 330) * 1.1, 380), 700); tone(f, f * 0.72, t, 0.04, 0.09, 0.025); },
      knock: function (t) { tone(430, 300, t, 0.07, 0.16, 0.04); noise(t, 0.02, 0.04, 'lowpass', 800); },
      open: function (t) { tone(400, 300, t, 0.06, 0.14, 0.035); tone(560, 420, t + 0.07, 0.08, 0.13, 0.04); noise(t, 0.02, 0.035, 'lowpass', 800); },
      shut: function (t) { tone(520, 390, t, 0.05, 0.1, 0.03); tone(400, 300, t + 0.06, 0.09, 0.16, 0.045); noise(t + 0.06, 0.02, 0.04, 'lowpass', 700); },
      click: function (t) { tone(600, 430, t, 0.045, 0.11, 0.028); } },
    /* The very first set: brighter and louder, sharp fronts. More toy than tool; for playful pages and games. */
    bright: { name: 'Bright (first version)', about: 'The first set: sharper and louder, with crisp fronts. For playful pages. Too much for frequent touches.', bright: true,
      tick: function (t, f) { f = f || 330; tone(f, f, t, 0.07, 0.15, 0, 'triangle'); noise(t, 0.006, 0.1, 'highpass', 3000); },
      note: function (t, f) { f = f || 392; tone(f, f, t, 0.26, 0.16); tone(f * 4, f * 4, t, 0.05, 0.035); },
      knock: function (t) { tone(210, 72, t, 0.17, 0.5, 0.08); noise(t, 0.03, 0.2, 'lowpass', 1400); },
      thud: function (t) { tone(120, 44, t, 0.3, 0.7, 0.14); noise(t, 0.05, 0.28, 'lowpass', 700); },
      click: function (t) { noise(t, 0.008, 0.28, 'highpass', 2400); noise(t + 0.032, 0.012, 0.34, 'bandpass', 1800); tone(320, 180, t + 0.032, 0.06, 0.2, 0.04); } }
  };
  /* in every set: a page of paper turning, a short breath of air and the soft landing of the sheet */
  var EXTRA = { page: function (t) { noise(t, 0.17, PH ? 0.2 : 0.12, 'bandpass', 2100); noise(t + 0.15, 0.05, PH ? 0.14 : 0.08, 'lowpass', 900); } };

  function fire(name, arg, set, t) {
    var S = SETS[set] || SETS[current] || SETS.glide;
    dst = S.bright ? raw : out;
    (S[name] || EXTRA[name] || S.knock)(t, arg);
  }
  /* on an iPhone the engine wakes a moment after the finger lifts: the sound waits for it instead of being dropped */
  function play(name, arg, set) {
    if (!on || !AC) return;
    function go() { try { fire(name, arg, set, AC.currentTime + 0.002); } catch (e) {} }
    if (AC.state === 'running') go();
    else { try { var p = AC.resume(); if (p && p.then) p.then(function () { if (AC.state === 'running') go(); }, function () {}); } catch (e) {} }
  }

  /* ---------- touch in the hand ----------
     Android: the vibration motor. An iPhone has no such call; Safari gives its own small tap when a system
     switch is flipped (iOS 17.4 and later), so one hidden switch is flipped. One tap for a small press,
     two quick taps for a strong one, and only as the finger lifts, so it lands together with the sound.
     Felt on an iPhone 17 Pro Max in December 2026; Apple documents none of this, so it may change. */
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
    if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} return; }
    if (fingerDown) return;
    var now = Date.now(), strong = p >= 12;
    if (now - lastBuzz < 70) { if (strong && !lastStrong) { lastStrong = true; setTimeout(flip, 110); } return; }
    lastBuzz = now; lastStrong = strong; flip(); if (strong) setTimeout(flip, 110);
  }

  /* ---------- check a sound without ears: length, peak, clipping ---------- */
  function measure(name, set, opts) {
    var O = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100;
    var C = new O(1, sr, sr), keep = [out, raw, PH];
    if (opts && typeof opts.phone === 'boolean') PH = opts.phone;
    wire(C);
    try { fire(name, opts && opts.arg, set, 0.01); } finally { out = keep[0]; raw = keep[1]; PH = keep[2]; }
    return C.startRendering().then(function (buf) {
      var d = buf.getChannelData(0), peak = 0, last = 0;
      for (var i = 0; i < d.length; i++) { var a = Math.abs(d[i]); if (a > peak) peak = a; if (a > 0.001) last = i; }
      return { ms: Math.max(0, Math.round(last / sr * 1000 - 10)), peak: Math.round(peak * 100) / 100, clips: peak > 1 };
    });
  }

  /* ---------- no-code use: data-sound="open" on any element ---------- */
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest && e.target.closest('[data-sound]'); if (!el) return;
    play(el.dataset.sound, +el.dataset.soundPitch || undefined, el.dataset.soundSet); buzz(el.dataset.sound === 'tick' || el.dataset.sound === 'click' ? 8 : 14);
  });
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-sound]'); if (!el || navigator.vibrate) return;
    buzz(el.dataset.sound === 'tick' || el.dataset.sound === 'click' ? 8 : 14);      /* iPhone: the tap comes as the finger lifts */
  });

  window.SatisfyingSounds = {
    play: play, buzz: buzz, measure: measure,
    use: function (k) { if (SETS[k]) { current = k; try { localStorage.setItem(KEY + ':set', k); } catch (e) {} } },
    enable: function (v) { on = !!v; try { localStorage.setItem(KEY + ':on', on ? 'on' : 'off'); } catch (e) {} },
    get enabled() { return on; },
    get current() { return current; },
    sets: Object.keys(SETS).map(function (k) {
      return { key: k, name: SETS[k].name, about: SETS[k].about, sounds: Object.keys(SETS[k]).filter(function (n) { return typeof SETS[k][n] === 'function'; }).concat('page') };
    })
  };
})();
