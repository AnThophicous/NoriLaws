# 08 · Motion: GSAP, Lenis, CSS, and the libraries

<task>Choose the right clock for each movement, wire the tools so they share one clock and one scroll, give every visitor (reduced motion, touch, keyboard, weak device) a complete version, and clean up after yourself. Motion in this mode is direction, not decoration.</task>

<context>
Rauno Freiberg, in *Invisible Details of Interaction Design* (2023): "Interaction design is an artform to make experiences that fluidly respond to human intent." "Truly fluid gestures are immediately responsive." "Great interactions are modeled after properties from the real world, like interruptability." "Great interaction design rewards learning by reusing metaphors." And the warning every award-chasing page ignores: "it does start to feel more like cognitive burden after seeing the same animation for the hundredth time." "When so commonly executed, the interaction novelty is also diminished."

Locomotive: "Motion that changes how a story is understood, not motion added between screens." Attention research agrees: the onset of motion captures attention, motion itself does not (`02-mind.md`). So motion is spent like cuts in a film: few, caused, and in the place the eye already is.

Stage 13 (motion) holds the calm vocabulary: springs, durations, feedback. This chapter adds the cinematic toolkit. Every snippet below was compiled and run in Chromium with the versions named, and checked: Lenis active, a pinned scene scrubbed to its end, SplitText splitting a heading into three masked lines, Flip moving a card into a panel, a magnetic button leaning 21px and settling to 0, a view transition animating, and under reduced motion: no split, no pin, no lean, instant swaps, every word visible.
</context>

<which_clock>
| Need | Tool | Why |
|---|---|---|
| A state change: hover, press, open, select | CSS transitions | the browser does it off the main thread, nothing to load |
| A reveal or a progress tied to scroll position, reversible | CSS scroll-driven animations (`animation-timeline: view()` or `scroll()`) | no JavaScript, reverses for free; the focus pull (`04-cinema.md`) |
| A sequence of many tweens, a pinned scene scrubbed by scroll, split text, layout morphs | GSAP 3.15 (ScrollTrigger, SplitText, Flip) | timelines, scrubbing, cleanup, every plugin free since 3.13 |
| React state, layout changes, springs, exit animations | Motion 14 (`motion/react`) | declarative, interruptible springs (stage 13) |
| A page or view change where one object travels | View Transitions | native, works across documents with one CSS line |
| A continuous cinematic track where scroll should feel like a camera dolly | Lenis 1.3 | smoothing on wheel only, synced to GSAP |
| Vector animation made by a designer | Rive (state machines) or Lottie | designer-owned, small; Rive is interactive |

