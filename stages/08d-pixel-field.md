# 08d · Pixel field

<task>Decide whether a field of squares belongs, then derive its rule, its inks and its rhythm from the subject, keep every word off it, and make it cost almost nothing. A pixel field is a grid where each cell is decided. When nobody can say what decides the cells, it is confetti.</task>

<context>
Square cells are one of the strongest looks of the current web: dithered heroes, mosaics of two inks, grids of cyan and white squares that read as data, weaving, signal or memory. They are loved because a perfect square is honest: it shows the machine that drew it. That is also why they rot quickly. Random squares in a fashionable colour say "generated" faster than any gradient.

The field earns its place when the subject already is a grid. Jacquard is a grid of raised and lowered threads. A seat map is a grid. A pixel display, a crossword, a tiled floor, a spreadsheet, a satellite image, a sensor array, an LED wall, a knitting chart, a game board: all are grids before you draw them. For these, the field is the subject's own material. For a bakery, a law firm or a meditation app, it is a costume.

Three relatives live in stage 08: ordered dither (an image thresholded through a Bayer matrix, each cell on or off), halftone (dots that grow and shrink with light, often on a rotated screen) and posterisation (tone cut into flat steps). Call each by its name. A field of dots whose size changes with the light is a halftone, not a dither, and the two are built differently. This stage covers the field that is not an image: a grid whose cells come from a rule.
</context>

<when>
| The subject | The rule that decides the cells | Inks |
|---|---|---|
| weaving, knitting, embroidery | a weave (twill, satin) plus a motif card | the dyed thread, the raw thread, the dark of the loom |
| a venue, a stadium, a cinema | the real seat map: sold, held, free | the brand's colour for sold, a quiet tone for free |
| data, sensors, satellites | the measured values, thresholded | one ink per class, never a rainbow |
| a display, a sign, a game | the glyphs or sprites the product shows | the device's own colours |
| memory, archives, storage | blocks written and free, in order | written and free |

If you cannot fill the middle column with a rule that comes from the business, the field does not belong. Use type, the grid itself or an image with a subject (SKILL.md, empty space).
</when>

<rules>
1. **A rule, not noise.** The cells come from the subject: a weave, a map, a dataset, a glyph. Randomness is allowed only as a small dropout over the rule, the way a real cloth has a few missed crossings. Seed it, so the same field appears on every visit (an integer hash of the cell, never `Math.random`).
2. **Two or three inks from the palette** (stage 02c). One carries the motif, one is rare, one is texture. Pure colours on the cells that matter; a faint tint for the ground.
3. **Perfect squares.** Size cells in device pixels and round them, so no cell is a pixel wider than its neighbour. Leave one device pixel between cells; it is what makes them read as squares instead of a blur.
4. **No word on the field.** Navigation, headline and copy sit on cut-outs where the rule leaves the cells empty, or on a solid band. Measure the cut-outs from the real elements after fonts load.
5. **Cheap.** A 2D canvas filling a few thousand rectangles is trivial. Draw once, or draw in rows on load and then stop. Redraw on resize, debounced. Move to WebGL (stage 13b) only when every cell changes every frame.
6. **Motion with meaning, or none.** The field may build itself the way the subject grows (cloth row by row, seats filling, data arriving), then rest. Under `prefers-reduced-motion`, draw it complete at once.
7. **The phone.** Keep the cell size readable (about 10 to 18 CSS pixels) and let the field take its own band above or below the words, instead of shrinking the words to fit beside it.
</rules>

<examples>
<example verdict="ship" source="examples/html/hero-pixel-field.html">
A jacquard mill for short runs. The cells follow a 2/2 twill with nested diamonds punched on the card: cyan for the indigo thread that carries the motif, a few pure white threads, and the twill itself as a faint ground. The cloth is woven bottom to top in about a second when the page opens, then it is still. The headline and the menu sit on labels the loom leaves unwoven, measured from the elements after the font loads. Rendered on 2026-12-06 at 1440 by 900, at 390 by 844 and with reduced motion: no console errors, no horizontal scroll. The first render failed the review in this skill: the menu sat on the pattern, the motif could not be read and the white threads were a muddy grey at low opacity. All three were fixed before the example was kept.
</example>

<example verdict="reject">
A cloud-storage startup's hero with a field of random cyan and white squares that twinkle forever behind the headline. Nothing decides a cell, so nothing in the field can be read; the headline sits on the noise; the animation never ends, so the page never rests. Ask what is stored and how it fills. If the answer is "blocks, written in order", the field becomes the blocks of one real upload filling once, with the headline on a cut-out. If there is no answer, remove the field.
</example>
</examples>

<gate>Name the rule that decides each cell and where it comes from in the subject, the inks and their jobs, the cell size in CSS and device pixels, every element that sits on a cut-out, how long the field moves and what reduced motion shows. Show the render at desktop and phone widths.</gate>
