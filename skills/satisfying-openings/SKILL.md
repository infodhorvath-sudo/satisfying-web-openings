---
name: satisfying-openings
description: Design and build web page openings, intros and micro-interactions that feel satisfying, the "oddly satisfying" click of a well-made object, on phones and computers. Covers the one-touch opening (press, run, pull, switch, landing), the hit recipe (squash, shake, sound and vibration in the same instant), springs and overshoot, browser-made UI sounds with Web Audio, haptics on Android and the iPhone switch, autoplay and silent-mode limits, reduced motion, skip and once-per-visit rules. Use when someone asks for a satisfying, tactile, juicy or "feels good" website, a logo intro or splash, a page entrance, an animated logo reveal, a button or toggle that feels physical, UI sound effects, web haptics, game feel for a website, or why their intro feels cheap, slow or annoying. Also use for follow-ups such as adapting an opening to their logo, adding sound, making it work on iPhone, or extending the feel to buttons, menus and panels.
---

# Satisfying openings

A satisfying opening is not a film the visitor watches. It is **one small act that the page answers at once**, with weight, a short sound and, on a phone, a tap in the hand. Something that was incomplete closes, exactly, because the visitor did it.

This skill comes from a real build: the opening of the Mainmast Media site (see `references/case-study.md`). Everything here was researched, built, checked at 390 px and on desktop, and chosen by a real client. Treat the numbers as tested defaults, not laws.

## How to work with the person

1. **Learn the brand before drawing anything.** Ask (or read from their files) only what changes the design:
   - their logo or name, and what in it could start *incomplete* (a dot, a flag, an accent, a missing letter, a closed shape)
   - where visitors come from: mostly phones? iPhone or Android? (decides how much sound and touch can carry, see the device table below)
   - the tone: calm and premium, playful, technical, editorial
   - whether a visitor may be asked to do anything at all before the page (if not: The landing, or a silent reveal)
2. **Offer a choice, then build.** Show two to five options as one-line descriptions of *what you do, see, hear, feel*, with your pick and its weak point. People choose faster between felt descriptions than between technical ones. When you can, build all options into one switchable demo page (as `assets/five-openings-reference.html` does) so they can try them.
3. **Build on the starter.** `assets/satisfying-opening.js` is a finished, brand-agnostic version of The press with every guard below. Configure it, or copy its structure for another act.
4. **Verify honestly.** Check every option to the end at 390 px and on a wide window, with real pointer events, no console errors, no horizontal overflow. Then say plainly what you could not check: you cannot hear the sounds, and a headless browser is not a phone. Ask the person to listen and to try it on their own phone.
5. **Extend the feel to the site** once the opening is chosen (section "Beyond the opening").

## The eight rules (short form; sources in `references/research.md`)

1. **Completion.** The feeling comes from something open closing exactly: a perfect fit, a finished action. Make the name start incomplete and let the act complete it.
2. **Answer on touch-down.** React the moment the finger lands, never on release. Any delay you can notice breaks "I caused this".
3. **Weight.** Things arrive with speed, go slightly too far and settle (springs, overshoot). The harder the push, the bigger the answer. Polite ease-in-out from A to B reads as a slideshow.
4. **One hit = several answers at once.** Inside about 100 ms: a squash, a small shake, a sound, a tap in the hand. Never one effect alone. Every tap in the hand needs a visible cause.
5. **UI sounds are short, soft, and optional.** 30 to 150 ms for taps, mid-range pitch, quiet, and the page must work the same with sound off.
6. **No sound before the first touch.** Every browser blocks it; an iPhone on silent usually mutes Web Audio too. An opening that plays by itself is silent on a first visit.
7. **Touch in the hand: Android yes, iPhone only through the system switch.** `navigator.vibrate` works on Android, never in iOS Safari. Since iOS 17.4 Safari gives the system's small tap when a `<input type="checkbox" switch>` is flipped. Flipping a hidden one from the page as the finger lifts was felt on an iPhone 17 Pro Max in December 2026 (`SatisfyingSounds.buzz()` does this). Apple documents none of it and reports differ, so say so, and ask for a test on a real iPhone.
8. **Short, rare, leavable.** Once per visit, never on every page. Finishes by itself in about 4 s if untouched. A Skip link. Reduced motion gets the still logo.

