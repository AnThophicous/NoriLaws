# 07 · Layout

<task>Arrange so that the eye knows where to go before the mind asks, and let one algorithm carry the arrangement to every screen.</task>

<context>
A person recognises a kind of page almost at once and then uses what they already know about that kind. The author of this skill calls it **PVBRP**: standardisation by visualisation, based on page recognition. The field's names for its parts are mental model, design convention, Jakob's law (people spend most of their time on other sites) and pattern. It is a force. Decide where to ride it and where to break it.

Who owns each space (padding, gap, margin) and how layers stack (z-index, stacking contexts, the top layer): stage 07c.
</context>

<where_to_break>
| | Landing, portfolio, concept | App, dashboard, checkout |
|---|---|---|
| Composition of the first screen | break it | keep it |
| Where the menu is, what the logo does | keep | keep |
| What a link, a field, a close button do | keep | keep |
| Order of the argument | break if the story asks | keep |
| Density, rhythm, scale | yours | yours, quietly |

In a landing a standard composition is the failure: the visitor recognises the template and switches to skimming. In an app a surprising composition is the failure: the resident loses the second they had saved.
</where_to_break>

<hierarchy>
1. Write the ranking of what must be noticed: first, second, third. Nothing else has a rank.
2. Give the first at least twice the visual mass of the second. Mass is size, weight, contrast, isolation and, last, colour.
3. Emphasis also comes from silencing the neighbours.
4. Check by blur and by grey (`mind/seeing.md`).
5. Semantics and appearance are separate: an `h2` may be small.
</hierarchy>

<space>
Three scales, never mixed: **inside** a group (4 to 12px), **between** groups (24 to 48px), **between** chapters (96px and up, fluid). If two gaps that mean different things are within 30% of each other, the eye reads them as a mistake.

Space is what says who belongs to whom, before any line or box. Box only what must be separable: something moved, selected, compared or opened. A card around each sentence says that nothing is related.

Clear space works as in logos: what is important owns the emptiness around it, measured by a piece of itself.
</space>

<grid>
- Derive columns from content: the measure of the text, the width of the picture, the width of the notes. Twelve equal columns are a convenience.
- Every line drawn must be an edge of something. A hairline that touches nothing is costume.
- Break the grid with one element, far. Two small breaks look like errors.
- Align optically: round letters and shapes overshoot the line slightly; quotation marks and bullets hang outside it.
- Asymmetry needs a counterweight: a small dark thing far from the axis balances a large pale one near it.
</grid>

<repertoire>
Ways to own a first screen that are not "text left, box right". Each begins in a subject.

| Composition | Earned by | Seen in |
|---|---|---|
| Slab: a material covers part of the picture | a thing that separates, protects, reveals | hero-noise-glass |
| Door: the whole screen is one surface | a place you enter | hero-reeded-glass |
| Passage: something enters one edge and leaves at another | journeys, time, flow | hero-light-ribbons |
| Horizon: type stands in the landscape and is cropped by it | scale, effort, distance | hero-dither |
| Poster: one enormous cropped subject under a centred line | an object worth looking at | hero-halftone |
| Scatter: words thrown and caught | bodies, music, play | hero-scatter-invert-blur |
| Corners: the centre is empty, words hold the four corners | a world with one tiny protagonist | hero-liquid-lens (near it) |
| Low left: type on the ground, sky above | weather, night, nature | hero-aurora |
| Object: the page is the thing itself (ticket, map, label, score) | things with a strong printed form | yours to make |
| Ring: pictures on a band in space, words in the hole | an archive, a body of work | yours to make |
</repertoire>

<moniscalling>
A term of this skill's author: **moni**tor + **scaling**. The interface is treated as a physical screen inside the screen: a thin bezel of constant thickness, one side thickened into a rail of the same material, and a content well whose corner comes from the THIN bezel.

```
r = max(0, R - t)     R outer radius, t thin bezel.  Never R - rail: that would square the corner beside the rail.
```
Keeping `r` constant makes the curve look poured out of the bezel. The bezel stays in px across screens (hardware does not scale); on a phone t and R go to zero, because the device is the frame, and the rail becomes a dock.

