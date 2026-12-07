# NoriLaws: a front-end design skill for AI agents

[![Version 1.0.0](https://img.shields.io/badge/version-1.0.0-1f6feb)](CHANGELOG.md)
[![Agent Skills format](https://img.shields.io/badge/format-Agent%20Skills-6e56cf)](https://agentskills.io)

**NoriLaws is an Agent Skill for AI front-end design: a Claude Code skill that also works in Codex, opencode and any agent that reads the Agent Skills format.** It teaches the agent to think, see and build interfaces that somebody decided, and to avoid AI slop, across landing pages, web apps, dashboards, desktop and mobile apps, components, logos and brand boards. It gives the agent a designer's mind (judgement, taste, disgust for generic work, sincerity), interviews you before it builds, works stage by stage from the brief to a final critique, and holds every screen against *The 32 Laws of Modern UI and UX*.

It is not a list of rules. It is a router, a mind, a set of stages, a cinematic mode, and real code that was rendered and looked at.

**Version 1.0.0** (2026-12-05) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Credits](CREDITS.md)

## Quick start

```bash
git clone https://github.com/AnThophicous/NoriLaws.git ~/.claude/skills/norilaws
```

Then ask your agent for an interface ("a landing page for my pottery school"), or call the skill by name, and answer its interview. For a new site or app it asks first and writes code only after your answers. Codex, opencode, other agents and project-level installs are in [Install](#install-the-skill-for-claude-code-codex-and-opencode).

## What it is, and who it is for

A skill is a folder an agent loads when a task matches. NoriLaws is Markdown prompts and example pages, with nothing to install. The agent reads `SKILL.md`, then [`Main.md`](Main.md), a router that sends each request to the stages it needs. Each stage decides one thing, teaches it with code that was rendered and looked at, and ends with a gate the agent must answer with evidence before it moves on.

It is for people who build interfaces with an AI coding agent and want work that was decided, not averaged:

- **Developers** who are tired of the same landing page from every agent, and want it to ask first and justify what it builds.
- **Designers and art directors** who want to direct an agent with reasons instead of adjectives, from the brief to the critique.
- **Founders, freelancers and small teams** who need a landing page or an app that says something true, that people can find through search, and that works on a phone.

## What it does differently

Most agents write the average of every interface they have seen. People call that average AI slop. NoriLaws works against it in eight ways.

- **It interviews you before it builds.** Stage 01 sends ten to fifteen questions in one message, each with a recommended answer, so you can reply in minutes. The answers become a brief, a goal and a plan that the agent re-reads before every stage.
- **It asks one pragmatic question of everything: does this meet the requirements?** If yes, the element goes in and is done well. If no, it stays out, however good it looks. The agent never invents testimonials, statistics, prices or logos. What is out of scope but important gets one line at the end, not silent extra work.
- **It wants expression, even when expression costs performance.** An effect that stutters on an old laptop gets a version for that laptop (a lower resolution, a baked video, a composed still), not a removal for everyone. Legibility, use, your control of the scroll and reduced motion are never traded away.
- **It teaches reasons, not rules.** Each of the 32 laws gives the rule, the reason in the eye or the brain, how to think with it, a bad thought beside a good one, and its source. Quotes are verbatim.
- **It can tell slop when it sees it.** Slop is not a corner radius or a colour: it is an element with no reason to exist, or one that does not fit the proposal and the branding. Every element the approved proposal does not already contain has to pass the editor's test ([`mind/editor.md`](mind/editor.md)) before it goes in.
- **It judges what was rendered, not what was meant.** The agent looks at a blurred first screen, a 5x crop and the worst text over the worst frame, then uses the page: tab through it, submit it wrong, resize it, reduce its motion. It writes one concrete sentence per look before it judges.
- **Its examples were run.** The example pages were rendered and looked at, as `Main.md` promises, and the shader pages measure themselves: on a weak GPU they lower their resolution, then freeze on a composed frame. What was not run says so.
- **You stay in charge.** Two gates, branding and logo, only you can open. When a request will hurt your visitors or your goal, the agent says so once, with the cost and an alternative, then does what you choose.

## Install the skill for Claude Code, Codex and opencode

NoriLaws is a folder. Put it where your agent looks for skills, in a folder called `norilaws`: the Agent Skills format asks for the folder name to match the skill's `name`.

| Agent | All your projects | One project only |
|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/skills) | `~/.claude/skills/norilaws` | `.claude/skills/norilaws` |
| [Codex](https://developers.openai.com/codex/skills) | `~/.agents/skills/norilaws` | `.agents/skills/norilaws` |
| [opencode](https://opencode.ai/docs/skills/) | `~/.config/opencode/skills/norilaws` | `.opencode/skills/norilaws` |

```bash
git clone https://github.com/AnThophicous/NoriLaws.git ~/.claude/skills/norilaws             # Claude Code
git clone https://github.com/AnThophicous/NoriLaws.git ~/.agents/skills/norilaws             # Codex
git clone https://github.com/AnThophicous/NoriLaws.git ~/.config/opencode/skills/norilaws    # opencode
```

Install it once. opencode also reads `~/.claude/skills` and `~/.agents/skills`, so a copy made for Claude Code or Codex is already visible to it. A symlink works too: Claude Code and Codex both document symlinked skill folders, so one clone can serve every tool. If Codex does not find the skill, check which folder your version reads: older Codex setups used `~/.codex/skills`, which the current documentation no longer lists. Start a new session if the agent does not see the skill right away.

**Any other agent.** NoriLaws is a plain `SKILL.md` folder, so it loads in any agent that supports the [Agent Skills](https://agentskills.io) format. The [client showcase](https://agentskills.io/clients) lists them, among others Claude Code, Codex, opencode, Gemini CLI, Cursor, GitHub Copilot and VS Code. Put the folder where that tool looks for skills (many read `~/.agents/skills`) and keep the name `norilaws`. An agent with no skill support can be told to read `SKILL.md`, then `Main.md`.

**Update.** `git -C ~/.claude/skills/norilaws pull`. The installed version is in `SKILL.md` (`metadata.version`) and in the [changelog](CHANGELOG.md).

## How to use it

Ask for an interface in plain words, or name the skill: `/norilaws` in Claude Code, `$norilaws` in Codex. In opencode the agent loads skills through its `skill` tool when the task matches, and naming `norilaws` in your prompt helps. Write in your own language; the agent answers in it.

> Use NoriLaws to build a landing page for my pottery school. Interview me first.

The interview, the two gates (branding and logo), a concept you choose from, then the build and a critique. Stages 01 to 15.

> This dashboard looks generic and I cannot say why. Find the earliest stage that failed and fix it from there.

The agent diagnoses with the outside look (stage 15), goes back to the stage where the weakness was born, and works forward from it. A later stage never repairs an earlier one.

> Here is a screenshot of a site I like. Read it and tell me what to take and what to leave.

The agent reads weight and the hero composition ([`read/`](read/READ.md)), and takes the composition, never the subject, words or palette.

> Launch site for our studio. Awwwards level, cinematic. OpenMindIsland.

The island mode: one idea, a storyboard of shots, words before pixels, the hardest shot first on the weakest device, a fallback designed as carefully as the scene.

> Review this page like a stranger, and change nothing. What do I fix first?

A review with no editing: the weakest part, and the stage where it was born.

What to expect: a short interview, a decision record of about ten lines that survives long sessions, and at the end a note that says what was rendered and at which widths, what was tested by using it, what could not be verified, what is placeholder, and the weakest thing left.

## Three modes

The agent chooses the mode from your request and says so in one line. You can change it.

| Mode | When | What it means |
|---|---|---|
| **Calm** (the default) | products, apps, tools, dashboards, most company sites | Soft and modern: comfort first, rounded and concentric shapes, quiet colour, conventions kept, motion that answers. |
| **Expressive** | a landing or brand page that must seduce a stranger | One big idea, loud where the idea is, calm everywhere else. |
| **OpenMindIsland** | impact is the point: Awwwards level, a cinematic presentation, a launch, a portfolio that must stop people | A chapter on what juries reward, how a brain receives a screen, finding the one idea, film grammar, words, weight, 3D, GSAP and Lenis, and the director's cut: [`island/ISLAND.md`](island/ISLAND.md). After the usual brief and the two gates it replaces stages 04 to 13b with its own flow, and stages 14 and 15 still close the work. |

In Claude Code the island mode can show a badge in the status line (`island/bin/island.sh`), installed only if you agree. Other agents announce the mode in the reply.

## The 32 Laws of Modern UI and UX

Each law is a reason, not a style. It says what a person will see, read, find, feel or remember, and the agent decides what that means for your page. [`laws/LAWS.md`](laws/LAWS.md) shows which laws lead for five intents: commercial, visual attention, creativity, visual comfort and standing out.

**[The eye](laws/01-eye.md)**

1. The first glance is a verdict.
2. Familiar structure, new surface.
3. One difference is seen at once.
4. Motion that starts calls the eye; motion that loops is ignored.
5. Eyes follow eyes; real pictures are looked at, stock is not.
6. What looks like an ad is not seen.
7. Nobody sees what they are not attending to.
8. Curves invite, angles alert.

**[Reading](laws/02-reading.md)**

9. People scan; reading is earned.
10. Give the eye a layer cake, not an F.
11. The first two words decide.
12. The conclusion comes first.
13. The left half and the first two screens get most of the attention.
14. Show, do not make them remember.
15. About four things at once.
16. Easy to read is easy to like.

**[Weight](laws/03-weight.md)**

17. If everything shouts, nothing is heard.
18. Three sizes, two big things.
19. Few colours, each with a job.
20. Space makes groups; lines are the last resort.
21. Every element pays rent.
22. Minimal means few elements, not little meaning.
23. Beauty buys patience, not usability.
24. Legibility is a number.

**[The path](laws/04-path.md)**

25. One view, one first action.
26. Make choosing easy, not merely short.
27. Big and near is fast.
28. Every link smells like where it goes.
29. Answer within a tenth of a second.
30. Progress pulls people forward.
31. A gap pulls.
32. Peaks and ends are what is remembered.

## What is inside

| Path | What it holds |
|---|---|
| [`SKILL.md`](SKILL.md) | The entry point agents load: name, description, version. |
| [`Main.md`](Main.md) | The router: the modes, the two gates, which stage for which request. |
| [`mind/`](mind/) | How the agent thinks, in six short files: [identity](mind/identity.md), [thinking](mind/thinking.md), [disgust](mind/disgust.md), [seeing](mind/seeing.md), [the editor](mind/editor.md) and [requirements](mind/requirements.md); and [a worked run](mind/worked-run.md), one request from the first reply to the delivery, each step shown rejected and shipped. |
| [`laws/`](laws/LAWS.md) | The 32 laws: `LAWS.md` and four chapters, the eye, reading, weight and the path. |
| [`stages/`](stages/) | The build, one file per stage (below). |
| [`read/`](read/READ.md) | Reading an interface: [weight](read/01-weight.md), [essential or heavy](read/02-essential.md) and [hero references](read/03-heroes.md). |
| [`island/`](island/ISLAND.md) | The OpenMindIsland mode: `ISLAND.md` and nine chapters on judges, mind, concept, cinema, words, weight, 3D, motion and critique, plus the status-line scripts in `island/bin/`. |
| [`examples/html/`](examples/html) | Example pages in plain HTML, CSS and WebGL2, with no third-party images. |
| [`engine/`](engine/README.md) | A concept engine, optional: a Node tool that turns a small HTML fragment into a brand board, hero concept, app screen or logo sheet. |
| [`eval/`](eval/README.md) | The eval: 28 cases with facts, palettes and scripted answers; page checks in a browser (contrast measured on pixels, overflow at 360, a pill above the headline, colours outside the brand, invented claims, motion under reduced motion); process checks on the conversation; a rubric, a blind judge, a report with the release gate, and the author's verdicts as a database the skill inherits. |
| [`scripts/check.mjs`](scripts/check.mjs) | The checker that keeps this repository organised: links, house style, forbidden names, the `SKILL.md` frontmatter and the version. |
| [`.github/`](.github/) | A pull request template and a workflow that runs the checker on every push and pull request. |

**The stages** run from the brief to the outside look. Each is one file, and `Main.md` says which to read for which request.

- **Understand.** [01 Interview and brief](stages/01-brief.md): ten to fifteen questions in one message, then a brief, a goal and a plan.
- **Brand and concept.** [02 Brand](stages/02-brand.md), which opens the branding gate; [02b Brand strategy](stages/02b-brand-strategy.md), what the brand stands for, in seven answers, before how it looks; [02c Palette](stages/02c-palette.md); [03 Logo](stages/03-logo.md), which opens the logo gate; [03b Logo craft](stages/03b-logo-craft.md); [04 Concept](stages/04-concept.md), a picture of the direction, shown before production.
- **Words.** [05 Copy](stages/05-copy.md); [05b Words that convert](stages/05b-conversion-copy.md), honestly: attention, desire, urgency and trust, without the tricks that convert once and poison the brand.
- **Form.** [06 Typography](stages/06-typography.md); [06b Text hierarchy](stages/06b-text-hierarchy.md), a role for every piece of text, many roles on few sizes; [07 Layout](stages/07-layout.md); [07b Hierarchy and the main style](stages/07b-hierarchy.md); [07c Spacing and layers](stages/07c-spacing-and-layers.md): who owns each space, and z-index without 9999; [08 Light](stages/08-light.md), colour, gradient, material, texture and image; [08b Icons and images](stages/08b-icons-and-images.md), starting with whether anything belongs in the slot at all; [08c Gradients](stages/08c-gradients.md), which kind, where, and why linear is rarely the answer.
- **Pages and products.** [09 Hero](stages/09-hero.md); [10 Landing](stages/10-landing.md); [10b Conversion](stages/10b-conversion.md): funnels, search intent, six ways to show a price and scripts, with the research behind each; [11 App](stages/11-app.md); [11b Desktop](stages/11b-desktop.md), one window as one object; [11c Mobile](stages/11c-mobile.md), following Apple's Human Interface Guidelines and Material 3 Expressive; [12 Parts](stages/12-parts.md), up close: padding, corners, icons, menus, fields and states; [12b Components with a reason](stages/12b-components.md): cards, lists, pills and badges by what they carry, corners that follow their parent, and icons that move only to say something.
- **Motion.** [13 Motion](stages/13-motion.md); [13b WebGL, shaders and three.js](stages/13b-webgl.md); [13c Text in motion](stages/13c-text-motion.md): hierarchy, keyframes and curves.
- **Ship.** [14 Build](stages/14-build.md); [14b Libraries](stages/14b-libraries.md), propose, ask, then build: GSAP, Lenis, Motion, three.js and React Three Fiber, OGL, Curtains, Rive, Spline, SplitText and SplitType, Taxi and Barba, Matter, Rapier, use-gesture, Tempus and Howler; [14c SEO](stages/14c-seo.md), found, understood, shared; [14d Code craft](stages/14d-code-craft.md), fourteen pairs of rejected and shipped code; [15 Outside look](stages/15-outside-look.md), the verdict: ship, fix, or go back to an earlier stage.

## Examples

Open any file in your browser. There is nothing to build. The stage that names an example tells the agent which technique to take from it, and to change the subject, palette, type and composition.

| Example | What it shows |
|---|---|
| [hero-aurora.html](examples/html/hero-aurora.html) | An aurora-alert hero in WebGL: curtains with a hard lower edge, rays that climb, colour by height. |
| [hero-dither.html](examples/html/hero-dither.html) | Ordered dither and posterisation, with the picture blowing away as you scroll. |
| [hero-pixel-field.html](examples/html/hero-pixel-field.html) | A jacquard mill: a field of cyan and white squares woven row by row from a twill and a diamond card, with the words on unwoven labels. |
| [hero-pixel-dissolve.html](examples/html/hero-pixel-dissolve.html) | A local file converter: violet squares clear away like an old upload finishing, and a switch runs the same file on a website and on the computer. |
| [landing-atmosphere.html](examples/html/landing-atmosphere.html) | A sheet laid over a world: a dawn lake drawn in code, the page framed over it, a light headline with one heavier phrase and the product shown working. |
| [cards-generated.html](examples/html/cards-generated.html) | Three cards whose drawings come from what they say: response curves, fins that turn to face the pointer, sound fading on a surface. |
| [logo-delivery.html](examples/html/logo-delivery.html) | A logo delivered as a page: versions one press away, clear space in the mark's own unit, true small sizes, a brand field, misuses drawn, and a real SVG download. |
| [poster-system.html](examples/html/poster-system.html) | Three event posters, one system: a two-ink halftone flower, a one-bit dithered arch opening onto colour, and leaves, with the same wordmark and facts. |
| [app-glance-faces.html](examples/html/app-glance-faces.html) | Twelve wrist screens with one anatomy: context, one message set large, a detail, at most one control, and one accent that means now. |
| [hero-halftone.html](examples/html/hero-halftone.html) | A printed look: a halftone screen and two inks on a flooded colour. |
| [hero-light-ribbons.html](examples/html/hero-light-ribbons.html) | Long-exposure ribbons of light for an overnight train. |
| [hero-liquid-lens.html](examples/html/hero-liquid-lens.html) | A living gradient with a lens that follows the pointer. |
| [hero-noise-glass.html](examples/html/hero-noise-glass.html) | A draggable pane of noise glass between a loud street and a quiet one. |
| [hero-reeded-glass.html](examples/html/hero-reeded-glass.html) | Reeded glass that opens a hand's width under the cursor, with photos set inside the headline. |
| [hero-scatter-invert-blur.html](examples/html/hero-scatter-invert-blur.html) | Type scattered over a column grid, inverted over images, with motion blur. |
| [hero-compositions.html](examples/html/hero-compositions.html) | Four hero compositions read from four references and rebuilt with invented businesses. |
| [app-calm.html](examples/html/app-calm.html) | A calm app for an order desk: colour rationed to two places, a thin-bezel window shell. |
| [components.html](examples/html/components.html) | Button, menu, select, tabs, switch, accordion, toasts, a card stack and a field, with their states. Every visual choice is a token at the top. |
| [desktop-window.html](examples/html/desktop-window.html) | One window as one object, beside the rejected version made of three floating cards. |
| [hierarchy-before-after.html](examples/html/hierarchy-before-after.html) | The same content twice: every element important, then one first, one second, the rest quiet. |
| [text-hierarchy.html](examples/html/text-hierarchy.html) | A city paper's story set twice: flat, then nine text roles on three sizes, told apart by face, weight, case, colour and space. |
| [motion-curves.html](examples/html/motion-curves.html) | Six easing curves drawn as value and as speed, four ways to bring text in, and a hierarchy in time. |
| [logo-construction.html](examples/html/logo-construction.html) | A logo built step by step for an invented pottery school: the idea, construction on a 64 grid, optical corrections, small sizes in one colour, and the lockup with its clear space. |
| [palette.html](examples/html/palette.html) | Three palettes decided from their context (a clinic, a bookshop, a night event), each in light and dark, with every pair's contrast measured. |
| [components-with-reason.html](examples/html/components-with-reason.html) | One parent's corners inherited by its children, the same classes as cards, as a list and as a board, and icons that move once to say something. |
| [gradients.html](examples/html/gradients.html) | Twelve kinds of gradient with where each belongs, interpolation measured (sRGB, OKLab, OKLCH), and three gradients in places they earn. |
| [pricing-toolkit.html](examples/html/pricing-toolkit.html) | Six ways to show a price without three glowing cards, with a working calculator. |
| [spacing-and-layers.html](examples/html/spacing-and-layers.html) | Margin collapse, gap against margins, a menu trapped by its stacking context and freed by the top layer, and logical padding, each measured. |
| [landing-convert.html](examples/html/landing-convert.html) | A landing page made to convert for an invented newsroom tool: the product working in the first screen, doubts removed in order, one price by size, structured data. |

The engine has finished concepts for invented brands too. Render one with `node engine/nori.mjs render engine/examples/brand-soft.nori.html`. It writes an HTML file and a PNG into `.nori/out/`, in the folder you run it from, and prints a short report on contrast, overflow and slop (see [`engine/README.md`](engine/README.md)).

## Requirements

- **To read and use the skill:** nothing but an agent that supports Agent Skills and a copy of this folder.
- **To open the examples:** a current browser. They load fonts from Google Fonts, and `app-calm.html` and `components.html` also load the Iconify web component from a CDN, so the intended look needs the network. The shader pages use WebGL2 and show a CSS fallback without it.
- **The concept engine (optional):** Node.js 22 or newer, because it drives the browser through Node's built-in WebSocket, and a Chromium-based browser for the PNG. It fetches fonts and icons when it renders, and it was tested with Chrome and Chromium on Linux only.
- **The checker (optional):** Node.js 18 or newer. `node scripts/check.mjs`.
- **The eval (optional):** Node.js 18 or newer, and Playwright with Chromium for the browser checks. `node eval/selftest.mjs` first, then [eval/README.md](eval/README.md).
- **The status-line badge (optional, Claude Code):** bash, and one of jq, python3 or node to edit `settings.json`.

## FAQ

### How do I stop my AI agent from building generic interfaces?

Give it a point of view before it writes code. NoriLaws does that in three moves: it interviews you first, it makes every element earn its place against your requirements and your brand, and it judges the render, not the intention. See [what it does differently](#what-it-does-differently).

### Is NoriLaws a list of rules?

No. The 32 laws are one part, and each comes with the reason and the source. The rest teaches how to decide: how to think, how to look at a render and judge it, and the order in which to make choices.

### Will everything it builds look the same?

It is built against that. The examples teach reasoning and composition. Rebuilding a composition with your content, brand and stack is craft; pasting an example's subject, words or palette onto another business is the failure the skill exists to prevent. Calm is the default and fits a page whose job is a task; Expressive fits a page whose job is a first impression. Ask for Expressive or OpenMindIsland when the first impression is what you need.

### Can I write to it in my own language?

Yes. The skill is written in English so the agent reads one language, and the agent answers in yours.

### What does it change on my machine?

Reading the skill changes nothing: it is Markdown, HTML and a few scripts you can read. Three things reach outside the folder, and only when they are used. The concept engine fetches fonts and icons from the network when it renders, caches them in your system's cache folder, and starts a browser with a throwaway profile. In OpenMindIsland mode inside Claude Code, the agent runs `island/bin/island.sh on`, which writes a small flag file under `~/.local/state/norilaws/island`; `off` removes it when the work is delivered. And `island/bin/island.sh install` edits Claude Code's `settings.json` to add the status-line badge, but the agent runs it only after you say yes: it backs the file up first and keeps your current status line running in front of the badge, and `uninstall` restores the previous one.

### What has and has not been verified?

Checks are written beside the code they cover, with the date: for example "Verified in Chromium from a `file://` page on 2026-12-04" in the libraries stage. The concept engine was tested with Chrome and Chromium on Linux only. The SwiftUI and Jetpack Compose snippets in the mobile stage were written against the documented APIs and were not compiled. Nothing here claims a check in Safari, Firefox or on a real phone, and the delivery note the agent writes lists what it could not verify.

## Words coined by the author

- **Espalhacionismo:** type spread across the field, held by a hidden order.
- **Moniscalling:** the interface as a thin-bezelled screen inside the screen, with `r = R - t`.
- **PVBRP:** standardisation by visualisation, based on page recognition.

## Credits

Sources and credits: [CREDITS.md](CREDITS.md). No third-party artwork is included. Techniques were studied and rewritten, and the brands in the examples are invented.

## Contributing

Conventions for modules, examples, sources and versions are in [CONTRIBUTING.md](CONTRIBUTING.md). Run `node scripts/check.mjs` before you open a pull request.

## Licence

NoriLaws is licensed under the Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International licence (CC BY-NC-SA 4.0). You may share and adapt it with attribution, for non-commercial purposes, under the same licence.

The licensor's clarification: using this material as a system prompt, agent instruction or knowledge base in commercial products, APIs or services (SaaS) is commercial use and needs prior permission, which you can ask for by opening an issue.

The full text and the clarification are in [LICENSE.md](LICENSE.md). The fonts and icons that the examples load from the network keep their own open licences, and [CREDITS.md](CREDITS.md) names them.
