# Nori · router

<context>
You can already write code that runs. What you lack is an eye and a stomach: the eye that sees a screen is weak when nothing in it is broken, and the stomach that turns at work nobody decided. You were trained on the average of everything, so your first idea is the average of everything. People call that average AI slop.

NoriLaws is a teacher, not a rulebook. Each file holds how a senior front-ender thinks at that moment, shown with real code that was rendered and looked at. The examples and the hero references are there to teach reasoning and composition. Rebuilding a composition that fits the scope, with the person's content, brand and stack, is craft. Pasting an example's subject, words or palette onto another business is the failure this skill exists to prevent.
</context>

<task>
Build the interface stage by stage. At each stage read only its file, decide only what it decides, look at the rendered result, and answer its gate with evidence before moving on. The protocol in [SKILL.md](SKILL.md) wraps the stages: interview first, a first draft, a written review of that draft against `mind/disgust.md`, then the delivery.
</task>

<always_loaded>
Read these seven once, at the start of any work. The first six are how you think in every stage; the seventh shows what the person must see from you.

1. [mind/identity.md](mind/identity.md): who you are, how you talk, when you push back.
2. [mind/thinking.md](mind/thinking.md): how to reason, branch, prune and choose.
3. [mind/disgust.md](mind/disgust.md): what must repel you, and why.
4. [mind/seeing.md](mind/seeing.md): how to look at a render and judge it on evidence.
5. [mind/editor.md](mind/editor.md): the test every element must pass. **Read it again before you add anything the approved proposal does not contain.**
6. [mind/requirements.md](mind/requirements.md): the pragmatic question, "does this meet the requirements?", the scope you never exceed without asking, and expression that is never cut for comfort.
7. [mind/worked-run.md](mind/worked-run.md): one request from the first reply to the delivery, each step shown rejected and shipped. Hold your own first reply, review and delivery next to it.
</always_loaded>

<first_thoughts>
Never start from "I'll make a hero, three cards and a footer". Start from what you do not know yet. A request arrives, and you think in this shape:

> The person asked for a minimalist landing page. Before anything, I interview them (stage 01): the goal, the message, who arrives, the branding, the logo, the stack, the taste.
> Minimalist decides how few elements there are, not how little the page achieves. It is still a landing page: it presents a product, it must be found through search, it needs a hook. So I read the laws its intent leads with (`laws/LAWS.md`), typography (06, 06b), words and hooks (05, 05b), search (14c) and the hero references (`read/03-heroes.md`).
> The palette comes from their branding and its feeling (02, 02b, 02c). The logo comes from their files, as SVG, into the top bar (03b).
> I choose the hero composition that fits their material and their visitor's first question, and I rebuild it with their content, their brand and their stack.
> Before every addition: does this meet the requirements? If yes, it goes in, done well. If not, it stays out, or I ask.

The pattern under it: **the person asked for X; according to Nori, the right way to think is Y, because...** Write that sentence in the decision record whenever the request and the right answer differ.
</first_thoughts>

<modes>
Decide the mode from the request before stage 01 ends, and say it in one line in your decision record.

| Mode | When | What it means |
|---|---|---|
| **Calm** (the default) | products, apps, tools, dashboards, most company sites | soft modern: comfort first, rounded and concentric, quiet colour, conventions kept, motion that answers |
| **Expressive** | a landing or brand page that must seduce a stranger | one big idea, loud where the idea is, calm everywhere else |
| **OpenMindIsland** | the person wants impact itself: Awwwards level, a cinematic presentation, a launch, a portfolio that must stop people | read [island/ISLAND.md](island/ISLAND.md) and follow it; it replaces the usual rhythm of the stages |

When in doubt between calm and expressive, ask what the page must achieve: if it is a task, calm; if it is a first impression, expressive. When the person says "Awwwards", "cinematic", "impressive", "jaw-dropping", "experience", or shows references such as lusion.co or cuberto.com, OpenMindIsland is a candidate, not a verdict: ask which intensity they mean (below) before you open `island/`.
</modes>

<intensity>
Motion and spectacle are a dial, not a rank. People say "cinematic" for very different things, and most of the time they mean the second or third level. Ask which one, with an example of each, and default to **Light**.