```css
.shell { --t: 6px; --R: 22px; --rail: 56px; --r: max(0px, calc(var(--R) - var(--t)));   /* compute r HERE, where its inputs change */
  display: grid; grid-template-columns: var(--rail) 1fr; padding: var(--t) var(--t) var(--t) 0; border-radius: var(--R); background: #0e0e10; }
.well  { border-radius: var(--r); overflow: clip; background: #fbfbfa; }
@media (max-width: 760px) { .shell { --t: 0px; --R: 0px; grid-template: 1fr auto / 1fr; padding: 0; } .rail { grid-row: 2; } }
```
Full piece: `examples/html/app-calm.html`. Other uses: a whole page inside the bezel; a hero that shrinks into a frame as it leaves; a product shot. `corner-shape: squircle` is Chromium only: progressive, and never mixed with circular corners in the same nest.
</moniscalling>

<one_algorithm>
Do not port a design screen by screen. Write rules that contain every screen, and reserve media queries for changes of IDEA (sideways becomes downwards), not of size. It is less code, fewer tokens, and it is right at 1130px too.

```css
:root {
  --edge: clamp(1.15rem, .6rem + 2.4vw, 3rem);                         /* page margin */
  --chapter: clamp(5rem, 3rem + 9vw, 11rem);                           /* between chapters */
  --s-1: clamp(.5rem, .46rem + .18vi, .625rem);  --s-2: calc(2 * var(--s-1));  --s-3: calc(3 * var(--s-1));  --s-5: calc(5 * var(--s-1));
}
/* 1 · centred measure with bleed lanes: text in the middle, images to the edge, no wrappers */
.page { display: grid; grid-template-columns: [full-start] minmax(var(--edge), 1fr) [text-start] minmax(0, 68ch) [text-end] minmax(var(--edge), 1fr) [full-end]; }
.page > * { grid-column: text; } .page > .bleed { grid-column: full; }
/* 2 · as many columns as fit, never wider than the screen */
.fit { display: grid; gap: var(--s-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); }
/* 3 · side by side while there is room, then stacked: no query */
.switch { display: flex; flex-wrap: wrap; gap: var(--s-3); } .switch > * { flex: 1 1 calc((40rem - 100%) * 999); min-inline-size: 0; }
/* 4 · main + side, where the main refuses to be thin */
.aside { display: flex; flex-wrap: wrap; gap: var(--s-5); } .aside > :first-child { flex: 1 1 17rem; } .aside > :last-child { flex: 999 1 0; min-inline-size: min(55%, 100%); }
/* 5 · parts answer to their container, not to the screen */
.part { container-type: inline-size; } .part h3 { font-size: clamp(1.1rem, .8rem + 3cqi, 2rem); }
/* 6 · full height that survives mobile bars, with a floor for short windows */
.first { min-height: max(36rem, 100svh); padding-block-end: max(var(--edge), env(safe-area-inset-bottom)); }
/* 7 · concentric corners at any depth */
.nest { border-radius: var(--R); padding: var(--gap); } .nest > * { border-radius: max(0px, calc(var(--R) - var(--gap))); }
```

Use orientation when the IDEA turns: in `hero-noise-glass.html` the pane slides sideways in landscape and comes down like a blind in portrait, with the same markup and the same variable, under `@media (max-aspect-ratio: 1)`.

In shaders and drawings the same holds: make slope, size and count functions of aspect ratio, or a gentle diagonal at 1440 becomes a cliff at 390.

**Grid traps that were real here.** A grid child's percentage height with an auto row can grow the row past the container: write `grid-template: 100% / 100%`. Text columns need `minmax(0, 1fr)` or long words push the page wide. Overlapping children need `position: relative` on all, or paint order betrays you.
</one_algorithm>

<chain>
Order desk for a ceramics studio. What is read first? Which order. Second? What it needs. Third? Its details. So three panes in that order, left to right, as every mail client taught. Where may it be ours? In the object: a window on a desk, so a thin shell and art outside it. Widths: the sidebar holds its longest word, 208; the list holds a name and a time, 340; the rest is for reading, capped at 720 so lines stay short. Phone: one pane at a time, rail becomes dock. No new screens were designed.
</chain>

<examples>
<example verdict="reject">

```html
<section class="grid grid-cols-2 items-center gap-12"><div>badge, h1, p, two buttons, stats</div><img class="rounded-2xl shadow-2xl"></section>
<section class="grid grid-cols-3 gap-6">card card card</section>
```
Error: the question "what goes beside the text?" was answered before the question "what is this page a picture of?". The second section has three cards because three fit.
</example>
<example verdict="ship">
Ask what the product does physically and let the page do it: separate, open, pass, rise, print, fall, gather. Then place the sentence where that picture is calmest.
</example>
</examples>

<gate>From the empty space alone, what belongs to what? Drag the window from 320 to 1600: where does it break, at which exact width?</gate>
