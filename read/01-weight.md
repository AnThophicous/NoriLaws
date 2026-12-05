# 01 · Weight: what the eye sees first

<task>Find the order in which a screen is seen, by looking blurred, reading the skeleton and measuring the weights. Compare it with the order the brief needs. Where they differ, change weights until they agree.</task>

<context>
Every element on a screen has a weight: how strongly it pulls the eye before anything is read. Weight is not importance. Importance is decided in the brief; weight is what the pixels actually do. A pale diagram can outweigh a headline, three bright sticky notes can outweigh the sentence they decorate, a grey wall of paragraphs can outweigh a heading that is too small to lead. The visitor gets the weights, never the intentions (law 1).

You cannot see weight by reading the code, and you are bad at seeing it on your own render, because you know what you meant. So read it three ways, from the coarsest to the most exact.
</context>

<what_gives_weight>
| Signal | Heavier when | Note |
|---|---|---|
| **Area** | it covers more of the screen | the strongest signal; a block of text has area too |
| **Contrast with what is behind it** | it separates strongly from its background | a bright shape on dark, or dark on light, weighs more than a mid tone |
| **Colour** | it is saturated among neutrals | the only accent on the screen is seen at once (law 3) |
| **Isolation** | space surrounds it | one short line alone in space outweighs a longer one in a crowd |
| **Faces and eyes** | a face is present, or looks at something | people look at faces, and then where the face looks (law 5) |
| **Motion onset** | it starts moving | a start calls the eye; a loop is soon ignored (law 4) |
| **Quantity** | there are many of it | five small bright things add up to one large one; nobody counts them one by one |
| **Position** | it sits top left, or alone in the centre | expected places are looked at first (law 13) |

Weight adds up across elements. The question is never "is this element heavy?", it is "is anything heavier than the one thing?"
</what_gives_weight>

<three_passes>
**1. The blur.** Blur the whole page and look at the screenshot. What you still see is what weighs.

```js
document.documentElement.style.filter = 'blur(8px)';   // then take the screenshot; remove the line afterwards
```

Verified on `examples/html/text-hierarchy.html` at 1440 by 900: blurred, the flat version shows two things, the pale blue block of its diagram and its blue button, and its headline is a thin grey bar. The ordered version shows its four-line headline first, as the largest dark mass on the page. That is the difference between the two, seen in one second.

**2. The skeleton.** Read only the display line, the headings, the ledes and the actions, in order (stage 06b). That is what a scanner reads (law 9). If the skeleton does not tell the story, weights will not save it.

**3. The weight map.** `read/weight-map.js` lists the elements of the first screen, heaviest first. For each text and each solid surface:

> weight = the share of the screen it covers × its contrast with what is painted behind it ÷ 21, in percent

so 1.00 means one percent of the screen at the strongest possible contrast. Text counts the box of its glyphs, not its padding. Images, video, canvas and SVG are listed apart with their share of the screen, because contrast cannot score a picture: judge them with the blur. Text over a picture is marked "on an image: measure the pixels" (see `<pixels>` below). Surfaces that cover more than half the screen are treated as the background, not as weight.

Run it with Playwright, or paste it into the browser console:

```js
await page.addScriptTag({ path: 'read/weight-map.js' });
const { ranked, media } = await page.evaluate(() => weightMap(10));
console.table(ranked);
```

It ranks; it does not measure perception. Faces, motion and isolation are not in the number. Use it to catch the obvious mistake: something that is not the one thing weighing more than the one thing.
</three_passes>

<measured>
All measured in Chromium, first screen only.

**The same story, flat and ordered** (`examples/html/text-hierarchy.html`, 1440 by 900):

| Ordered version | Weight | Contrast | Flat version | Weight | Contrast |
|---|---|---|---|---|---|
| h1, the display line | **6.70** | 14.99 | first paragraph ("We are excited...") | **2.25** | 11.79 |
| second paragraph | 2.56 | 14.99 | second paragraph | 2.19 | 11.79 |
| lede | 1.55 | 14.99 | h1 ("Lido Reopening Update") | 0.61 | 11.79 |
| deck | 1.49 | 14.99 | caption | 0.39 | 11.79 |
| first heading | 0.30 | 14.99 | heading "Overview" | 0.10 | 11.79 |
| meta | 0.10 | 6.64 | meta | 0.05 | **2.66** |
| eyebrow | 0.04 | 6.64 | eyebrow "NEWS" | 0.02 | **4.38** |

