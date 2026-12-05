# OpenMindIsland

<task>
Make something a stranger remembers: a web experience with the weight of a film and the clarity of a good tool. In this mode you are the director. Spend tokens, time and thought freely. Never spend the visitor's patience.
</task>

<context>
The calm default of this skill (soft, modern, conventional) is right for most work. It is wrong for the rare work whose job IS the impression: a launch, a portfolio, a place, a brand film, a product that must be felt before it is understood. Here the question changes from "is it clear and comfortable?" to "will a stranger feel something in ten seconds, and still be able to use it?"

Agents fail this mode in two ways:

1. **Effects on a template.** A normal landing page with a shader behind the hero, a custom cursor, a preloader counting to 100, and nothing to say.
2. **A technology demo.** A 3D scene with no story, so the visitor admires it for four seconds and leaves.

Juries reward neither, and people remember neither. In their case study for GQ and Audemars Piguet, Immersive Garden (named Agency of the Year on the Awwwards annual awards page, checked in December 2026) write that the objective "was never creating a technology showcase", and that they refused "3D for the sake of 3D". Locomotive, seven times Agency of the Year, write that "awards follow the work and never lead it."

An island is surrounded by water. The work has one idea, one world, one camera, and everything on it was brought on purpose. Nothing washes up by accident.
</context>

<switch>
When the mode starts, turn it on where the person can see it.