## What a visitor can get, by device

| | Sees | Hears | Feels in the hand |
|---|---|---|---|
| iPhone | everything | after the first touch, only with the ring switch on | the system switch tap (undocumented; felt on a real phone) |
| Android | everything | after the first touch, if media volume is up | short vibrations |
| Computer | everything | after the first click | nothing |

**So sight must do the whole job alone.** Sound and touch are bonuses where they exist. Design and review the opening muted first.

## The five openings (details and numbers in `references/five-openings.md`)

| # | Name | The visitor does | Best for | Weak point |
|---|---|---|---|---|
| 1 | The landing | nothing; the name drops with weight, then the accent clicks on | brands that must not ask anything | silent and touchless on a first visit |
| 2 | The press | presses a round holding the mark; a ring fills; release opens it into the name | almost any brand; same feel on phone and desktop; fine muted | no tap in the hand on iPhone |
| 3 | The run | slides along a ghost name; each letter inks in with a rising note | playful, musical brands | leans on sound; longest |
| 4 | The pull | pulls the accent back on a rubber band; it snaps home, the name takes the hit, harder pull = harder hit | games, toys, energetic brands | needs a hint to be understood |
| 5 | The switch | flips one real switch; the name turns on from the centre out | when the iPhone click in the hand matters most | adds an object that is not the logo |

**Default pick: The press.** It is made only from the logo, one tap is enough, it reads well with no sound, and it was the client's choice in the case study.

**Inventing a sixth.** Find what in the logo can be incomplete and what single physical act would complete it: a lid that closes, a stamp that presses, a key that turns, a drop that falls into place, a string that is plucked. Then apply rules 2 to 8. Keep it to one act.

## The hit recipe

At the instant of impact, start all of these in the same frame:

- **squash**: `scale(1.05, .9)` then `scale(.985, 1.03)` then rest, about 380 ms, ease-out
- **shake**: 3 to 9 px decaying jitter, 300 ms (scale it with the force)
- **ripple**: letters dip and recover, staggered about 26 ms outward from the impact point
- **sound**: a knock or thud (under 200 ms)
- **vibration**: `navigator.vibrate(12 to 22)` for a hit, `5 to 8` for a tick
- **flash**: background briefly a shade darker, back in 450 ms (optional)

Two beats feel better than one: **heavy, then light** (the name lands, then the accent clicks on 400 to 500 ms later with a higher, smaller sound).

Springs: `cubic-bezier(.3,1.35,.5,1)` for things that pop in; `cubic-bezier(.2,.7,.2,1)` for things that arrive; a real spring loop (stiffness 560, damping 13, 4 substeps per frame) when the result must depend on the force. Keyframe recipes are in `references/motion-recipes.md`.

## Sound (recipes in `references/sound-recipes.md`)

- Make sounds in the browser with Web Audio: nothing to download, nothing to license, sample-exact timing. `assets/satisfying-sounds.js` has six finished sets (wood, glide, drop, block, thock, bright), a page turn, and the touch answer.
- **Two sizes of sound.** One fuller sound for the one big moment (the opening: *wood*), and a nearly weightless set for the many small touches inside the site (*glide*). This pairing was the client's choice after three rounds on a real phone.
- **What annoys is loudness first, sharpness second.** So frequent sounds are quiet (peaks around 0.05 to 0.1), pure tones, soft start (12 ms), short damped tail, nothing bright, only consonant steps.
- **Opening and closing are different sounds:** rising to open, falling to close.
- **Phone speakers cannot play low notes.** Nothing under 300 Hz for small sounds; on touch devices shift the big sound about an octave up and a little louder.
- Unlock the `AudioContext` on `pointerdown`, `pointerup`, `touchend`, `click`, `keydown` (capture phase). If a sound is asked for while the context is not yet running, **wait for `resume()` and then play**; do not drop it (on iOS that is every first touch).
- Never force sound through an iPhone's silent mode: it would stop the visitor's own music.
- Offer two or three sets on the real page and let the person pick by ear; do not argue for a sound in words.
- Offer a sound switch and remember it (`localStorage`).
- You cannot hear. Measure length, peak and clipping offline (`SatisfyingSounds.measure()`), and say the person has to judge by ear.

