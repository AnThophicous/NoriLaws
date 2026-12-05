# Nori cheat sheet (read this, nothing else)
A concept = ONE HTML fragment. Any HTML/CSS/SVG is legal anywhere (`style=`, `<style>`, inline `<svg>`). Nori adds tags + attributes that already look art-directed. Run, read the report, look at the PNG, fix, repeat.

## Commands (`node engine/nori.mjs ...`)
`new [name] --kind hero|board|app|logo|variants` starter in `.nori/` · `render f.nori.html [--sheet] [--variant 2] [--crop id@3] [--width 1200] [--out dir]` -> html + png + report (exit 1 on FAIL; errors stop the PNG, `--force` renders anyway) · `check f` lint+measure, no PNG · `tokens f` CSS vars + Tailwind v4 `@theme` · `serve f` client viewer (pan/zoom, keys 1-9 variants, N = click an element and leave a note -> `f.notes.md`).
Look at the PNG with your image reader. Use `--crop id@3` (give the element `id=`) for detail instead of a bigger full PNG.

## Skeleton
```
<nori name="Lumen" ink="#14130f" paper="#dcdcd8" accent="#d6ff2e" display="Instrument Sans" text="Inter" radius="30" unit="8" seed="3" canvas="1600x1100">
  <mark module="8"><svg viewBox="0 0 64 64"><path d="..."/></svg></mark>   <!-- one brand mark, fill=currentColor -->
  <board areas="a a b / a a c" cols="1fr 1fr .8fr" gap="14"> <panel area="a" ...>...</panel> ... </board>   <!-- or <page> -->
</nori>
```
Brand: `ink paper accent a2 a3` colours (a2/a3 derived if omitted), fonts are Google Font names (fetched, cached, inlined), `radius` px, `unit` px, `seed`, `tone` default art palette. Several `<variant name="A" accent="#..">...</variant>` = alternatives (override any brand attr; `render --sheet` shows all).

## Layout tags (all take the global attributes below)
`page` full canvas, flex column · `board areas="a b / c c" cols rows` CSS-grid bento (`.` = empty; children use `area=`) · `panel` rounded box, pad 3u, column · `row` `col` flex · `frame kind=desktop|phone|poster|icon|card|sign [chrome url=]` device that scales its children (author in nominal px: desktop 1440, phone 390) · `scatter` + `<w at="x y" size= rot=>word</w>` free-placed words, DOM order = reading order · `pic art=..` inline pill image inside a headline · `art art=..` div with art.
## Components
`nav [pill]` (logo, a, button) · `logo [show=full|mark|word|grid|space|min|mono|on|lockup]` from `<mark>`; grid=construction, space=clear space x, min=16/24/32/64 px, mono=positive/negative, on=accent+image · `button [kind=solid|accent|ghost|outline|glass] [icon=set:name] [end=set:name]` (end = round icon disc concentric with the pill; optical padding automatic) · `icon name=lucide:inbox` (Iconify `set:name`, inlined) · `avatar name=` · `field label value icon` · `item icon title sub meta active` · `rail` `sidebar` `tabs`/`tab active` · `chart kind=line|area|bars data="3 5 4 8"` · `metric label value delta` · `statusbar time` · `swatches` `specimen` (auto from the brand).
Type: `h1` display, `h2`, `h3`, `p`, `small`/`label`, `code`. `<b>` inside a heading = second tone; `<em>` italic; accent text: `<span fg="accent">`. Tracking/leading are size-aware automatically.