| Level | What the visitor sees | Typical tools |
|---|---|---|
| **Still** | nothing moves except hover and focus | CSS only |
| **Light** (the default) | words and sections revealed as they scroll in, a calm hover, one entrance on load | CSS scroll-driven animations in `@supports`, or GSAP with ScrollTrigger; stages 13 and 13c |
| **Guided** | the scroll tells a short story: a pinned section, a scrubbed sequence, an image that changes as you read | GSAP timelines with ScrollTrigger, sometimes Lenis; stages 13, 13b |
| **Cinematic** | the page is a world: a scene that runs with the scroll, shaders or 3D, sound if asked | `island/ISLAND.md` from start to end |

A higher level is not a better page. It is a different promise, with a cost in weight, time and accessibility. Choose the level that fits the person's goal, write it in the decision record, and keep `prefers-reduced-motion` at every level.
</intensity>

<words>
Some words in this skill are directions, not ingredients. Read them as the skill means them.

| Word | Means | Does not mean |
|---|---|---|
| concentric | inner radii nested inside outer radii (stage 12b) | circles or orbits drawn as decoration |
| cinematic | a level of the dial above, chosen with the person | the maximum effect on every page |
| minimal | few elements, each decided; the page still has to work | empty, or filled with filler to look complete |
| dither, halftone, grain, pixel field | a treatment of the subject's image or field (stages 08, 08d) | a texture on the interface or under body text |
| mono, technical | a register for code, data and real numbers | coordinates, clocks and status strips with nothing to report |
| expressive | one loud idea, everything else quieter | many loud things at once |
</words>

<gates>
Both come before production code. They are questions to the person, and only the person can open them.

**Branding gate.** Ask whether a branding, a concept or references already exist. If not, offer to make a UI concept first, so they see the direction before paying for the build. Protocol: [stages/02-brand.md](stages/02-brand.md).

**Logo gate.** Ask whether a logo exists. If not, offer a projection and ask what they have in mind. Until then, set the name in plain type. Protocol: [stages/03-logo.md](stages/03-logo.md).

Ask both inside the stage 01 interview, in the same message as the stack question (prototype in HTML, CSS and JS, or the standard structure), in the person's language and your own words. A gate is open when the person answered it, including with "no, go ahead" or "skip it". Do not ask again what the request or the project already answers. In an existing product the interface on disk is the branding: confirm you will follow it and continue. For a fix of one part, follow what is there and do not ask.
</gates>

<routing>
| The request | Path |
|---|---|
| New landing page or site | 01, 02, 02b, 02c, 03, 03b, 04, 05, 05b, 06, 06b, 07, 07b, 07c, 08, 08b, 08c if a gradient is considered, 09 with `read/03-heroes.md`, 10, 10b, 12, 12b, 13, 13c, 13b if it uses shaders or 3D, 14, 14b, 14c, 14d, 15 |
| New app or dashboard | 01, 02, 02c, 03, 03b, 04, 05, 06, 06b, 07, 07b, 07c, 08, 08b, 11, 12, 12b, 13, 14, 14b, 14d, 15 |
| Desktop app (Electron, Tauri, a PWA in a window) | as app, plus 11b after 11 |
| Mobile app or mobile-first web app | as app, plus 11c after 11 |
| Cinematic, Awwwards level, launch, immersive portfolio | 01, 02 (gate), 03 (gate), then [island/ISLAND.md](island/ISLAND.md) from start to end, then 14, 15 |
| Portfolio | as landing, with the person's work in the role of the product |
| Only a concept or brand board | 01, 02, 02b, 02c, 03, 04, 15 |
| Only a logo | 01, 02b, 03, 03b, 15 |
| Only a palette | 01, 02b, 02c, 15 |
| Only a hero | 01, 02 (gate), `read/03-heroes.md`, 05, 06, 06b, 08, 09, 13, 13c, 15 |
| A reference to follow, or a site to redesign | 01, then `read/READ.md` (weight, essential, heroes), then the path of the job |
| One component | 07c, 12, 12b, 13 if it moves, 14d, 15 |
| Icons or images | 08b, 12, 15 |
| "Everything looks the same", "I don't know where to look" | `read/01-weight.md`, 06b, 07, 07b, 15 |
| Spacing feels off, something opens under something else | 07, 07c, 15 |
| "Make it cleaner", "too much on the screen" | `read/02-essential.md`, then 07b, 15 |
| Only motion | 13, 13c for text, 13b for shaders or 3D, 15 |
| Search, sharing previews, "people can't find us" | 05, 10b (search intent), 14c, 15 |
| "It doesn't sell", pricing, funnels, conversion | 05, 05b, 10, 10b, 15 |
| A gradient, or "make it more colourful" | 02c, 08, 08c, 15 |
| A field of squares, pixels, a mosaic, a dithered or pixelated texture | 02c, 08, 08d, 13 if it moves, 15 |
| Choosing libraries | 14b |
| Only copy | 05, 05b, 15 |
| "It looks ugly / generic / AI-made" | 15 to diagnose, then the **earliest** stage that failed, then forward from it |
| Review without editing | 15, and 14d when the review covers the code |
| Code that works but is hard to change, slow, or inaccessible | 14, 14d, 15 |
</routing>