In the ordered version the display line weighs 2.6 times the next element and the small roles weigh least, which is the order of the brief. In the flat version the headline is the third heaviest thing, under two paragraphs of warm-up, and the meta and eyebrow fail contrast.

**A desk of objects** (`examples/html/hero-compositions.html`, composition 2). Before the fix, the paper props were near white on a dark desk:

| Width | Headline | All props together, before | All props together, after |
|---|---|---|---|
| 1440 | 5.63 | 4.41 | 2.69 |
| 390 | 4.31 | **11.68** | 3.14 |

On a phone the props weighed almost three times the sentence: the page said "notes" before it said what the designer does. The fix was two decisions, both visible in the file: the papers were dimmed to paper under a desk lamp (their own text still reads at 5.75 to 7.75:1), and on a phone only two props stay, the problem ("31% leave here") and the answer ("Oh, that was it?"). The headline leads at both widths.
</measured>

<pixels>
When text sits on a photograph, a film or a gradient, contrast depends on the pixels behind each letter. Measure them:

1. Record the box of each piece of text (a `Range` around its text nodes, so padding is not counted).
2. Make all text transparent (`color: transparent !important`) and take a screenshot of the same area.
3. For every pixel inside each box, compute the contrast between the text colour (blended by its alpha) and that pixel. Keep the worst.
4. If the worst is under 4.5:1 for body sizes or 3:1 for large text, darken or lighten the picture under the text (a scrim, a crop, a different frame of the film) and measure again.

Verified on the four compositions of `examples/html/hero-compositions.html` at 1440 and 390: every piece of text measured between 6.59:1 and 18.42:1 on the pixels behind its glyphs. The frames there are stand-ins; with the person's real photograph or film, measure again, on several frames of a film.
</pixels>

<order>
Write two lines, and compare them:

> **The eye's order** (from the three passes): the papers, then the headline, then the link.
> **The brief's order**: what she does (the headline), the proof (the props), where to go (the link).

Then change weights, smallest change first:

| The wrong thing is first because | Change |
|---|---|
| it is larger | shrink it, or crop it |
| it is brighter or more saturated | lower its contrast or its chroma; keep the accent for the one thing |
| there are many of it | fewer of it; on a phone, fewer still |
| it moves | let it stop, or start after the one thing |
| the one thing is too small or too quiet | raise the one thing before lowering everything else |
</order>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| The render looks right to you | "It matches my intention." | "I know what I meant. I blur it and run the weight map: what is actually first?" |
| A decorative layer | "It's only decoration, it doesn't compete." | "Decoration has area and contrast too. I measure it against the headline, summed." |
| A phone layout | "Same elements, stacked." | "Stacked, the props sit beside the headline at the same size. I measure again at 390; usually fewer props." |
| Text over a photograph | "White text with a shadow is always readable." | "I measure the worst pixel behind the letters, and the shadow is not a measurement." |
| The headline feels weak | "Add a gradient to the headline." | "What outweighs it? Lower that first; then, if needed, raise the headline by size, not by effects." |
</thinking>

<examples>
<example verdict="reject">
A product page whose first screen has a headline at 40px, a looping 3D object covering half the screen in saturated purple, four logos of press mentions in full colour, and a chat bubble that bounces in the corner. Asked which element leads, the agent answers "the headline, it's the h1".

The wrong reasoning: importance read from the markup, not from the pixels. Blurred, the purple object and the bouncing bubble are the page; the h1 tag changes nothing the eye does.
</example>

<example verdict="ship">
The same first screen, read before delivery: the blur showed the object first; the weight map put the four logos above the headline. The object was made smaller and calmer, so it stops looping after its entrance. The logos went to grey at a lower contrast, under the action. The headline went from 40px to 64px. Measured again, the headline was first at 1440 and at 390, and the record holds the before and after numbers.
</example>
</examples>

<gate>Paste the eye's order and the brief's order for the first screen at 1440 and 390, the top five rows of the weight map with their contrasts, the media list, and the worst pixel contrast of any text over a picture. Say what you changed where the orders differed, and the numbers after.</gate>
