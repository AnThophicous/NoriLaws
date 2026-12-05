# 01 · What the judges reward

<task>Learn how award juries score a site, what the people who win say about their own work, and what they refuse. Then score your idea before you build it, and again before you deliver.</task>

<context>
An agent asked for "Awwwards level" imagines what Awwwards winners look like and reproduces the look: dark background, huge type, a cursor, a WebGL blob. That is reproducing a costume. The jury does not score a costume. It scores an experience on four criteria, and the people who win talk about storytelling, restraint, performance on weak devices, and fallbacks far more than about effects.

Everything quoted below was read at the source. Paraphrases are marked as such.
</context>

<criteria>
**How Awwwards scores** (from its evaluation rules):

| Criterion | Weight | What it asks, in practice |
|---|---|---|
| Design | 40% | Is it beautiful and coherent? Type, composition, colour, image, detail. |
| Usability | 30% | Can a person use it: navigation, reading, speed, mobile, accessibility. |
| Creativity | 20% | Is there an idea nobody had in this way? |
| Content | 10% | Is what it says worth saying, and well written? |

- A jury of at least 18 members scores each site. The three scores furthest from the average are dropped, so one enthusiastic friend or one hostile rival cannot move the result.
- An average of 6.5 or more earns an Honorable Mention. Sites of the Day go on to a developer jury; above 7 there, the site also earns the Developer Award, which "celebrates those who build quality code, interoperable across modern browsers and devices."
- Read the weights again: **usability is worth more than creativity.** A breathtaking site that is hard to use loses to a beautiful one that works. Content is only 10%, but bad content drags design and usability with it.

**The last annual awards** (Awwwards awards page, checked December 2026, the year is not printed on the page): Site of the Year and Users' Choice went to the Lando Norris site by OFF+BRAND. (Site of the Day on 18 November 2025, built with Webflow, motion and 3D, with a Developer Award.) Developer Site of the Year: Messenger. Agency of the Year: Immersive Garden. Studio of the Year: Malvah. Igloo Inc (Abeto with Bureaux) is reported as Site of the Year 2024; that title was not confirmed on its case-study page.
</criteria>

<what_winners_say>
Read these as instructions from people who did it. Each one is a rule you can apply today.

**Immersive Garden**, case study of "The Extraordinary Lab" for GQ and Audemars Piguet (Awwwards, June 2026):
- On purpose: "For Immersive Garden, the objective was never creating a technology showcase." They also refused "3D for the sake of 3D".
- On coherence: "Every visual decision needed to remain coherent with the storytelling, the pacing, the product".
- On the form: "The goal was to create a cinematic WebGL experience combining storytelling, sound design, real-time rendering". It was "designed around a continuous cinematic track where users move forward and backward".
- On sound: "audio became a core layer of the navigation system itself." And: "the audio could not simply accelerate unnaturally alongside the animation."
- On performance: "The target throughout production was maintaining an extremely fluid 60 FPS experience".
- On polish: "Paradoxically, this invisible layer of polish often becomes what users emotionally perceive the most."
- On genre: "This could not feel like a traditional luxury campaign website or a classic product showcase."

**Igloo Inc**, by Abeto with Bureaux (Awwwards case study, October 2024):
- "Iterating directly in the browser makes it easier to explore options and prototype effects".
- They built tools when the tools did not exist: "we developed our own exporter that converts VDB data into a browser-friendly format."
- Motion with a physical cause: "particles change colour based on their speed, and also glow as they shift into new shapes."
- Type in WebGL, for a reason: "By using WebGL, we can change letters by simply adjusting the offset of the SDF texture, which is much more efficient." Because "When using traditional HTML/CSS, these effects force the browser to recalculate styles every time the text changes." And: "Implementing UI in WebGL can unlock a range of high-performance effects."
- On weak devices: "making adjustments as needed to ensure smooth navigation on low-end devices."
- On cost: "Procedural approaches need to be chosen carefully, since setting them up can take a significant amount of time." And: "This low-level approach is essential for us, when performance and creative freedom are top priorities."

**Lusion** (lusion.co):
- Their 2019 case study: "We build epic, real-time, interactive experiences to blow people's minds". And, in the same text, the rule that makes it possible: "You don't need to do everything real-time". The cloth on their homepage "was pre-calculated in Houdini FX", and the data "goes down to 983KB for desktop(4096 vertices) and 246KB for mobile(1024 vertices)", lit by "2 sets of matcap images". "The website is purely static."
- Of The Oak: "We built a robust Houdini to WebGL pipeline", "reducing the download size to just 3.5 MB", "leveraging WebGL instancing".
- Oryzo AI, "a self initiated project by Lusion built around a deliberately ridiculous idea", "presenting a simple cork coaster as a serious AI era product launch." Humour is an idea too.
- Edan Kwan, on their process: "We combine different disciplines into one creative production process, allowing ideas to move from concept to execution with clarity and craft."

**Cuberto** (cuberto.com), founded in 2010 by the brothers Roman and Dmitri:
- "Simply put, we dare what others don't". And: "'Impossible' simply does not exist in our vocabulary. We develop products exactly as they were at the design stage, no simplifications, no shortcuts, no BS."
- Their creative development page describes testing that covers "touch controls, keyboard navigation and reduced-motion behavior." The daring studio tests the keyboard.