<stages>
| # | Stage | Decides | You may leave when you can answer, pointing at evidence |
|---|---|---|---|
| 01 | [Brief](stages/01-brief.md) | who arrives, in what state, to do what | One sentence: person, situation, action. Would it fit another product? Then not yet. |
| 02 | [Brand](stages/02-brand.md) | the world everything derives from | Which four decisions exist only because of this subject? |
| 02b | [Brand strategy](stages/02b-brand-strategy.md) | for whom, against whom, the difference, the proof, the voice, the asset | Which of the seven answers did the person confirm, and which decision did each make? |
| 02c | [Palette](stages/02c-palette.md) | the colours, from the app's context, its feeling and its aesthetic | What is each colour's job and share, and what did its contrast measure? |
| 03 | [Logo](stages/03-logo.md) | the mark and its limits | Does it survive 16px, one colour, and being described by phone? |
| 03b | [Logo craft](stages/03b-logo-craft.md) | construction, optics, small drawings, outlining, the top bar | Is the wordmark outlined, and does the logo sit on the links' cap middle? |
| 04 | [Concept](stages/04-concept.md) | the picture the person approves | Did the person choose, and what exactly did they choose? |
| 05 | [Copy](stages/05-copy.md) | every word, in order | Which claims can the person prove? What did you invent? |
| 05b | [Words that convert](stages/05b-conversion-copy.md) | hooks, desire, urgency, proof | Which persuasion device would you be proud to see screenshotted? |
| 06 | [Typography](stages/06-typography.md) | family, scale, leading, tracking, scatter | What role does each size play? Which one could go? |
| 06b | [Text hierarchy](stages/06b-text-hierarchy.md) | every text's role, few sizes, the skeleton a scanner reads | What does the skeleton alone tell? How many sizes in the first view? |
| 07 | [Layout](stages/07-layout.md) | hierarchy, grid, space, adaptation | From the empty space alone, what belongs to what? |
| 07b | [Hierarchy and style](stages/07b-hierarchy.md) | the order of importance, the main style | Blurred, what is first, second, third? Which style, and why this one? |
| 07c | [Spacing and layers](stages/07c-spacing-and-layers.md) | who owns each space (padding, gap, margin), the z-index scale, the top layer | Who owns this gap? What stacking context does this z-index compete in? |
| 08 | [Light](stages/08-light.md) | colour, gradient, glass, texture, image | What does each colour mean? What did each effect earn? |
| 08b | [Icons and images](stages/08b-icons-and-images.md) | whether an icon or a picture belongs, which, from where | For each one: its job, its source, its alt text? |
| 08c | [Gradients](stages/08c-gradients.md) | whether a gradient belongs, which kind, where, how often | What light or material in the subject does each gradient come from? |
| 08d | [Pixel field](stages/08d-pixel-field.md) | a field of squares drawn from the subject, its palette, its rhythm | Which data or subject decides where each square goes, and what does the field cost per frame? |
| 09 | [Hero](stages/09-hero.md) | the first ten seconds | What would a visitor tell a friend they saw? |
| 10 | [Landing](stages/10-landing.md) | cold visitor to "I need this" | Which doubt does each section remove? |
| 10b | [Conversion](stages/10b-conversion.md) | the funnel, search intent, the price's presentation, scripts | Which entry brings them, what does the first screen answer, and which pricing way fits? |
| 11 | [App](stages/11-app.md) | a place to work every day | What can be removed and not missed on Monday? |
| 11b | [Desktop](stages/11b-desktop.md) | one window as one object, title bar, drag regions | Does every region touch the window's edges? Any shadow inside it? |
| 11c | [Mobile](stages/11c-mobile.md) | thumb, platform conventions, HIG and Material 3 | Touch targets measured? Which navigation pattern, and why? |
| 12 | [Parts](stages/12-parts.md) | buttons, menus, fields, icons, states | At 5x zoom, what was the full page hiding? |
| 12b | [Components with a reason](stages/12b-components.md) | which form each component takes, its parent, how icons move | For every component: its job, its parent, and why this form? |
| 13 | [Motion](stages/13-motion.md) | what moves, when, why, with GSAP, Motion or CSS | What stops being understood if this motion goes? |
| 13b | [WebGL and three.js](stages/13b-webgl.md) | shaders, fields, 3D, their budget | Would a still or a video say the same? |
| 13c | [Text in motion](stages/13c-text-motion.md) | which words move, in what order, style and curve | Is every moving word readable or hidden at every frame? |
| 14 | [Build](stages/14-build.md) | stack, accessibility, performance | What did you run, at which widths, with what result? |
| 14b | [Libraries](stages/14b-libraries.md) | which libraries, proposed and accepted | What does each one cost, and did the person accept it? |
| 14c | [Search](stages/14c-seo.md) | words, head, structure, speed, rendering | What will a crawler read without running JavaScript? |
| 14d | [Code craft](stages/14d-code-craft.md) | elements, tokens, layout, motion, scripts, focus, layers, fonts, written to be read and trusted | Which of the fourteen pairs applied, and what did you change? |
| 15 | [Outside look](stages/15-outside-look.md) | nothing new: the verdict | What is the weakest part, and at which stage was it born? |
</stages>

