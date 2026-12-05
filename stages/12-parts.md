# 12 · Parts

<task>Make each part right up close: padding, corners, icons, menus, fields, states.</task>

<context>
Nobody praises a button whose padding is right, and everybody feels the one that is wrong: "I don't know, it looks off". Parts are repeated hundreds of times, so an error of two pixels becomes the texture of the product. Work at 5x. The running pieces are in `examples/html/components.html`: button states, menu, select, segmented control, tabs, switch, accordion, tooltip, toasts, card stack and field, each with its reason written under it. Learn the behaviour there, then build your own in the project's stack, or take a headless library (shadcn, Base UI, Radix, React Aria) and restyle it until nobody recognises it.

Which form a component takes (card, list, table, prose), its place in the hierarchy, and how icons move: stage 12b.
</context>

<optical_adjustment>
**The eye measures shape, CSS measures boxes.** When they disagree, the person is right.

Three illusions in a pill button with 8px and 16px of padding:

1. **Nested shapes need one centre.** A round icon 8px from top and bottom and 16px from the side does not share the centre of the pill's end. Pull it by `py - px` (8 - 16 = -8) and it sits 8px all around.
2. **A curve eats padding.** Each end loses two corners. The mean space lost is `r² (1 - π/4) / pillRadius`: 4.3px at radius 20, so 16 of padding is perceived as 11.7. Give it back as margin. It grows with the **square** of the radius: half the radius needs a quarter of the correction.
3. **Text carries air inside its line.** `(1lh - 1cap) / 2` of emptiness above the capitals makes 8px look like 14. Discount the same air from the gap: `max(py, px - (1lh - 1cap) / 2)`. The floor at `py` keeps text out of the icon's ring.

The child knows HOW MUCH to correct; the button knows WHO is at the edge:

```css
.pill { --py: .5em; --px: 1em; --round: 1;                /* em: everything follows the font size. 1 pill, 0 square */
  --pill: calc(var(--py) + .5lh);                          /* the real radius of a pill; 999px would break the maths */
  display: inline-flex; align-items: center; white-space: nowrap; padding: var(--py) var(--px);
  gap: max(var(--py), var(--px) - (1lh - 1cap) / 2); border-radius: calc(var(--pill) * var(--round)); }
.pill > .icon  { flex: none; inline-size: 1lh; block-size: 1lh; --edge: calc(var(--py) - var(--px)); }
.pill > .label { --edge: calc(var(--pill) * var(--round) * var(--round) * (1 - pi / 4)); }
.pill > :first-child { margin-inline-start: var(--edge); }
.pill > :last-child  { margin-inline-end: var(--edge); }
```

Measured in Chromium at 16/24px: icon 8px on three sides; text 20.28px declared, 16 perceived; `--round: .5` gives 17.06; icon alone is a 40 by 40 circle; it mirrors in RTL and scales with the font.

**Where it breaks:** bare text in the button (`:first-child` ignores text nodes, wrap it in `.label`); two lines of text or a fixed height (the radius is no longer `py + .5lh`); another `line-height` on the child (`lh` resolves where it is used); a badge or hidden text at the ends; an icon that is not round (check the ink, not the box).

A linter may complain that 20.28 is off the scale. The **token** is on the scale; the **correction** is derived from it. Do not round it to please a ruler, and do not correct one button among twenty: fix the base component or leave it.

Elsewhere, the same law: play triangles shift a sixth of their width toward the point; a circle beside a square of equal size looks smaller; text beside an icon aligns to the x-height or the cap, not to the box; a chevron needs less padding on its side.
</optical_adjustment>

<corners>
`inner = max(0, outer - gap)`, at every depth. Menu radius 14 = item radius 8 + padding 6. Image in a card, thumb in a track, focus ring around a button (`ring = r + offset`). Equal radii nested look thick at the corners. Beyond about 24px of gap, stop: the shapes no longer read as nested and each takes its own radius.
</corners>

<icons>
**Characters are not icons.** No arrows, chevrons, ticks, stars, sparkles, bullets or emoji typed as text. They change with the font, sit on the wrong line, are read aloud by screen readers, and are the cheapest tell of a machine. Use an icon from a set, or nothing. Usually nothing: a button's shape already says it can be pressed.

**A destination is shown by its mark.** A link to GitHub is a quiet pill in the corner with the GitHub mark. On hover the mark tilts a little and the label slides out. No arrow is needed: the mark says where, the motion says yes.

