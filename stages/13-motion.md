# 13 · Motion

<task>Decide what moves, when, why, for how long, with which tool, and what remains when motion is off. Then build it so it never stutters, never traps, never lies.</task>

<context>
Motion is the part of an interface that exists in time, so it is the part an agent cannot see in a screenshot. That is why agents fill it with the same fade-and-rise on every block: it costs nothing to write and it looks like motion in the code. In use it adds a second of waiting to every section and teaches the visitor to ignore movement.

Good motion is mostly the motion you did not add. When it is added, it orients (where did that come from?), answers (I heard you), keeps continuity (it is the same thing, changed), or, rarely, gives character. Long is not luxurious. A menu that takes 400 ms makes a fast person feel slow every time they open it; the same 400 ms on the one entrance of a hero can be the moment that is remembered. Duration is a cost paid by the person, so spend it where it buys understanding.

The deeper half of this stage, shaders and 3D, is in [13b-webgl.md](13b-webgl.md).

Words have their own rules (which roles move, in what order, readable at every frame, keyframes and curves): stage 13c.
</context>

<principles>
The twelve principles of Disney animation, read for interfaces. Each in one line, with what it becomes on screen.

| Principle | On screen |
|---|---|
| Squash and stretch | a pressed button shrinks 3%; a switch thumb stretches toward where it is going |
| Anticipation | the press state comes before the panel opens; a tiny pull back before a throw |
| Staging | one thing moves at a time; the rest dims or holds still |
| Straight ahead and pose to pose | physics for what the hand drives, timelines for what you choreograph |
| Follow-through, overlap | the container arrives first, its contents 40 to 80 ms later; leaves in the reverse order |
| Slow in, slow out | ease-out to arrive, in-out to travel; linear only for scrub and constant loops |
| Arcs | thrown things curve; a path of two eases (x and y) reads as natural |
| Secondary action | grain shifting while the title enters; never something that competes |
| Timing | 100 ms is instant, 200 ms is quick, 400 ms is a moment, 900 ms is a scene |
| Exaggeration | only at the peak, once |
| Solid drawing | light and volume stay consistent while things move |
| Appeal | one recognisable motion signature for the brand |
</principles>

<decide>
1. **Frequency.** 100 times a day, keyboard: no animation (Raycast and macOS menus are the reference). Tens of times: under 150 ms, no travel. Occasional: 150 to 300 ms. Rare: may have character. The hero: one scene.
2. **Purpose.** Write it: orient, answer, continue, or character. No purpose, no motion.
3. **Origin and destination.** Where does it come from in the world of the screen? That decides direction, transform-origin and which way it leaves.
4. **Interruption.** What if the person changes their mind halfway? It must reverse from where it is.
5. **Reduced.** What does the person with reduced motion see? The state change stays; the travel goes.
6. **Budget.** Which properties? Which frame is the heaviest? On which device?
</decide>

<numbers>
```css
:root {
  --out: cubic-bezier(.22, 1, .36, 1);       /* arrive: fast start, soft landing */
  --in-out: cubic-bezier(.77, 0, .175, 1);   /* travel from A to B on screen */
  --drawer: cubic-bezier(.32, .72, 0, 1);    /* sheets, toasts: the iOS feel */
  --t-press: 100ms; --t-hover: 150ms; --t-pop: 180ms; --t-panel: 260ms; --t-scene: 900ms;
}
```
- **Never ease-in on a response.** It starts slowly, so the interface feels late. Ease-in is only for something leaving for good.
- **Leave faster than you arrive**, about 70%, with less travel. People wait for what comes, not for what goes.
- **Never from `scale(0)`.** Real things do not appear from a point. Start at .95 with opacity 0.
- **Origin at the trigger.** Popovers grow from their button. Modals are the exception: they come from the centre of attention.
- **Stagger** 30 to 80 ms, unequal, total under about 1.2 s, never blocking input.
- **Press on pointer-down.** `:active { scale: .97 }`. The hand must feel heard before the network answers.
- **Springs** for what the hand throws: `bounce: 0` by default; a little bounce (0.1 to 0.2) only when momentum is real. Springs keep their velocity when interrupted; CSS keyframes restart from zero.
- **Momentum:** land at `x + (v / 1000) * d / (1 - d)`, d = .998, then snap to the nearest stop. Past a limit, resist: `o * D * .55 / (D + .55 * |o|)`.
- **Properties:** `transform`, `opacity`, `clip-path`; `filter: blur()` only on small things for short moments. Name properties; never `transition: all`.
- **One dialect** per product: dry (120 ms, cuts), precise (200 ms, out), heavy (900 ms, expo), elastic (springs). Mixing dialects is an accent from nowhere.

Many of these numbers are from Emil Kowalski's and Apple's published practice; use them as the starting point and tune by eye, slowed down.
</numbers>

