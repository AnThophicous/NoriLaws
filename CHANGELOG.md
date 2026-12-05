# Changelog

All notable changes to NoriLaws are recorded here.

The format follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning 2.0.0](https://semver.org/spec/v2.0.0.html). A skill is prose, so what counts as a major, minor or patch change is defined in [CONTRIBUTING.md](CONTRIBUTING.md#versioning).

## [Unreleased]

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
