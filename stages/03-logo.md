# 03 · Logo

<task>Open the logo gate. If a mark must be drawn, draw it as a senior identity designer, then protect it.</task>

<context>
New projects often have no logo, and agents fill the hole without asking: initials in a gradient square. A logo is the one piece the company carries for decades. It identifies; it does not explain or sell. Paul Rand: "A logo doesn't sell (directly), it identifies", and its meaning comes from the quality of what it stands for (Logos, Flags, and Escutcheons, 1991).
</context>

<gate_protocol irrevocable="true">
Ask, usually in the same message as branding: do you already have a logo? Is it in the branding? If so, send me the vector. If not, I can draw a projection: what do you have in mind, and what should it never look like?

Until answered, set the name in the brand's type, plainly, and mark it as provisional. Never invent a symbol silently. Never redraw, trace, "improve" or recolour a logo you received.
</gate_protocol>

<instructions>
1. **Gather** the name, how it is said, what the thing does, its tools, gestures, shapes, and the marks of neighbours (to stay away from them).
2. **Decide the kind.** Wordmark when the name is short or odd. Lettermark when the name is long. Symbol when it must work tiny or without language. Combination when both lives are needed. Start from wordmark: it needs the least fame.
3. **Find the one idea.** A logo holds one. Places to look: the initial and the object sharing a contour; the negative space; one continuous line; a cut that repeats in every letter; a gesture of the work; a shape in the architecture.
4. **Silhouette before everything.** Black, filled, no detail. Sagi Haviv's studio does not touch colour until it has a distinctive silhouette it can own.
5. **Construct.** Few radii, few angles, one stroke. Build on a module, then correct by eye: circles overshoot, horizontals look thicker than verticals, acute joints need thinning. The craft, measured: stage 03b (construction, optics, small drawings, outlining, the top bar).
6. **Test** with the table below.
7. **Check neighbours.** Search for similar marks in the same field and tell the person it is not a legal clearance.
8. **Show one to three** projections, each with its idea in one sentence, in use and in black. Let the person choose.
9. **After approval, freeze it.** Write the guidelines. From then on you follow them too.
</instructions>

<tests>
| Test | Pass when |
|---|---|
| One colour | identical in black on white and white on black |
| 16px | still that mark and no other (simplify the small drawing if needed) |
| Blur | recognisable when you squint |
| Telephone | a stranger draws something close from your spoken sentence |
| Memory | someone who saw it for five seconds sketches it an hour later |
| Neighbour | among ten competitors it is found first |
| No caption | if there is a hidden idea, missing it costs nothing |
| Stitch | could be embroidered, stamped, cut from vinyl |
| Ten years | contains nothing that dates it: gradient, trendy cut, device |
</tests>

<masters>
- **Rand:** the effectiveness of a logo depends on distinctiveness, visibility, usability, memorability, universality, durability, timelessness. The only mandate is that it be reproducible in one colour and in exceedingly small sizes.
- **Haviv:** appropriate (in personality, not illustration), memorable, simple. "We can describe it to somebody, or doodle it on a piece of paper. That's a good test."
- **Lindon Leader**, on the arrow in FedEx: it is "a hidden bonus", and "punch lines that need to be explained are neither funny nor memorable".
- **Michael Bierut**, on a campaign mark: "so simple that a first-grader could do it with construction paper".
- **Research:** recognition rises with marks that are natural, harmonious and moderately elaborate (Henderson and Cote 1998). Asked to draw ten famous logos from memory, about 16% of 156 people came near perfect, and the simple ones survived best (Signs.com 2017, a commercial study).

Rand doubts that appropriateness matters much and Haviv puts it first. Resolve it this way: the mark need not depict the business, but its temperament must not contradict it.
</masters>

<reading_good_marks>
Look at these in your memory and learn the reason, never the drawing. A panda in one unbroken line: protection of something that could disappear, drawn without lifting the hand. Three stripes living as a mountain, a trefoil and a globe: one idea strong enough to own three shapes. A siren redrawn over decades by removing: the ring of words left because nobody needed them any more. A rooster made of a few quarter circles and one open line: geometry that still crows.
Each has an intention you can say in one sentence, a constraint that gave it form, and something left out.
</reading_good_marks>

<thinking source="examples/html/app-calm.html">
Kiln & Co., ceramics. Reflexes: a pot, a flame, a K in a circle. All category. What is theirs? The arch of the kiln door. An arch is also an "n". Two arches, one inside the other, are a door inside a door: the oven and the piece in it. Outer arch as a line, inner arch as a solid: outline and mass, raw and fired. Telephone: "a thick arch with a solid little arch standing inside". 16px: two shapes, survives. One colour: born that way. Nothing to explain.

```svg
<svg viewBox="0 0 32 32" role="img" aria-label="Kiln and Co.">
  <path d="M6 27V13a10 10 0 0 1 20 0v14" fill="none" stroke="currentColor" stroke-width="3.2"/>
  <path d="M11 27v-9a5 5 0 0 1 10 0v9" fill="currentColor"/>
</svg>
```
The inner radius is half the outer one: the same family. `currentColor`, so the mark has no colour of its own and cannot be used wrong in one.
</thinking>

<examples>
<example verdict="reject">
"JK" in chrome italics, bevelled, inside a ring, inside a compass star, with stripes and a drop shadow, on blue.
Error: effort was mistaken for identity. Five ideas, so none. Remove the effects and only two letters remain, which is the truth about it.
</example>
<example verdict="reject">
`<div class="logo">` with a four-pointed star character typed before "Lumina", and gradient text.
Error: a punctuation mark from a font is nobody's property. It is the sparkle of a thousand tools.
</example>
</examples>

<guidelines_template>
After approval, deliver a sheet with:

- **Anatomy:** module, angles, stroke, the one-sentence idea.
- **Clear space:** measured by a piece of the mark itself (the height of a letter, the diameter of its circle), on all sides. The same logic governs everything: an important thing owns the empty space around it.
- **Minimum size** for screen and print, and the simplified drawing below it.
- **Colour:** allowed pairs only, positive and negative. One-colour always allowed.
- **Lockups:** horizontal, stacked, symbol alone. With a partner: optically equal height, a thin divider, the module on each side.
- **On images:** where it may sit, and the minimum contrast.
- **Never:** stretch, rotate, outline, crop, recolour, add shadow or glow, texture, use as a mask for a photograph, retype in another font, animate in a way that breaks its shape, put on a busy area.
- **Files:** SVG with a viewBox, `currentColor` or named inks, outlined text, a `<title>`.
</guidelines_template>

<instructions_for_use>
In the interface the logo is a link to home, with an accessible name, optically aligned with the first column, at one size per breakpoint range. It does not move, glow or change colour on hover. If the page must animate it once, draw the construction, then leave it alone.
</instructions_for_use>

<gate>Say the idea in one sentence. Show 16px and one colour, rendered. Was the question asked? Was it approved, and is it now untouchable?</gate>