<tool_choice>
Use the lowest row that does the job. Versions seen on npm on 2026-12-01.

| Need | Use |
|---|---|
| hover, press, colour, small state | CSS transitions |
| enter and leave of popover, dialog, toast | `@starting-style` and `transition-behavior: allow-discrete` |
| reveal or scrub on scroll | CSS scroll-driven animations (Baseline since Oct 2026), inside `@supports` |
| one element changes place or state, routes | View Transitions (same document Baseline; across documents limited) |
| one-off animation from script | WAAPI, `element.animate()` |
| React: presence, layout, shared element, gestures | Motion 14 (MIT), `motion/react` |
| choreography, scroll stories, text, SVG, Flip | GSAP 3.15 (free, every plugin included) |
| small framework-free tweens | anime.js 5 |
| lists that add and remove | auto-animate |
| illustration with states | Rive; as a clip, dotLottie |
| surfaces, fields, glass | shaders, see 13b |
| objects and spaces | three.js, React Three Fiber, see 13b |

Two libraries for one job is a smell. Two systems writing the same property of the same node is a bug: give each system its own wrapper.
</tool_choice>

<gsap>
GSAP is the best tool when several things must happen in a relation to each other, or to the scroll.

**Rules**
1. Register plugins once: `gsap.registerPlugin(ScrollTrigger, SplitText, Flip)`.
2. Build the animation **without** ScrollTrigger first. When it is right, connect it to the scroll.
3. One timeline per scene, using the position parameter (`"<"`, `"-=0.2"`, labels) instead of piling delays.
4. One ScrollTrigger on the timeline, never on tweens inside it.
5. Values that depend on size are functions (`end: () => "+=" + el.offsetHeight`) with `invalidateOnRefresh: true`.
6. Create triggers in page order, or set `refreshPriority`. Pins push everything after them.
7. Content that loads late (images, fonts): `ScrollTrigger.refresh()` after it lands.
8. Scrub with `ease: "none"`: the hand is the easing.
9. `quickTo` for things that follow the pointer, never a new tween per event.
10. `gsap.matchMedia()` holds the responsive versions and the reduced-motion version in one place, and reverts them.
11. No `scroll-behavior: smooth` on `html` while ScrollTrigger runs.
12. `markers: true` only while developing.

**In React**: `useGSAP` with a `scope`, so selectors stay inside the component and everything reverts on unmount (Strict Mode runs effects twice; this is why). Animations created later, in handlers, go through `contextSafe`.

```tsx
import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
gsap.registerPlugin(useGSAP, ScrollTrigger);

export function Chapter({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const { contextSafe } = useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ wide: '(min-width: 800px)', calm: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
      if (conditions?.calm) return;                                  // reduced: content is simply there
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top 75%', once: true } });
      tl.from('[data-title]', { yPercent: 40, autoAlpha: 0, duration: .9, ease: 'expo.out' })
        .from('[data-line]', { autoAlpha: 0, y: 12, duration: .6, ease: 'power3.out', stagger: .06 }, '<0.15');
      if (conditions?.wide) tl.from('[data-picture]', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.out' }, '<');
    });
  }, { scope: root });
  const nudge = contextSafe(() => gsap.fromTo('[data-title]', { x: -3 }, { x: 0, duration: .3, ease: 'elastic.out(1, .4)' }));
  return <section ref={root} onClick={nudge}>{children}</section>;
}
```

**Text**: SplitText with `mask: 'lines'` and `autoSplit: true`; create the animation inside `onSplit` so it is rebuilt when the font or width changes. SplitText puts `aria-label` on the element and hides the pieces from assistive tech. Leave room for accents and descenders in the masks.

**Flip** for state changes in layout: record, change the DOM or class, animate from the record. A list that filters, a card that becomes a page, a button that becomes a panel.
</gsap>

<motion_react>
Motion (formerly Framer Motion, now `motion/react`) is the best tool when React state decides what exists and where.

- `AnimatePresence` for leaving: nothing can animate out after it is unmounted unless something holds it.
- `layout` animates any layout change; `layoutId` makes two components the same object (a tab indicator, a thumbnail that opens).
- Put `borderRadius` in `style` when animating layout, or corners distort.
- `initial={false}` on presence for toggles and tabs, so nothing animates on page load.
- `useReducedMotion()` for decisions; `<MotionConfig reducedMotion="user">` for the tree.
- `transition={{ type: 'spring', bounce: 0, duration: .35 }}` as the default feel.
- Gestures: `drag` with `dragConstraints`, `onDragEnd` reading `info.velocity`.

