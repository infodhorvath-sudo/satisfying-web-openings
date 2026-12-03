# Sound recipes

Every sound is made by the browser with Web Audio. No files: nothing to download, nothing to license, and the timing is exact to the sample.

## Unlock on the first touch

```js
var AC = null, out = null;
function unlock(){
  try {
    if (!AC){
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AC = new C(); out = AC.createGain(); out.gain.value = .7;
      var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .5;
      out.connect(lp); lp.connect(AC.destination);
    }
    if (AC.state !== 'running') AC.resume();
  } catch (e) {}
}
['pointerdown','pointerup','click','keydown'].forEach(t => document.addEventListener(t, unlock, true));
function sfx(name, arg){ if (soundOn && AC && AC.state === 'running') SND[name](AC.currentTime + .002, arg); }
```

Capture phase (`true`) so the context exists before the handler that wants to play. Never queue sounds for "later": a sound that could not play at the moment of the act should not play at all.

## The soft set (approved by the client; the default)

Rule: **pure tones, soft start, nothing above 2.6 kHz.** Round sine tones that fall a little, a 12 ms linear attack so there is no click at the front, noise only as a low, quiet body.

```js
function tone(f0, f1, t, dur, vol, sweep){
  var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (sweep || dur));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
}
function noise(t, dur, vol, type, freq){
  var n = Math.ceil(AC.sampleRate*dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random()*2 - 1)*Math.sin(Math.PI*i/n);   // soft both ends
  var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(out); s.start(t);
}
var SND = {
  tick:  function(t, f){ f = Math.min(f || 330, 880); tone(f, f*.8, t, .075, .11); },                         // touch-down, notches
  knock: function(t){ tone(165, 88, t, .2, .34, .11); tone(330, 200, t, .09, .12); noise(t, .04, .05, 'lowpass', 420); }, // the hit
  click: function(t){ tone(400, 320, t, .05, .09); tone(270, 190, t + .04, .09, .14); }                        // a switch
};
```

## The bright set (the first version; more "toy", more present)

Kept for reference and for playful brands. Uses triangle waves, a 4 ms exponential attack and high-passed noise transients.

```js
function toneB(type, f0, f1, t, dur, vol, sweep){
  var o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (sweep || dur));
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
}
function noiseB(t, dur, vol, type, freq){ /* as noise() but envelope (1 - i/n): a sharp front */ }
var SNDB = {
  tick:  (t, f) => { toneB('triangle', f, f, t, .07, .15); noiseB(t, .006, .1, 'highpass', 3000); },
  note:  (t, f) => { toneB('sine', f, f, t, .26, .16); toneB('sine', f*4, f*4, t, .05, .035); },   // The run
  thock: (t)    => { toneB('sine', 210, 72, t, .17, .5, .08); noiseB(t, .03, .2, 'lowpass', 1400); },
  thud:  (t)    => { toneB('sine', 120, 44, t, .3, .7, .14); noiseB(t, .05, .28, 'lowpass', 700); }, // The landing
  click: (t)    => { noiseB(t, .008, .28, 'highpass', 2400); noiseB(t + .032, .012, .34, 'bandpass', 1800); toneB('sine', 320, 180, t + .032, .06, .2, .04); }
};
```

Measured offline: 35 to 173 ms long, peaks 0.10 to 0.48, a fast 13-note run peaks at 0.22, no clipping.

## Pitch tells the story

- **Rising** = progress, tension: notes on a pentatonic scale (`392 * 2^(step/12)`, steps `0,2,4,7,9,12,14,16,19,21,24,26,28`), ticks that climb as a band tightens (`300 + notch*46` Hz).
- **Falling** = arrival, weight: the knock and thud sweep down (165 to 88 Hz, 120 to 44 Hz).
- The light second beat sits higher than the hit (tick at 660 to 1320 Hz after a knock).

## Measuring when you cannot listen

Render each sound into an `OfflineAudioContext` and report length (time until the signal stays under -60 dB), peak, and whether anything exceeds 1.0. Then tell the person plainly that the sounds were measured, not heard, and ask them to judge by ear on a phone speaker and on headphones.

```js
async function measure(fn){
  var C = new OfflineAudioContext(1, 44100, 44100); AC = C; out = C.destination;
  fn(0.01); var buf = await C.startRendering(), d = buf.getChannelData(0), peak = 0, last = 0;
  for (var i = 0; i < d.length; i++){ var a = Math.abs(d[i]); if (a > peak) peak = a; if (a > .001) last = i; }
  return {ms: Math.round(last/44.1 - 10), peak: +peak.toFixed(2), clips: peak > 1};
}
```

## Rules

- Taps 30 to 150 ms; a hit up to about 200 ms; nothing longer in an opening.
- Never a sound on scroll, hover or page load. Only as the answer to an act.
- A visible sound switch, remembered in `localStorage`.
- The page must say and do everything with sound off.
