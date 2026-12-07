# 12b · Components with a reason

<task>Put a component on the screen only when it has a job, a place in the hierarchy and its parent's look. Choose its form (a card, a list, a table, a sentence, a pill, an icon) from the content it carries, not from habit. Move an icon only to say something. Anything without a reason is noise: remove it.</task>

<context>
When an agent lacks information, it fills the gap with components. A pill above the headline announcing "New: AI-powered everything". A row of three statistics nobody gave it. Three identical cards with an icon tile each. A badge, a divider, a glowing button, a sentence that says nothing ("Transform the way you work"). Each looks like design. Together they are noise, and they are the main place slop is born: components with no tactical or strategic reason, placed because the template had a slot.

The cure is not fewer components. It is components with a reason, inside a clear hierarchy: the page gives the look to its sections, a section to its groups, a group to its components, a component to its parts. A card can give a site its soul, a pill can be the best control on the page, an icon can be faster than any word. It depends on the job.

Stage 12 holds the craft of each part (optical alignment, concentric corners, menus, fields, states). Stage 08b decides whether an icon or a picture belongs at all. `read/02-essential.md` cuts what is already there. This stage decides what enters, in which form, and how it moves.
</context>

<noise>
An element without a meaning is noise. Noise is not neutral: it takes attention from what matters (law 17), teaches the visitor that the page's signals mean nothing (law 19), and makes the page look like every other page (law 1).

The fillers agents reach for, why, and what to do instead:

| The filler | Why the agent reaches for it | What it costs | When it belongs |
|---|---|---|---|
| **A pill above the headline** (a sparkle emoji and "New: AI-powered") | the hero felt empty | the first thing read says nothing; it looks like an ad (law 6) | nothing above the headline. Real news with a date goes in the headline itself, in the line under it, or as a plain line of text in the bar: "Now booking January classes", never in a pill |
| **A row of statistics** (10K+, 99.9%, 50M+) | numbers look like proof | invented or vanity numbers; the visitor learns nothing about their own problem | real numbers the person can prove, that answer the visitor's question ("40 seconds to finish the form") |
| **An icon tile above every feature** | each block needed "something visual" | the tiles are the same weight, so none leads; the icon repeats the heading | never as decoration; an icon only where it is recognised faster than the word (stage 08b) |
| **Three identical cards** | content came in threes, or the template had three slots | equal weight, no order, harder to compare than a list | a set of different things, each an entry to more (`<cards>`) |
| **A filler sentence** ("Built for the future of work") | a slot under the headline | the second line is where the visitor decides whether to stay (law 11) | never: the deck says why this matters to this visitor (stage 06b) |
| **A gradient, a glow, an orb** | depth was missing | decoration without a light source (stage 08) | a gradient with a job (stage 08c) |
| **A divider between every section** | sections felt unclear | lines are the last resort for grouping (law 20) | rarely: space groups first |

Before adding any of them, run the admission test (`mind/editor.md`). After adding, run the weight map (`read/01-weight.md`): a filler that outweighs the one thing must go.
</noise>

<hierarchy_of_containers>
Everything sits inside something. The parent decides the look; the children inherit it.

- **Page**: the field colour, the type, the corner family, the spacing scale.
- **Section**: one statement and its proof. Separated by space, not boxes.
- **Group**: things that belong together, closer to each other than to anything else (law 20).
- **Component**: a booking panel, a class list, a player. It owns a surface only if it is an object the person handles.
- **Part**: a field, a button, a label, an icon. Its radius, colour and size come from the component.

**Corners follow the parent** (stage 12): inner radius = outer radius − the gap between them. Verified in `examples/html/components-with-reason.html`: the booking panel has a radius of 28 and a padding of 12, the inner well 16, and the field and button inside it 4 (28 − 24). The corners run parallel, so the panel reads as one object. Past a gap of about 24 the shapes stop reading as nested.

```css
.booking         { --r: 28px; --pad: 12px; border-radius: var(--r); padding: var(--pad); }
.booking .inner  { border-radius: calc(var(--r) - var(--pad)); padding: var(--pad); }
.booking input,
.booking button  { border-radius: calc(var(--r) - var(--pad) * 2); min-block-size: 44px; }
```

**Nothing floats unattached.** A badge belongs to the item it labels, a caption to its picture, a button to the form it submits. An element that belongs to nothing is a sign that it has no job.
</hierarchy_of_containers>

<corners>
**Border-radius on buttons and fields is advised.** Curves invite (law 8), the modern web is soft, and a control with a gentle radius reads as touchable. Choose a family (for example 4, 8, 16, 28, or a full pill for buttons whose height is fixed) and derive every corner from it with the nesting rule above.

**It becomes slop only as a rescue**: when an empty composition is "fixed" by rounding every box, wrapping every line in a pill, adding a border and a shadow to each. The example page shows it beside the real thing: five lines of a class booking, each in its own pill with its own border and shadow. Nothing belongs to anything, and the radius was used to hide that nothing was composed.

