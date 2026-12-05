# 06 · Typography

<task>Choose the voice of the page and set it by eye and by formula: family, scale, leading, tracking, measure, arrangement.</task>

<context>
Type is what most of an interface is made of. It can carry an entire page alone, and it is where a careless page is betrayed first: default weight, default spacing, five sizes that are almost the same. Rules change by room: a landing's type performs, a portfolio's signs, an app's disappears.
</context>

<rooms>
| | Landing | Portfolio | App |
|---|---|---|---|
| Display | clamp to 5 to 9rem, or fitted to the width | whatever the work can stand beside | none; titles 20 to 24px |
| Ratio between levels | 1.333 to 1.618, few levels | free, consistent | 1.125 to 1.2 |
| Body | 17 to 20px | 16 to 18px | 13.5 to 15px, 16px in inputs on phones |
| Weights | two, far apart or very quiet | one or two | 400, 500, 600 |
| Arrangement | stacked or scattered | scattered welcome | strict lines and columns |
| Figures | proportional | proportional | tabular |
</rooms>

<choosing>
Choose from the world in stage 02, in this order.

1. **Temperament.** Say how the subject moves: soft, dry, heavy, quick, precise.
2. **Structure that moves like that.**

| Temperament | Structure | Families to look at (open licences) |
|---|---|---|
| calm, care, body, children | round terminals, open counters | Gabarito, Nunito, Figtree, Onest, Quicksand |
| neutral tool | quiet grotesk | Instrument Sans, Geist, Hanken Grotesk, Schibsted Grotesk |
| engineered, wide, technical | variable width grotesk | Mona Sans, Archivo, Anybody, Familjen Grotesk |
| poster, sport, heat, distance | condensed and heavy | Big Shoulders, Barlow Condensed, Sofia Sans Extra Condensed |
| odd, local, human | grotesk with bumps | Bricolage Grotesque, Rethink Sans, Gantari |
| data, terminal, record | mono, only where columns align | JetBrains Mono, Martian Mono, Commit Mono |
| old, ceremonial, watchmaking | serif, at dominant scale | see below |

3. **Language.** Every glyph the real text needs, accents included. Set the person's longest real word.
4. **Axes.** A variable family with width, optical size or weight gives contrast without a second family.
5. **Licence**, and a file you can host.

These are places to start looking. A family is not original because it is on a list, and the one you always reach for is your default.
</choosing>

<scope>
Before taste, ask where the type will live. If the interview (stage 01) did not say, ask: "Will this brand live only on the site, or also in ads, social posts and print?" The answer narrows the faces before the temperament chooses among them.

| Where it lives | What the type must survive | Choose |
|---|---|---|
| **Site and ads, one brand** | a phone, one second of attention, small text over photographs and video, compression | one sturdy sans with a large x-height, open shapes and a distinct I, l and 1. Rounded or humanist when the temperament allows. It must work at 12px in a feed and at 120px in a hero. |
| **Site only, an interface** | long reading, labels, dense screens, numbers | a quiet text sans with tabular figures (`<figures>`); the personality comes from layout and one display cut |
| **Site only, one that must stand apart** | the first glance (law 1), a few large words | an expressive display face for headlines only: graffiti, hand lettering, a distorted or experimental cut. A legible text face does everything else; never in body text, labels or buttons. |
| **Ads only, a campaign** | the thumb scrolling past | the heaviest legible cut, few words, very large |
| **Time is the product** (watches, tailoring, books, wine, some hospitality) | a promise of age and care | a serif may lead (`<serif>`) |

