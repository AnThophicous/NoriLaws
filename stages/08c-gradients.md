# 08c · Choosing a gradient

<task>Decide whether a gradient belongs at all, then which kind, where it lives, in which colour space and how often it appears. A gradient is light or material with a reason. Without the reason it is wallpaper, and wallpaper is the most recognisable slop on the web.</task>

<context>
The linear gradient is every agent's favourite: two colours, one angle, one line of CSS, almost no thought. Purple to blue at 135 degrees behind a headline, the headline itself in a gradient, a glowing gradient button, gradient digits in a stat row: that is the first generation of slop (`mind/disgust.md`), and visitors recognise it in a glance.

Linear is not forbidden. Most of the time it is simply too common to say anything. The deeper rule is the same as for any strong element: **repeated, it loses its charm.** A gradient that appears once, where the light of the subject really is, is a pleasure. The same gradient on the field, the buttons, the cards, the headings and the icons is a theme nobody chose.

This stage spends tokens on purpose. Look at all twelve kinds, understand what each one reads as, and decide where a gradient deserves to be, where it does not, and where the person would hate it. Stage 08 holds the anatomy of a gradient that is light (a dark, masses, a slope, a crest, grain) and the shader fields. Stage 02c holds the palette the colours come from.

Awwwards' article on gradients describes the current direction: after their return in backgrounds and images (Spotify's duotone photographs), gradients see "their use extended to secondary elements within the composition, such as hovers, titles, 3D elements, icons, and more", and "with gradient mesh the surface of the gradient is distorted to generate a freeform shape." Its poster names the kinds below; `examples/html/gradients.html` draws eleven of them as circles filled edge to edge, and the twelfth (a gradient over an image) on a photograph, where it belongs.
</context>

<kinds>
| Kind | Reads as | Belongs | Never |
|---|---|---|---|
| **Irregular** (a mesh, free shapes, warped) | liquid, organic, sound, smell | the field of music, perfume, a mood; slow if it moves | behind text that must be read; on every section |
| **Radial ramp** (concentric) | a sun, heat, a focus | behind one subject at one moment: a sunrise, a stage light | centred behind a headline like a target |
| **Blurred** (two inks meeting softly) | print, fog, two inks | a poster ground, a cover, a hover state | pink to purple as the brand because it is pretty |
| **Edgy** (hard edges meeting soft) | paper, a fold, a cut | editorial, fashion, a cover | calm tools, long reading |
| **Landscape** (horizontal bands) | a horizon, an hour of the day | place and travel: a hotel's dusk, a ferry's dawn | a "sunset" for a product with no place |
| **Multicolor** | a festival, a crowd | rarely: an event, with a dark to rest on | the default "vibrant" look |
| **Retro** (spectrum) | light through a prism, the 80s | physics, an archive, a revival with a reason | a rainbow on a button |
| **Duotone** | two inks, a system | photographs, a brand's two colours, a set of covers | two bright hues with no dark |
| **Tricolor** | dusk, a flag, a mood | with one colour clearly dominant | three equal masses fighting |
| **Volume mesh** (a shaded body) | an object with a skin | a fruit, a planet, a product, a 3D form with one light | orbs floating with nothing to be |
| **Banding** (steps) | a poster, 8-bit, steps of time | posterisation on purpose; a scale of levels | by accident, in a subtle dark gradient |
| **Gradient and image** (a gradient map) | a lit photograph, a printed set | tinting the person's photographs into one family | a coloured veil that hides the photograph |
</kinds>

<no_neon>
A gradient that looks like neon has failed even when its kind and place are right. Three things cause it, and each can be measured on the render, in OKLCH.

1. **Chroma too high.** Saturated masses next to each other vibrate. Keep the masses of a gradient at or under about 0.16 of chroma unless the brand's own colour is higher, and lower the rest to meet it. On the example page, the swatches first peaked at 0.27 (retro), 0.24 (radial ramp) and 0.22 (blurred, irregular); after the fix none passes 0.161.
2. **A white hot spot.** A highlight that loses its colour reads as a bulb, not as light on a surface. Keep the highlight's hue and most of its chroma, and stop short of white. On the volume mesh, the lightest 2% of pixels were at lightness 0.865 with chroma 0.075, about 40% of the body's 0.19: a white spot. After the fix they sit at 0.775 with chroma 0.106, about 80% of the body's 0.131: the same pink, lit.
3. **One mass jumping out.** In a tricolour, the most saturated mass grabs the eye instead of mixing. Let one colour dominate by area, not by chroma, and make the accent mass the weakest and the widest. On the tricolour, the pink peaked at 1.42 times the median chroma; after the fix, 1.20, and it blends into the blue.

