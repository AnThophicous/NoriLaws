# 06b · Text hierarchy

<task>Give every piece of text a role, give each role one look, and put the roles in an order that a scanner reads correctly: what this is, why it matters, what to do. Many roles, few sizes.</task>

<context>
Most of an interface is text, and most agents give it two levels: a big headline and "everything else" at one default size. The visitor then cannot tell a heading from a caption, a date from a sentence, a label from a hint, and scans a grey wall. The opposite failure is a new size for every role, until the page has eleven sizes and no order.

Text hierarchy is a ladder of roles. Each role has one job and one look, built from a few signals. Stage 06 chooses the faces and computes the scale. Stage 07b ranks the elements of a view. This stage assigns every piece of text to a role, every role to a step of the scale, and proves on the render that the page reads in the right order. The laws behind it (`laws/`): 9 to 12 (how people read), 17 and 18 (how weight works), 24 (legibility is a number).
</context>

<roles>
| Role | Its job | Its look, usually | The common mistake |
|---|---|---|---|
| **Display** | the one line that is also the page's picture | the largest size, the display face, tight leading (.85 to 1), negative tracking, a light or regular weight at large sizes | two display lines in one view |
| **Heading** | the statement of each section, read by scanners (law 10) | text size or one step up, the other face or a heavier weight, space above it twice the space below | headings as labels: "Overview", "Details" |
| **Deck** | the sentence under the display that says why it matters | text size or one step up; italic, or the quiet colour | a second headline competing with the first |
| **Eyebrow** | the category above a heading, when the page has categories | small, capitals, tracking +.06 to +.1em, quiet colour | an eyebrow on every section, in the accent colour |
| **Lede** | the first paragraph: the conclusion (law 12) | the body's look; its content does the work | a warm-up: "We are excited to share..." |
| **Body** | reading | text size, regular, ink, leading near 1.5, 45 to 75 characters a line | grey, thin, small |
| **Meta** | author, date, duration, unit price | small, the interface face, quiet colour, tabular numbers | emoji before every item, grey below 4.5:1 |
| **Caption** | what a picture shows and why it is there | small, quiet colour, near its picture | the body's size, so it competes with the reading |
| **Label** | names a field or a control | small or text size, medium weight | a placeholder used as the label |
| **Action** | the verb on a button or a key link (law 28) | text size, medium or semibold, sentence case | "Submit", "Learn more", all capitals |
| **Microcopy** | hints, errors, small promises next to an action | small, quiet colour; errors in the danger colour with an icon and text | hidden in a tooltip |

A page rarely needs all of them. A view rarely has more than six.
</roles>

<signals>
A role is told apart by signals. From strongest to weakest:

1. **Size**: the strongest, and the one to spend least. About three sizes per view (law 18).
2. **Face**: a serif against a sans, a display cut against a text cut.
3. **Weight**: regular against semibold. A jump of 200 or more is visible; 100 rarely is.
4. **Colour**: ink against quiet ink. Both must pass 4.5:1 (law 24).
5. **Case and tracking**: capitals with open tracking for small labels only.
6. **Space**: isolation around a line, and the gap that pairs a heading with what it introduces (law 20).
7. **Position**: first in the reading order, first on the line.

**Change one or two signals per role, never five.** A heading that is larger, bolder, coloured, uppercase and underlined is shouting (law 17), and the next role has nowhere left to go. Roles multiply; sizes do not. In the example below, nine roles share three sizes.
</signals>

<method>
1. **Write the skeleton first.** List the display, the headings, the ledes and the actions, and read them alone, in order. That skeleton is what most visitors read (law 9). If it does not tell the story and lead to the action, no styling will.
2. **Front-load every line of the skeleton** (law 11), and make headings statements (law 10).
3. **Assign roles.** Every piece of text on the screen gets one role from the table. A piece of text with no role is a candidate for removal (law 21).
4. **Map roles to three sizes.** Small (eyebrow, meta, caption, label, microcopy), text (body, lede, heading, deck, action), large (display). Separate the roles that share a size with face, weight, colour, case and space.
5. **Pair by space.** A heading sits closer to its paragraph than to the paragraph before it. The deck sits closer to the display than to the meta.
6. **Measure.** Count the sizes per view. Measure the contrast of every role on the rendered page. Read the skeleton at 390px.
</method>

<calling_attention>
How to make one piece of text the thing that is seen, without shouting:

| Device | When | Cost |
|---|---|---|
| **Isolation**: a short line alone in space | a promise, a price, a quote | none, if the layout has room |
| **Scale contrast**: one line much larger than the rest | the display line, once per view | the second big thing must shrink (law 18) |
| **A change of face**: the serif among sans | a deck, a pull quote, a number | a third face makes noise |
| **A real number set large** | the number is the argument ("24 degrees") | only numbers the person can prove |
| **A highlight**: a tint behind a phrase in a paragraph | one phrase in a long text | more than one per section is a highlighter accident |
| **An onset**: the line arrives with motion, once (law 4) | the first view, a reveal at the peak | stage 13c: words must stay readable while they move |

Never all capitals, bold, red and an exclamation mark together. That is four signals at once, and the eye treats it as an ad (law 6).
</calling_attention>