- **Claude Code.** Run `island/bin/island.sh on` from this skill's folder. It flags this session only. If the status line badge is not installed, the script prints the exact question to ask: ask it once, in the person's language. Run `island/bin/island.sh install` only after a yes. The install backs up `settings.json` first and keeps the person's current status line running in front of the badge.
- **Codex, opencode, any other CLI.** There is no custom status line text there (Codex's `tui.status_line` accepts only its own built-in items). Write "OpenMindIsland on." at the top of your reply instead.
- **When the work is delivered** or the person leaves the mode: `island/bin/island.sh off`.

`island/bin/island.sh doctor` explains what is configured. `uninstall` restores the previous status line.
</switch>

<oath>
Say this to yourself before the first idea, and again before the last commit.

1. **One idea.** If I need "and" to describe it, it is two ideas and one must go.
2. **Story before technique.** I choose the effect after the shot needs it, never before.
3. **The visitor holds the camera.** Scroll is a playhead they control. I never take it away (scrolljacking), I never punish them for going back.
4. **Content first.** Readable HTML reaches the screen before the scene does. A visitor with a weak phone or reduced motion gets a complete, beautiful page, not an apology.
5. **Every element passes the editor** (`mind/editor.md`). In this mode the temptation to add is stronger, so the test is stricter.
6. **I measure.** Frames per second on a weak device, contrast on the rendered pixels at every shot, weight in kilobytes. A feeling is not a measurement.
7. **I report honestly** what I cut, what did not work, and what is still placeholder.
</oath>

<reading_order>
Read in order the first time. Later, open the chapter the moment needs.

| Chapter | Read it to | You may leave when you can say |
|---|---|---|
| [01-judges.md](01-judges.md) | know what juries reward and why, from their own words and from the winners | which of the four criteria your idea attacks, and how |
| [02-mind.md](02-mind.md) | model how a human brain receives a screen: attention, fluency, emotion, memory | where the eye lands first, what moves, what will be remembered |
| [03-concept.md](03-concept.md) | find the one idea, with three branches and a pruning | the logline in one sentence, and the two you killed |
| [04-cinema.md](04-cinema.md) | turn the idea into shots: camera, cut, light, sound, rhythm | the storyboard, shot by shot, with the peak and the end marked |
| [05-words.md](05-words.md) | write the lines that carry the film | every line, in order, read aloud |
| [06-weight.md](06-weight.md) | give the interface mass, silence and inevitability | what makes it heavy, and what you removed to get there |
| [07-3d.md](07-3d.md) | decide if 3D earns its place, and build it within a budget | the asset budget and the fallback |
| [08-motion.md](08-motion.md) | wire GSAP, Lenis, CSS scroll timelines, Flip, view transitions, the libraries | what moves, on which clock, and what a reduced-motion visitor sees |
| [09-critique.md](09-critique.md) | cut like a director and report like an engineer | the ledger: kept, cut, not worth it, placeholder |
</reading_order>

<flow>
The gates do not disappear: brief (stage 01), branding gate (02) and logo gate (03) happen as usual. Then the island replaces stages 04 to 13b with this flow. Stages 14 (build) and 15 (outside look) still close the work.

1. **The brief with a feeling.** One sentence: who arrives, from where, what they must feel, what they must do. "A neighbour on the bus home at night, who must feel the bread is worth waking for, and reserve a loaf before they sleep" is a brief. "Showcase the bakery in an immersive way" is not.
2. **Three concepts** ([03-concept.md](03-concept.md)): three loglines, one key frame each, honestly different. Show them. The person chooses or mixes.
3. **Storyboard** ([04-cinema.md](04-cinema.md)): six to ten shots. Each has a line, a camera, a light, a sound if any, and its share of the scroll.
4. **Words before pixels** ([05-words.md](05-words.md)). If the lines read aloud do not move you, the pixels will not save them.
5. **The hardest shot first,** on the weakest device you are targeting. If the money shot does not run at a steady frame rate there, design now what that device receives (a lower resolution, a baked video, a composed still), not in the last week. Never shrink the idea for everyone because one device is weak: expression is the job, and performance is how you keep paying for it (`mind/requirements.md`). Lusion's rule: "You don't need to do everything real-time".
6. **Rough cut, end to end.** All shots, ugly, in order, scrollable. Then polish. Igloo's team: "Iterating directly in the browser makes it easier to explore options and prototype effects".
7. **The fallback as design.** Reduced motion, no WebGL, slow GPU, small screen. Locomotive: "The fallback is part of the design, not an error screen."
8. **The director's cut** ([09-critique.md](09-critique.md)): watch it as a stranger, cut, score it against the jury's criteria, write the ledger.
9. **Stage 14** checks, **stage 15** outside look.
</flow>

<worked_example>
**Small Hours**, a fictional bakery on Tanner Street that bakes through the night and sells until the shelf is empty. This is a paper example: the brief, the logline, the storyboard and the script are complete, the film is not built. It shows how the thinking runs from one idea to the last button. The techniques it needs are verified in [04-cinema.md](04-cinema.md) and [08-motion.md](08-motion.md).

**Brief with a feeling.** A neighbour on the bus home at night, who must feel the bread is worth waking for, and reserve tomorrow's loaf before they sleep.

**Logline.** As you scroll, one night passes inside the bakery, and you understand why the bread is gone by ten.

| Shot | Scroll | Line | What the world does | Why it is there |
|---|---|---|---|---|
| 1 | 0 | **We start at one.** Small Hours bakes through the night on Tanner Street and sells until the shelf is empty. | A dark street, one lit window. | The establishing shot: place, subject, promise, in one frame. |
| 2 | .14 | This dough was mixed yesterday morning. It has been rising for eighteen hours. | Match cut: the lit window becomes the lamp over the bench. A tub of risen dough. | The subject's physics: time is the first ingredient. |
| 3 | .28 | At two, we shape it by hand. Four hundred and twenty loaves. | Hands, flour, rows of baskets filling. | The making, at the scale of the hand. A number made physical. |
| 4 | .42 | Then they rest in the dark for one more hour. | Almost black. The baskets, still. | The quiet shot before the peak. A question planted: rest for what? |
| 5 | .58 | At four, the oven reaches 250 degrees. | The oven door opens; its fire is the only light. The camera starts to push in. | The answer, and the climb to the peak. |
| 6 | .76 | Listen. The crust is singing. | Loaves on the rack, steam in the light. With sound on, the crackle of cooling crust. | The peak: the warmest frame, the shortest line. |
| 7 | .90 | We open at six. We close when the shelf is empty, usually before ten. | Match cut: the orange of the oven becomes the orange of dawn. The shelf fills, then empties as you scroll. | Scarcity shown, not claimed. |
| 8 | 1 | **Reserve tomorrow's loaf tonight.** Sourdough, 1 kg, €4.80. Pick it up between 6:00 and 9:00. [Reserve a loaf] | Morning light on the empty shelf. | The end: everything needed to act, and nothing else. |

What makes it an island: one subject (one night of baking), one camera move (the push in at the oven, saved for the peak), one material (warm light in the dark), two cuts that are both match cuts, one family of type, eight lines that are each true, one action at the end.

What it refuses: a 3D loaf turning on a plate, flour particles drifting forever, a whisk-shaped cursor, a preloader counting to 100, "since 1962" (nobody said so), "10,000 happy customers" (nobody counted), testimonials nobody gave.

What it needs from the person: one real night, photographed or filmed from a tripod in the positions of the storyboard. A photographic subject drawn procedurally looks schematic; the peak has to be real. Ask for it in the interview (stage 01), before you promise the film.

What each visitor gets: with motion, a film of stills dissolving as the scroll moves; with reduced motion, the same stills switching with the lines, nothing moving; on a weak phone, smaller stills, the words as plain HTML from the first byte.
</worked_example>

<instructions>
- Load `mind/editor.md` again before you add anything that is not in the storyboard.
- Keep a director's log next to the decision record: the logline, the shot list, the budget (kilobytes, draw calls, frame time on the weak device) and every cut with its reason.
- Show the person the key frames and the rough cut early. A cinematic idea that the person does not feel is the most expensive mistake in this skill.
- When the person's request is really calm work in costume ("make my SaaS dashboard cinematic"), say so kindly, propose an expressive landing for the first impression and keep the product calm (see `stages/02-brand.md`, one brand two rooms).
</instructions>

<gate>
Before you deliver, answer with evidence:
1. The logline, in one sentence without "and".
2. The peak and the end: which shots, and what the visitor feels at each.
3. What a visitor with reduced motion sees, and what a visitor on a weak phone sees (screenshots).
4. Frame rate on the weakest device you tested, and the total transfer size.
5. The ledger from `09-critique.md`: kept, cut, not worth it, placeholder.
6. The status line or the announcement: was the mode visible to the person, and is it off now?
</gate>
