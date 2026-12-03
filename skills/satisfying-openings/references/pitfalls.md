# Pitfalls met in real builds

Sections marked **Seen** were real defects found while building the Mainmast Media openings and site (they are in the craft log). Sections marked **Problem** are failure modes the code guards against. Read before debugging.

## A transform on an ancestor breaks `mix-blend-mode`

**Seen:** in The press, white letters blended with `mix-blend-mode: difference` over the black round. Scaling the whole SVG for the squeeze cut the letters off from the round: they vanished on white, and stayed broken even after the animation was cancelled.
**Why:** a transform creates a new stacking context, so the blended element blends only inside it.
**Fix:** squeeze the round, the letter and the accent one by one, each around the same centre. **Never put a transform on any ancestor of a blended element, not even a finished one.**

## Stale async steps after Skip or replay

**Problem:** after Skip or a replay mid-opening, the old run's `.then()` chain keeps animating over the new one.
**Fix:** a run counter. `reset()` increments it; every `sleep()` and every `animation.finished` checks `id === run` and rejects with `'stopped'` otherwise; the final `.catch` ignores `'stopped'` and `AbortError`. Also `document.getAnimations().forEach(a => a.cancel())` on reset.

## Skip triggers the act

**Problem:** pressing Skip also counts as a press on the overlay behind it.
**Fix:** `skip.addEventListener('pointerdown', e => e.stopPropagation())`, and ignore events whose target is inside Skip.

## Release lost outside the element

**Problem:** dragging off the round and lifting the finger elsewhere leaves it stuck half-pressed.
**Fix:** listen for `pointerup` and `pointercancel` on `document`, not on the element. Use `touch-action: none` on the overlay so the browser does not steal the gesture for scrolling.

## Measuring text before the font loads

**Problem:** letter positions computed from the fallback font make the logo jump when the web font arrives.
**Fix:** `Promise.all(fonts.map(f => document.fonts.load(f, sampleText))).then(() => document.fonts.ready).then(start, start)`. Start anyway if loading fails.

## Overflow at phone width

**Seen:** at 390 px the navigation overflowed by 21 px, two labels overlapped, a filter ran off screen, and the first screen ran 19 px past the fold on desktop.
**Fix:** check `document.documentElement.scrollWidth - innerWidth` at 390 px and at a wide window after every change. Shrink long names to fit (about 86 % of the viewport width).

## A round cap shows as a dot

**Seen:** an idle progress ring with `stroke-linecap: round` and full `stroke-dashoffset` still drew a blue dot at its start.
**Fix:** hide the ring (`opacity: 0` or `display: none`) until the press starts, or use a butt cap while empty.

## No sound at all on an iPhone

**Seen:** on the client's iPhone 17 Pro Max the finished site was silent and gave no tap in the hand.
**Why:** (1) every sound was dropped if the audio engine was not yet running, which on iOS is every first touch; there was no `touchend` in the unlock events. (2) The page used only `navigator.vibrate`, which no iPhone has.
**Fix:** when the context is not running, call `resume()` and play when its promise resolves; unlock on `touchend` too. For touch, flip a hidden system switch as the finger lifts. Both are in `assets/satisfying-sounds.js`.

## Sounds that are "not quite crisp" on a phone

**Seen:** the knock (165 to 88 Hz) was almost inaudible on the phone speaker: "something is missing".
**Why:** a phone speaker cannot reproduce notes that low.
**Fix:** on touch devices (`matchMedia('(pointer:coarse)')`) shift the big sounds about an octave up and raise the level; build small sounds above 300 Hz from the start.

## Sound sets chosen by description

**Seen:** two rounds of sets modelled on objects (glass, water drop, marimba; then felt, paper, pebble, cork) were all rejected by ear.
**Fix:** start from what is known about annoyance (loudness, then sharpness), build quiet pure-tone sets, and put a chooser on the real page so the person decides by listening on their own phone.

## Sound that works for you and not for visitors

**Problem:** sounds play in a dev browser launched with autoplay flags, or after you already clicked the page, so a first-visit silence is easy to miss.
**Fix:** test the first visit in a fresh profile without flags. Expect silence until the first touch, by design.

## Animations that never let go

**Problem:** `fill: 'forwards'` animations keep overriding later inline styles.
**Fix:** cancel them on reset, or commit the final state (`anim.commitStyles(); anim.cancel()`), when you need to change the same property later.

## Handoff to a hidden or moved target

**Problem:** the logo flies to the wrong place when the nav logo is not yet laid out, or has `display: none` on mobile.
**Fix:** read the target's rectangle at the moment of the handoff, not at start; if it has no size, fade the big logo out in place instead.

## Checking without a phone

A desktop Chrome window at 390 px, driven by a mouse, is not a phone. Name what was not checked every time: real touch, Android vibration, the iPhone switch click, Safari and Firefox, slow devices, and how the sounds actually sound.