## Guards every opening needs

- Plays once per visit (`sessionStorage`); `?opening=1` forces it for testing.
- Finishes by itself after about 4.2 s untouched (the act performs itself, so the visitor still sees the idea).
- Skip button that stops propagation of `pointerdown` so it never triggers the act.
- `prefers-reduced-motion: reduce` shows the finished page at once.
- Keyboard: the pressable thing is a real `<button>`; Space and Enter press and release.
- Ends in a **handoff**: the name flies (FLIP) to its place in the navigation while the overlay fades and the first screen rises in under it. The opening must end on the real page, not on a blank.
- A run token: every async step checks it is still the current run, so Skip or a replay never leaves half an animation behind.
- Wait for `document.fonts` before measuring text.
- Check at 390 px for horizontal overflow; long names must shrink to fit.

Pitfalls found in real builds are in `references/pitfalls.md`. Read it before debugging.

## Beyond the opening

Once the opening works, the same feel should carry through the site, quietly:

- **Buttons give under the finger**: sink to 0.94 on `pointerdown` with a tick, pop to 1.05 and settle on release (`SatisfyingOpening.press(el)`).
- **Panels open with weight**: height grows 3 % past its target and settles (`SatisfyingOpening.unfold(el)`), with a knock.
- **The nav logo answers hover** with a small flutter of its accent.
- **Navigation to a section** can tick as it passes floors or items (a lift panel).
- Keep it rare: sound on meaningful acts only, never on scroll or hover.

## Questions people often ask next (answer them from the references)

- "Make it work with my logo / SVG": replace the word and mark, or draw the logo letter by letter as SVG `<text>`/paths so each part can move (see the reference demo's `logo()` function).
- "Can it vibrate on iPhone?": not with the vibration call. Safari's own switch tap can be used (`SatisfyingSounds.buzz()`); it was felt on a real iPhone 17 Pro Max but is undocumented by Apple, so it may change.
- "Give me other sounds" / "too loud" / "too sharp": switch sets (`SatisfyingSounds.use('thock')`), or write a new one by the rules in `references/sound-recipes.md`, measure it, and put a chooser on their real page.
- "Can it play sound on load?": no. Explain rule 6 and design for silence.
- "Make it faster / calmer / more playful": change durations and overshoot, not the structure; keep the hit's parts together.
- "Use it in React / Next / Vue": load the script once on the client (e.g. in a `useEffect` or a client-only component) with `window.SATISFYING_OPENING` set before it; nothing else changes.
- "It feels cheap": usually ease-in-out instead of springs, an effect arriving alone, a reaction on release, or a sound that is too long or too bright.

## Files

- `assets/satisfying-opening.js`: drop-in The press, configurable, all guards built in, plus `press()`, `unfold()`, `sfx()`, `buzz()` helpers.
- `assets/satisfying-sounds.js`: six sound sets, a page turn, the touch answer for Android and iPhone, `data-sound` attributes for no-code use, and `measure()`.
- `assets/five-openings-reference.html`: the original working demo of all five openings (`?o=1..5`), the source for mechanics of 1, 3, 4 and 5.
- `references/research.md`: the eight findings with sources.
- `references/five-openings.md`: each opening step by step, with timings.
- `references/motion-recipes.md`: keyframes, springs, handoff.
- `references/sound-recipes.md`: the six sets with exact recipes and measurements, the research on pleasant sounds, what a real iPhone taught, the touch answer.
- `references/pitfalls.md`: bugs met in real builds and their fixes.
- `references/case-study.md`: how the Mainmast Media opening was made, decision by decision.
