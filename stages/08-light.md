# 08 · Light

<task>Decide colour, gradient, material, texture and image. Every effect must be earned by the subject and must have a light source.</task>

<context>
The default of the author's taste: **an achromatic interface and a chromatic art layer.** Controls and text in ink, field and greys; colour lives in one image, one flood or one accent. It reads as expensive because it reads as decided.
</context>

<colour>
1. **Role before hue.** Field, ink, one accent, states. Write what each means.
2. **Proportion is a decision.** 70/25/5 in products, 60/30/10 in brands, or a flood: 90% of one unexpected colour. Timid even palettes are the slop.
3. **Tint the neutrals** by .003 to .015 of chroma toward the brand. Pure grey next to orange turns blue by itself.
4. **Work in OKLCH.** HSL's lightness lies.
5. **Test the accent on every ground it will meet.** A colour is never seen alone (Albers).
6. **Take colour from the subject:** kiln, seed packet, station lamp, wet clay. Measure photographs.
7. **Dark theme is another scale**, not an inversion: higher surfaces lighter, accents lighter and less saturated, hairlines of light instead of shadows.

```css
:root { color-scheme: light dark;
  --field: light-dark(oklch(.975 .006 85), oklch(.16 .008 260));  --raised: light-dark(#fff, oklch(.20 .008 260));
  --ink: light-dark(oklch(.22 .01 60), oklch(.95 .005 85));       --ink-2: light-dark(oklch(.45 .01 60), oklch(.77 .006 85));
  --line: light-dark(rgb(20 18 14 / .08), rgb(255 255 255 / .09));
  --accent: light-dark(oklch(.58 .19 35), oklch(.74 .14 45));     --accent-soft: color-mix(in oklch, var(--accent) 14%, var(--field)); }
```

Contrast: 4.5:1 text, 3:1 large text and controls (WCAG 2.2 AA), measured on the rendered result at its worst pixel.

**Shadow** is light too. One source, several layers, each wider and softer; tint it with the ground. `0 0 0 1px` ring plus contact plus ambient: `0 0 0 1px rgb(20 22 26 / .08), 0 2px 4px -2px rgb(20 22 26 / .10), 0 18px 40px -12px rgb(20 22 26 / .22)`. No shadow on dark surfaces: lighten them and draw a lit top edge.
</colour>

<gradient>
A gradient is a record of light falling on something. Before writing one answer: what is the source, what is the surface, where is the shadow? If there is no answer, use a flat colour; it will look better.

**Why they go wrong:** two bright hues with no dark; interpolation through grey; banding; no grain; spread evenly; on text; on buttons; decorating instead of lighting.

**Anatomy of one that is delicious**
1. a ground of true dark, or true paper;
2. two to four masses of colour from the subject, unequal;
3. they come out of the dark through a slope, never a line across the box;
4. a **crest**: one narrow, very bright band on the slope. This is the ingredient agents omit, and it is what turns paint into light;
5. grain over everything, scaled by the light;
6. slow, or still.

**Interpolation.** Between two nearly opposite hues (blue and orange), any straight path passes near grey, in sRGB and in OKLab alike; OKLCH travels round the hue wheel and keeps the colour (measured in stage 08c). Between close hues, OKLab is the stable choice. Ease it: straight ramps show edges. Choosing the kind and the place of a gradient: stage 08c.

```css
.duotone { background: linear-gradient(in oklab 160deg, #0b1638, #ff6a1a); }
.eased   { background: linear-gradient(in oklab to top, #000 0%, rgb(0 0 0 / .74) 19%, rgb(0 0 0 / .54) 34%, rgb(0 0 0 / .38) 47%, rgb(0 0 0 / .19) 65%, rgb(0 0 0 / .08) 80%, transparent); }  /* scrim without a visible edge */
.crest   { background:
    linear-gradient(in oklab 112deg, transparent 46%, rgb(255 236 206 / .85) 50%, transparent 55%),
    radial-gradient(in oklab 70% 90% at 22% 85%, #b5552a, transparent 70%),
    radial-gradient(in oklab 60% 70% at 80% 20%, #24443c, transparent 72%), #080605; }
.grain   { position: relative; } .grain::after { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .14; mix-blend-mode: overlay;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
```

**Kinds and their jobs**

| Kind | Reads as | Use |
|---|---|---|
| irregular mesh | organic, liquid | portraits of smell, music, mood |
| radial ramp | sun, focus, heat | one subject, one moment |
| blurred fields with grain | print, fog, memory | pale grounds with inverted display type |
| edgy (hard meets soft) | paper, fold, cut | editorial, fashion |
| landscape bands | horizon, hour of the day | place, travel |
| multicolour | festival | rarely; needs a dark to rest on |
| retro spectrum | light through a prism | physics, archive |
| duotone | two inks | any photograph, systems |
| tricolour | flag, dusk | with one dominant |
| volume mesh | an object with a skin | orbs, fruit, planets |
| banding | posters, 8-bit, time steps | posterisation, on purpose |
| gradient in image | a lit photograph | tinting a set |

