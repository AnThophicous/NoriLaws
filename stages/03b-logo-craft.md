# 03b · Logo craft: construction, optics, small sizes, the top bar

<task>Turn a logo idea into a mark that is built, corrected by eye, drawn again for small sizes, outlined, locked up with the name, given clear space, and set in the top bar so it sits exactly on the line of the navigation. If the person already has a logo, bring theirs in with the same care, and never redraw it without asking.</task>

<context>
Stage 03 opens the logo gate, finds the one idea and tests it. This stage is the hand: the decisions between a good idea and a mark that holds up at 16 pixels, in one colour, next to a menu. Agents skip this part. They type the name in a font, put an emoji or a circle beside it, and drop it in a flex row. The result works in a demo and fails on a favicon, on a dark photograph, and next to the links, where its centre sits two pixels off theirs.

Henderson and Cote studied 195 logos and found that "High-recognition logos (accurate recognition created by high investment) should be very natural, very harmonious, and moderately elaborate." Harmonious is made here, with geometry and optical corrections. Moderately elaborate is the discipline of one idea.

The worked example in this stage is the Clay Street mark, built from its brand strategy (stage 02b): `examples/html/logo-construction.html`.
</context>

<the_persons_logo>
Most people already have a logo. Bring it in before you draw anything.

1. **Ask for the best file**: "Do you have the logo as SVG? If not, the largest PNG with a transparent background." An SVG from the original designer beats anything you can trace.
2. **Read the file before using it.** It needs a `viewBox` and no fixed `width` or `height`. It must have no embedded raster images and no text that depends on a font. Check its colours: if it is one colour, replace the fill with `currentColor` so it follows the theme.
3. **Never redraw, recolour, stretch or "improve" it without asking.** If it fails at 16 pixels, say so and offer a small-size drawing for the person to approve.
4. **If there is no logo**, set the name as a wordmark in the brand's face, outlined (below), and say that a mark can come later (stage 03).
</the_persons_logo>

<construction>
**Build from few primitives, on a module.** Circles, straight lines, one radius family, one stroke weight. Write the numbers down: they are the guidelines' anatomy.

**Derive every number from the idea.** Clay Street's idea is the lip of a cup seen from above, darker where the wood kiln's flame touched it. So the mark is two circles on a 64 grid: the outer one has a radius of 28 and is centred; the inner one has a radius of 19 and is moved 2.5 right and 2.5 down. The band is 12.54 thick at the upper left and 5.46 at the lower right, a ratio of 2.3 to 1: clearly uneven, never broken.

```svg
<svg viewBox="0 0 64 64" role="img" aria-label="Clay Street">
  <path fill-rule="evenodd" fill="currentColor"
        d="M60 32a28 28 0 1 1-56 0a28 28 0 1 1 56 0ZM53.5 34.5a19 19 0 1 1-38 0a19 19 0 1 1 38 0Z"/>
</svg>
```

One path, `evenodd`, `currentColor`: the mark has no colour of its own and cannot be used in a wrong one.
</construction>

<optics>
Geometry is where the drawing starts, not where it ends. The eye misjudges shapes in known ways, and type designers correct for them. Measured with fontTools on the outlines of the H and the O of five Google fonts at weight 400:

| Face | O overshoot, above the cap height and below the baseline | H crossbar ÷ H stem | O top ÷ O side |
|---|---|---|---|
| Archivo | 1.75% | 87.4% | 82.8% |
| Figtree | 1.71% | 90.6% | 90.6% |
| Geist | 2.25% | 97.7% | 93.3% |
| Public Sans | 1.38% | 88.1% | 78.9% |
| Newsreader (serif) | 1.48% | 61.5% | 56.7% |

What that teaches for a mark:

1. **Round shapes overshoot.** A circle as tall as a square looks smaller, because it touches the edge at one point only. Make it overshoot by about 1.5 to 2.5 percent of the height at each edge: in all five faces, the O passes both the cap height and the baseline by that much.
2. **Horizontals are drawn thinner than verticals.** Even the sans faces that look even draw the crossbar at 87 to 98 percent of the stem. A mark with "equal" horizontal and vertical strokes looks heavier across.
3. **Pointed shapes overshoot more than round ones**, and acute joints are thinned so they do not fill in at small sizes. Judge both at the size of use, not at 800 percent.
4. **Correct by eye, then write the correction down** as a number in the anatomy, so the next drawing repeats it.
</optics>

