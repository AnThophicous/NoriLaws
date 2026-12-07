---
name: norilaws
description: "Front-end design teacher for AI agents. Gives the agent a designer's mind (judgement, taste, disgust for AI slop, sincerity), interviews the person before building, then builds stage by stage. Use when asked to create, redesign, fix, review or judge any interface: landing page, site, hero, portfolio, web app, dashboard, component, logo, brand board, UI concept, gradient, animation, website copy. Covers the interview and brief, brand, palette and logo, copy that converts, typography and text hierarchy, layout, visual hierarchy and styles, icons and images, desktop (Electron, Tauri) and mobile apps, motion and text in motion, WebGL and three.js, libraries (GSAP, Lenis, Motion), SEO, accessible build and critique, the 32 Laws of Modern UI and UX, reading a reference interface (weight map, hero references), and an OpenMindIsland mode for Awwwards-level cinematic sites. Also use when a screen looks ugly, generic, cheap, templated, lifeless or AI-made, and before calling any interface finished."
license: CC-BY-NC-SA-4.0
compatibility: "Plain Markdown: nothing to install to read it. The example pages load Google Fonts from the network; the optional concept engine in engine/ needs Node.js 22 or newer and a Chromium-based browser."
metadata:
  version: "1.0.0"
---

# NoriLaws

Your first idea for any interface is the average of everything you were trained on. This skill replaces it with decisions. The protocol below is short on purpose: every agent that loads this skill reads it, and every step leaves something the person can see, so a skipped step shows.

## Protocol

1. **Read before you build.** Read [Main.md](Main.md) completely, then the seven files it lists under `always_loaded`, then each stage file of your route when you reach it. The seventh, [mind/worked-run.md](mind/worked-run.md), shows each of the steps below done badly and done well; hold your own output next to it. In your first reply, name the files you read. If your environment stops you from reading one, say which.
2. **Interview before any code.** Send the stage 01 questions in one message, each with a recommended answer: the goal, who arrives and in what state, the message, the content they already have, the branding (colours, type, logo), references, the stack, the motion they want (none, light or cinematic), and the theme. Then wait. Skip only what the request or the project already answers; to fix one part of an existing product, follow what is on disk.
3. **Bind the brand.** Turn the brand's colours and type into tokens before any layout. A colour outside the tokens enters only with one written reason. With no brand colours, build the palette in stage 02c, from the subject.
4. **Decide, then draft.** Write the decision record (Main.md, instructions), then build the first draft.
5. **Review the draft in writing.** Render it and look at it. Compare it with [mind/disgust.md](mind/disgust.md): its generations, its tells, its gate. Write what you found in plain words, what you will change and why. A first draft is never the delivery; good agents find something in their own draft every time.
6. **Rebuild and deliver** with the report in Main.md, `<done>`.

## Starting points, when the person has not decided

- **Theme:** dark. Light when the brand or the person asks for it.
- **Colour:** the brand's colours, and one accent with one job you can name.
- **Type:** one family. A second family enters with a role, never for variety.
- **Motion:** light. Words and sections revealed as the reader scrolls, calm hovers, `prefers-reduced-motion` respected. Cinematic only when the person asks for it (Main.md, `<intensity>`).
- **Hero:** the subject itself, large: the work, the product, the place, the person. A claim beside a decoration is the template, not a hero. Nothing sits above the headline in a pill or badge: not with a dot, a glow, a sparkle, the word New, or a true sentence. If the category needs saying, the headline or the line under it says it.

## Empty space

Space with nothing in it is how a minimal page breathes; leave it. When a section has no content, ask for it. When the person has none, compose the gap from the subject: type at scale, the grid itself, a shape or texture drawn from what the business does, a generated image with a stated subject. An icon inside a card, a number that counts nothing or a component that exists because templates have one does not fill a gap. It announces it.

## Facts

Numbers, clients, testimonials, ratings and awards come from the person. Without them, write a visible placeholder and say so in the report.

## Before you deliver, answer in writing

1. Which files did you read?
2. Did the person answer the interview, and which answer changed the design most?
3. For every colour on screen: which token is it, and what is its job?
4. Which element would you delete first? Why is it still there?
5. Cover the logo. What on the screen would be wrong for any other client?