**Where it may live:** behind everything (field), in the subject, in a scrim, as a fine highlight inside a material edge, inside a large icon from its own colour (stage 08c). **Never:** headline fill, button fill with glow, card borders that rotate, icon tiles.

Living fields: `hero-liquid-lens.html` (domain warping, bands of the field, crest from its own derivative, refraction) and `hero-aurora.html` (physics of the thing: hard hem, climbing rays, green low, violet only high, and dark for half the picture).
</gradient>

<noise_glass>
Frosted glass with grain, in place of common cards. Earned when there is something worth blurring behind it.

```css
.glass { position: relative; isolation: isolate; overflow: clip; border-radius: var(--r, 1.1rem);
  background: rgb(var(--tint, 24 23 22) / var(--a, .42));                                            /* tint from the picture, never neutral white */
  -webkit-backdrop-filter: blur(var(--blur, 22px)) saturate(1.15) brightness(.9); backdrop-filter: blur(var(--blur, 22px)) saturate(1.15) brightness(.9); }
.glass::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; opacity: var(--grain, .22);
  background: var(--speck-light), var(--speck-dark); background-size: 110px, 130px; }   /* two layers with real alpha */
.glass::after  { content: ""; position: absolute; inset: 0; padding: 1px; border-radius: inherit; pointer-events: none;   /* lit edge, not a border */
  background: linear-gradient(160deg, rgb(255 255 255 / .55), rgb(255 255 255 / .08) 38%, rgb(255 255 255 / .04) 60%, rgb(255 255 255 / .28));
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
@media (prefers-reduced-transparency: reduce) { .glass { --a: .94; -webkit-backdrop-filter: none; backdrop-filter: none; } }
```

The speck layers are in `hero-noise-glass.html`. They use alpha, light specks and dark specks, because a blend mode inside an element with `backdrop-filter` cannot see through it.

- Five ingredients: blur, tint taken from the image, less light than behind, grain, lit edge. Missing grain or edge, it is generic glassmorphism.
- Bigger panes blur more. Never light glass on light glass.
- Text on glass: slightly heavier, checked against the brightest thing that can pass behind.
- `backdrop-filter: url(#svg)` (true refraction) works in Chromium only, and Safari reports support it does not have. Use a shader for refraction.
- One or two panes per screen. It is expensive to paint and cheap to overuse.
- Compare its sharp neighbour: glass needs an edge where the unblurred world continues.
</noise_glass>

<reeded_glass>
Each rib is a cylindrical lens: it flips and compresses what is behind it. Shader core, full piece in `hero-reeded-glass.html`:

```glsl
float x = uv.x*n, id = floor(x), t = fract(x)-.5;          // t across one rib
float lens = (id + .5 - t*bend)/n;                          // flipped and compressed
vec3 c = textureLod(img, vec2(lens, uv.y), 4.2).rgb;        // blur through mipmaps, cheap
c *= mix(.66, 1.18, smoothstep(-.5,.42,t)) * mix(.42,1.,smoothstep(.5,.44,abs(t)));   // lit from one side, dark seam
```
Earned by doors, baths, privacy, rain, archives. Without code: Paper Shaders `FlutedGlass`.
</reeded_glass>

<texture>
Why texture now: it proves a decision against the smoothness that reads as generated; it turns unrelated images into one family with two to four inks; it hides banding. **The interface is never textured.** Only the art layer is.

| Technique | Looks like | Earned by | Core |
|---|---|---|---|
| Halftone (AM) | dots that grow | print, seeds, posters, food | rotated grid at 15 to 22 degrees, radius = sqrt(luma) |
| Ordered dither | woven screen | computers, sand, maps, memory | compare linear luma with a Bayer matrix |
| Error diffusion | scribbled grain | drawing, archive | CPU or offline (Floyd-Steinberg, Atkinson); impossible in one shader pass |
| Blue noise, RGB | sparkling dust | screens, signal | tiled blue-noise texture as threshold |
| Posterisation | flat steps of tone | poster, heat, screen print | quantise luma to 2 to 5 levels, then dither between |
| Pixel blocks, eaten edge | fragments | data, ruin, becoming | large cells plus a threshold on the silhouette |
| ASCII by light | glyphs for tone | code, letters, counting | glyph atlas indexed by luma |
| ASCII strips | bars with signs inside | records, translation | runs of flat colour per row, glyph one step lighter |
| Texture over blur | sharp signs on bokeh | night, focus | dither only where the light is |

**Posterise, then dither** (the order matters):