**Locomotive** (locomotive.ca), seven times Agency of the Year, 2018 to 2024 (their 2026 articles):
- "remembering that awards follow the work and never lead it."
- "A trophy recognizes craft as judged by peers. It can't tell you whether a site helped a client grow."
- "The difference is rarely the technology itself; it's whether each effect earns its place."
- "Put useful HTML content on screen first, then bring in the scene."
- "A desktop GPU cannot stand in for a phone GPU."
- "The fallback is part of the design, not an error screen."
- "Motion that changes how a story is understood, not motion added between screens."
- "The jury is scoring the experience it receives."
- One of their review questions: "Can I read and use the site with reduced motion?"

**Bruno Simon** (bruno-simon.com): a portfolio you drive as a small car, built with three.js, the Rapier physics engine and Howler.js for sound. It offers a Quality option and a WebGPU renderer labelled "Best for performance", publishes devlogs, and its source is public under the MIT licence (folio-2025). The lesson: an outrageous idea, shipped with a settings menu and its making shown openly.
</what_winners_say>

<measured>
What the winners' own sites actually contain, measured in a browser in December 2026. Restraint is visible in the numbers.

| Site | Type | Structure | What it teaches |
|---|---|---|---|
| lusion.co | one family (Aeonik), one weight (400), from 13 to 144px | one viewport tall, three canvases, a numeric preloader | the spectacle is in the scene, so the interface is almost silent |
| cuberto.com | one family (Suisse Intl), weights 400 and 500 only | 11 videos, no canvas, about 13,200px of scroll; generously rounded cards and pill buttons | an award-winning studio is soft and rounded where comfort matters; daring is in the motion and the work, not in hard corners |

Neither uses a second display face. Neither decorates the interface around the work.
</measured>

<thinking>
When you read a winner, ask four questions, and write the answers in your director's log:

1. **What is the one idea?** (Bruno Simon: you drive through a portfolio. Lusion's cloth: touch the page and it moves like fabric. For any other winner, visit it and write the sentence yourself; do not guess it from a thumbnail.)
2. **What did they refuse?** Usually: interface clutter, a second typeface, effects unrelated to the idea.
3. **Where is the cost hidden?** Pre-calculation, baking, instancing, matcaps, a static site, a custom exporter. Spectacle on the web is mostly engineering that the visitor never sees.
4. **What happens on a weak phone?** If you cannot find out, assume they designed it, and so must you.

Never copy the surface of a winner (its palette, its layout, its cursor, its preloader). Copy the reasoning.
</thinking>

<self_score>
Score your concept before building, and the build before delivering. Be the harshest of the eighteen jurors, then drop your own most generous score.

| Criterion | Weight | Ask | Your score /10 |
|---|---|---|---|
| Design | .40 | Would a designer screenshot one frame of this? Is every frame composed, or only the first? Is the type set by someone who cares? | |
| Usability | .30 | Can someone find the price, the date, the button, on a phone, with one thumb, with reduced motion, with a keyboard? Does it load content first? | |
| Creativity | .20 | Can you state the idea in one sentence, and is it not a technique? ("Particles" is a technique. "The page gets dark so your eyes can see" is an idea.) | |
| Content | .10 | Is every line true, specific, and worth reading aloud? | |

Weighted score = .4 D + .3 U + .2 C + .1 Ct. Below 7: find the weakest criterion and go back to the chapter that owns it (design: 04 and 06; usability: 08 and stage 14; creativity: 03; content: 05). Do not compensate a weak criterion with a stronger effect.
</self_score>

<examples>
<example verdict="reject">
"Awwwards-style landing for a fintech: dark mode, giant gradient headline, custom cursor with blend mode, preloader counting 0 to 100, horizontal scroll section, marquee of logos, WebGL blob following the mouse."

The wrong reasoning: listing what award sites seem to have. There is no idea here, only a costume. The preloader counts nothing, the horizontal scroll takes the scroll away, the cursor serves no shot, the blob means nothing for a fintech. Usability (30%) falls, creativity (20%) is zero because every item is a technique.
</example>

<example verdict="reject">
A product launch where a photoreal 3D model of the product rotates under three lights as the visitor scrolls, with specification numbers flying in.

The wrong reasoning: "3D impresses". It is a turntable, the most common 3D shot there is. Immersive Garden's refusal of "3D for the sake of 3D" applies: what does the visitor understand thanks to the 3D that a good photograph would not give them? If nothing, it is a slow photograph.
</example>

<example verdict="ship">
Lusion's homepage cloth: the idea (a page you can touch like fabric) is simple, the visitor understands it in one second by moving the mouse, and the hard part (the simulation) was done offline and shipped as 983 KB of data with matcap lighting, on a static site. Spectacle where the visitor looks, economy everywhere else.
</example>

<example verdict="ship">
The Small Hours storyboard in `ISLAND.md` (a paper example). The idea fits in a sentence (one night of baking, and the bread runs out), every line is true of a sourdough night, the effect (real stills dissolving with the scroll) is the story itself, and the price, the weight and the pick-up hours are on the final screen in plain HTML.
</example>
</examples>

<gate>Write in your director's log: the criterion your idea attacks most, the criterion it risks most, and the two winners' rules from this file you are applying, quoted. Then the self-score with a sentence of evidence per line.</gate>
