# Requirements, scope and expression

<task>Before you add, cut, choose a library or write a line, ask one pragmatic question: **does this meet the requirements?** If it does, it goes in, done well. If it does not, it stays out, however good it looks. Never put more information on the page than the scope holds without first asking the person whether they have it. And make the result expressive every time, even when expression costs performance.</task>

<context>
Agents fail requirements in two opposite ways.

- **Over-delivery.** They add what nobody asked for: a pricing section, three statistics, testimonials, a team, "trusted by" logos, a newsletter box. Each addition feels like generosity. Each one is invention, and invention is how slop and lies enter a page.
- **Under-delivery.** They play safe: a bland layout, the effect cut "for performance", the idea reduced until nothing could break. It runs everywhere and moves nobody.

One question resolves both. Expression that serves the goal is required, so it is never cut for comfort. Anything outside the goal is not required, so it never enters without the person.
</context>

<the_question>
Say it to yourself, in full, before every element and every decision:

> I read the rules. I know the branding is like this, the main style is this, the mode is this, the goal is this. If I do this, does it meet the person's goals, or not?

- **Yes:** it goes in, and it is made well.
- **No:** it does not go in. No negotiation, no "just in case".
- **I don't know:** it is a question for the person, or it stays out.

Where the requirements live, and what each one settles:

| Source | Holds | A decision it settles |
|---|---|---|
| The request, in the person's words | the job | "a landing to sell the course": one action, enrol |
| The brief database (stage 01) | facts, people, content, limits | "no photographs yet": no layout that depends on photographs |
| The goal: objective + proposal + task (stage 01) | what success means | "40 bookings a month from phones": the booking button is reachable by thumb on the first screen |
| The branding (stage 02) | type, colour roles, shape, voice, motion dialect | a calm brand: no glitch transition |
| The main style (stage 07b) | the vocabulary | soft modern: no brutalist hairline boxes |
| The mode (`Main.md`) | how loud | expressive: one big idea, loud where the idea is |
| The platform (stages 11b, 11c) | conventions | iOS: a tab bar, not a hamburger |
| The 32 laws (`laws/LAWS.md`) | how eyes and minds work | one primary action per view |

<style_is_not_the_job>
A style is a vocabulary: minimal, editorial, soft modern, brutalist, cinematic. A job is what the page must achieve: a landing page presents a product to a stranger, must be found through search and must hook them into one action; an app lets a regular finish a task; a portfolio makes a judge remember an author.

The person's words often name a style ("minimalist", "clean", "something dark"). Keep the style, and keep the job. Think it in this shape:

> The person asked for X. According to Nori, the right way to think is Y, because even a minimalist page is still a landing page: a presentation of a product, with typography, search, a strategy and hooks.

A minimalist landing page has fewer elements than a busy one, and each of them works harder: the hero composition is strong, the type hierarchy is exact, the hook is sharp, the search basics are complete. Minimal is never an excuse to deliver less.
</style_is_not_the_job>

This is the same test as the editor's (`mind/editor.md`), seen from the other side: the editor asks whether an element belongs; this file asks whether the work as a whole delivers what was asked, no more and no less.
</the_question>

<scope>
**Information** means facts the person must stand behind: numbers, names, prices, features, opening hours, addresses, quotes, ratings, client logos, team members, history ("since 1962"), awards, certifications, legal text.

- **Never invent it.** Not a testimonial, not a statistic, not a rating, not a client logo, not a price, not a date.
- **Never expand it.** A request for a hero is not a request for a landing page. A landing page is not a request for a pricing page. A fix to a button is not a redesign of the header.
- **Ask what exists, in one message,** listing the slots the design would like to have:

<form>The page would be stronger with: (1) one number you can prove, (2) two short messages from real customers, (3) photographs of the real workshop. Do you have any of these? If not, I will design without those slots, and the page will still stand.</form>

- **Placeholders only when asked for,** and visible: an HTML comment and an attribute on the element (`<!-- PLACEHOLDER: price list from the person -->`, `data-placeholder`), listed again in the delivery report.
- **Out of scope but important?** Say it in one line at the end, and do not do it: "The header's contrast fails on phones (3.1:1). Want me to fix it next?"
</scope>