```css
/* before: a pink that glows and a highlight that turns white */
.volume { background: radial-gradient(in oklab 75% 75% at 32% 34%, oklch(0.9 0.06 10) 0%, oklch(0.72 0.17 5) 34%, oklch(0.5 0.19 0) 70%, oklch(0.28 0.12 300) 100%); }
/* after: the same body, lit; chroma held under 0.14 and the highlight keeps its colour */
.volume { background: radial-gradient(in oklab 75% 75% at 32% 34%, oklch(0.8 0.1 15) 0%, oklch(0.67 0.13 10) 30%, oklch(0.5 0.13 0) 68%, oklch(0.3 0.07 330) 100%); }
```

Measure it the way the page was measured: screenshot the gradient, convert every pixel to OKLCH, and read the highest chroma, the chroma of the lightest pixels, and the ratio of the strongest mass to the median. Grain is switched off for the measurement; it is texture, not colour.
</no_neon>

<choosing>
Walk it in order. Stop at the first "no".

1. **Is there a reason in the subject?** A light (dawn for a bakery, a stage light for a venue), a material (glass, skin, fruit, sky), a system (two brand inks printed on every photograph), a value (a scale from cold to hot). If there is none, use a flat colour: it will look better.
2. **Which kind reads as that reason?** Choose from the table. A bakery's dawn is a radial ramp low on the screen; a ferry's morning is a landscape; a perfume is irregular.
3. **Where does it live?** One place, or one role repeated with the same meaning (`<where>`). If you are about to put it in a third place, stop: it is turning into wallpaper.
4. **Which colours?** From the palette (stage 02c), unequal in area, with a dark or a paper to rest on (stage 08).
5. **Which space and which way?** OKLab between close hues; OKLCH between distant hues, choosing the way round the wheel (`<interpolation>`).
6. **Light or flat?** A crest and grain turn paint into light (stage 08). A gradient in an icon or a hover needs neither.
7. **Not neon** (`<no_neon>`): chroma held down, no white hot spot, no mass jumping out.
8. **Measure.** Text on it is measured on the pixels (`read/01-weight.md`). The gradient must not outweigh the one thing unless it *is* the one thing.
</choosing>

<where>
| It belongs | Why | It does not belong | Why |
|---|---|---|---|
| the field of a first screen, as the subject's light | it is the light of the scene | the field of every section | repeated, it becomes wallpaper |
| photographs, through a gradient map | it makes a set of pictures one family | a coloured veil over a photograph | it hides the subject |
| a scrim under text on a picture | it makes the words readable where they sit (stage 09) | a strong band across the whole picture | it kills the picture |
| a 3D object or an illustration | it is the object's shading | floating orbs with no object | light on nothing |
| a large icon, from its own colour | Apple's SF Symbols 7 renders "a smooth linear gradient from a single source color", and gradients "look best at larger sizes" | a gradient tile behind a line icon | the tile is a slot filled (stage 12b) |
| a hover or a selected state, briefly | the gradient is the answer to the hand | a button fill with a glow, at rest | the button is decorated, not lit |
| a data scale, a legend, a progress | the gradient *is* the value | a headline, in long text | it lowers legibility and is the first-generation tell |

**One gradient family per product, in one or two roles.** If the field, the buttons, the cards and the icons all carry the same gradient, remove it from all but the role where it means the most.
</where>

<linear>
When linear is right:
- **a scrim**, from the text's side toward the picture, eased so no edge shows (stage 08);
- **landscape bands**, where the horizon is horizontal;
- **a surface's light**, a lightness change of one or two percent from top to bottom, felt rather than seen;
- **a data ramp** and **a duotone wash** on a photograph;
- **a large icon** from one source colour.

When linear is the reflex: two saturated hues at 135 degrees behind a headline, on a button, on a card border, on text. The test: delete it. If the page loses nothing but "a modern look", it was the reflex.
</linear>

<interpolation>
Measured in Chromium on `examples/html/gradients.html`, from blue `#1f4bff` (chroma 0.264) to orange `#ff8a1f` (chroma 0.174), the lowest chroma along each strip:

| Space | Lowest chroma | Middle of the strip |
|---|---|---|
| `in srgb` | 0.063 | a greyed violet (chroma 0.070) |
| `in oklab` | 0.054 | a greyed lilac (chroma 0.073) |
| `in oklch` (the shorter way, through magenta) | 0.176 | a full pink (chroma 0.221) |
| `in oklch longer hue` (through cyan and green) | 0.111 | a green (chroma 0.174) |

Blue and orange are nearly opposite, so any straight path between them, in sRGB or in OKLab, passes near grey: OKLab does not save this pair. OKLCH goes round the wheel and keeps the colour, and the direction decides which hues it crosses. For close hues (a blue to a teal, an orange to a red), OKLab is stable and does not swing hue. Or add a third colour in the middle on purpose.

```css
.dawn  { background: linear-gradient(in oklch, #1f4bff, #ff8a1f); }              /* the short way, through magenta */
.prism { background: linear-gradient(in oklch longer hue, #1f4bff, #ff8a1f); }   /* the long way, through green */
.sky   { background: linear-gradient(in oklab to bottom, oklch(0.72 0.12 15), oklch(0.2 0.08 280)); }   /* close hues */
```
</interpolation>