Do not stack two tools on the same property. Do not run two animation loops: one clock (GSAP's ticker, or one `requestAnimationFrame`) drives everything.
</which_clock>

<lenis_or_not>
Smooth scrolling is right for a short, continuous film (a track you move along). It is wrong for reading pages, documentation, forms, long lists and anything people use with find-in-page. Rules:

- Lenis 1.3 honours reduced motion by default (`respectReducedMotion` is true: smoothing off, programmatic scrolls instant).
- Leave touch native. Phones already have the best momentum there is; `syncTouch` is off by default for a reason.
- Never change the direction or the pace of the scroll beyond a light smoothing. NN/g: "Altering the normal pace or direction of scrolling can contradict user expectations, control, and freedom."
- Pin rarely. A pinned scene borrows scroll distance from the visitor; give it back with something worth the distance.
</lenis_or_not>

<code>
**Setup and one clock** (gsap 3.15.1, lenis 1.3.30):

```ts
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);

/* 1. One clock. GSAP's ticker drives Lenis; Lenis tells ScrollTrigger that it scrolled. */
const lenis = new Lenis({ autoRaf: false, anchors: true });   // respectReducedMotion is true by default in 1.3
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

**Everything inside matchMedia.** Reduced motion and small screens get their own version, and everything created inside is reverted when a condition stops matching (resize, or the person switches the setting).

```ts
/* 2. Every animation lives inside matchMedia: reduced motion and small screens get their own version,
      and everything created inside is reverted when a condition stops matching. */
const mm = gsap.matchMedia();
mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 800px)' }, (ctx) => {
  const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
  if (!motion) return;                                  // the page is complete without a single tween

  // lines rise out of a mask; autoSplit splits again when fonts load or the width changes
  gsap.utils.toArray<HTMLElement>('[data-lines]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 105, duration: .9, ease: 'expo.out', stagger: .08,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      }),
    });
  });

  // one pinned scene, scrubbed: the scroll is the playhead
  if (wide) {
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.scene', start: 'top top', end: '+=200%', pin: true, scrub: .5 },
    })
      .to('.scene .sun', { yPercent: 120 })
      .to('.scene', { '--dusk': 1 }, 0)
      .from('.scene .beat', { autoAlpha: 0, y: 30, stagger: .35 }, .15);
  }
});
```

`SplitText` keeps the heading accessible: the split element receives an `aria-label` with its full text and every piece is `aria-hidden` (checked in the lab). `autoSplit` splits again when fonts load or the width changes, and the animation returned from `onSplit` is reverted and recreated with it.

**A cursor and a magnetic button**, only for a fine pointer that can hover, and only for people who accept motion:

```ts
/* 3. A cursor only where there is a fine pointer, and only for people who accept motion. */
mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
  const dot = document.querySelector<HTMLElement>('.cursor');
  if (!dot) return;
  const x = gsap.quickTo(dot, 'x', { duration: .35, ease: 'power3' });
  const y = gsap.quickTo(dot, 'y', { duration: .35, ease: 'power3' });
  const move = (e: PointerEvent) => { x(e.clientX); y(e.clientY); };
  addEventListener('pointermove', move);
  return () => removeEventListener('pointermove', move);
});
/* 3b. A magnetic pull on the one primary button: it leans towards the pointer and settles back.
       The rest position is measured on enter, so the button's own movement does not feed back into the pull. */
mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
  const off: (() => void)[] = [];
  gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1, .6)' });
    const y = gsap.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1, .6)' });
    let r = el.getBoundingClientRect();
    const enter = () => { r = el.getBoundingClientRect(); };
    const move = (e: PointerEvent) => { x((e.clientX - (r.left + r.width / 2)) * .3); y((e.clientY - (r.top + r.height / 2)) * .3); };
    const leave = () => { x(0); y(0); };
    el.addEventListener('pointerenter', enter); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    off.push(() => { el.removeEventListener('pointerenter', enter); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); });
  });
  return () => off.forEach((f) => f());
});
```

**A card that grows into the panel it opens** (Flip). The eye follows one object instead of watching one thing vanish and another appear:

```ts
/* 4. A card grows into the panel it opens (Flip): the eye follows one object instead of two. */
const card = document.querySelector<HTMLElement>('.card');
const panel = document.querySelector<HTMLElement>('.panel');
const shelf = document.querySelector<HTMLElement>('.cards');
card?.addEventListener('click', () => {
  if (!panel || !shelf) return;
  const state = Flip.getState(card);
  const open = card.classList.toggle('open');
  (open ? panel : shelf).append(card);
  Flip.from(state, { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : .55, ease: 'power3.inOut', absolute: true });
});
```

**An honest preloader.** It measures real work, and it never appears when the work takes under 400 ms. A counter that runs to 100 on a timer is a lie the visitor can feel:

```ts
/* 5. An honest preloader: it measures real work, and it never appears if the work takes under 400 ms. */
export async function ready(jobs: Promise<unknown>[], loader: HTMLElement, bar: HTMLElement) {
  const show = setTimeout(() => { loader.hidden = false; }, 400);
  let done = 0;
  jobs.forEach((job) => job.finally(() => { bar.style.scale = `${++done / jobs.length} 1`; }));
  await Promise.allSettled(jobs);
  clearTimeout(show);
  loader.hidden = true;
}
ready([document.fonts.ready, new Promise((r) => setTimeout(r, 150))], document.querySelector('.loader')!, document.querySelector('.loader i')!)
  .then(() => document.documentElement.classList.add('ready'));
