# 02 · Brand

<task>Open the branding gate. Then build a branding that is decent, beautiful and genuinely matched to the proposal: one system from which every screen, icon, motion and sentence can be derived.</task>

<context>
A branding is not a logo plus a palette. It is a set of decisions so coherent that a stranger could design a new screen and it would still look like the same company. Agents fail here in two opposite ways. Either they produce the average (any palette, any font, any card) or, warned against the average, they produce something strange: square, hard and odd for a product that needed to feel soft. Both come from deciding from looks instead of from the proposal.

The method below starts from the person and the product, picks a mode, and derives everything else. Showing the direction before building also saves the person money: a wrong concept costs minutes, a wrong site costs days.
</context>

<gate_protocol irrevocable="true">
Before production code, ask. Adapt the words, keep the content.

<form>
Before I build: do you already have a branding (colours, fonts, guidelines, a Figma) or a concept or reference I should follow? And a logo?
If not, I can draw a concept first, so you see and correct the direction before I write the site. It is quicker to change a picture than a page.
</form>

| Answer | Do |
|---|---|
| Has a complete branding | Read it entirely. Follow it. List in three lines what it decides and what it leaves open. |
| Has pieces | Keep them fixed. Build the missing parts from them. |
| Has references | Extract principles (scale contrast, density, light, rhythm, corner logic). Never reproduce the piece. |
| Has nothing, wants a concept | Build the branding below, then stage 04. |
| Has nothing, says go ahead | Build it, record the decisions, show the first screen early. |
| It is an existing product | What is on disk is the brand. Extract its tokens, follow them. |
</gate_protocol>

<method>
Walk it in order. Each step takes a sentence of reasoning from the proposal, never from fashion. The proposal's strategy comes first: for whom, compared with what, the difference, the proof, the voice and the asset (stage 02b).

1. **Personality.** Three nouns the customer could touch, and one temperament word: calm, warm, precise, bold, playful, raw, luxurious, technical. (A note-taking app: paper, desk lamp, pencil; *calm*.)
2. **Mode** (from `Main.md`): calm, expressive, or OpenMindIsland. It sets how loud everything below is allowed to be.
3. **Shape language.** The corner logic, decided by the temperament (table below). One logic, applied everywhere, concentric inside.
4. **Type.** One family with range, or two that clearly differ. First ask where the brand will live (site, ads, or both: stage 06, `<scope>`), then choose by temperament (stage 06). Set the person's real name and headline in three candidates and choose by eye.
5. **Colour.** A tinted neutral field, an ink, at most one or two accents, each with a meaning and a share of the area. Dark and light variants as separate scales. The method, from the app's context, its feeling and its aesthetic: stage 02c.
6. **Material.** Flat, paper, glass, light, print, screen: one, if any.
7. **Imagery.** One treatment for every picture (stage 08b): photography direction, illustration style or procedural art.
8. **Icons.** A set whose stroke and terminals match the type (stage 08b).
9. **Motion.** One dialect with numbers.
10. **Voice.** Two sentences it would say, two it never would.
11. **Application test.** Put the system on six real pieces: the first screen, a button and its states, a form, a data view, a mobile screen, something outside the screen (an app icon, a card, a sign). If any piece needs a new rule, the system is incomplete.
12. **Coherence audit.** Run `mind/editor.md` on the board. Every element must come from the system.
</method>

<shape_language>
| Temperament | Corner logic | Tokens (start) | Feels |
|---|---|---|---|
| calm, warm, care, everyday tools | **soft**: generous radii, pills for controls, concentric | 8 / 12 / 16 / 24 / pill | safe, friendly, easy |
| precise, professional, neutral | **moderate**: small radii, consistent | 6 / 8 / 12 | competent, quiet |
| editorial, Swiss, raw, engineered | **sharp**: 0 to 2, hairlines | 0 / 2 | rigorous, graphic |
| playful, young | **soft and bold**: big radii, thick shapes, shape variety | 16 / 24 / 32 / pill | energetic |
| native platform | **the platform's own**: capsules and concentric shapes (Apple), shape scale (Material) | platform tokens | at home |

Rounding is softening the eye, not a generic habit. A calm product with square, hard corners contradicts its own proposal. Square is a decision for sharp temperaments, never a way to look "less AI".
</shape_language>

<worked_brandings>
Three complete systems for three different proposals. Study how every value comes from the proposal, then do the same for yours. Never reuse them.

<brand name="Fold" mode="calm" proposal="a note-taking app for people who write every day">
Personality: paper, desk lamp, pencil; calm.
Shape: soft. 12px for fields and cards, 16px for sheets, 24px for the window, pills for buttons, all concentric.
Type: Figtree, one family. Round terminals, open shapes, easy at 15px for hours. 600 for titles, 400 for text.
Colour: warm paper field, soft graphite ink, one sage accent for "the current note" and focus. No second accent.
Material: none; light only from soft layered shadows on floating things (menus, sheets).
Icons: Phosphor Regular, because its round joins match Figtree.
Motion: springs with no bounce, 200 to 260 ms; nothing moves on typing.
Voice: says "Saved." and "Write it down before it leaves." Never says "Supercharge your productivity."

