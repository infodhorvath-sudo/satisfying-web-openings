# The five openings, step by step

All five share one structure:

1. An overlay (`position:fixed; inset:0`) above the real page, white or the brand paper colour.
2. The logo drawn large in the middle, **letter by letter** (SVG `<text>` per glyph, or `<span>` per letter) so every part can move on its own.
3. A first state where something is incomplete, a one-line hint that fades in after about 450 ms, and a Skip link.
4. The act, answered on touch-down.
5. The hit (several answers at once), then the light second beat (the accent).
6. About one second to let it sit, then the **handoff**: the big logo flies to the nav logo's exact rectangle while the overlay fades and the first screen rises in.

Untouched, each one performs its own act after 4.2 s. The working code for all five is `assets/five-openings-reference.html` (functions `s1` to `s5`); the press is also packaged as `assets/satisfying-opening.js`.

## 1. The landing

No act. The comparison baseline, and the right choice when a visitor must not be asked to do anything.

| Step | Time | What happens |
|---|---|---|
| wait | 380 ms | blank |
| fall | 320 ms | the name scales from 1.9 to 1 and fades in, `cubic-bezier(.6,0,1,.7)` (accelerates like falling) |
| hit | 0 | thud, vibrate 22, shake (3 to 9 px by screen width), squash `scale(1.05,.9)` to `(.985,1.03)` to 1 over 380 ms, background flash `#e6e4dd` to white over 450 ms |
| pause | 470 ms | |
| accent | 150 ms | the flag drops 110 px onto the i, accelerating |
| click | 0 | high tick (1320 Hz), vibrate 8, the flag flutters, the i dips 7 px |
| sit | 1150 ms | then handoff |

Weak point: on a first visit it cannot have sound or vibration (no touch yet).

## 2. The press (recommended default)

The mark sits in a black round. The round is a button.

| Step | Time | What happens |
|---|---|---|
| arrive | 460 ms | the round springs in from scale 0, `cubic-bezier(.3,1.35,.5,1)`; the accent flicks onto the mark at 480 ms |
| touch-down | 0 | tick (330 Hz), vibrate 8, the round squeezes to 0.9 in 150 ms, a ring around it starts filling (stroke-dashoffset) |
| hold | up to 560 ms | the ring fills; at full it releases by itself |
| release | at least 130 ms after down | so a quick tap still shows the squeeze |
| pop | 240 ms | knock, vibrate 16, the round goes 0.9 to 1.13 to 1, the ring grows to 1.35 and fades |
| open | 700 ms | the round slides and shrinks away while the letters slide out of it and fade in staggered by 30 ms; the accent flies in an arc (lift 110 px) from the mark to its place in the name |
| land | 0 | tick (1320 Hz), vibrate 6, the accent flutters |
| sit | 1100 ms | then handoff |

In the Mainmast build the white m inside the black round uses `mix-blend-mode: difference` so the letters invert where they cross the round. See `pitfalls.md` before transforming anything around a blended element.

## 3. The run

The name is a pale ghost (opacity 0.14). Sliding across it inks each letter.

- Track the pointer x between moves and light every letter whose centre lies between the previous and current x, in the order of travel (reverse the list when moving left). Lights within one move are staggered 24 ms so a fast swipe still sounds like a run.
- Each letter: opacity 1, hops 16 px up and back in 260 ms; a note on a pentatonic scale from G4 (392 Hz × 2^(step/12), steps `0,2,4,7,9,12,14,16,19,21,24,26,28`); vibrate 6.
- Tapping a letter lights it. After 2.2 s idle mid-run, the rest light themselves 62 ms apart.
- When all are lit: 200 ms, the accent flicks in, 230 ms later a knock with a ripple through the letters, 1350 ms, handoff.

Weak point: it leans on sound, so it loses most on a silent phone. It is also the longest.

## 4. The pull

The accent sits on a rubber band. Drag anywhere to pull it back.

- **Stretch with resistance:** for a drag of length `l`, the accent moves `RB × (1 − e^(−l/RB))` with `RB = 460` (in logo units). It follows easily at first and resists more and more.
- The band is a line from the anchor to the accent; it thins as it stretches (`max(1.6, 6 − l/70)`).
- **Notches:** every 52 units of stretch, a tick whose pitch climbs (`300 + notch × 46` Hz) and vibrate 5.
- **Release:** a spring loop, stiffness 560, damping 13, 4 substeps per frame, time step capped at 32 ms. When the accent crosses its home point (dot product with the pull direction ≤ 0), the hit: knock, vibrate 18, ripple of amplitude `min(22, 5 + pull × .07)`, shake `min(7, 1.5 + pull × .018)`. **Harder pull, harder hit.**
- A pull under 34 units does not count: it springs back and waits.
- Settled when distance < 0.6 and speed < 9; then 1000 ms, handoff.
- Untouched, it pulls itself (down-left, eased over 560 ms) and lets go.

Weak point: the most playful, and needs a hint to be understood.

## 5. The switch

The name is switched off: light grey, no accent. Under it, one switch.

- Use a **real** `<input type="checkbox" switch>` with opacity 0.001 laid over a drawn track and knob, so that on iOS 17.4+ the system gives its click in the hand. Do not toggle it from script for that purpose (closed in iOS 26.5).
- On `change`: click sound (two parts), vibrate 10, the knob slides with `cubic-bezier(.3,1.7,.5,1)` over 340 ms, the track turns the accent colour.
- The letters turn from grey to ink one after another from the centre outward (delay `90 + |i − centre| × 30` ms), each hopping 7 px; the accent flicks in at 110 ms; the switch fades at 800 ms.
- 1650 ms, handoff.

Weak point: it adds an object that is not part of the logo, and the iPhone click is the one claim that could not be tested.

## The handoff (shared by all)

```js
var a = big.getBoundingClientRect(), b = navLogo.getBoundingClientRect();
big.animate([{transform:'none'},
  {transform:'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px) scale(' + (b.width / a.width) + ')'}],
  {duration:850, easing:'cubic-bezier(.65,0,.2,1)', fill:'forwards'});
overlayBackground.animate({opacity:[1, 0]}, {duration:600, easing:'ease', fill:'forwards'});
page.classList.remove('pre');   // first-screen parts rise 26 px and fade in, staggered .12 s and .22 s
```

Use `transform-origin: 0 0` on the flying element. Hide the nav logo (`visibility:hidden`) while the opening runs and show it in the same frame the overlay is removed.