| Corners are right when | Corners are a rescue when |
|---|---|
| one family, derived from the parent | a different radius for every component |
| pills for controls: buttons, chips, toggles, tags | pills for sentences, prices, headings |
| the surface is an object the person handles | every group gets a rounded box "for structure" |
| a tint separates it; a shadow only if it floats | border + shadow + tint + radius all at once |
</corners>

<borders_and_shadows>
**In calm and minimalist work, buttons and fields have no outline, and nothing in the page's flow has a shadow.**

- **Buttons: no border.** A fill (the action) or a tint (the secondary), or the words alone. WCAG 2.2 does not ask for one: "If a control has visible content (such as text or an icon), which helps users identify the presence of the control, then a border or other indication of the overall boundary of the hit area is not required" (Understanding 1.4.11).
- **Fields: no outline.** An empty field has no content to show it is a field, so it needs one visual cue, and that cue must reach 3:1. W3C's own minimal example passes with "a bottom border and faint grey background": a fill, and one line under it. Solve that line against the field's fill, not against the page.
- **Focus is the exception that always shows:** a 2-pixel ring at 3:1, on buttons and fields alike.
- **Shadows mean "this floats"**: a menu, a dialog, a popover, a bar that stays above scrolling content. A card, a panel, a pill or a button sitting in the page does not float, so a tint separates it instead.
- **Pills are for controls** (`<pills_and_badges>`). A shadowed pill around a sentence is the rescue twice over.

Verified in `examples/html/components-with-reason.html`: the booking panel has no shadow and no border, its field is a fill with a bottom line measuring 4.44:1 against that fill, and the icon buttons are tinted with no outline. In `examples/html/palette.html`, the same rule on the clinic and the bookshop: the field's line measures 3.53:1 to 4.31:1 against its fill across all six themes, and the secondary button is a tint. The night event is expressive and keeps its hard borders on purpose.

```css
.field input { border: 0; background: var(--surface); box-shadow: inset 0 -1.5px 0 var(--edge); border-radius: 4px; min-block-size: 44px; }   /* a fill and a line at 3:1 */
.button      { border: 0; background: var(--ink); color: var(--field); }                                                                     /* the action */
.button.quiet { background: var(--sunk); color: var(--ink); }                                                                                /* the secondary: a tint */
:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
```
</borders_and_shadows>

<cards>
Nielsen Norman Group's research is precise about cards. "Cards work best for collections of heterogeneous items (i.e. not all the content is of the same basic type)." They are weaker when people search, because "Card layouts are less scannable than lists", and "Cards are also a poor choice when users need to compare between multiple options" (Laubheimer, *Cards: UI-Component Definition*).

So the content decides the form:

| The content | The form | Why |
|---|---|---|
| Items of the same kind, compared by the same attributes (classes by day and price, plans by limits) | **a list or a table** | the eye runs down one column |
| A set of different things, each an entry to more (a photograph, a note, an event, a product) | **cards** | each carries its own shape and amount of content |
| One idea with its explanation | **prose** | a card around a paragraph is a box around nothing |
| A few steps in order | **a numbered sequence** | the order is the information |
| The one thing of the section | **one composed piece**: the photograph with its sentence, the product working | it deserves the whole width |

Measured on the example page at 1440: four classes as identical cards put the price in four different places inside the card (offsets 138, 16, 105 and 98 pixels from the left edge, on two different lines). The same four classes as a list put every price on one right edge (1179 pixels), in tabular figures, so the eye reads them as a column.

**A card with a soul** takes its shape from the subject: a firing ticket, a recipe card, a record sleeve, a seed packet, a museum label. The week at the studio on the example page is a board of different things: the kiln photograph spans two rows, Rita's note is paper, the open studio is ink and the student's cup takes the colour of fired clay. The variety is the information.

**Prices** are the most abused cards: always three, the middle one "recommended", glowing. The three-tier layout works for a reason (the middle option gains share as a compromise, Simonson 1989), but it is one method of many, and often not the most beautiful. Stage 10b holds the toolkit for presenting prices.
</cards>

<pills_and_badges>
- **A pill is a control first**: a filter chip, a segmented choice, a tag that can be removed, a status. Its shape says "you can press or toggle this".
- **A badge marks a state that changed or matters**: new messages, sold out, a beta feature. On every item it means nothing (law 17).
- **No pill or badge above a headline, ever**, with a dot, a glow, a sparkle or a true sentence (`mind/disgust.md`, tells). News with a date and a link is written as plain text where it belongs: in the headline, the line under it, or the top bar.
- **Never** a pill around a heading, a sentence, a price or a number to make it "pop": that is the rescue again.
</pills_and_badges>

<icons_in_use>
Whether an icon belongs at all is decided in stage 08b: very few icons are universal, and "text labels are necessary to communicate the meaning and reduce ambiguity" (NN/g, Harley). In Wiedenbeck's study of icons and labels (1999), novices performed best in the first session with label-only and icon-plus-label buttons, much worse with icons alone, and ease of use was rated best for icon and label together.