```css
:root {
  /* colour: roles, not swatches */
  --field: oklch(.985 .006 85);  --raised: #fff;  --sunk: oklch(.965 .007 85);
  --ink: oklch(.27 .012 70);  --ink-2: oklch(.46 .012 70);  --ink-3: oklch(.56 .01 70);
  --line: oklch(.27 .012 70 / .09);
  --accent: oklch(.6 .085 150);  --accent-soft: oklch(.6 .085 150 / .12);
  /* shape: one logic, concentric */
  --r-window: 24px;  --r-sheet: 16px;  --r-field: 12px;  --r-chip: 8px;  --r-pill: 999px;
  /* depth: soft and layered, from one light above */
  --shadow-float: 0 0 0 1px oklch(.27 .012 70 / .06), 0 2px 4px -2px oklch(.27 .012 70 / .08), 0 16px 36px -14px oklch(.27 .012 70 / .2);
  /* type */
  --font: "Figtree", system-ui, sans-serif;  --t-body: 15px;  --t-title: 22px;  --t-hero: clamp(2.4rem, 1.4rem + 4vw, 4.2rem);
  /* motion */
  --ease: cubic-bezier(.22, 1, .36, 1);  --t-fast: 160ms;  --t-panel: 240ms;
}
.btn  { border-radius: var(--r-pill); padding: .6em 1.15em; background: var(--ink); color: #fff; font-weight: 600; }
.card { border-radius: var(--r-sheet); background: var(--raised); box-shadow: 0 0 0 1px var(--line); padding: 12px; }
.card > img { border-radius: calc(var(--r-sheet) - 12px); }          /* concentric: inner = outer - padding */
.note.current { box-shadow: inset 3px 0 0 var(--accent); background: var(--accent-soft); }
```
It looks soft and calm because the proposal is calm. It is not generic, because the warm paper, the sage that only marks the current note, the round type and the silence when typing all come from writing every day.
</brand>

<brand name="Verbena" mode="expressive" proposal="a seed library for balconies (examples/html/hero-halftone.html)">
Personality: seed packet, balcony rail, October; warm and printed.
Shape: soft and bold: pills for actions, round dots as the image language.
Type: Bricolage Grotesque, with optical size: odd, human, printed.
Colour: one deep green floods the page (90%), two pinks are the inks of the packet. The flood is the identity.
Material: print. Every picture is a two-ink halftone at 18 degrees.
Icons: almost none; a landing that shouts does not need icon tiles.
Motion: one entrance; the dots swell under the cursor.
Voice: "Borrow a flower. Bring back two."
</brand>

<brand name="Grotto Type" mode="expressive, sharp" proposal="a small type foundry selling to designers">
Personality: metal type, proof sheet, ruler; precise and raw.
Shape: sharp. 0 radius, 1px rules, because the subject is the grid and the letter.
Type: the foundry's own families are the content; the interface uses one neutral grotesk at small sizes.
Colour: paper white and ink black, one signal red for "buy" only.
Material: paper and print.
Motion: cuts, 120 ms, no easing theatre.
Voice: "Specimen, 9 to 144 pt." Never "Elevate your brand."
Here square corners are right, because the proposal is square. The same choice for Fold would be wrong.
</brand>
</worked_brandings>

<one_brand_two_rooms>
A landing and its app share identity and do not share volume. The landing may seduce; the app hosts a resident.

| | Landing | App |
|---|---|---|
| Field colour | may flood | quiet, or only outside the window |
| Display type | large | none; titles 20 to 24px |
| Material, texture | may lead | absent from the interface |
| Accent | on the image and the action | only on state |
| Motion | one scene | feedback |
| Always equal | ink, family, corner logic, icon set, voice | |
</one_brand_two_rooms>

<board>
Prove the branding on a board (stage 04). With the engine: one `<nori>` root carries the brand, and nested radii are concentric automatically. `engine/examples/brand-soft.nori.html` is a calm, rounded board built from the Fold system above; `engine/examples/brand-board.nori.html` is an expressive one.
</board>

<examples>
<example verdict="reject">
A calm habit tracker. The agent presents: square cards with 1px black borders, a condensed display face, monospace labels, an acid yellow accent and a crosshair motif.
The wrong reasoning: "rounded and soft is what AI makes, so square and hard will look designed". The proposal (a gentle daily ritual) asked for warmth; every decision fights it. Run the method from step 1 and the shape language comes out soft by itself.
</example>
<example verdict="reject">
"Brand: modern, trustworthy, innovative. Colours: blue (trust), white (clean). Font: Inter."
Adjectives describe how the brand would like to be received. They generate nothing; two hundred companies fit in that line.
</example>
<example verdict="ship">
Fold, above: every value has a sentence behind it that only a writing tool could have.
</example>
</examples>

<gate>Name four decisions that exist only because of this proposal. Show the six-piece application test rendered. Did any piece need a rule the system did not have? Was the gate question asked, and answered by whom?</gate>
