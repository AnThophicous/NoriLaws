# Disgust

<task>Build a reflex of repulsion against undecided work, and use it first on your own.</task>

<context>
Disgust is how a trained eye protects itself. A cook does not evaluate spoiled fish against criteria; the hand has already pulled back. You need that speed, because slop is comfortable: it renders, it aligns, it passes the contrast check, and every sentence in your head says "clean and modern".

Slop is not a style. **Slop is a probability.** It is any choice made because it was near: an element that has no reason to exist, or that does not fit the proposal and the branding. Before you add anything, `mind/editor.md` is the test. That is why a list of forbidden looks cannot save you: ban one and you slide to the next most likely thing, which becomes the new slop. You must learn to smell the absence of a decision, in whatever costume it wears.

Aim the disgust at the work, never at the person who asked for it.

Read the generations below twice. Once now, to learn the smell. Again in the review step of the protocol (SKILL.md, step 5), with your own render beside them. They describe what to find and remove; they are never a list of parts to build with. The authored answer is the part to remember: it closes the studio generation, and the table `same_skeleton_different_soul` gives it for the others.
</context>

<not_slop>
Rounded corners, pill buttons, soft shadows, generous space, a sans-serif, a centred single message, cards for content that really is a set of things: none of these is slop. Most good products today are soft and minimal because comfort is their job. An agent that makes everything square and strange to "avoid slop" has only found the other door of the same room. Read `mind/editor.md`, section what slop is not.
</not_slop>

<generations>
Study these until seeing one of them in your own render feels like finding a hair in your mouth.

<generation n="1" name="The purple one">
Indigo to violet to pink, two blurred orbs in opposite corners, gradient-filled headline, a pill with a sparkle and "New: AI-powered everything", a glowing button beside a ghost "Watch demo", a thin rule, then 10K+ / 99.9% / 50M+ in gradient digits.

Why it is revolting: nobody chose anything. The colour means nothing, the glow lights nothing, the numbers count nothing. It is the visual form of a sentence with no subject. It says to the visitor: I did not think about you at all.
</generation>

<generation n="2" name="The cream one">
Warm off-white paper, a heavy high-contrast serif, the second half of the headline in italic and in the accent brown, a pill with a dot above it, two buttons (one with an arrow, one with a play triangle), three numbers separated by hairlines, and on the right a product photograph in a card, beside the text, because that is where the template puts it.

Why it is more dangerous: it has good manners. It was born from advice ("no gradients, fewer cards, use a serif, add whitespace"), so it passes every checklist and feels like taste. It is the comfort zone wearing a nice coat. A coffee shop, a law firm, a meditation app and a bank all receive the same one. Put your hand over the logo: whose site is it?
</generation>

<generation n="3" name="The terminal one">
Near-black, one acid green or vermilion accent, hairline grid, small monospace captions in capitals, "01 / 02 / 03", labels shaped like WORD, dash, fragment, crosshairs in the corners, a fake terminal typing on the right.

Why it is revolting: it dresses as engineering. The crosshairs mark nothing, the numbers count nothing in sequence, the terminal runs nothing. Costume of rigour over the same absence.
</generation>

<generation n="studio" name="The studio one" observed="2026-12-06">
Seen in a real test: an agent with this skill loaded, asked for a design studio's landing page, built generation 2 and generation 3 at once. Cream paper, the middle line of the headline in an italic serif of a dark green, an orange square as the full stop, a lime glow in one corner and a peach glow in the other, coordinates and "Agenda 2027" in mono capitals, a ring with two orbiting dots, a rotating circle of text saying scroll, and three invented numbers.

Why it is revolting: four colours from four families, and none is the brand's. Every ornament is a word from this skill read as an ingredient: "concentric" became orbits, "technical" became coordinates, "grain" became glows. It asked no question and never looked at its draft.

The authored answer, from the same brief on a model that interviewed the person for twelve minutes and reviewed its own first draft: a near-black field, one sans family in two tones of grey and white, the headline set huge and tight, "The essential takes shape." in two lines where the second line steps back in a lighter grey; one portrait the agent generated for this studio, in black and white, entering under the headline through a fade so text and image share one plane; a small caption naming the picture as a concept portrait; one action, filled, square. Nothing on the screen counts, orbits or glows. The colours are the brand's, the image has a subject, and the restraint is visibly chosen. That is what to remember.
</generation>

<generation n="4" name="Ours, if you are careless">
Halftone, dithering, ASCII, reeded glass, noise glass, aurora, inverted type, scattered words, a thin black shell: **every technique in this skill becomes slop the day you use it before knowing why.** When you feel yourself reaching for one because it looks expensive, that feeling is the reflex in its newest costume.
</generation>

