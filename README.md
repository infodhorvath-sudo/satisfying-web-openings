<p align="center"><img src="docs/images/hero.png" alt="Satisfying web openings: a Claude skill" width="100%"></p>

# Satisfying web openings

**A Claude skill for web pages that feel good to touch.** The visitor does one small act, and the page answers at once: with weight, a short sound and, on a phone, a tap in the hand. Like the click of a well-made object.

It comes out of a real build. We designed the opening of the [Mainmast Media](examples/mainmast/) site with Claude: research first, five openings to try, the client picked one, and it shipped. This repository packages everything we learned so your Claude can do the same for your site, and keep going when you ask for more.

**[Try it live](https://infodhorvath-sudo.github.io/satisfying-web-openings/)** · **[Hear the sounds](https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/sounds/)** · **[Play all five openings](https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/mainmast/demo.html?o=2)** · **[Install](#install)**

## The five openings

| 1 The landing | 2 The press | 3 The run | 4 The pull | 5 The switch |
|:-:|:-:|:-:|:-:|:-:|
| <img src="docs/images/o1-landing.gif" width="150" alt="The landing"> | <img src="docs/images/o2-press.gif" width="150" alt="The press"> | <img src="docs/images/o3-run.gif" width="150" alt="The run"> | <img src="docs/images/o4-pull.gif" width="150" alt="The pull"> | <img src="docs/images/o5-switch.gif" width="150" alt="The switch"> |
| Nothing to do. The name lands with weight, then the flag clicks on. | Press the round. A ring fills. Let go and it opens into the name. | Slide along a ghost name. Each letter inks in with a rising note. | Pull the flag back on a rubber band. Harder pull, harder hit. | Flip one real switch. On iPhone, the click is felt in the hand. |

The grey circle is the finger. The GIFs have no sound; [the live demo](https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/mainmast/demo.html?o=2) does, after your first click.

## The sounds

<a href="https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/sounds/"><img src="docs/images/sound-board.png" alt="The sound board: six sets of touch sounds you can press and hear" width="100%"></a>

Six sets of small touch sounds, all made by the browser: no audio files, nothing to license. **[Press them on the sound board](https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/sounds/)** (on an iPhone, turn the ring switch on).

| Set | What it's like | Good for |
|---|---|---|
| **Opening wood** | round and woody, falls a little | one big moment, like the opening |
| **Glide** | one pure tone that slides up to open, down to close | every small touch inside a site |
| **Warm drop** | two steady notes a fifth apart | calm, musical pages |
| **Soft block** | a small wooden block | crisp but gentle |
| **Thock** | a good keyboard key | tools and dense interfaces |
| **Bright** | the first version: sharper, louder | playful pages and games |

Plus a paper page turn, and a tap in the hand on Android and iPhone.

These are the real sounds of the Mainmast Media site. It took three rounds on the founder's own iPhone to get there: two rounds modelled on objects (glass, pebbles, cork) were rejected, and the third, built from research on why sounds annoy (loudness first, sharpness second), got "Now we're talking". The site uses **wood for the opening and Glide for everything inside**.

Use them with one file and no code:

```html
<script src="satisfying-sounds.js" defer></script>
<button data-sound="tick">Save</button>
<button data-sound="open">Menu</button>
```

Or from code: `SatisfyingSounds.use('glide')`, `SatisfyingSounds.play('open')`, `SatisfyingSounds.buzz(14)`. Get [`satisfying-sounds.js`](skills/satisfying-openings/assets/satisfying-sounds.js); the recipes and measurements are in [`sound-recipes.md`](skills/satisfying-openings/references/sound-recipes.md).

## Install

Pick the one you use. Each takes about a minute.

### 🖥️ Claude Code (terminal, VS Code, desktop app)

**Easiest: let Claude do it.** Paste this sentence into Claude Code:

> Install the satisfying-openings skill from github.com/infodhorvath-sudo/satisfying-web-openings as a plugin.

**Or type it yourself.** Run these two lines in Claude Code, one after the other:

```
/plugin marketplace add infodhorvath-sudo/satisfying-web-openings
/plugin install satisfying-openings@satisfying-web-openings
```

Then start a new Claude Code session. That's it.

<details>
<summary>Without the plugin system (copy the folder)</summary>

```bash
git clone https://github.com/infodhorvath-sudo/satisfying-web-openings
cp -r satisfying-web-openings/skills/satisfying-openings ~/.claude/skills/
```

To use it in one project only, copy it into that project's `.claude/skills/` folder instead.
</details>

### 💬 claude.ai and the Claude app

1. Download **[satisfying-openings.zip](https://github.com/infodhorvath-sudo/satisfying-web-openings/releases/latest/download/satisfying-openings.zip)**. Don't unzip it.
2. In Claude, open **Settings → Capabilities**.
3. Make sure **Code execution and file creation** is on (skills need it).
4. Under **Skills**, click **Upload skill** and choose the zip.
5. Make sure the new skill's switch is on.

### 🧩 Claude API / Agent SDK

The skill is a standard folder with a `SKILL.md`: [`skills/satisfying-openings/`](skills/satisfying-openings/). Upload it as a custom skill, or put it in your agent's skills directory.

### ✅ Check that it works

Ask Claude:

```
Make my website's opening feel satisfying. What are my options?
```

If the skill is active, Claude talks about *one small act*, five openings (the landing, the press, the run, the pull, the switch), and what each device can hear and feel. You don't need to name the skill; Claude loads it when your request is about this kind of feel.

### 🚫 No Claude? Use just the code

Copy [`satisfying-opening.js`](skills/satisfying-openings/assets/satisfying-opening.js) into your site and add two lines (see [The drop-in](#the-drop-in-in-two-lines) below).

## Then just ask

The skill loads by itself when your request is about this kind of feel. Some ways to start:

```
Give my site an opening that feels satisfying. The logo is in ./public/logo.svg.
Show me two openings for a calm, premium brand and tell me which you'd pick.
Build The press with our name and our orange.
Make every button and menu on the site feel physical, with soft sounds.
These sounds are too sharp. Give me three quieter sets to try on my phone.
Can my page vibrate on iPhone? Can it play a sound when it loads?
Our intro feels cheap and slow. What's wrong with it?
```

Claude will ask what it needs (your logo, your visitors' phones, your tone), offer options described as *what you do, see, hear and feel*, build them into a page you can try, check them at phone and desktop width, and tell you plainly what it could not check, such as how the sounds really sound.

## What's inside

```
skills/satisfying-openings/
├── SKILL.md                         the method: rules, the five openings, the hit, sound, guards
├── references/
│   ├── research.md                  eight findings, with sources and how firm each one is
│   ├── five-openings.md             each opening step by step, with timings and numbers
│   ├── motion-recipes.md            springs, overshoot, squash, shake, ripple, handoff
│   ├── sound-recipes.md             six sound sets with recipes, the research, what an iPhone taught
│   ├── pitfalls.md                  what broke in real builds and how it was fixed
│   └── case-study.md                how the Mainmast Media opening was made
└── assets/
    ├── satisfying-opening.js        drop-in "The press" for any brand, no dependencies
    ├── satisfying-sounds.js         six sets of touch sounds + the tap in the hand, no dependencies
    └── five-openings-reference.html all five openings, working, in one file
examples/
├── starter/                         the drop-in on a sample brand
├── sounds/                          the sound board: press and hear every sound
└── mainmast/                        the original research page and demo (case study)
```

### The drop-in, in two lines

```html
<script>window.SATISFYING_OPENING = { word: 'Acme Studio', accent: '#ff5a1f' };</script>
<script src="satisfying-opening.js" defer></script>
```

<img src="docs/images/starter.gif" width="220" align="right" alt="The drop-in on a sample brand: press the round, it opens into Acme Studio and flies to the nav">

Put `data-opening-target` on your nav logo (the name flies there at the end) and `data-opening-in` on the parts of the first screen that should rise in after it. It plays once per visit, replays with `?opening=1`, finishes by itself after 4.2 seconds, has Skip, works with Space and Enter, and shows the page at once for people who prefer reduced motion. It also gives you `SatisfyingOpening.press(el)` for buttons and `SatisfyingOpening.unfold(el)` for panels. [See it on a sample brand](https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/starter/?opening=1).

## The ideas behind it

<img src="docs/images/anatomy.png" alt="Anatomy of one hit: squash, shake, ripple, sound and vibration start in the same frame, then a lighter second beat" width="100%">

1. **Completion.** The feeling comes from something open closing exactly. The name starts incomplete and the visitor completes it.
2. **Answer on touch-down,** never on release.
3. **Weight.** Things arrive fast, go a little too far, settle. A harder push gets a bigger answer.
4. **One hit is several answers at once:** squash, shake, sound, vibration, all in the same frame.
5. **Sounds are short and soft** (30 to 150 ms), and the page works the same without them.
6. **No sound before the first touch.** Browsers forbid it, and silent iPhones mute it.
7. **Vibration works on Android only.** On iPhone, Safari's own switch tap can be used instead.
8. **Short, rare, leavable:** once per visit, about four seconds, a Skip link.

<img src="docs/images/devices.png" alt="What a visitor can get by device: everyone sees everything; sound only after the first touch; vibration on Android, and on iPhone only through a real switch" width="100%">

Sources and how firm each finding is: [`research.md`](skills/satisfying-openings/references/research.md). There are no controlled studies of satisfying web openings, so the skill marks what is platform fact and what is practitioner opinion.

## Case study: Mainmast Media

<img src="docs/images/case-study-research-page.png" alt="The research page made for the Mainmast Media founder: findings on the left, the openings playing in a phone frame on the right" width="100%">

Mainmast Media makes music, films, books, cartoons and games, and owns every label it makes them under. Its logo has a small blue flag instead of a dot on the i, so the logo is *incomplete until the flag is on*. Every opening is a way of putting it there.

The page above is the original working page Claude made for the founder: the research, a table of what each device can do, the five openings described as *you do / you see / you hear / you feel / weak point*, and a phone that plays them. The founder chose **2, The press**. It went into the brand book, the sounds were made softer ("I like the sound"), and the same feel was carried into the site's buttons and panels. <img src="docs/images/case-study-brand-book.png" alt="The Mainmast Media brand book: the opening went into its Motion and Sound and touch sections" width="100%">

The full story is in [`case-study.md`](skills/satisfying-openings/references/case-study.md), and the original pages are in [`examples/mainmast/`](examples/mainmast/) ([live](https://infodhorvath-sudo.github.io/satisfying-web-openings/examples/mainmast/)).

## Honest limits

- The sounds were measured (length, loudness, no clipping), not heard by Claude. They were chosen by ear by the founder on one phone, an iPhone 17 Pro Max. You judge them on yours.
- The tap in the hand on iPhone was felt on that same phone in December 2026. Apple does not document it, so it may stop working.
- Built and checked in Chrome at 390 px and on desktop, with real pointer events. Not checked on Android phones, Firefox, or desktop Safari. Android vibration comes from documentation, not from a test on a device.
- The drop-in opening got the iPhone fixes after that phone test; the drop-in itself has not yet been tried on an iPhone.
- Browser rules on sound and vibration change. The skill tells Claude to check for newer facts when a decision depends on them.

Found something on a real phone? Please [open an issue](https://github.com/infodhorvath-sudo/satisfying-web-openings/issues).

## License

Code and docs: [MIT](LICENSE). The Mainmast Media name and logo, and its label names, are not part of that licence; they appear only as a case study. Build on it with your own brand.