```

**A view transition**: one object travels between two states. The same `view-transition-name` on both sides makes it one object (verified in Chromium: ten animations during the transition with motion, none under reduced motion):

```ts
export function swap(update: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { update(); return; }
  document.startViewTransition(update);
}
const grid = document.querySelector<HTMLElement>('.grid')!, detail = document.querySelector<HTMLElement>('.detail')!;
grid.addEventListener('click', (e) => {
  const tile = (e.target as HTMLElement).closest<HTMLElement>('.tile');
  if (!tile) return;
  tile.style.viewTransitionName = 'subject';               // the same name on both sides = one object travelling
  swap(() => {
    tile.style.viewTransitionName = '';
    detail.hidden = false; grid.hidden = true;
    detail.querySelector<HTMLElement>('.photo')!.style.viewTransitionName = 'subject';
  });
});
```

```css
@view-transition { navigation: auto; }                     /* the same, across documents, for links on your own site */
::view-transition-group(subject) { animation-duration: .45s; animation-timing-function: cubic-bezier(.2, 0, 0, 1); }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; } }
```
</code>

<craft>
- **Animate transforms and opacity.** Not `top`, `left`, `width`, `height` or `box-shadow` in a loop: they force layout or paint every frame. For a growing card, Flip computes the transform for you.
- **Ease is character.** `expo.out` and `power3.out` for arrivals (fast, then settling), `power2.inOut` for objects travelling between places, `none` when scroll is the playhead (scrub). Elastic only for a small magnetic or playful detail, never for content.
- **Durations.** Feedback under 200 ms. Objects travelling 400 to 700 ms. Text reveals 600 to 1000 ms with a stagger of 60 to 100 ms per line, never per letter for a sentence people must read.
- **Stagger with meaning.** Lines in reading order, items in the order of importance, never random.
- **Interruptible.** Every animation can be reversed or redirected mid-way (Rauno's "interruptability"). Scrubbed timelines and `quickTo` are interruptible by nature; one-shot tweens triggered by clicks must handle a second click.
- **Will-change sparingly.** Only on what is about to move, removed after. A page full of layers runs out of memory on phones.
- **Clean up.** In React, `useGSAP()` from `@gsap/react` (2.1.2) scopes and reverts on unmount. In plain JavaScript, `gsap.matchMedia()` and `gsap.context()` give you `revert()`.
- **Test with the keyboard.** Tab through the page while it animates. Focus must be visible, never inside a pinned scene that hides it, never on an element that is off screen.
</craft>

<libraries>
Versions from npm, December 2026.

| Library | Version | Note |
|---|---|---|
| gsap | 3.15.1 | ScrollTrigger, SplitText, Flip, Observer, MorphSVG, DrawSVG, ScrollSmoother: all free since 3.13 |
| @gsap/react | 2.1.2 | `useGSAP()` for scoped, auto-reverted animations |
| lenis | 1.3.30 | smooth scroll; honours reduced motion by default |
| motion | 14.14.0 | `motion/react` springs and layout animation (stage 13) |
| animejs | 5.0.0 | a lighter timeline library, if GSAP is too much |
| @barba/core, swup | 2.10.3, 4.10.0 | page transitions for multi-page sites; consider native View Transitions first |
| @rive-app/canvas | 2.57.0 | interactive vector animation with state machines |
| lottie-web | 5.13.0 | After Effects animations exported as JSON |
| @paper-design/shaders | 0.0.84 | ready shader effects (pre-1.0: pin the version) |
</libraries>

<examples>
<example verdict="reject">
Every section fades up on enter, every heading is split into letters that fly in, a custom cursor replaces the system one everywhere including on phones, Lenis smooths touch scrolling, and a preloader counts to 100 in three seconds whatever the network does.

The wrong reasoning: motion as the sign of a premium site. Each item costs attention, control or honesty: identical onsets become noise, letter-by-letter text delays reading, the cursor hides the native one where there is no cursor, smoothed touch fights the finger, and the fake counter teaches the visitor not to trust the page.
</example>

<example verdict="ship">
One heading whose lines rise once from a mask, one pinned scene where scroll scrubs the only camera move of the film, a card that grows into the panel it opens, a magnetic pull on the one primary button for mouse users, and all of it absent, not broken, under reduced motion.
</example>
</examples>

<gate>List every animation on the page with: its tool, its trigger, its duration or scroll range, the story reason, and what a reduced-motion visitor sees instead. Then tab through the page with the keyboard and say what happened.</gate>