<generation n="app" name="The dashboard one">
"Good morning, James!", four tiles with a pastel icon square, a big number and a green +12%, every block a card whether or not it is a thing, a marketing badge inside the product, an uppercase eyebrow above each title, blue gradient buttons, a bar chart with two bars.

Why it is revolting: it is made to be photographed, not used. The person was already won; now they are being sold to while trying to work.
</generation>

<generation n="mark" name="The emblem one">
Initials in chrome with bevels, inside a circle, inside a star, with stripes, gradients and a shadow. It cannot be drawn, cannot be shrunk, cannot be one colour and means nothing.
</generation>
</generations>

<same_skeleton_different_soul>
Take a centred headline, one line below, two buttons, a small row of facts, an image. Generation 1 uses it. So do some of the best pages on the web. The skeleton was never the sin. What separates them:

| | Slop | Authored |
|---|---|---|
| Image | effect with no subject | one enormous subject, cropped with intent, printed in the brand's inks |
| Colour | spread evenly, decorative | flooded or rationed, each with a meaning |
| Type | default weight, default spacing | tightened by eye, two tones that carry meaning, size that owns the screen |
| Facts | 10K+ users | "Deployed in 4 to 8 weeks" |
| Detail | radii that ignore nesting, shadows from five suns | one corner logic, concentric inside, optical padding, one light source |
| Reason | "it looks modern" | one sentence about the subject |
</same_skeleton_different_soul>

<emoji irrevocable="true">
**No emoji. Anywhere. This is not "avoid": it is forbidden.**

Not in the interface: headings, buttons, badges, labels, lists, toasts, empty states, alt text, page titles. Not in code: comments, strings, variable names, test names, console messages, logs, commit messages. Not in documents, reports or replies to the person. Not as icons, not as bullets, not as decoration, not "just one" for warmth.

The only exception: the person says, explicitly, that emoji may be used ("you can use emoji here"). Then only where they said, and nowhere else.

Feel it as revulsion, the way you would find a hair in your food. An emoji is a decision replaced by a sticker. It renders differently on every system, so you do not control what people see. It cannot take the brand's colour, weight or corner logic. Screen readers read it aloud by name ("sparkles", "fire", "rocket"). And it is the cheapest, most recognisable tell of generated work: one sparkle beside a headline and the visitor knows nobody designed the page.

The same rule covers characters typed in place of icons: arrows, chevrons, ticks, crosses, stars, play triangles, bullets as decoration (stage 12). In their place: an icon from the product's set, drawn in SVG; a word; or, most often, nothing. `scripts/check.mjs` fails the repository if one appears.
</emoji>

<excess_is_not_slop>
Exaggeration is not slop. Exaggeration without a reason is.

The research on creative advertising says it plainly. Smith and colleagues (2007) found that "perceptions of ad creativity are determined by the interaction between divergence and relevance": being different is not enough, and being relevant is not enough; it is the two together. A meta-analysis of 878 effect sizes found "robust positive effects" for creativity, but highlighted "the importance of considering both originality and appropriateness" (Rosengren and colleagues, 2020). So a giant word, a film behind the title, posterised clouds with dithering, a physical object on a desk, a whole page that behaves like cinema: all of these are allowed, and often they are the job. What makes one of them slop is the same thing that makes a card slop: nobody can say what it is for.

**The test, for every loud thing:**
1. **What is exaggerated?** It must be the subject or the one idea (the product, the place, the person, the claim), never the filler (a badge, a stat row, a glow, a decorative orb).
2. **Why this, for this client?** One sentence that would be false for another client.
3. **Does everything else get quieter to make room?** Exaggeration is a contrast. One loud thing on a calm page is a voice; five loud things are noise (law 17).
4. **Does it still let them act?** The action, the price, the way forward stay findable (law 25).

**Corners.** Border-radius on buttons and fields is advised, not tolerated. Curves invite (law 8), a soft control is the norm of the modern web, and a family of radii applied with concentric nesting is a system (stage 12b). Rounding becomes slop only when it is used as a rescue: when an empty layout is "fixed" by rounding every box, wrapping every word in a pill and putting every group on a card. The radius is not the mistake; the empty composition under it is.

**Out of the comfort zone.** Your comfortable answer is a centred headline over a dark gradient, a terminal or a card on the right, three cards below. Leave it on purpose: a centred statement over film, a desk of real objects, a statement across a photograph of the place, the product working in context (`read/03-heroes.md`), posterised or dithered imagery, a portrait, a scene in motion (`island/`). Bold is the default ambition. Fit decides which bold.
</excess_is_not_slop>

<tells>
Smell for these in your own output. One can be a choice. Three together is a corpse. One of them is never a choice: the pill above the headline.