The logic, briefly:
1. **An icon earns its place** when it is recognised faster than a word (search, home, play), repeated (a toolbar used every day), or a status shown with its word (a check icon beside "Paid"). Never as decoration above a heading.
2. **One set, one weight**, matched to the text beside it (stage 08b). Never typed characters or emoji as icons (stage 12).
3. **Gradients may live in icons**, when the gradient comes from the icon's own colour. Apple's SF Symbols 7 "gradient rendering generates a smooth linear gradient from a single source color", and the guidance adds that gradients "look best at larger sizes". Awwwards notes the trend of gradients moving into "secondary elements within the composition, such as hovers, titles, 3D elements, icons". A gradient inside an app icon or a large brand glyph belongs. A purple gradient tile behind a generic line icon does not (stage 08c).
</icons_in_use>

<icon_motion>
Apple's guidance for animated symbols is the clearest rule set available: "Apply symbol animations judiciously", "Make sure that animations serve a clear purpose in communicating a symbol's intent", and use them "to communicate information more efficiently". Each kind of motion says one thing:

| It says | Motion | Plays | Example on the page |
|---|---|---|---|
| **It happened** (feedback) | a bounce, a fill | once | save: the bookmark fills and bounces once |
| **It changed** (state) | one icon replaced by another, a check that draws itself | once | copy: the copy icon becomes a check, and the status line says "Address copied" |
| **Look here, once** (attention) | a wiggle | once, when the event happens | a new message: the bell wiggles one time and the label counts it |
| **A value** (level, capacity, strength) | layers lighting by threshold | follows the value | kiln temperature: five bars light as it crosses 600, 800, 1000, 1150 and 1250 °C |
| **It is working** (activity) | a rotation, a pulse | only while it lasts, then replaced by the result | sending: a spinner that becomes a check |

Rules:
- **One meaning per animation, once by default.** A loop is allowed only while something is really happening, and it stops when that ends.
- **The state lives in the markup**, not in the motion: `aria-pressed`, a status line, a label with the count. Motion only illustrates it.
- **Short**: 150 to 450 ms, on an arriving curve (stage 13c).
- **Reduced motion**: the state changes, nothing moves.

Verified on `examples/html/components-with-reason.html` at 1440 and 390, and with reduced motion. Each animation ran with one iteration. After everything was triggered, no infinite animation was running. Under reduced motion no animation was created, yet every state still changed: the bookmark was pressed, the status read "Address copied", the label counted the message and four bars were lit at 1,200 °C. All controls are at least 44 pixels tall, the field's line measures 4.44:1 against its fill, and nothing overflows.

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = (el, frames, opts) => reduce ? null : el.animate(frames, opts);   // no motion: the state change alone

save.addEventListener('click', () => {
  const on = save.getAttribute('aria-pressed') !== 'true';
  save.setAttribute('aria-pressed', String(on));                                 // the state, in the markup
  if (on) play(save.querySelector('svg'),
    [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(.94)' }, { transform: 'scale(1)' }],
    { duration: 360, easing: 'cubic-bezier(.22, 1, .36, 1)' });                  // once: it happened
});
```

A pivot belongs in CSS, not in the options of `element.animate()`, which only accept timing (`#bell svg { transform-origin: 50% 10%; }`: the bell swings from its hook).
</icon_motion>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| The hero feels empty | "Add a pill with 'New' and a sparkle." | "Empty means I lack the message or the picture. I ask, or I make the one thing larger. A pill only if there is real news with a date." |
| Features came in threes | "Three cards, an icon each." | "Are they different things or the same kind? Same kind and compared: a list. One idea: a sentence. Different things, each with more behind it: cards." |
| The layout feels loose | "Round everything and put each group on a card." | "Which parent owns these? I give the section one surface at most, and the children take its corners." |
| Prices | "Three cards, the middle one glowing." | "How do I show the price so it does not scare, and keeps them here? Stage 10b has the toolkit: one plan with a calculator, a price per use, a comparison with the alternative." |
| An icon beside every label | "Icons make it friendlier." | "Is it recognised faster than the word? Repeated daily? A status? If not, the word alone." |
| Animating icons | "A subtle loop makes it feel alive." | "What does the motion say? It happened, it changed, look once, a value, it is working. If none, it stays still." |
</thinking>

<examples>
<example verdict="reject">
A SaaS landing page: a pill with a sparkle emoji reading "Now with AI", a gradient headline, a filler deck ("Supercharge your workflow"), three statistics, then six identical cards with gradient icon tiles, then three pricing cards with the middle one glowing "Most popular". Every element is a slot filled.

The wrong reasoning: components chosen before content. Not one of them answers a question the visitor has, and the one decision that matters, how much it costs and why it is worth it, is buried in the same template as everything else.
</example>

<example verdict="ship">
The pottery school: one booking panel whose corners all derive from its parent. The classes as a list with prices in one column. The week at the studio as a board of different things, each shaped by its subject. Icons only where they answer: a bookmark that fills once when saved, a bell that wiggles once when a message arrives. No pill, no stat row, no icon tile; nothing a visitor would miss.
</example>
</examples>

<gate>For every component on the screen, name its job, its parent and the form you chose (card, list, table, prose, piece) with the reason from its content. Show the radius chain from the outermost container to the smallest part. For every animated icon, say what it communicates, how many times it plays, where the state lives in the markup, and what happens with reduced motion.</gate>
