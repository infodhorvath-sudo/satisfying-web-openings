# Sound recipes

Every sound is made by the browser with Web Audio. No files: nothing to download, nothing to license, and the timing is exact to the sample.

All of them are packaged in **`assets/satisfying-sounds.js`** (one file, no dependencies). Hear them on the sound board: `examples/sounds/` in the repository.

```html
<script src="satisfying-sounds.js" defer></script>
<button data-sound="tick">Save</button>          <!-- no code needed -->
<script>
  SatisfyingSounds.use('glide');                  // the set for the page
  SatisfyingSounds.play('open');                  // tick | knock | open | shut | click | page
  SatisfyingSounds.play('knock', null, 'wood');   // one sound from another set
  SatisfyingSounds.buzz(14);                      // a tap in the hand
</script>
```

## The six sets

| Set | Character | Use it for | Sounds |
|---|---|---|---|
| **wood** (Opening wood) | round, woody, each sound falls a little; low on a computer, an octave higher on a phone | one big moment: the opening | tick, knock, click |
| **glide** | one pure tone that slides: up to open, down to close | every touch inside a site (the client's choice) | tick, knock, open, shut, click |
| **drop** (Warm drop) | two steady notes a fifth apart | calm, musical interfaces | tick, knock, open, shut, click |
| **block** (Soft block) | a steady note with a quiet octave on top | crisp but gentle | tick, knock, open, shut, click |
| **thock** | a very short falling note with a breath of soft noise, like a good keyboard | tools, editors, dense interfaces | tick, knock, open, shut, click |
| **bright** (first version) | triangle waves, sharp fronts, real highs; louder | playful pages, games, rare moments | tick, note, knock, thud, click |

Plus, in every set: **page**, a sheet of paper turning (a breath of band-passed noise, then the soft landing).

**The pairing that was chosen:** the opening keeps *wood*; everything inside the site uses *glide*. In the client's words: "the opening we should leave as it is, I like the sensation, but once you're inside the web, we should go glide." A big sound for the one big moment, a nearly weightless one for the hundred small ones.

## How the choice was reached (three rounds on a real phone)

1. **Round 1: six sets** (soft wood plus Glass, Water drop, Switch, Marimba, Soft string). Verdict: wanted others, "not so loud and more intuitive and satisfying". The five were dropped.
2. **Round 2: five sets at half the level**, each modelled on a real small action (Felt tap, Paper, Pebble, Air, Cork). Verdict: not it either. Dropped.
3. **Round 3: research first**, then four sets built from its rules (Warm drop, Soft block, Thock, Glide). Verdict: "Now we're talking." Glide chosen.

The lesson: imitating objects (glass, pebbles, cork) did not work. Following what is known about why sounds annoy did.

## The research behind round 3

- **What annoys is loudness first, then sharpness** (high-frequency energy); roughness and tonality add little. From a listening study of 129 sounds ([PMC7536169](https://pmc.ncbi.nlm.nih.gov/articles/PMC7536169/)); Fastl and Zwicker's psychoacoustics says the same: sensory pleasantness falls as sharpness and roughness rise.
- **How a UI sound feels depends on attack time, release time, spectral centre and pitch** (a 100-person study of 30 device sounds, *Human Behavior and Emerging Technologies*, DOI 10.1155/hbe2/5925146; only the abstract was read, not the values).
- **The more often a sound plays, the shorter and subtler it must be**; silence is part of the design ([Material Design sound guidance](https://m2.material.io/design/sound/applying-sound-to-ui.html)). Microsoft's older guide: under a second, soft, 600 Hz to 2 kHz, never jarring.
- No study was found on "thock" or click preference itself; the Thock set is an inference from the above.

**Rules taken from it** (the four research sets follow all of them):

1. Quiet: about a third of the level of the first round. Measured peaks 0.05 to 0.11.
2. Pure tones. No bright noise. Nothing above about 1.5 kHz.
3. A soft start (12 ms) and a short damped tail.
4. Only consonant steps (a fifth, an octave).
5. Nothing under 300 Hz: a phone speaker cannot play it.
6. **Opening and closing are two different sounds:** rising for open, falling for close. One knock for both tells the visitor nothing.

## What a real iPhone taught

Tested by the client on an iPhone 17 Pro Max, December 2026:

- **"I don't hear anything."** Sounds were dropped whenever the audio engine was not yet running, which on iOS is every first touch. Fix: if the context is not running, call `resume()` and play when the promise resolves; and add `touchend` to the unlock events (the engine wakes as the finger lifts).
- **"Not quite crisp, something is missing."** The knock was built on 165 to 88 Hz, which a phone speaker cannot reproduce; only a faint remainder was heard. Fix: on touch devices (`matchMedia('(pointer:coarse)')`) the wood set sits about an octave higher and louder (knock 340 to 185 Hz plus 680 to 410 Hz, master gain 1.0 instead of 0.7).
- **Silent mode stays silent, on purpose.** With the ring switch off, web sounds are muted. Forcing them through (an audio-session trick) would also stop the visitor's own music. Do not do it.

## The engine

```js
var AC = null, out = null;
var PH = matchMedia('(pointer:coarse)').matches;      // phone: no low notes, a little louder
function unlock(){
  try {
    if (!AC){
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AC = new C(); out = AC.createGain(); out.gain.value = PH ? 1 : .7;
      var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = .5;
      out.connect(lp); lp.connect(AC.destination);
    }
    if (AC.state !== 'running') AC.resume();
  } catch (e) {}
}
['pointerdown','pointerup','touchend','click','keydown'].forEach(t => document.addEventListener(t, unlock, true));

// play now, or as soon as the engine wakes; never before the first touch
function sfx(name, arg){
  if (!soundOn || !AC) return;
  function go(){ SND[name](AC.currentTime + .002, arg); }
  if (AC.state === 'running') go();
  else { var p = AC.resume(); if (p && p.then) p.then(() => { if (AC.state === 'running') go(); }, () => {}); }
}

function tone(f0, f1, t, dur, vol, sweep){             // a sine that can slide, with a soft start
  var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + (sweep || dur));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
}
function noise(t, dur, vol, type, freq){               // filtered noise, soft at both ends
  var n = Math.ceil(AC.sampleRate*dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random()*2 - 1)*Math.sin(Math.PI*i/n);
  var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(out); s.start(t);
}
```

Capture phase (`true`) so the context exists before the handler that wants to play.

## The recipes

`tone(from Hz, to Hz, start, length s, level, slide time s)`

```js
// GLIDE: everything slides. Up = it opens, down = it closes.
tick:  f = clamp(f*1.3, 420, 840);  tone(f, f*1.12, t, .05, .07, .04)
knock: tone(420, 520, t, .1, .12, .08)
open:  tone(380, 760, t, .17, .12, .13)          // one octave up
shut:  tone(760, 380, t, .17, .12, .13)          // one octave down
click: tone(560, 700, t, .06, .09, .045)

// WARM DROP: two steady notes a fifth apart (G4 and D5)
tick:  f = clamp(f*1.3, 420, 880);  tone(f, f*.94, t, .045, .07)
knock: tone(440, 400, t, .1, .13, .08)
open:  tone(392, 392, t, .11, .12);  tone(587, 587, t+.075, .16, .11)
shut:  tone(587, 587, t, .09, .1);   tone(392, 380, t+.07, .16, .12)
click: tone(660, 620, t, .05, .09)

// SOFT BLOCK: a steady note with a quiet octave above it
tick:  f = clamp(f*1.5, 500, 990);  tone(f, f, t, .05, .075);  tone(f*2, f*2, t, .025, .02)
knock: tone(494, 494, t, .09, .13);  tone(988, 988, t, .035, .03)
open:  tone(440, 440, t, .09, .12);  tone(880, 880, t, .03, .025);  tone(660, 660, t+.08, .14, .11);  tone(1320, 1320, t+.08, .035, .02)
shut:  tone(660, 660, t, .08, .1);   tone(440, 440, t+.075, .15, .12);  tone(880, 880, t+.075, .03, .02)
click: tone(740, 740, t, .06, .09);  tone(1480, 1480, t, .025, .02)

// THOCK: very short, falls fast, a breath of low noise
tick:  f = clamp(f*1.1, 380, 700);  tone(f, f*.72, t, .04, .09, .025)
knock: tone(430, 300, t, .07, .16, .04);  noise(t, .02, .04, 'lowpass', 800)
open:  tone(400, 300, t, .06, .14, .035);  tone(560, 420, t+.07, .08, .13, .04);  noise(t, .02, .035, 'lowpass', 800)
shut:  tone(520, 390, t, .05, .1, .03);    tone(400, 300, t+.06, .09, .16, .045); noise(t+.06, .02, .04, 'lowpass', 700)
click: tone(600, 430, t, .045, .11, .028)

// OPENING WOOD, computer                          // on a phone
tick:  f = min(f, 880); tone(f, f*.8, t, .075, .11)                    // f = min(f*1.7, 1150); tone(f, f*.8, t, .07, .2)
knock: tone(165, 88, t, .2, .34, .11); tone(330, 200, t, .09, .12);    // tone(340, 185, t, .19, .42, .1); tone(680, 410, t, .08, .18);
       noise(t, .04, .05, 'lowpass', 420)                              // noise(t, .035, .09, 'lowpass', 950)
click: tone(400, 320, t, .05, .09); tone(270, 190, t+.04, .09, .14)    // tone(660, 530, t, .05, .16); tone(450, 320, t+.04, .09, .22)

// PAGE TURN (any set)
page:  noise(t, .17, .12, 'bandpass', 2100);  noise(t+.15, .05, .08, 'lowpass', 900)

// BRIGHT (first version): triangle waves, a 4 ms sharp start, noise with a sharp front, no low-pass
tick:  tone(f, f, t, .07, .15) as a triangle;  noise(t, .006, .1, 'highpass', 3000)
note:  tone(f, f, t, .26, .16);  tone(f*4, f*4, t, .05, .035)                          // The run: one per letter
knock: tone(210, 72, t, .17, .5, .08);  noise(t, .03, .2, 'lowpass', 1400)
thud:  tone(120, 44, t, .3, .7, .14);   noise(t, .05, .28, 'lowpass', 700)             // The landing
click: noise(t, .008, .28, 'highpass', 2400);  noise(t+.032, .012, .34, 'bandpass', 1800);  tone(320, 180, t+.032, .06, .2, .04)
```

## Measured (offline render, no ears involved)

| Set | Shortest to longest | Peak level | Clipping |
|---|---|---|---|
| Glide | 34 to 111 ms (page turn 199) | 0.05 to 0.09 | none |
| Warm drop | 32 to 179 ms | 0.05 to 0.09 | none |
| Soft block | 35 to 173 ms | 0.06 to 0.11 | none |
| Thock | 29 to 124 ms | 0.06 to 0.11 | none |
| Opening wood, computer | 51 to 138 ms | 0.07 to 0.26 | none |
| Opening wood, phone | 52 to 139 ms | 0.20 to 0.52 | none |
| Bright | 46 to 204 ms | 0.11 to 0.45 | none |

Reproduce with `SatisfyingSounds.measure('knock', 'glide')`, which returns `{ms, peak, clips}`, or `node tools/test-sounds.js` in the repository. When you write a new sound, measure it and tell the person plainly that it was measured, not heard; their ear, on a phone speaker and on headphones, decides.

## Pitch tells the story

- **Rising** = it opens, progress, tension: glide up an octave; notes on a pentatonic scale (`392 * 2^(step/12)`, steps `0,2,4,7,9,12,14,16,19,21,24,26,28`); ticks that climb as a band tightens (`300 + notch*46` Hz).
- **Falling** = it closes, arrival, weight: glide down; the knock and thud sweep down (165 to 88 Hz, 120 to 44 Hz).
- The light second beat sits higher than the hit (a tick at 660 to 1320 Hz after a knock).

## Touch in the hand

```js
SatisfyingSounds.buzz(8);    // light: a small press
SatisfyingSounds.buzz(14);   // strong: something opens
```

- **Android:** `navigator.vibrate(ms)`, at touch-down.
- **iPhone:** no vibration call exists. Safari gives its own small tap when a system switch (`<input type="checkbox" switch>`) is flipped, so a hidden one is created, clicked through its label, and removed. One flip for a light press, two flips 110 ms apart for a strong one, **given as the finger lifts** (on `click`), so it lands with the sound. The client felt this on an iPhone 17 Pro Max in December 2026. Apple documents none of it, and an earlier developer write-up claimed scripted flips had been closed, so treat it as "works today, may change" and ask for a test on a real phone.

## Rules

- Taps 30 to 150 ms; an open or close up to about 180 ms; nothing longer.
- Never a sound on scroll, hover or page load. Only as the answer to an act.
- Frequent sounds are the quietest. Keep the big sound for the one big moment.
- A visible sound switch, remembered in `localStorage`.
- The page must say and do everything with sound off.
- Offer two or three sets on the real page and let the person choose by ear (`?sounds=1` showed a chooser row on the client's site). Do not argue for a sound in words.