<code>
Verified in `examples/html/text-hierarchy.html`: the same story of a city paper, set twice, measured in Chromium at 1440 and 390 pixels wide.

**The reflex** has four sizes (14, 16, 20 and 32px) and fails contrast three times: the red eyebrow at 4.38:1, the grey meta and the microcopy at 2.66:1. Its skeleton reads "Lido Reopening Update / Overview / Details / Hours / Learn more": nothing a scanner can use.

**The ordered version** has nine roles on three sizes (13, 19 and 68px at 1440; 13, 17.17 and 40px at 390), and every role passes: quiet text at 6.64:1, ink at 14.99:1, white on the action at 5.73:1. Its skeleton reads "The Quay Street lido reopens on 1 June, heated to 24 degrees / Solar panels heat the water / Open until 21:00 on weekdays / See this week's timetable": the story and the action, from the headings alone. The rules below are the example's, without its `.ordered` scope.

```css
:root {
  --serif: "Newsreader", Georgia, serif;          /* reading and display: one family, two optical sizes */
  --sans: "Public Sans", system-ui, sans-serif;   /* the interface voice: labels, meta, headings, actions */
  --small: .8125rem;
  --text: clamp(1.0625rem, 1rem + .3vw, 1.1875rem);
  --display: clamp(2.5rem, 1.3rem + 4.4vw, 4.25rem);
}
/* large */
h1       { font: 380 var(--display)/1 var(--serif); font-variation-settings: "opsz" 72; letter-spacing: -.022em; text-wrap: balance; }
/* text: five roles, told apart by face, weight, style and space */
.article { font: 400 var(--text)/1.55 var(--serif); }
.deck    { font-style: italic; max-inline-size: 34ch; margin-block-start: 1.25rem; line-height: 1.45; }
h2       { font: 650 var(--text)/1.3 var(--sans); margin-block: 2.25em .45em; }   /* closer to its paragraph than to the one before */
.action  { font: 600 var(--text)/1 var(--sans); color: white; background: var(--accent); padding: .95em 1.35em; border-radius: 999px; }
/* small: four roles, told apart by case and weight */
.eyebrow { font: 600 var(--small)/1.2 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--quiet); }
.meta    { font: 500 var(--small)/1.4 var(--sans); color: var(--quiet); font-variant-numeric: tabular-nums; }
figcaption, .micro { font: 400 var(--small)/1.45 var(--sans); color: var(--quiet); }
```

```html
<header>
  <p class="eyebrow">City · Summer</p>
  <h1>The Quay Street lido reopens on 1 June, heated to 24 degrees</h1>
  <p class="deck">After three years of repairs, the 1930s pool is back, with solar heating, later evenings and a lane kept for slow swimmers.</p>
  <p class="meta">By Marta Sousa · 28 May 2026 · 3 min read</p>
</header>
<p class="lede">The pool opens at 7:00 on Monday 1 June. A swim costs €4, or €2 for under-16s, and the first week is free for residents with a library card.</p>
<h2>Solar panels heat the water</h2>
```

Two defects were found by looking and fixed: a small-caps first line on the lede read as a fourth size, so it went; a label drawn inside the scaled SVG diagram shrank to about 8px on a phone, so the words moved into the caption. Words belong in HTML.
</code>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| Starting a section | "Heading: 'Our Process'." | "What does the scanner learn from the heading alone? 'Fired for 30 hours in a wood kiln'." |
| The page feels flat | "Make the headings bigger and blue." | "Which role is not separated? Change one signal: the face or the weight, not three at once." |
| Meta looks heavy | "Make it light grey." | "Quiet means a measured quiet: 6.6:1, not 2.7:1. Smaller and in the interface face, not paler." |
| Many kinds of text | "Each kind gets its own size." | "Nine roles, three sizes. The others are told apart by face, weight, case and space." |
| A minimalist brief | "Minimal: one size for everything except the title." | "Minimal means few elements. The roles still exist; each one is quieter and exact (law 22)." |
| The deck | "A second headline under the first, bold." | "The deck explains why it matters, in the text size, in italic, close to the display." |
</thinking>

<examples>
<example verdict="reject">
A product page where the h1 is 48px bold, the h2s are 36px bold, the h3s 28px bold, the "features" in 20px bold with an icon each, the price in 32px bold in the accent colour, a "NEW" badge in bold capitals, and the body in 15px grey at 3.1:1.

The wrong reasoning: importance turned into size and boldness, role by role. Six sizes, everything bold, so nothing is first (law 17); the body, which carries the decision, is the quietest and the least legible thing on the page (law 24).
</example>

<example verdict="ship">
The same product page with three sizes: the product name as the display line in a light weight, a deck with the one reason to buy, the price in the text size in semibold next to the action, the features as headings that state benefits in the interface face, the specifications as meta in tabular numbers. Every role passes contrast, and the skeleton alone reads as the sales argument.
</example>
</examples>

<gate>List every text role on the page with its size, face, weight and measured contrast. Count the sizes in the first view. Paste the skeleton (display, headings, ledes, actions) and say what a scanner learns from it alone.</gate>