```css
.gh { display: inline-grid; grid-template-columns: 44px 0fr; align-items: center; height: 44px; border-radius: 22px; transition: grid-template-columns .36s var(--out); }
.gh > span { overflow: hidden; min-width: 0; white-space: nowrap; }
@media (hover: hover) { .gh:hover { grid-template-columns: 44px 1fr; } .gh:hover svg { rotate: -12deg; } }
.gh:focus-visible { grid-template-columns: 44px 1fr; }
```

Directional icons are allowed where direction IS the information: next and previous, sort, expand, move.

**Choose the set by the brand.** The stroke, the ends and the corners must look drawn by the hand that drew the type.

| Set | Hand | Fits | Notes (Dec 2026) |
|---|---|---|---|
| Lucide | 2px, round joins, neutral | general products | ISC. Since v1 it has no brand marks |
| Phosphor | six weights, soft, friendly | calm, care, consumer, apps | MIT; duotone and fill for states |
| Tabler | 2px, technical, very broad | dense tools | MIT |
| Iconoir | 1.5px, elegant, open | editorial, light type | MIT |
| Hugeicons (free set) | round, contemporary | soft consumer brands | MIT free set |
| Solar | round, several styles | playful, mobile | CC BY: attribution |
| Remix | geometric, 24 grid | system interfaces | own licence, read it |
| Radix Icons | 15px, crisp | compact UI at 15 to 16px | MIT, small set |
| Material Symbols | variable weight, fill, grade | Google-like, accessibility | Apache 2.0 |
| Carbon | 32 grid, engineered | enterprise, data | Apache 2.0 |
| Pixelarticons | pixel grid | games, retro on purpose | MIT |
| Simple Icons | brand marks, one colour | links to services | CC0 drawings; trademarks still apply |

- One set per product. A missing icon is drawn in its grammar, not borrowed from another.
- Stroke follows type weight: 400 takes 1.5px, 500 to 600 takes 2px, bold takes 2.5px, at 24.
- Outline is rest, fill is selected. Same drawing, `currentColor`.
- Size on the grid (16, 20, 24). Icon-only controls have an accessible name and a 44px target (40 in dense desktop).
- An icon beside a word must add something. If it only decorates the word, remove it.
</icons>

<menus>
What is usually wrong, and its correction:

| Wrong | Right |
|---|---|
| opens from its own centre | `transform-origin` at the trigger |
| same radius as its items | outer = item + padding |
| icons of different widths push labels | one fixed icon column |
| shortcuts touching labels | a third column, aligned to the end |
| closes when the pointer crosses the gap | overlap the gap or use a safe triangle |
| hover opens everything | click opens; hover only between already open siblings |
| three panels that blink | one panel that changes shape between items |
| destructive item beside the common one | last, separated, in words |
| Tab walks the items | arrows, Home, End walk; Escape closes and returns focus; Tab leaves |
| built from divs | Popover API: top layer, Escape, light dismiss |
| jumps off the screen | flip above and clamp to the edges |

Navigation: three to five words, the current one marked by more than colour, the same place on every page. On phones a bottom sheet or dock in reach of the thumb. A menu that IS its button grown larger keeps the eye where it was.
</menus>

<fields>
Label always visible. Right `type`, `autocomplete`, `inputmode`. One reserved line below for hint or error, so nothing jumps. **Late to complain, early to forgive:** validate on blur, clear on input. No outline in calm work: a fill and a bottom line that reaches 3:1 against the fill (stage 12b, `<borders_and_shadows>`). 16px text on phones or iOS zooms. Never a placeholder as label. Never disable the submit button without saying why.
</fields>

<states>
Every control: rest, hover (only `@media (hover: hover)`), focus-visible (never removed, 3:1, following the shape), pressed (`scale: .97`, instantly), selected, disabled, loading (keeps its width and label), error. Render all of them in one image before calling it done.
</states>

<chain>
"Approve" button, at 5x. The check's circle: is its centre the centre of the pill's end? No, 8px right. Why? The horizontal padding is double. Does the right end look tighter than the left? Yes: curve. Is the gap between icon and word the same air as above the word? 8 against 14. Three corrections, one variable. Now only text, only icon, icon last: does any case need a new class? No. Then it is a system and not a fix.
</chain>

<examples>
<example verdict="reject">

```html
<a class="rounded-full px-4 py-2">View on GitHub <!-- an arrow character --></a>  <button class="rounded-xl p-4"><div class="rounded-xl">…</div></button>
```
Error: an arrow doing the work of a mark; equal radii nested; padding by habit, uncorrected at the curve.
</example>
<example verdict="ship">`examples/html/components.html`, hovered, focused, opened by keyboard and measured.</example>
</examples>

<gate>At 5x: which numbers did you measure? Which state have you not seen rendered? Is there any character pretending to be an icon?</gate>
