# What the research says

Collected for the Mainmast Media opening (December 2026) from how phone makers, browser makers and interface designers produce the feeling, and from what psychology says about "oddly satisfying" things.

**Caution first:** there are no controlled studies of satisfying web openings. What follows is platform documentation (firm) and practitioner guidance and hypotheses (marked as such). Say this to the person when you cite it.

## 1. The feeling comes from completion: something that was open closes, exactly

Writers on "oddly satisfying" videos point to the same two things again and again: a perfect fit and a finished action. Psychologists explain it with our discomfort at unfinished tasks and a "just right" sensation. These are hypotheses; nobody has studied the videos directly.

**Apply:** the name starts incomplete (no dot on the i, a ghost, a button) and the opening is the act of completing it.

Sources: [Live Science](https://www.livescience.com/62091-oddlysatisfying-videos-satisfying.html), [Discover Magazine](https://www.discovermagazine.com/why-are-oddly-satisfying-videos-sosatisfying-218)

## 2. The answer has to begin under the finger, at once

Apple's teaching on touch interfaces starts here: a button reacts the moment it is touched, not when the finger lifts. A delay you can notice breaks the feeling that you caused what you see.

**Apply:** every opening reacts on `pointerdown`, before anything else happens.

Source: [Apple, Designing Fluid Interfaces (WWDC 2018)](https://developer.apple.com/videos/play/wwdc2018/803/)

## 3. Things should have weight: they arrive with speed, go slightly too far, and settle

Movement on springs, where the bounce depends on how hard you pushed, reads as a real object. Movement that eases politely from A to B reads as a slide show.

**Apply:** marks and letters overshoot and settle; in The pull, a harder pull gives a harder hit.

Sources: [Apple, Designing Fluid Interfaces](https://developer.apple.com/videos/play/wwdc2018/803/), [Invisible Details of Interaction Design](https://every.to/p/invisible-details-of-interaction-design) (practitioner essay)

## 4. One good hit is several small answers at the same instant

People who tune how a hit feels in games describe it as five to eight tiny responses inside about a tenth of a second: a squash, a small shake, a sound, a tap in the hand. Apple says the same from the other side: what you see, hear and feel must agree, and each tap in the hand must have a visible cause.

**Apply:** on every landing the letters dip, the sound plays and the phone taps together. No effect appears alone.

Sources: [Apple HIG: Playing haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics), a [craft guide on impact feedback](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills/game-feel) (practitioner; the figure is a rule of thumb)

## 5. Interface sounds are short, soft, and never carry the meaning alone

Guidance from Google and Microsoft agrees: sounds that repeat should be very short, in the middle of the hearing range, quiet, and the page must work the same with sound off. Designers' rules of thumb put a tap at 30 to 150 ms.

**Apply:** sounds made by the browser, measured at 35 to 173 ms in the first set; nothing to download or license.

Sources: [Material Design: Applying sound to UI](https://m2.material.io/design/sound/applying-sound-to-ui.html), [Microsoft: Sound](https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-sound), [Toptal UX sounds guide](https://www.toptal.com/designers/ux/ux-sounds-guide) (practitioner)

## 6. A web page may not make a sound until the visitor touches it

This is a rule of every current browser, on phones and computers. On an iPhone with the ring switch set to silent, Web Audio is normally muted as well, although reports differ between iOS versions.

**Apply:** this decides the whole design. An opening that plays by itself is silent on a first visit. Sound is only possible as the answer to the visitor's own first touch, and it is a bonus many phones will not play.

Sources: [Chromium: autoplay policy for Web Audio](https://groups.google.com/a/chromium.org/g/blink-dev/c/5Y1BqbGauEs), [WebKit bug 251532](https://bugs.webkit.org/show_bug.cgi?id=251532)

## 7. A tap in the hand works on Android; on iPhone a website has exactly one way to get it

Android browsers let a page vibrate the phone briefly (`navigator.vibrate`). Safari on iPhone has never allowed it. The one exception: since iOS 17.4 the system's own switch (`<input type="checkbox" switch>`) gives a small click in the hand when it is flipped, also on a web page. A developer write-up said that flipping such a switch by script was closed in iOS 26.5.

**What a real phone showed (December 2026, iPhone 17 Pro Max):** a hidden switch created by the page and clicked through its label as the finger lifts *did* give the tap. One flip reads as a light tap, two flips 110 ms apart as a stronger one. This contradicts the write-up, or the closing does not cover this path. Either way it is undocumented and may change.

**Apply:** on Android vibrate at touch-down; on iPhone flip the hidden switch on `click` so the tap lands with the sound (`SatisfyingSounds.buzz()`). The switch opening uses a visible real switch, the safest form of the same thing.

Source: [Web Vibration API: haptic feedback on Android and iPhone](https://dev.to/wingo-ui/web-vibration-api-haptic-feedback-on-android-and-iphone-32bk) (developer write-up; no statement from Apple was found), plus the client's own phone test

## 8. Keep it short, keep it rare, let people leave

Apple reserves sound and taps for significant moments because they turn unpleasant when overused. Guidance on opening screens says they should not hold a visitor longer than needed and should be skippable.

**Apply:** one opening per visit, never on every page. It finishes by itself after about four seconds if nobody touches it, has a Skip link, and is replaced by the still logo for people who asked their device to reduce motion.

Sources: [Apple, WWDC 2021](https://developer.apple.com/videos/play/wwdc2021/10278/), [Android: Splash screens](https://developer.android.com/guide/topics/ui/splash-screen), [UXPin](https://www.uxpin.com/studio/blog/splash-screen/) (practitioner)

## 9. What makes a small sound pleasant: quiet first, then not sharp

Added after two rounds of sounds were rejected on a real phone. A listening study of 129 sounds found annoyance is predicted first by loudness, then by sharpness (high-frequency energy); roughness and tonality add little. Classic psychoacoustics (Fastl and Zwicker) agrees: sensory pleasantness falls as sharpness and roughness rise. A 100-person study of 30 device sounds ties how a UI sound feels to its attack time, release time, spectral centre and pitch (only the abstract was read). Material Design adds: the more often a sound plays, the shorter and subtler it must be.

**Apply:** frequent touch sounds are quiet pure tones with a soft start and a short tail, nothing bright, nothing under 300 Hz (phone speakers), only consonant steps, rising to open and falling to close. Keep one fuller sound for the one big moment. Details and recipes: `sound-recipes.md`.

Sources: [annoyance study, PMC7536169](https://pmc.ncbi.nlm.nih.gov/articles/PMC7536169/), *Human Behavior and Emerging Technologies* DOI 10.1155/hbe2/5925146 (abstract only), [Material Design: Applying sound to UI](https://m2.material.io/design/sound/applying-sound-to-ui.html). No study was found on click or "thock" preference itself.

## Device table

| | Sees | Hears | Feels in the hand |
|---|---|---|---|
| iPhone | everything | after the first touch, only with the ring switch on | the system switch tap (undocumented; felt on a real phone) |
| Android phone | everything | after the first touch, if media volume is up | short vibrations |
| Computer | everything | after the first click | nothing |

Sight has to do the whole job by itself. Sound and touch make it better where they exist.

## Before relying on platform facts

Browser and iOS behaviour changes. If a decision hangs on finding 6 or 7 and you can search the web, check for newer statements first, and tell the person the date of what you found.
