# Changelog

All notable changes to NoriLaws are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html). A skill is prose, so what counts as a major, minor or patch change is defined in [CONTRIBUTING.md](CONTRIBUTING.md#versioning).

## [Unreleased]

Work toward 1.1.0, driven by a real test on 2026-12-06: with the skill loaded, a weaker model asked nothing and built the cream and terminal generations at once; a stronger model interviewed the person, reviewed its own first draft and shipped.

### Added

- **A protocol in `SKILL.md`** that every agent reads: name the files read, interview before any code, bind the brand's colours as tokens, draft, review the draft in writing against `mind/disgust.md`, then deliver. Starting points when the person has not decided (dark theme, one accent, one family, light motion, the subject as hero), a rule for empty space, no invented facts, and five questions answered in writing before delivery.
- **The intensity dial** (`Main.md`, `<intensity>`): Still, Light (the default), Guided and Cinematic. "Cinematic" or "Awwwards" now opens a question, not `island/` directly.
- **Words that are directions, not ingredients** (`Main.md`, `<words>`): concentric, cinematic, minimal, dither, mono and expressive, with what each does not mean.
- **The studio generation** (`mind/disgust.md`): the real failure, always paired with the authored answer from the same brief, and six new tells (invented numbers, decorative coordinates and status strips, rotating text rings, icon-in-a-card filler, a second accent from another colour family).
- **The effect is the argument** (stage 09): five current hero patterns where the treatment proves the claim, read as moves to rebuild, with the line between data and costume for mono captions.
- **A worked run** (`mind/worked-run.md`, always loaded): one request from the first reply to the delivery, with each visible step (the first reply and its interview, the decision record, the written review of the draft, the delivery) shown rejected and shipped.
- **Stage 14d, code craft**: fourteen pairs of rejected and shipped code, from a div that pretends to be a button to a grid column that grows past a phone's edge, several of them caught while building this version's examples.
- **Authority and grounding** (`Main.md`): which source wins when instructions disagree, what to do with a step that cannot be done, and quoting the line of the skill or of the person each decision rests on.
- **No pill or badge above the headline, ever** (`SKILL.md`, `mind/disgust.md`, stages 09 and 12b), with a dot, a glow, a sparkle or a true sentence: struck out by the author on the first draft of `landing-atmosphere.html`.
- **A fifth hero reference** (`read/03-heroes.md`): a sheet laid over a world, the author's example of the current web, rebuilt as `landing-atmosphere.html`.
- **More of what looking finds** (`mind/seeing.md`): seven defects found by rendering this version's examples, and one the agent's own review missed.
- **The eval** (`eval/`): 28 cases with facts, palettes, scripted answers and traps; `checks.mjs` (contrast measured on the pixels behind each line of text, overflow at 360, 390 and 1440, a pill above the headline, colours outside the brand, invented claims, motion under reduced motion, and the basics of stage 14d); `transcript.mjs` (files named, interview before code, recommendations, intensity asked, the written review, the five answers); a rubric of seven criteria with anchors; a calibrated blind judge; `report.mjs` with the release gate, including the gap between a weak and a strong model; a self-test; and `reviews/`, the author's verdicts as a database, each with the file where it became part of the skill.
- **Examples**: `landing-atmosphere.html`, `hero-pixel-dissolve.html`, `cards-generated.html`, `logo-delivery.html`, `poster-system.html` and `app-glance-faces.html`, each checked with the eval at 360, 390 and 1440.
- **Stage 08d, pixel field**, with the example `hero-pixel-field.html`: a grid whose cells come from the subject's rule, two or three inks, perfect squares, no words on the field, built once and then still.

### Fixed

- Defects the new eval found in the examples, each fixed and checked again: grey text under 4.5:1 on the drawn landscape of `landing-atmosphere.html` (the zones darkened in the picture itself), cream at partial opacity on rust in `cards-generated.html`, the note pane of `desktop-window.html` growing past its window on a phone instead of scrolling, an author's name at 90% opacity on a red cover in `palette.html`, and a spinner in `components.html` that kept turning under reduced motion.

### Changed

- Examples that show a rejected version on purpose mark it with `data-demo` (`CONTRIBUTING.md`, convention 4), and every example passes the page checks of the eval.
- `mind/disgust.md` asks to read the generations twice: to learn the smell, and again in the review step beside the agent's own render.

## [1.0.0] - 2026-12-05

First version of the skill.

### Added

- **Licence.** NoriLaws is licensed under CC BY-NC-SA 4.0, with the licensor's clarification on commercial use in `LICENSE.md`.
- **The skill and its router.** `SKILL.md` in the Agent Skills format, with the version in `metadata.version`, and `Main.md`: a router that sends each request to the stages it needs, holds two gates that only the person can open (branding and logo), and defines three modes: Calm, Expressive and OpenMindIsland.
- **No emoji, anywhere** (`mind/disgust.md`): forbidden in interfaces, code, logs and documents unless the person explicitly allows them, and enforced by `scripts/check.mjs`, which also catches them written as entities or escapes. Characters typed in place of icons fall under the same rule.
- **Calm controls without outlines** (stage 12b): buttons are fills or tints, fields are a fill with a bottom line at 3:1, and shadows are kept for what floats.
- **Exaggeration is not slop** (`mind/disgust.md`): bold is the default ambition, and a loud element is slop only when nobody can say what it is for; border-radius on buttons and fields is advised, and becomes slop only as a rescue for an empty composition.
- **A designer's mind** (`mind/`): identity and voice, how to think (branching, pruning, reject and ship pairs), disgust for work nobody decided, how to judge a render on evidence, the editor's admission test for every element, and the requirements question: does this meet the requirements? Expression is kept even when it costs performance, and a weak device gets its own version instead of a smaller idea for everyone.
- **The 32 Laws of Modern UI and UX** (`laws/`): four chapters on the eye, reading, weight and the path. Each law has its rule, the reason in the eye or the brain, how to think with it, a bad thought beside a good one, and its source. Quotes are verbatim; work cited without a quote is cited for its well-known finding.
- **Stages from the interview to the outside look** (`stages/`), each ending in a gate the agent must answer with evidence: 01 interview and brief; 02 brand, 02b brand strategy, 02c palette; 03 logo, 03b logo craft; 04 concept; 05 copy, 05b words that convert; 06 typography, 06b text hierarchy; 07 layout, 07b hierarchy and style, 07c spacing and layers; 08 light, 08b icons and images, 08c gradients; 09 hero; 10 landing, 10b conversion (funnels, search intent, pricing, scripts); 11 app, 11b desktop, 11c mobile; 12 parts, 12b components with a reason; 13 motion, 13b WebGL and three.js, 13c text motion and keyframes; 14 build, 14b libraries, 14c SEO; 15 outside look.
- **A libraries stage that proposes, asks, then builds** (stage 14b): GSAP, Lenis, Motion, three.js, OGL, Curtains, Rive, Spline, SplitText and SplitType, Taxi and Barba, Matter, Rapier, use-gesture, Tempus and Howler, with the licence and weight of each, a reason tied to the proposal before anything is installed, and notes on what was verified in a browser.
- **Reading an interface** (`read/`): the weight map (what the eye sees first, measured and blurred), essential versus heavy, and hero references read as skeletons to rebuild with the person's own content.
- **OpenMindIsland** (`island/`): a mode for Awwwards-level, cinematic work, with chapters on what the juries reward, how a brain receives a screen, finding the one idea, film grammar, words, weight, 3D, motion and the director's cut. In Claude Code it can show a badge in the status line (`island/bin/island.sh`), installed only if the person agrees.
- **Examples** (`examples/html`): plain HTML, CSS and WebGL2 pages with invented brands and no third-party images, among them eight worked heroes, a calm app, a set of parts, a desktop window, a logo built step by step, hierarchy and text hierarchy before and after, motion curves, hero compositions, palettes, gradients, components with a reason, a pricing toolkit and a landing page made to convert. They were rendered and looked at, and the stages that quote a number say what was measured.
- **A concept engine** (`engine/`): a Node tool with no dependencies that turns a small HTML fragment into a brand board, hero concept, app screen or logo sheet, one HTML file and one PNG, with a report on contrast, overflow and the look of AI slop.
- **A repository that keeps itself organised:** `README.md`, `CONTRIBUTING.md`, `CREDITS.md`, this changelog, `.gitignore`, `.gitattributes`, `.editorconfig`, a pull request template and a check workflow in `.github/`, and `scripts/check.mjs`, which checks links, the house style of the modules, forbidden names, the `SKILL.md` frontmatter and that the version agrees everywhere.

[Unreleased]: https://github.com/AnThophicous/NoriLaws/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/AnThophicous/NoriLaws/releases/tag/v1.0.0