```tsx
import { AnimatePresence, motion } from 'motion/react';
export function Tabs({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="tablist" className="relative flex gap-1">
      {items.map((it) => (
        <button key={it} role="tab" aria-selected={it === value} onClick={() => onChange(it)} className="relative h-9 px-3">
          {it === value && <motion.span layoutId="tab-thumb" className="absolute inset-0 rounded-lg bg-black/5" style={{ borderRadius: 8 }}
            transition={{ type: 'spring', bounce: 0, duration: .32 }} />}
          <span className="relative">{it}</span>
        </button>
      ))}
    </div>
  );
}
export function Notice({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {show && <motion.div initial={{ opacity: 0, y: 8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -4, transition: { duration: .14 } }} transition={{ type: 'spring', bounce: 0, duration: .3 }}>{children}</motion.div>}
    </AnimatePresence>
  );
}
```
</motion_react>

<css_first>
```css
/* popover that grows from its trigger, enters slower than it leaves, no JS */
.pop { transform-origin: var(--ox, 20px) 0; opacity: 0; scale: .96;
  transition: opacity .126s, scale .126s var(--out), display .18s allow-discrete, overlay .18s allow-discrete; }
.pop:popover-open { opacity: 1; scale: 1; transition-duration: .18s; }
@starting-style { .pop:popover-open { opacity: 0; scale: .96; } }

/* reveal tied to the scroll, for free, where supported */
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 5% cover 30%; }
  @keyframes reveal { from { opacity: 0; translate: 0 24px; } } } }

/* height to auto without measuring: animate a grid row */
.acc { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .26s var(--out); } .acc > * { overflow: hidden; }
.open .acc { grid-template-rows: 1fr; }
```
</css_first>

<recipes>
All of these run in `examples/html/components.html` (button states, menu, select, tabs, switch, accordion, tooltip, toasts, card stack, field) and in the heroes.

- **Same object between states.** One thumb travels; one highlight slides between menu items; a button grows into the panel it opens. The eye follows one thing instead of searching for a new one.
- **Width-locked loading.** Label, spinner and result share one grid cell and cross-fade with a 3px blur. The button never changes width under the cursor.
- **Tooltips.** The first waits about 500 ms; neighbours within 300 ms appear instantly. Scale from .97, 125 ms.
- **Toasts stack** like cards and open into a list on hover, timers paused.
- **Throwable card.** Follows the hand 1:1 from the grab point, leans with distance; on release, velocity decides (above about .45 px/ms it flies), otherwise it springs back. Buttons do the same for keyboard.
- **Motion blur** along one axis with split channels: `stage 08` and `hero-scatter-invert-blur.html`. Static filter; only position animates. Per-frame blur on one element at most, driven by velocity.
- **Scroll as the clock.** The dither threshold of `hero-dither.html` is the scroll: it stops and reverses with the hand.
- **The pane the visitor drags** (`hero-noise-glass.html`) is a range input: the motion is the demonstration.
</recipes>

<discipline>
- **Reduced motion is a design.** Cross-fades, still frames, the final state. Test it before the page loads and while it is open.
- **Text is never hostage.** The page is readable with scripts off and before the animation runs. Never hide the LCP element behind an entrance.
- **Clean up**: listeners, triggers, splits, loops, contexts. Mount twice.
- **Native scroll.** No hijacking. Pins need a reason, a short length and a phone version. Lenis only for a scene that needs it, never in an app.
- **Measure** on a weak machine: the heaviest frame, not the average. Degrade resolution, then frame rate, then freeze.
- **Moving by itself for more than 5 s** needs a pause control.
- **Look at the middle frame** and at the interrupted case. That is where it breaks.
</discipline>

<thinking>
A menu opens. Purpose? Answer and orient. From where? Its button. Duration? Opened often: 180 ms in, 126 out. Easing? Out. What moves inside? Nothing but one highlight that slides, so the hand's position is always shown. Reduced? It appears. Interrupted? Popover transitions reverse from where they are. Does anything else want to move here? The caret could rotate: yes, it states open or closed. The items could cascade: no, that delays the second item by 40 ms forty times a day.
</thinking>

<examples>
<example verdict="reject">

```js
document.querySelectorAll('section *').forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1 }], { duration: 1000, delay: i * 100, fill: 'both' }));
```
Error: every element enters, so nothing arrives; the twentieth paragraph waits two seconds; with the script off, `fill: both` never ran and with it on, content was invisible at first paint.
</example>
<example verdict="reject">
A 600 ms spring with bounce on a dropdown used all day.
Error: character spent where speed was needed. It feels playful on Monday and slow by Wednesday.
</example>
<example verdict="ship">
One scene at the top, transitions that answer the hand, nothing else. Silence is timing too.
</example>
</examples>

<gate>For each motion: its purpose in one word, its duration, its origin. Show the middle frame. Interrupt it. Show reduced motion. What stops being understood if it is removed?</gate>