<banding_and_grain>
On the same page, a subtle dark gradient (`#101018` to `#1c1a2a`, 1120 pixels wide) showed no steps in Chromium: one row held 47 distinct colours, and the longest run of identical pixels was 10 pixels, because Chromium dithers gradients itself. Other renderers were not tested here. Grain still earns its place: it is texture (print, paper, light), and it protects large, dark, subtle gradients wherever no dithering happens. Check on Safari and Firefox before shipping a large dark gradient without it.

Banding on purpose is a kind of its own: hard stops, a few levels, a poster.
</banding_and_grain>

<code>
**A gradient map** prints every photograph in the brand's two inks. Verified on the page: an SVG filter turns the picture grey, then maps dark to ink blue and light to a warm pink.

```html
<svg width="0" height="0" style="position: absolute" aria-hidden="true">
  <filter id="map" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer>
      <feFuncR type="table" tableValues=".10 .98"/><feFuncG type="table" tableValues=".12 .78"/><feFuncB type="table" tableValues=".36 .86"/>
    </feComponentTransfer>
  </filter>
</svg>
<img src="ferry.jpg" alt="The 7:10 ferry leaving the harbour" style="filter: url(#map)">
```

**A scrim under the words**, above the picture. The picture goes under it in the stacking order (on the page, the scrim was first painted under the photograph by mistake, and the heading measured 3.03:1; with the photograph moved below it, 5.97:1):

```css
.card { position: relative; isolation: isolate; }
.card img { position: absolute; inset: 0; z-index: -2; }
.card::before { content: ""; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(in oklab to top, oklch(0.16 0.03 260 / .92) 0%, oklch(0.16 0.03 260 / .78) 45%, transparent 80%); }
```

**An icon from one colour**, at a size where the gradient is visible:

```svg
<svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
  <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="oklch(0.86 0.16 85)"/><stop offset="1" stop-color="oklch(0.68 0.17 55)"/>
  </linearGradient>
  <circle cx="32" cy="32" r="14" fill="url(#sun)"/>
</svg>
```

**An irregular field**: soft masses, blurred, then warped by noise.

```html
<div class="field"><div class="warp"><i></i><i></i><i></i></div></div>
<svg width="0" height="0" aria-hidden="true"><filter id="warp"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="70"/></filter></svg>
<style>
  .field { position: relative; overflow: clip; background: oklch(0.2 0.03 280); }
  .field .warp { position: absolute; inset: -10%; filter: url(#warp); }
  .field i { position: absolute; border-radius: 50%; filter: blur(22px); }   /* each mass placed and coloured from the palette */
</style>
```

Measured on the page at 1440 and 390: no overflow, no errors; every heading and paragraph on the three applied cards between 5.97:1 and 15.94:1 on the pixels behind them.
</code>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| The hero feels flat | "A purple-to-blue gradient behind it." | "What is the light of this subject? A bakery at dawn: a radial ramp, low and warm, once. If there is no light, a flat field and a better picture." |
| Brand colours are blue and orange | "Blend them in a linear gradient." | "They are nearly opposite: a straight blend goes grey. OKLCH, and I choose the way round, or I keep them apart." |
| Buttons look plain | "Gradient fill and a glow." | "The button is the one solid colour of the page; that is why it is found. A gradient only on hover, briefly, if the brand speaks that way." |
| Icons in a feature list | "Gradient tiles behind each icon." | "No tiles (stage 12b). If an icon is large and has a colour of its own, a gradient from that one colour, inside the icon." |
| Photographs from different sources | "Leave them as they are." | "A gradient map in the brand's two inks makes them one family." |
| The gradient appears a third time | "It ties the page together." | "Repeated, it loses its charm. I keep it where it means the most." |
</thinking>

<examples>
<example verdict="reject">
A product page with a violet-to-indigo field, the headline filled with a pink-to-violet gradient, a glowing gradient button, gradient stat digits and gradient icon tiles in the feature row.

The wrong reasoning: one linear gradient chosen for "modern", then applied to every slot. It lights nothing, it means nothing, and by the fourth appearance the visitor has stopped seeing it, except as the sign that nobody decided.
</example>

<example verdict="ship">
A bakery that opens at 6:00: the first screen's field is a low, warm radial ramp with a thin crest, the light of the street at dawn, with grain. Nothing else on the site is a gradient, except the hover of the order button, which warms for 200 ms. The photographs of the bread are printed through a gradient map in the brand's brown and cream, so the set reads as one.
</example>
</examples>

<gate>For every gradient on the screen, name its reason in the subject, its kind, where it lives, its colours and their interpolation space, and how many times it appears on the site. Show the lowest contrast of any text over it, measured on the pixels. If it appears in more than two roles, say which one you removed.</gate>
