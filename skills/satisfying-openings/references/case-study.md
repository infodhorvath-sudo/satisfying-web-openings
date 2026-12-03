# Case study: the Mainmast Media opening

Mainmast Media is an independent media company: it makes music, films, books, cartoons and games, and owns every label it makes them under. Its site was designed with Claude in December 2026. This is how the opening was made, in order, so you can follow the same path with the person you are helping.

## The logo it had to work with

`maınmast media`: "mainmast" in Archivo Black, "media" in Archivo Medium, both ink (#111111). The i has no dot; instead a small blue (#2E6BFF) flag flies from its stem. A second mark is a black round with a white m and the flag. Blue is used sparingly: the flag, one button per screen, nothing else.

That flag is what made the openings possible: **the logo is incomplete until the flag is on.** Every opening is a way of putting it there.

## 1. The brief

After seeing two earlier sets of silent logo openings, the founder asked for something harder: five openings that give a "satisfying feeling", phone first, then computer, "maybe in sound, maybe in how it's hit", with full research. Mid-work he clarified: not for the game studio, for the company web page.

## 2. Research before design

Nine web searches across Apple's interface and haptics guidance, Chromium and WebKit autoplay rules, Material and Microsoft sound guidance, game-feel practice, and writing on "oddly satisfying" media. The result is `research.md`. One finding decided everything: **a page may not make a sound before it is touched, an iPhone on silent usually mutes it, and only Android can vibrate.** So the opening became one small act by the visitor, sight carries everything, and sound and touch are extras.

## 3. Five openings, one switchable demo

Built as two pages: a research page with the findings, a device table, each opening described as *you do / you see / you hear / you feel / built on / weak point*, and a phone-sized frame that plays them; and a demo page (`?o=1..5`) that is also embedded in the frame. All five finish by themselves after 4.2 s, have Skip, and end in the same handoff to the real first screen. Five sounds were synthesised with Web Audio and measured offline (35 to 173 ms, peaks 0.10 to 0.48, no clipping), but not listened to.

The page ended with a recommendation (The press) and a second choice (The switch, if the iPhone click in the hand matters most), plus an honest list of what could not be checked.

**One defect in the round:** scaling the whole SVG for the press squeeze broke the blended letters (see `pitfalls.md`). Fixed by squeezing the parts one by one.

The original pages are in this repository under `examples/mainmast/`.

## 4. The choice

The founder chose number 2, **The press**. Reasons given in the recommendation: it is made only from the logo, one tap is enough, it feels the same on phone and computer, and it reads well with no sound.

## 5. Into the brand book

The opening went into the brand book's motion section, with the rules that came with it: once per visit, never on every page, 4.2 s self-finish, Skip, reduced motion gets the still logo. Sound and touch got their own section.

## 6. Softer sounds

The first sounds were bright (triangle waves, sharp noise transients). They were redone as the soft "wood" recipe: pure sine tones that fall slightly, a slow 12 ms start, nothing above 2.6 kHz. The founder's verdict: "I like the sound."

## 6b. The real phone

That evening the site was opened on the founder's iPhone 17 Pro Max. First: "I don't hear anything. I don't feel it." Two bugs (sounds dropped before the audio engine woke; vibration that iPhones do not have), fixed the same hour. Then: it works, "but not quite crisp, something is missing": the low knock was below what a phone speaker can play, so on phones the sounds moved an octave up.

He then asked to hear other touch sounds. Two rounds of sets modelled on objects were rejected ("not so loud and more intuitive and satisfying"). The third round began with research into why sounds annoy, and produced four quiet pure-tone sets. His answer: "Now we're talking… the opening we should leave as it is, I like the sensation, but once you're inside the web, we should go glide."

So the site has two sizes of sound: **wood** for the opening, **glide** (rising to open, falling to close) for everything inside. All sets are in `assets/satisfying-sounds.js`.

## 7. The feel spreads through the site

On the finished site the opening plays once per visit (`sessionStorage`, `?opening=1` replays it), and the same language continues quietly: buttons give under the finger with a tick and pop on release, opened panels grow a little too far and settle with a knock, the nav logo's flag flutters on hover, and a sound switch in the footer is remembered between visits.

## What carried over to this skill

- Research first, and say which findings are firm and which are practitioner opinion.
- Describe options as felt experiences, with a recommendation and each option's weak point.
- Build all options into one page the person can play with.
- Check everything you can (390 px and wide, real pointer events, no errors, no overflow) and list what you could not.
- Let the person's ears and phone be the final test. Three rounds of sound were decided in minutes each on a real phone; none could have been decided on paper.