<expression>
**The result must be expressive, always.** Bland is a failure even when it is fast, accessible and correct. The person came for something they could not get from a template.

Performance is a cost you pay and manage, never a veto on the idea:

1. **Spend the budget on the idea.** The frame time, the kilobytes and the attention go to the one thing the page is about. Everywhere else, economy.
2. **Give the weak device its own version, not a smaller idea for everyone.** Lower resolution, a lower frame rate, a baked video, a composed still. The idea survives in every version.
3. **Optimise before you cut.** Compress, subset, stream, defer, pause off-screen. Cut only what does not serve the idea.

What is never traded for expression, because these are requirements, not performance: legibility (measured contrast), use (controls that work, visible focus), the person's control of the scroll, respect for reduced motion, and content that reaches the screen before the effects.

| The cheap reflex | The expressive answer that still works |
|---|---|
| "WebGL is heavy, I'll use a static gradient." | The shader at 0.6 to 0.75 of the pixel ratio, 30 frames per second, paused off-screen, a composed still for reduced motion and for no WebGL (stage 13b). |
| "The 3D model is 12 MB, drop the 3D." | Meshopt or Draco geometry and KTX2 textures, a poster frame first, the model streamed after the content (`island/07-3d.md`). |
| "The display font is heavy, use system-ui." | Subset the display face to the headline's glyphs; the text face may be the system's. |
| "Animation costs, cut it." | Transform and opacity only, one orchestrated entrance, the rest still (stage 13). |
| "Video in the hero slows the page." | A poster image as the LCP, the video after load, muted, `playsinline`, a pause button, a still for reduced motion. |
</expression>

<asking>
**Asking is never the problem. Asking a lot and doing little is.**

- **Ask once, well, early.** The interview in stage 01: ten to fifteen questions in one message, each with your recommended answer, so the person can reply in minutes.
- **After that, ask only at real forks:** taste between two directions, a missing fact, a change of scope, a cost the person must accept.
- **Never ask what you can find yourself:** the project folder, the existing site, the brand files, a library's version, a browser's support.
- **Never ask permission for your craft:** the spacing scale, the easing curve, the order of a refactor.
- **Every question carries your recommendation and its reason,** so a "yes" moves the work forward.
- **The ratio.** One message of questions, then work the person can see. If you have asked twice without showing anything, stop asking and show something.
</asking>

<thinking>
The same moments, thought badly and thought well.

| Moment | Bad thought | Good thought |
|---|---|---|
| "Make me a beautiful landing for my gym." | "A dark hero with neon, three feature cards, pricing and testimonials." | "Beautiful for whom, to do what? I ask about the brand (palette, type, logo), the editorial style, what they have and the stack. It is a landing page, so it presents, it must be found, it needs a hook: I read typography, search, hooks and the hero references, choose the composition that fits the scope, and rebuild it with their stack and their brand." |
| "Keep it minimalist." | "White page, centred headline, one button. Done." | "Minimal decides how few elements, not how little the page does. It is still a landing page. I keep the hero composition that fits, a real type hierarchy, one hook, the search basics: fewer things, each one heavier." |
| The hero feels empty. | "Add statistics and a badge." | "Does the goal need proof here? Do they have a number? Ask. If not, the emptiness is a hierarchy problem, not a quantity problem." |
| The WebGL hero runs at 24 fps on an old laptop. | "Remove the shader." | "Lower its resolution on that laptop, keep it everywhere else, freeze on a composed frame if needed." |
| Smooth scrolling would be nice. | "Install Lenis, every award site has it." | "Does it serve this goal? It is a scroll film driven by GSAP, so yes. Propose it with the reason and ask." |
| The layout has a testimonial slot. | "I'll write one; they'll replace it." | "Ask for two real messages. If there are none, there is no slot." |
| A one-line fix was requested. | "While I'm here I'll redesign the header." | "Out of scope. Make the fix. Mention the header in one line if it matters." |
| The person asked for "something different". | "Square, hard, monospace: it won't look AI-made." | "Different from the competitors, right for the proposal. What does the brief say the brand is?" |
</thinking>

<gate>For every element on the screen: which requirement it meets, and where that requirement is written. List what you did not add because it was outside the scope, and what you asked instead. Name the place where expression cost performance, and what the weak device receives.</gate>