```glsl
vec2 cell = floor(gl_FragCoord.xy/px), c = (cell+.5)*px/res;   // px: whole number times devicePixelRatio
float l = luma(lin(texture(img, c).rgb));                        // linear light first, or the mid tones lie
float v = l*steps, lev = min(floor(v) + step(bayer8(cell), fract(v)), steps);
vec3 ink = lev < .5 ? night : lev < 1.5 ? sand : light;
```

**ASCII strips on a canvas**, for any image:

```js
function strips(ctx, img, { row = 14, inks, glyphs = 'ABHNORTX0348+=*&' }) {
  const W = ctx.canvas.width, H = ctx.canvas.height, cols = Math.round(W / 6), rows = Math.round(H / row);
  const s = new OffscreenCanvas(cols, rows), x = s.getContext('2d'); x.drawImage(img, 0, 0, cols, rows);
  const px = x.getImageData(0, 0, cols, rows).data, lum = (i) => (px[i] * .2126 + px[i + 1] * .7152 + px[i + 2] * .0722) / 255;
  ctx.clearRect(0, 0, W, H); ctx.font = `${row * .66}px ui-monospace, monospace`; ctx.textBaseline = 'middle';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols;) {
    const k = Math.min(inks.length - 1, Math.floor(lum((r * cols + c) * 4) * inks.length)); let e = c + 1;
    while (e < cols && Math.min(inks.length - 1, Math.floor(lum((r * cols + e) * 4) * inks.length)) === k) e++;
    if (inks[k]) { const X = c * W / cols, w = (e - c) * W / cols; ctx.fillStyle = inks[k]; ctx.fillRect(X, r * row, w + .5, row - 1);
      ctx.fillStyle = inks[k + 1] ?? '#fff'; ctx.globalAlpha = .7; for (let g = X + 4; g < X + w - 8; g += row * 1.1) ctx.fillText(glyphs[(r * 7 + Math.round(g)) % glyphs.length], g, r * row + row / 2); ctx.globalAlpha = 1; }
    c = e; }
}   // strips(ctx, photo, { inks: [null, '#7a2c10', '#f17020', '#ffd9b0'] })   null = hole, the field shows
```

Rules: inks from the brand, two to four; cells snapped to device pixels, or moire appears at fractional ratios; still by default, or tied to the hand or the scroll; a static fallback; `aria-hidden` or a real alternative text.
</texture>

<image>
- Information-carrying pictures are looked at; decorative ones are skipped (Nielsen Norman Group eye tracking). Show the thing, the place, the hand.
- Give a landscape **one narrative object**: a figure, a door, a lit window, a stair. It turns stock into a story. See the runner in `hero-dither` and the window in `hero-aurora`.
- One treatment for all images.
- Crop with courage: larger than the screen, cut by the edge.
- Text stands where the picture is calmest; darken that zone in the picture itself, not with a grey sheet over everything.
- No material yet? Draw it: procedural subjects, shapes, type. Or leave a labelled slot. Never unrelated stock, never third-party art without licence.
</image>

<shader_host>
`examples/html/lib/nori-gl.js` is a dependency-free host with the habits agents forget: static by default, paused off screen and in hidden tabs, reduced motion, capped pixels and fps, linear hex colours, OKLab mixing, last-bit dither, context loss, and a self-measuring drop in quality that ends in a frozen frame on weak GPUs. In React, Paper Shaders covers many of these effects (stage 14).
</shader_host>

<chain>
Seed library. Colour: what is it in? Not "green because plants". The packet is printed; printers flood the stock first. A deep green flood, because pink petals vibrate on it. Two inks, pink and pale pink. Material: print, so halftone, 18 degrees, because 0 and 45 read as pattern. Gradient? None: the dots make the tone. Grain? None: the screen is the grain. Image: one flower, larger than the window, cut by its bottom edge.
</chain>

<branching>
When an effect tempts you, branch before using it: (a) with the effect, (b) with the flat colour, (c) with a different material from the subject. Render all three in one image. If (b) holds, (b) wins.
</branching>

<examples>
<example verdict="reject">

```css
.orb { width: 600px; height: 600px; background: #8b5cf6; filter: blur(120px); opacity: .4; border-radius: 50%; }
.card { background: rgba(255,255,255,.05); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.1); }   /* over a flat colour */
```
Error: light without a lamp, and glass with nothing behind it. Both spend the GPU to say "modern".
</example>
<example verdict="ship">
Any hero in `examples/html`: say its light source out loud. Train windows. The steam-room lamp. Nitrogen and oxygen. The low sun behind the dune. If you can name the lamp, the gradient will be right.
</example>
</examples>

<gate>Name the light source. Name what each colour means and its share. Remove each effect in turn: which one was not missed? It goes.</gate>
