# 07c · Spacing and layers: padding, gap, margin, z-index

<task>Decide who owns every space and what sits on top of what. Padding belongs to a component, gap belongs to its parent, margin is the exception. Layers use a short scale, components isolate their own, and overlays go to the top layer instead of fighting with numbers.</task>

<context>
Agents space things with whatever comes to hand: a margin here, a padding there, a `mt-6` on one card and a `gap-4` on the next, until no two gaps are the same and nobody knows which rule made which space. They stack things the same way: `z-index: 10`, then 50, then 999, then 9999, and the menu still opens under the card beside it.

Both problems have the same cure: ownership. Each space and each layer has one owner, decided once.

Stage 07 holds the three scales of space (inside a group, between groups, between chapters) and the grids. Stage 12 holds optical padding inside a part. This stage holds the mechanics: which property owns which space, the behaviours that surprise agents, and how layers stack. Every behaviour below was measured in `examples/html/spacing-and-layers.html`, in Chromium at 1440 and 390 pixels wide.
</context>

<who_owns_space>
| Space | Owner | Property | Why |
|---|---|---|---|
| Inside a component, between its edge and its content | the component | `padding` | it travels with the component; the component looks the same wherever it is placed |
| Between siblings | the parent | `gap` (flex and grid) | one number on the parent; nothing left over at the ends; children stay reusable |
| Between paragraphs of running text | the text container | a flow rule: `.prose > * + * { margin-block-start: 1em; }` | prose is normal flow; the rule lives on the container, not on each element |
| Centring a block, pushing one item away | the item | `margin-inline: auto`, `margin-inline-start: auto` | the only common job margin does better than anything else |
| An optical overlap | the item, rarely | a negative margin | only with a reason you can say (an avatar overlapping a card edge) |

**A component never carries an outer margin.** A card with `margin-bottom: 24px` brings 24 pixels into every layout that uses it, and every parent must fight it. Let the parent's gap decide.
</who_owns_space>

<scale>
Use the scale of stage 07, as tokens, never as loose numbers:

```css
:root {
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px;   /* inside a group */
  --s-6: 24px; --s-8: 32px; --s-12: 48px;              /* between groups */
  --s-24: 96px;                                        /* between chapters (fluid with clamp() when the screen grows) */
}
```

- **Inside smaller than between** (law 20): the space inside a group is clearly smaller than the space around it, at least half. If two gaps are almost equal, the eye cannot tell which things belong together.
- **Padding grows with the thing**: a small chip 4 by 10, a button 12 by 20, a panel 16 to 24, a section 48 and up. Corners follow the padding (stage 12: inner radius = outer radius − padding).
- **Touch targets come from padding, not from fixed heights**: `min-block-size: 44px` and padding, so a label that wraps grows the button instead of overflowing it.
- **Logical properties**: `padding-inline`, `margin-block`, `inset-inline-start`. They follow the writing direction (measured below), so the same CSS serves English and Arabic.
</scale>

<surprises>
Measured on the example page:

| Behaviour | Measured | What it means |
|---|---|---|
| **Vertical margins collapse in normal flow** | two blocks with 24 of margin above and below: 24 between them, not 48 | margins do not add up in a column of blocks; agents double them "to be safe" and get nothing |
| **They do not collapse in flex or grid** | the same two blocks in a flex column: 48 between them | moving content from flow into flex silently doubles every gap |
| **Gap has no leftover** | a flex column with `gap: 24px`: 24 between, nothing at the ends | gap is the predictable choice |
| **Margins on children leave a tail** | three rows with a bottom margin of 16: 32 from the last row to the panel's edge (16 of margin, 16 of padding); with `gap`, 16 | the tail adds to whatever the parent puts below, and nobody sees where it came from |
| **Logical padding follows direction** | `padding-inline: 32px 8px` gave 32 left and 8 right in English, 8 left and 32 right in Arabic | write `inline` and `block`, not `left` and `top` |
</surprises>

<layers>
**1. z-index needs a positioned box, a flex item or a grid item.** On a static block it does nothing. Measured: a static block with `z-index: 50` was covered by a positioned box with `z-index: 1`; two flex items with 2 and 1, without any position, stacked as their numbers say.

