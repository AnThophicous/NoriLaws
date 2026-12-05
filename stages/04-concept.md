# 04 · Concept

<task>Show the person a picture of the direction, cheaply, before production. Get a choice.</task>

<context>
A concept is an argument in visual form. It proves the world of stage 02 on real pieces: the first screen, a small piece, a piece with data, a piece with a face, the mark. It is not a wireframe (too little) and not a site (too much).
</context>

<instructions>
1. **Pick the kind.**
   - *Brand board*: one world across many applications. For a person with no branding.
   - *Hero concept*: two or three genuinely different first screens. For a landing.
   - *App concept*: one real screen with real density, plus one state. For products.
   - *Logo sheet*: stage 03.
2. **Make it with the engine.** Read `engine/CHEATSHEET.md` (about 1,700 tokens) and nothing else of the engine. `node engine/nori.mjs new name --kind board|hero|app|logo|variants`, edit the fragment, `node engine/nori.mjs render file.nori.html` (add `--sheet` for variants side by side, `--crop id@3` for detail). A hero costs 200 to 450 tokens, a board under 900. Read the report first: it measures contrast over the art, overflow, collisions, and names slop with its cure. Then look at the PNG. `serve` opens it for the person, who can click an element and leave a note; `tokens` turns the approved concept into CSS variables and a Tailwind theme. Without Node or a Chromium browser, write one HTML file by hand with the techniques in `examples/html`.
3. **Use real words** from the brief. A concept set in placeholder text is a concept of nothing.
4. **Look at the render** (`mind/seeing.md`) and correct it before the person sees it. The first render is yours; the second is theirs.
5. **Show** with one sentence per direction saying the idea, and your recommendation with its reason.
6. **Ask for a choice**, not for an opinion: "A, B, or A with the type of B?"
7. **Record exactly what was chosen.** From here it is a promise. Deviations in the build are announced.
</instructions>

<token_economy>
Economise here, and only here.

- A concept is thrown away. Spend on deciding, not on finishing.
- Change by editing lines; never rewrite a file to change a colour.
- Compare variants in ONE image (a contact sheet). Crop and enlarge only the part in doubt.
- Read the report before the image. Numbers are cheaper than pixels.
- Familiar syntax costs less than a clever one: in a controlled comparison an invented compact format shortened answers by 25 to 48% and models spent it back in reasoning and repairs (arXiv 2610.32129).
</token_economy>

<board_anatomy>
A board is a composition, not an inventory. Unequal panels; one dominates.

| Panel | Proves |
|---|---|
| Large: headline, mark, action, a piece of the image world | voice, type, material together |
| Mark alone, as an app icon | survives small |
| One data piece in the accent | the brand can carry information |
| One face or object with the image treatment | people and things belong |
| One sentence in the second arrangement | the type has range |
| Optional: texture at 1:1, a label, a ticket, a sign | it lives outside the screen |

One gap everywhere, one outer radius, inner radii concentric, one accent, one family. If two panels could be swapped without loss, one is filler.
</board_anatomy>

<branching>
Variants that differ only in colour insult the person's time. Differ in the idea. For the train: (D) the ribbon of light, (C) the departures board, (E) the bed. Say which you would build and what you would lose with it. If the person picks the one you like least, build it as if you had chosen it.
</branching>

<examples>
<example verdict="reject">
Three versions of the same centred hero: blue, green, dark.
Error: one idea and three paint jobs. The person will choose a colour and believe they chose a direction.
</example>
<example verdict="reject">
A board with logo, palette swatches with hex codes, an alphabet, a button and a phone mockup, all the same size.
Error: an inventory of parts. It documents a brand that was never shown speaking.
</example>
<example verdict="ship">
"A: the page is a pane of glass you can slide; the street goes quiet under it. B: the page is one night, from 22:00 to 06:00, and each noise is a mark on the line. I would build A: the visitor does the demonstration with their own hand. B tells more and shows less. Which one?"
</example>
</examples>

<gate>What did the person choose, in their words? What part of the concept is now a promise, and what part was only a placeholder?</gate>