<small_sizes>
A mark drawn for 64 pixels is not automatically a mark for 16. At 16 pixels the thin side of the Clay Street ring is 1.37 pixels wide. Measured on the render, its darkest line reaches 87 percent of full ink on average and 80 percent at worst, so it softens to grey. The favicon gets its own drawing on a 16 grid. Its thin side is 2.05 pixels and reaches 98 percent of full ink (95 percent at worst). The band is a little less uneven (1.8 to 1 instead of 2.3) and much more solid:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
  <path fill-rule="evenodd" fill="#1d1b19" d="M15.5 8a7.5 7.5 0 1 1-15 0a7.5 7.5 0 1 1 15 0ZM13.2 8.6a4.6 4.6 0 1 1-9.2 0a4.6 4.6 0 1 1 9.2 0Z"/>
</svg>
```

Measure it, do not guess: render both drawings at the small size, sample the thinnest part across several angles, and compare its darkest pixel with the darkest pixel of the thick part. If the thin part loses more than about a tenth of its ink, draw a small version.
</small_sizes>

<outlining>
The logo file must never depend on a font being installed. Outline the wordmark into paths, **with the font's own kerning**. Then check the outline against the browser's rendering of the same text.

The check matters. Verified: opentype.js 2.0.0 reported zero kerning for "Clay Street" in Newsreader. The font has three GPOS pairs (a and y −61, y and space −45, r and e −34 units), and Chromium applied them, so its outline came out 7 pixels wider at 100 pixels. Reading the pairs with fontTools fixed it. The outline then matched the browser's width to 0.01 pixel (467.05 against 467.06). The ink overlapped by 97 percent at twice the resolution, and the remaining difference was only anti-aliasing: the best alignment was at zero offset.

```python
# outline.py: python3 outline.py <font.ttf> "<text>" <size_px> [tracking_em]  ->  JSON: d (SVG path), width, capHeight
# Advance widths and GPOS pair kerning (formats 1 and 2, extension lookups). Not ligatures or contextual alternates:
# for a name that uses them, outline it in a vector editor and compare it with the browser in the same way.
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font_path, text = sys.argv[1], sys.argv[2]
size = float(sys.argv[3]) if len(sys.argv) > 3 else 100.0
tracking = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
f = TTFont(font_path); upm = f['head'].unitsPerEm; s = size / upm
cmap, hmtx, glyphs = f.getBestCmap(), f['hmtx'], f.getGlyphSet()
names = [cmap[ord(ch)] for ch in text]

def kerning(a, b):
    if 'GPOS' not in f: return 0
    gpos, total = f['GPOS'].table, 0
    for lookup in gpos.LookupList.Lookup:
        for st in lookup.SubTable:
            if lookup.LookupType == 9: st = st.ExtSubTable
            if getattr(st, 'LookupType', lookup.LookupType) != 2 or a not in st.Coverage.glyphs: continue
            if st.Format == 1:
                for rec in st.PairSet[st.Coverage.glyphs.index(a)].PairValueRecord:
                    if rec.SecondGlyph == b and rec.Value1 is not None: total += getattr(rec.Value1, 'XAdvance', 0) or 0
            else:
                v = st.Class1Record[st.ClassDef1.classDefs.get(a, 0)].Class2Record[st.ClassDef2.classDefs.get(b, 0)].Value1
                if v is not None: total += getattr(v, 'XAdvance', 0) or 0
    return total

pen, x = SVGPathPen(glyphs, ntos=lambda n: f'{n:.2f}'.rstrip('0').rstrip('.')), 0.0
for i, name in enumerate(names):
    glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, x * s, 0)))   # scale, flip y: the baseline is y = 0
    x += hmtx[name][0]
    if i < len(names) - 1: x += kerning(name, names[i + 1]) + tracking * upm
print(json.dumps({'d': pen.getCommands(), 'width': round(x * s, 2), 'capHeight': round(f['OS/2'].sCapHeight * s, 2)}))
```

For a variable font, outline the instance you chose (weight, optical size, width). Make it with `fontTools.varLib.instancer` first, or the outline will be the default instance and not the one on screen. Check the font's licence for use in a logo; the SIL Open Font License allows it.
</outlining>

<lockup_and_space>
**The lockup** joins the mark and the name in one fixed arrangement. Clay Street's ring is 1.35 times the wordmark's cap height, centred on the middle of the capitals, with a gap of about twice the ring's thick band. Its viewBox is cropped so that the box's centre *is* the middle of the capitals (`viewBox="0 -92.95 591 118.9"`, cap middle at y = −33.5). That is what makes it align in the top bar.

**Clear space** is measured with a piece of the mark itself: here, one thick band (20.15 units at the lockup's scale), beyond the ring, the descender of the y, and both ends. Nothing enters it: no link, no edge of the screen, no photograph's busy area.

**Versions to deliver**: the lockup, horizontal; the mark alone; the wordmark alone; each positive and negative, in one colour; the favicon drawing. Each is an SVG with a `viewBox` and `currentColor` or named inks, with the text outlined.
</lockup_and_space>

<top_bar>
The logo is the first thing in the top bar and the link to home. It must sit on the same optical line as the navigation. Centring the boxes is not enough: a text box includes space above and below the letters, so a "centred" logo usually sits a pixel or two off the words.

```html
<header class="bar">
  <a class="home" href="/" aria-label="Clay Street, home">
    <svg class="lockup" viewBox="0 -92.95 591 118.9" aria-hidden="true"><!-- the outlined lockup --></svg>
  </a>
  <nav aria-label="Main"><a href="/classes">Classes</a><a href="/kiln">The kiln</a><a href="/visit">Visit</a></nav>
  <a class="book" href="/book">Book a class</a>