## Global attributes
Layout: `area at rot z w h pad gap flow(row|col) align radius`.
- Numbers are px (`24`, `24px`); `3u` = 3 units; words `sm md lg xl 2xl`; `1/2`, `50%`, `full`; `vw/vh` = % of the enclosing canvas/panel/frame. **`at`: bare numbers are percent**: `at="40 12"`, `at="bottom left 5u"`, `at="top center"`, `at="left 8% bottom 12%"`.
- `pad="3u 5u"` css-like. `align="bottom left"|"center"|"between"|"top center"` places children. Nested radii are concentric by default (inner = outer - pad); set `radius=` only to break it.
Paint: `bg fg tint tone` colours = `ink paper accent a2 a3 dim`, `#hex`, `rgb() hsl() oklch()`, `ink/40` (opacity), gradients in `bg`. `fg` is chosen for contrast automatically (measured over art).
Text: `size` (`xs sm base lg xl 2xl..9xl`, px, `8vw`) `weight track lead caps fit invert`. `fit` sizes each line (split with `<br/>`) to the container width; `invert` = text inverts against whatever is behind (use on any text over art).
Glass: `glass` (noise: frost+grain+edge light, tint with `tint="ink/40"`) · `glass="flute" ribs="46"` (reeded: refracts the `art` of its parent; give the parent `art=`).
## Art (any element: `art="name"` or `src="file|url"`)
Subjects: `drape petals dunes clouds hills sea orb arch bust city stone ribbons aurora` · fields: `mesh blur liquid radial bands banding volume`.
`tone="dark mid mid light"` 2-5 colours (dark to light, OKLab ramp; default derives from the brand) · `seed light(deg) zoom pan="x y"` · `live` (animates; static by default, honours reduced-motion).
Treatments (stack; one screen only): `halftone[=dot px] angle` `dither=bayer2|bayer4|bayer8|noise inks=2..4` `ascii[=cell] glyphs=" .:+#"` `strips[=row]` · `pixel=block` (eats the dark side) `posterize=4` `crest=0.6` (light band) `motion=40 angle=20 fringe=1` `spin=12` `grain=.08` `neg`.
## Worked examples
Hero (type over art, ~200 tokens):
`<nori name="Kiln" ink="#0b0a09" paper="#f1ebe3" accent="#ff6a2b" display="Bricolage Grotesque"><page bg="#0a0908" fg="paper"><art art="petals" halftone="7" tone="#0a0908 #5c1a06 #f0601f #ffe2b8" at="0 0" w="100%" h="100%"/><nav><logo/><button kind="accent">Open</button></nav><h1 at="left 5u bottom 17%" size="9xl" w="58%">Fire what you make.</h1></page></nori>` (add `<mark>` for `<logo/>`).
Glass: `<page art="sea" fg="paper" pad="4u"><panel glass="flute" ribs="46" tint="ink/32" pad="5u" align="bottom" h="100%"><h1 size="8xl">Light that <pic art="orb" w="2.5em"/> remembers</h1></panel></page>`
Motion blur tile + inverted type: `<art art="orb" motion="46" angle="24" fringe="1" at="20 24" w="190" h="250" rot="-12" radius="12"/><w at="3 12" size="14vw" invert>Still</w>` inside `<scatter>`.
## Reading the report (about 15 lines)
`OK|FAIL file canvas, png size, ms` · `error L12: ...` unknown tag/attribute/value with line + did-you-mean (fix all, nothing is silently ignored) · `fonts/icons` resolved or MISSING (offline falls back to system fonts, placeholder icons) · `art: n drawn (webgl2)` + runtime errors · `contrast: worst 3.1:1 "text" sel` measured on the real pixels behind each text (6th percentile) · `overflow / CLIPPED / collisions` text cut off or overlapping text · `slop:` taste lint with element + cure (purple gradients, cream+serif+split hero, text-left/card-right, arrows/emoji/sparkles, eyebrows above every heading, badge+dot, 3 stats under 2 buttons, 3+ identical cards, tinted icon squares, equal nested radii, everything centred, >2 font families, #000 on #fff). Fix slop unless you have a reason.
Defaults to remember: no stock photos (art is procedural and seeded: same file, same pixels), static, one accent, left-anchor the type, use `tone` to set the mood, finish with `tokens` once the client approves.