**2. A z-index only competes inside its stacking context.** A stacking context is a closed box: what is inside can never rise above what is outside it, whatever the number. Many properties create one, among them `position` with a `z-index`, `opacity` below 1, any `transform`, `filter`, `isolation: isolate`, `will-change` and `position: fixed` or `sticky` (MDN's "Stacking context" lists them all). Measured: a menu with `z-index: 9999` inside a card that has a `transform` was covered by the next card, which has `z-index: 1`. The number never mattered.

**3. A short scale, with names.** Three or four steps, far apart, as tokens. Never 9999: a number that large says the stacking was never designed.

```css
:root { --z-raised: 1; --z-sticky: 10; --z-overlay: 100; }   /* dialogs and menus do not need a number: see 5 */
.site-header { position: sticky; top: 0; z-index: var(--z-sticky); background: var(--field); }   /* sticky needs a ground, or text shows through */
```

**4. Components isolate their own layers.** A component that layers its own background (a photograph, a scrim, the words) declares `isolation: isolate` and uses small or negative numbers inside. Order inside matters: in stage 08c the scrim was painted under the photograph because both had `z-index: -1` and the photograph came later in the markup; the heading measured 3.03:1. With the photograph at -2 and the scrim at -1, 5.97:1.

```css
.card { position: relative; isolation: isolate; }   /* its layers cannot leak out, and nothing outside can slip between them */
.card img { position: absolute; inset: 0; z-index: -2; }
.card::before { content: ""; position: absolute; inset: 0; z-index: -1; background: linear-gradient(to top, rgb(0 0 0 / .8), transparent 70%); }
```

**5. Overlays go to the top layer.** `<dialog>` opened with `showModal()`, and any element with the `popover` attribute, are drawn in the browser's top layer, above every stacking context on the page, with no z-index. Measured: the same menu, as a popover with `z-index: auto` inside the same transformed card, was on top of everything. The top layer also gives the right behaviour for free: Escape closes it, and a modal dialog makes the page behind it inert.

```html
<button type="button" popovertarget="order-menu">Actions</button>
<div id="order-menu" popover>…</div>   <!-- top layer: no z-index, no stacking trap -->
```

**6. When something is under something else**, do not raise the number. Find the ancestor that created the stacking context (a transform, an opacity, a filter), and either move the overlay to the top layer, or give the context itself the z-index it needs.
</layers>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| Cards in a list need space | "`margin-bottom: 24px` on the card." | "The list owns the space between cards: `gap: 24px` on the list. The card owns only its padding." |
| Two blocks feel too close | "Margin 24 on both, so 48." | "In normal flow they collapse to 24. I set the space once, on the parent, from the scale." |
| A menu opens under the next card | "`z-index: 9999`." | "The menu is trapped in its card's stacking context. It becomes a popover, in the top layer." |
| A sticky header lets text show through | "Raise its z-index." | "It has no ground. A background, and `--z-sticky`." |
| A hero layers photo, scrim and words | "Each gets a z-index until it looks right." | "The hero isolates. Photo -2, scrim -1, words in the flow. Then I measure the words on the pixels." |
| A layout for Arabic | "Swap left and right in a second stylesheet." | "Logical properties from the start: `padding-inline`, `inset-inline-start`." |
</thinking>

<examples>
<example verdict="reject">
A product page whose cards carry `margin: 12px`, whose grid also has `gap: 24px`, whose sections each have a different `padding-top` (64, 72, 80, 96), whose header has `z-index: 999`, whose cookie banner has `z-index: 99999`, and whose dropdown has `z-index: 999999` and still opens under the sticky filter bar.

The wrong reasoning: every space and every layer decided on the spot, by the element that needed it, with nobody owning the whole. The numbers grow until they stop meaning anything.
</example>

<example verdict="ship">
The same page: components with padding only; every list and grid spaced by its own `gap` from the scale; sections spaced by one token for chapters; three z-index tokens; the header sticky at `--z-sticky` with its own ground; the dropdown and the cookie notice as popovers; the photo cards isolated, with the photograph at -2 and the scrim at -1.
</example>
</examples>

<gate>For each gap on the screen, name its owner (padding, gap, flow rule or margin) and the token it uses. List every z-index on the page with the stacking context it competes in, and every overlay with how it reaches the top layer. Paste the measurement of any space or layer that surprised you.</gate>