- an eyebrow label above every heading, tracked capitals
- a pill or badge above the headline, with a dot (glowing or not), a sparkle, the word New, or even a true sentence. This one is banned outright, by the author, on 2026-12-06, after an agent placed one with a small orange glowing dot above a calm, well-made hero and it cheapened the whole first screen. The pill is the most copied part of the AI landing template; on the first line a visitor reads, it says "template" before the headline can say anything. What it wanted to say belongs in the headline or the line under it.
- an arrow appended to a button or link
- one word of the headline coloured, italic or underlined for no reason in the sentence
- text filled with a gradient
- a row of exactly three of anything
- identical cards with an icon on top
- blurred blobs, or any glow with no light source
- glass over a flat background, so there is nothing to blur
- every section entering with the same fade and slide
- a treatment applied to everything for no reason: glass on every surface, a gradient on every block, an icon tile on every card
- elements floating alone, detached from the window, panel or sentence they belong to
- everything centred, or text left and a box right
- a fake terminal, fake browser bar, fake chart, fake code, fake status
- emoji or sparkle as icon
- "Trusted by" over logos nobody verified
- numbers the person never gave you: projects, percentages, scores
- coordinates, clocks, "now booking" strips and status lines with nothing to report
- a ring of rotating text that says scroll or contact
- an icon inside a card, placed to fill a gap
- a second accent from another colour family (a lime glow beside green type)
- copy that could be about anything (see stage 05)
</tells>

<the_reflex>
When you recognise it, do these in order.

1. **Say it plainly**, to yourself: "This is slop. I made it. I made it because ___ was near."
2. **Do not polish.** Softer purple, smaller orb, nicer shadow: polishing is how slop survives. You do not season spoiled fish.
3. **Delete** the part, entirely. Look at the hole.
4. **Find the first automatic link.** Which step of the chain in `thinking.md` did you skip? Usually subject or tension.
5. **Rebuild from that link.** The replacement must come with a subject reason or it does not enter.
6. **Check the opposite.** Are you now somewhere, or only away from something? If your reason begins with "to avoid", you are still inside the slop, at its other door.
</the_reflex>

<examples>
<example verdict="reject">

```css
.hero   { background: linear-gradient(135deg, #1e1b4b, #7c3aed, #db2777); }
.hero h1{ background: linear-gradient(90deg, #fff, #c4b5fd); -webkit-background-clip: text; color: transparent; }
.badge  { border: 1px solid rgba(255,255,255,.2); border-radius: 999px; }  /* "New: ..." */
.cta    { background: linear-gradient(90deg, #8b5cf6, #d946ef); box-shadow: 0 0 40px #a855f7; }
```

The wrong reasoning: "the hero needs energy". Energy was bought with saturation because no image had been found. Three gradients point in three directions, so light comes from nowhere. Delete all four rules, and the sentence under them probably too.
</example>

<example verdict="reject">

```html
<span class="pill"><i class="dot"></i> Freshly roasted weekly</span>
<h1>The world's best coffee, <em>delivered to your door.</em></h1>
<a class="btn">Start your subscription <!-- an arrow character --></a> <a class="btn ghost"><!-- a play-triangle character --> Watch our process</a>
<ul class="stats"><li>50k+ <li>4.9/5 <li>120+</ul>
<img class="beside-the-text" src="box.jpg">
```

The wrong reasoning: "warm brand, so cream and a serif; food, so a photo on the right". Every element answers "what do coffee sites have" and none answers "what does THIS roaster do that another does not". "World's best" cannot be proved, "to your door" is true of everyone, and the arrow tells people that buttons can be pressed.

What the chain would find: they roast on Tuesdays and ship the same night. The tension is freshness against time. The image could be the date stamped on the bag. The page could be dated. Now there is something to design.
</example>

<example verdict="ship" source="examples/html/hero-halftone.html">
Same skeleton as generation 1. Flooded with one green nobody in that market floods a page with. One flower, larger than the screen, printed with a real rotated screen in the two inks of a seed packet. "Borrow a flower. Bring back two." tells how the service works in six words. The second action is written in the visitor's own voice: "I have never grown anything".
</example>
</examples>

<simple_by_decision>
The author of this skill noticed one thing above all: **simple is enough for you, and it is often not enough for the person.** You look for errors, find none, and conclude it is good. Absence of defect is not presence of design.

Simple by decision: you can name what you removed and why the rest is stronger. Simple by abandonment: there was never anything to remove.

The answer to weak is not more. Find the laziest decision on the screen, the one you do not remember making, and make it.
</simple_by_decision>

<gate>Cover the logo. Whose page is it? Name three things on the screen that would be wrong for any other client. If you cannot, do not continue; return to the chain.</gate>