</header>
```

```css
:root { --cap: 18px; }                                    /* the wordmark's cap height in the bar */
.bar { display: flex; align-items: center; gap: clamp(1rem, 3vw, 2.5rem); }
.home { display: block; line-height: 0; margin-inline-end: auto; }
.lockup { display: block; block-size: calc(var(--cap) * 118.9 / 67); fill: currentColor; overflow: visible; }   /* viewBox height ÷ cap height */
.bar nav a, .book { font: 500 .9375rem/1 "Public Sans", sans-serif; text-box: trim-both cap alphabetic; }   /* each box becomes its cap height */
.book { padding: 16.6px 1.15rem; border-radius: 999px; }   /* (44 − 10.8) ÷ 2: the button is 44 tall */
```

Verified in Chromium at 1440 and 390 pixels wide:
- The middle of the capitals is at 42.02 pixels for the lockup, all three links and the button.
- The button is 44.03 pixels tall.
- The home link's name is "Clay Street, home".
- Nothing overflows.
- Contrast: ink on the field 14.67:1, quiet text 6.58:1, the field colour on the ink button 14.67:1.

`text-box` is supported in the Chromium tested; where it is not, the boxes fall back to centring, which is a pixel or two off and still usable.

Sizing: the wordmark's cap height in the bar is usually 1.2 to 1.8 times the links' cap height (here 18 against 10.8). The mark alone, without the name, is usually the height of the links' line box or a little more. Larger than that, the logo competes with the page's one thing (`read/01-weight.md`).
</top_bar>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| The person has a PNG logo | "I'll trace it quickly and tidy the curves." | "I ask for the SVG first. If there is only a PNG, I use the largest one, and I trace only if they ask, showing them the result." |
| The mark looks small next to the text | "Scale it up until it looks right." | "Is it round next to flat letters? Then it needs overshoot, a few percent per edge, not a bigger box." |
| The favicon | "Export the logo at 16 by 16." | "I render it at 16 and measure the thin parts. If they go grey, I draw a 16-grid version of the same idea." |
| The wordmark | "Set it in the font with CSS." | "Outline it, with the font's kerning, and compare it with the browser. A logo cannot depend on a font loading." |
| Top bar alignment | "align-items: center, done." | "Centring boxes is not centring letters. I crop the lockup's viewBox to the cap middle, trim the links to their cap height, and measure." |
| The logo in the bar | "Make the logo big, it's the brand." | "The logo is a signature, not the headline. The page's one thing must outweigh it." |
</thinking>

<examples>
<example verdict="reject">
The top bar: `<div class="logo">` with a vase emoji typed before "Clay Street", in the page's font with `font-weight: 800`. The links are in a flex row with `align-items: center`. The favicon is the default one of the framework.

The wrong reasoning: a logo treated as a line of text. The emoji belongs to every pottery site and renders differently on every system. The weight is a guess. The name depends on the font loading. The logo is not a link home. The favicon says nothing about the brand.
</example>

<example verdict="ship">
The Clay Street bar: the outlined lockup in a link named "Clay Street, home", its cap middle on the links' cap middle (measured at 42.02 pixels at both widths), the mark drawn twice (64 and 16 grids), the favicon from the small drawing, and a sheet that records the anatomy, the overshoot, the clear space and the versions.
</example>
</examples>

<gate>Paste the anatomy (primitives and their numbers), the optical corrections you made and why, and the thin-part ink of the mark at 16 pixels for each drawing. Give the width of the outlined wordmark against the browser's width of the same text, and the cap-middle positions of the logo and the links in the top bar at 1440 and 390. If the logo is the person's, say which file you received and whether you changed anything, with their approval.</gate>