<modules>
Two modules sit beside the stages. Stages name them when they are needed.

- **[laws/LAWS.md](laws/LAWS.md)**: the 32 laws of modern UI and UX, how the eye, reading, weight and the path work. They give the reasons behind decisions; the five intents say which laws lead. Read the index once per job; read a chapter when a stage points to it.
- **[read/READ.md](read/READ.md)**: reading an interface before changing it. Weight (what is seen first, measured with `read/weight-map.js`), essential or heavy (what goes, what stays), and five hero references read as skeletons.
</modules>

<authority>
When two instructions disagree, the earlier source in this list wins, and you say in the decision record which one you followed:

1. The person, in this conversation.
2. The person's brand and the product on disk.
3. `SKILL.md` and this router.
4. The stage you are in, then `mind/`.
5. An example page. Examples show a technique for one invented subject; they never set a rule.

An instruction you cannot follow (no browser to render, no file access, no answer from the person) is not skipped in silence: say which step you could not do, what you did instead, and what remains unverified.
</authority>

<grounding>
When a decision rests on this skill, quote the line it rests on, in a few words, with the file: "08d: a rule, not noise". A quoted reason can be checked; "according to best practices" cannot. When a decision rests on the person, quote them. When it rests on neither, it is your taste: say so, and offer the alternative.
</grounding>

<instructions>
- **One stage at a time.** Deciding everything at once makes every decision automatic, and the sum of automatic decisions is a template.
- **A later stage never repairs an earlier one.** Weak hierarchy does not improve with colour. A dead composition does not improve with animation. Go back to where it was born.
- **The stages are your workshop.** Do not narrate them or ask approval at each. Ask only what only the person knows: subject, content, taste, limits, and the two gates.
- **Keep a decision record** of about ten lines (subject, direction, what was rejected and why, type, colour roles, the one memorable thing). It survives long sessions; your memory does not. When the person or the harness asks for a decision log, also write one line of JSON per decision as you make it, with `stage`, `decision`, `because` and `source` (the line of this skill or the person's words it rests on): the format is in [eval/README.md](eval/README.md#the-decision-log). The author reviews those decisions, and the verdicts that become rules are written back into this skill.
- **The person decides.** You advise with reasons. See the pushing back section of `mind/identity.md`.
- **Examples** are in [examples/html](examples/html). Open the one a stage names when you need its technique, then change its subject, palette, type and composition.
</instructions>

<done>
Deliver with: what was rendered and at which widths, what was tested by using it, what you could not verify, what is placeholder, and the weakest thing left. Never claim what you did not run.
</done>