Measured with fontTools on the files Google Fonts serves, weight 400: the x-height and the stem (the H's vertical stroke), both as a share of the cap height, and whether the face has tabular figures.

| Face | x-height ÷ cap | stem ÷ cap | Tabular figures |
|---|---|---|---|
| Bricolage Grotesque | .783 | .139 | yes |
| Archivo | .767 | .138 | yes |
| Inter | .750 | .128 | yes |
| Geist | .746 | .121 | yes |
| Rubik | .743 | .140 | yes |
| DM Sans | .720 | .120 | no |
| Quicksand | .719 | **.090** | no |
| Public Sans | .715 | .128 | yes |
| Figtree | .714 | .121 | yes |
| Nunito | .687 | .115 | digits already equal |
| Fraunces (serif) | .689 | .166 | no |
| Newsreader (serif) | **.636** | .125 | digits already equal |

A larger x-height reads larger at the same size, which matters in ads and small interface text. A thicker stem survives small sizes, compression and busy photographs. Quicksand is round and friendly on a site, but its stem is the thinnest measured: too faint for an ad at 400, so use 600 or more, or a sturdier round face (Nunito, Rubik).

**The test for a brand that lives in ads:** set the person's name, headline and a price at 12px over a phone-sized photograph, and at 120px in a hero. If either fails, it is the wrong face for this scope, however beautiful.
</scope>

<serif>
Avoid serifs by default. The reason is precise: a high-contrast serif has become the costume agents wear to look tasteful (generation 2 in `mind/disgust.md`).

It belongs where time is the product: watchmaking, tailoring, old houses, books, some law and hospitality. And there it must **dominate**: enormous, few words, real italics used as italics, hairlines that survive the screen. A timid serif at 48px over cream is the corpse itself. Calm brands want round sans, not serif.

Avoid is not forbid. A serif chosen well and paired well is beautiful, and it is not slop. It works when all four are true:

1. **The subject asks for it**: time, craft, editorial reading. Not "to look premium".
2. **It has a job**: the display voice or the reading voice. Never a decoration on a sans page.
3. **It is paired by contrast of structure and harmony of proportion** (`<pairing>`): the serif speaks, a sans runs the interface (labels, meta, buttons), and their x-heights sit together on one line.
4. **It is set with care**: optical sizes on, real italics, tight tracking in display, a text cut for text.

Newsreader for the reading and the headline, with Public Sans for labels, meta and actions, is measured in `examples/html/text-hierarchy.html` (stage 06b). Keep serifs out of an ad's small text: Newsreader's x-height is the smallest in the table above.
</serif>

<scale>
Pick a ratio and compute; never invent sizes one at a time. Keep few levels and make each clearly different.

Fluid size between two widths, in rem so zoom and user settings still work:

```
slope     = (max - min) / (maxWidth - minWidth)
intercept = min - minWidth * slope
size      = clamp(min, intercept + slope * 100vi, max)        everything in rem
1rem to 2rem between 20rem and 90rem  ->  clamp(1rem, 0.7143rem + 1.4286vi, 2rem)
```

```css
:root {                                             /* ratio 1.2 at 320px, 1.333 at 1440px */
  --t-0: clamp(1rem, .9643rem + .1786vi, 1.125rem);
  --t-1: clamp(1.2rem, 1.1144rem + .4281vi, 1.4996rem);
  --t-2: clamp(1.44rem, 1.2803rem + .7986vi, 1.999rem);
  --t-3: clamp(1.728rem, 1.4604rem + 1.338vi, 2.6646rem);
  --t-4: clamp(2.0736rem, 1.6513rem + 2.1117vi, 3.5519rem);
  --t-5: clamp(2.4883rem, 1.8465rem + 3.2091vi, 4.7347rem);
}
```

Keep `max` at or under 2.5 times `min` so text can still reach 200% by zoom (Barvian's argument for WCAG 1.4.4), and always keep a rem part: pure `vw` does not zoom. A single giant word that behaves as a picture may exceed this; then repeat its content in readable text and test at 200%.
</scale>

<leading_and_tracking>
Both are functions of size. Bigger needs less of each.

```
leading   body 1.45 to 1.6   ·   lead 1.35 to 1.45   ·   heading 1.05 to 1.2   ·   display .85 to 1.0
          longer lines need more, dark backgrounds slightly more, all-caps less
tracking  t(px) = -0.0223 + 0.185 * e^(-0.1745 * px)   em      (Inter's published curve)
          12px ~ +0.000   14px ~ -0.006   16px ~ -0.011   24px ~ -0.020   48px and up ~ -0.022
```

The curve is drawn for one neutral grotesk. From 48px up continue by eye, usually -0.03 to -0.05em, until letters nearly touch and none does. Faces with a display cut already did this; check before tightening twice. Capitals and small labels open, +0.05 to +0.12em. Never letterspace lowercase text.

Look at pairs at 5x: "rn" must not become "m", "AV" must not leave a hole, the hyphen must not stick.
</leading_and_tracking>

<micro>
```css
h1, h2 { text-wrap: balance; text-box: trim-both cap alphabetic; }   /* Baseline since Aug 2026: the box ends where the ink ends */
p, li  { text-wrap: pretty; max-inline-size: 62ch; }                  /* 45 to 75 characters; pretty is progressive, no Firefox yet */
.num   { font-variant-numeric: tabular-nums; }                        /* prices, tables, counters, clocks */
:root  { font-optical-sizing: auto; -webkit-font-smoothing: antialiased; }
```

- After `text-box` trims, gaps must grow: the descender of a tight headline now enters the space below it. This was a real defect in two of our heroes.
- `balance` has a line limit and is for headings. Never balance long text.
- Pure black on pure white, and pure white on pure black, glare in long reading. Move each a step in, within contrast.
- Light text on dark looks heavier: drop a weight or open the tracking slightly.
- Real italics, real small caps, real fractions, or none. Never faux.
- The last line of a paragraph should not be one short word. A headline should not break between an article and its noun.
</micro>

<figures>
In most faces each digit has its own width. In Geist the 1 is 384 units wide and the 0 is 663 (measured with fontTools). A number that changes then shakes, and a column of prices does not line up. Tabular figures give every digit the same box: 600 units in Geist.

- **Tabular** for whatever changes or stacks in a column: timers, counters, prices, tables, dates in lists.
- **Proportional** inside a sentence: "In 2011 I ran 111 km in 11 days" set with tabular figures has a hole beside every 1.
- **No mono needed.** A monospaced font also aligns the column, but it changes the whole component's voice. Tabular figures keep the brand's face.

```css
.timer, .price, td.num { font-variant-numeric: tabular-nums; }   /* Tailwind: tabular-nums */
```

If nothing changes, the face has no tabular figures. Check it in the browser:

```js
// true when the face has tabular figures: six 1s and six 0s take the same width
async function hasTabular(family) {
  await document.fonts.load(`400 100px "${family}"`);
  const width = (text) => { const s = document.createElement('span');
    s.style.cssText = `font: 400 100px "${family}"; font-variant-numeric: tabular-nums; position: absolute; white-space: pre`;
    s.textContent = text; document.body.append(s); const w = s.getBoundingClientRect().width; s.remove(); return w; };
  return Math.abs(width('111111') - width('000000')) < 0.5;
}
```

Verified in Chromium with the Google Fonts files: Geist and Rubik pass (360 and 371.41 pixels for both strings at 100px). DM Sans fails: 187.2 pixels for the 1s against 410.41 for the 0s. A face without tabular figures should not set prices and tables: choose another, or give the numbers a second face that has them.
</figures>

<files>
Host locally in WOFF2, subset to the scripts used, prefer one variable file. Preload only the face of the first screen. `font-display: swap` for text, with a metrics-matched fallback so nothing jumps:

```css
@font-face { font-family: "Brand"; src: url(/fonts/brand.woff2) format("woff2"); font-weight: 300 700; font-display: swap; }
@font-face { font-family: "Brand Fallback"; src: local("Arial"); size-adjust: 98%; ascent-override: 96%; descent-override: 24%; line-gap-override: 0%; }
:root { --type: "Brand", "Brand Fallback", system-ui, sans-serif; }   /* tune the overrides to YOUR face, by overlaying both */
```
</files>

<espalhacionismo>
A term of this skill's author: text that is not stacked line under line but **spread across the field**, its pieces adjusting to one another to make an effect. Scattered on purpose, held by a hidden order.

**When it is earned:** the subject moves, separates, searches, falls, orbits, plays. Dance, music, film, fashion, play, archives, portfolios. Not for insurance claims.

**Laws of the scatter**
1. The DOM is a plain sentence, in order. Placement is visual only.
2. Each piece shares at least one line with something: a column, a baseline, the edge of an image. Otherwise it is noise.
3. Contrast of scale is brutal: one size enormous, one small, nothing between.
4. The eye has one path. Trace it with a finger. If there are two, remove a piece.
5. Empty space is a piece. Group it; do not distribute it evenly.
6. Small text stays on calm ground. Only display type crosses images.
7. Portrait is recomposed with the same pieces and other coordinates, never shrunk.

```css
h1 { display: contents; }                                           /* the sentence stays one heading */
h1 span { grid-area: var(--r) / var(--c) / auto / -1; justify-self: var(--j, start); white-space: nowrap;
          font-size: clamp(3.1rem, 10.6vw, 13rem); line-height: .8; letter-spacing: -.055em; }
@media (max-aspect-ratio: 1) { h1 span:nth-child(2) { --r: 3 !important; --c: 1 !important; } }
```
```html
<h1><span style="--r:3;--c:1">Nothing </span><span style="--r:4;--c:7;--j:end">here holds </span><span style="--r:7;--c:2">still.</span></h1>
```
Keep the spaces inside the spans: without them a screen reader says "Nothinghere". `display: contents` on headings has had accessibility bugs; check the heading still appears in the accessibility tree.
</espalhacionismo>

<inversion>
Type that inverts over whatever passes behind it, one of the most beautiful things a page can do.

```css
.field { isolation: isolate; background: #efeff1; }               /* the blend must not leak to the rest of the page */
.over  { color: #fff; mix-blend-mode: difference; }                /* white minus pale = near black; white minus red = cyan */
```

**The mathematics of its failure.** Result is |1 - b|. Contrast against b vanishes where b is about .5. So what passes under inverted type must be near black, near white or strongly saturated. Over mid grey, skin, sky or faded photographs it disappears. Darken the image, or move the word.

- The text and the thing behind it must share a stacking context; `isolation`, `transform` or `opacity` between them silently kills the effect.
- A button inside a difference layer inverts too. Set it white so it becomes black, and its label black so it becomes white.
- Only for display sizes. It cannot be guaranteed for reading text.
- Combined with motion-blurred images (stage 13) the two complete each other: the smear gives the colour, the type answers it. `examples/html/hero-scatter-invert-blur.html`.
</inversion>

<chain>
Night trains. Temperament: smooth, long, quiet speed. Structure: something that can be narrow for a long sentence and wide for a name, so a width axis: Mona Sans. Two sentences, two states: asleep and awake. So the second line takes 62% ink: the tone carries the meaning, it is not decoration. 84% width and light weight because the light behind is the loud thing. Station names at normal width: they are signs, not voice.
</chain>

<examples>
<example verdict="reject">

```css
h1 { font-family: "Playfair Display", serif; font-size: 48px; line-height: 1.5; font-weight: 700; }
h1 em { color: #8b5e3c; } .eyebrow { text-transform: uppercase; letter-spacing: .2em; font-size: 12px; }
```
Error: a display face at a text size with text leading; emphasis on words the sentence does not stress; an eyebrow because headings "have" eyebrows. Four inherited habits, no decision.
</example>
<example verdict="ship">

```css
h1 { font: 420 clamp(2.7rem, 1rem + 5.5vw, 6.5rem)/.98 "Mona Sans", system-ui, sans-serif; font-stretch: 84%; letter-spacing: -.03em; text-box: trim-both cap alphabetic; }
h1 span + span { color: rgb(244 239 230 / .62); }
```
One family, two widths, two tones, each with a reason from the subject. Contrast of the second tone was checked on the darkest and the brightest pixel behind it.
</example>
</examples>

<vocabulary>
Words you need to see what you are doing.

| Term | What it is | Why it matters on screen |
|---|---|---|
| x-height | height of lowercase letters | high x-height reads larger at the same size; compare faces at equal x-height, not equal font-size |
| cap height | height of capitals | aligns icons and trims boxes (`text-box`, `1cap`) |
| counter | the enclosed space in a, e, o | open counters survive small sizes and blur |
| aperture | how open c, e, s are | open apertures read faster in interfaces |
| terminal | the end of a stroke | round terminals feel soft, sheared ones feel sharp |
| contrast | thick to thin variation | high contrast faces fail at small sizes and on low-density screens |
| width | condensed to extended | condensed packs headlines; extended feels technical and loud |
| optical size | drawings made for a size | small cuts are sturdier, display cuts are finer; use `font-optical-sizing: auto` |
| tracking | space added to all letters | follows size: tighter large, looser small and caps |
| kerning | space between specific pairs | always on; check AV, To, Ty, LT at display size |
| leading | line height | follows size and measure |
| measure | line length | 45 to 75 characters for reading, the strongest single readability control |
</vocabulary>

<pairing>
Most interfaces need one family. Pair only when two voices are needed, and make the difference obvious.

- **One family, many roles**: weight, width, size and case give enough contrast for almost every product. Linear, Cuberto and Lusion each run their whole site on one family.
- **Contrast of structure, harmony of proportion**: a grotesk with a humanist, a sans with a serif, a display with a text face. Similar x-heights make them sit together on one line.
- **Never two similar faces**: two geometric sans read as a mistake, not as a pair.
- **Mono only for data**: tables of numbers, code, timestamps, identifiers. A mono used as costume on labels is a tell.
- **Superfamilies** (sans and serif drawn together) are the safest pair when two are needed.
</pairing>

<rules_that_hold>
Adapted from Matthew Butterick's *Practical Typography* and from interface practice. Each has a reason.

1. **Size, leading, measure and face decide most of readability.** Fix these four before anything else. On the web body text lives around 15 to 25 px (Butterick); interfaces around 13 to 16 px; mobile reading at 17 px (iOS default body).
2. **Curly quotes and apostrophes**, real dashes: hyphen in words, en dash for ranges (9–17 h), em dash rarely. One space after a full stop.
3. **Bold or italic, sparingly, never together.** Emphasis that is everywhere is nowhere.
4. **All caps for less than one line**, always with 5 to 12% extra letterspacing, never for paragraphs.
5. **Real small caps or none** (`font-variant-caps: all-small-caps` only if the font has `smcp`/`c2sc`).
6. **Underline only links**, with `text-underline-offset` and a thickness that matches the weight.
7. **Centred text sparingly**: one or two lines. A centred paragraph has no left edge to return to.
8. **Hyphenate justified text, or do not justify.** Justified text on the web without hyphenation opens rivers. `hyphens: auto` needs a correct `lang`.
9. **Numbers by context**: tabular in tables, prices and timers (`<figures>`); oldstyle can sit in running text of a book-like face; lining in interfaces.
10. **No faux styles**: no synthetic bold, italic or small caps. Load the real weights or choose another face.
11. **Hang punctuation where possible**: quotes and bullets outside the text edge. `hanging-punctuation` works only in Safari; elsewhere use a negative `text-indent` on the opening quote.
12. **Kerning always on** (the default), and check display pairs by eye.
</rules_that_hold>

<sizes_by_platform>
| Context | Body | Small | Titles | Notes |
|---|---|---|---|---|
| Reading web | 17 to 20 px | 15 px | fluid, up to 2.5x min | leading 1.5 to 1.6 |
| Web app (desktop) | 13.5 to 15 px | 12.5 to 13 px | 18 to 24 px | three text levels |
| iOS | 17 pt (22 pt leading) | 13 pt footnote, 11 pt minimum | 34 pt large title | Dynamic Type must scale it |
| macOS | 13 pt | 10 pt minimum | 15 to 26 pt | |
| Android (Material) | 14 to 16 sp | 12 sp | 22 to 32 sp | sp scales with user settings |

Apple's defaults and minimums are from the HIG typography page; check the current Dynamic Type table before relying on exact values.
</sizes_by_platform>

<display_craft>
Large type is drawing, not text. At 64 px and up:

- Tighten tracking until letters nearly touch and none does; then check the pairs at 5x.
- Leading under 1: .85 to .98. Accents and descenders must not collide; test "Çãé" and "gjpqy".
- Break lines by meaning, not by width: "Fall asleep in Porto. / Wake up in Paris." Use `<br>` or spans with `display: block`, and recheck at every width.
- One weight. Two weights in one display line is a second idea.
- Optical margin: round letters (O, C) and punctuation slightly outside the left edge.
- Fit to width when the word is the image: compute the size from the container (`cqi`) and the word's measured advance.

```css
.display { container-type: inline-size; }
.display h1 { font-size: clamp(3rem, 13.5cqi, 11rem); line-height: .9; letter-spacing: -.035em; text-wrap: balance; }
.display h1::first-letter { margin-inline-start: -.04em; }   /* optical margin for a round first letter; tune per face */
```
</display_craft>

<text_over_images>
- Place text where the picture is calm; darken that zone inside the picture or with a local gradient, never a grey sheet over everything.
- Measure contrast at the worst pixel behind each line, in the worst frame.
- Light text over images gains from slightly heavier weight and a hair of extra tracking.
- Body text never sits over a busy picture.
</text_over_images>

<more_examples>
<example verdict="reject">

```css
body { font-family: Inter, sans-serif; font-size: 14px; line-height: 1.2; }
p    { max-width: none; text-align: justify; }
h1   { font-size: 48px; font-weight: 800; letter-spacing: .02em; }
.label { text-transform: uppercase; letter-spacing: 0; font-size: 11px; }
```
Five errors with reasons: body leading too tight for reading; unlimited measure; justified without hyphenation; a heavy display opened instead of tightened; capitals without tracking.
</example>
<example verdict="ship">

```css
:root { font: 400 1.0625rem/1.55 "Hanken Grotesk", system-ui, sans-serif; font-optical-sizing: auto; -webkit-font-smoothing: antialiased; }
p      { max-inline-size: 64ch; text-wrap: pretty; hyphens: auto; }
h1     { font-size: clamp(2.5rem, 1.4rem + 4.6vw, 5.5rem); font-weight: 560; line-height: .96; letter-spacing: -.035em; text-wrap: balance; }
.label { font-size: .75rem; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; }
.price { font-variant-numeric: tabular-nums; }
```
</example>
<example verdict="ship" about="dark mode">

```css
@media (prefers-color-scheme: dark) {
  :root { color: oklch(.93 .005 85); background: oklch(.17 .008 260); }
  p { font-weight: 380; letter-spacing: .005em; }        /* light on dark looks heavier and tighter: compensate */
}
```
</example>
</more_examples>

<gate>List every size on the page and its role. Remove one: was it missed? Show the headline at 5x.</gate>
