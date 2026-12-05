# 13c · Text in motion: hierarchy, keyframes, curves

<task>Decide how text moves: which roles move, in what order, in which style, on which curve, for how long. Every word stays readable at every frame, or stays hidden until it is.</task>

<context>
Text is the part of a page people must read, so it is the part where motion costs most. Agents animate it by reflex: every heading fades up, every paragraph slides in, letters fly in one by one, a word scrambles on hover. Each effect alone looks like craft in a demo. Together they make the visitor wait for every line, and they teach the eye that motion means nothing (law 4).

Good text motion follows the text hierarchy (stage 06b): the rarer and larger the role, the more motion it may have; the more frequent and smaller, the less, down to none. It is planned as a timeline of keyframes before any code. And it is shaped by curves you can read: the value graph says where a line is, the speed graph says how fast it moves.

Stage 13 holds the general rules of motion (frequency, purpose, numbers, springs). This stage is about words.
</context>

<hierarchy_in_time>
| Role (stage 06b) | May it move? | How much | Typical duration |
|---|---|---|---|
| **Display** (the one line) | yes: it is the scene | split by lines, masked, staggered; or a focus pull; once per load or once at the peak | 600 to 1000 ms per line, stagger 60 to 120 ms |
| **Headings** | once, when they enter | as one block, or by lines if they are large | 400 to 700 ms |
| **Deck, lede** | only with their heading | one block, a short fade and rise, starting after the heading | 300 to 500 ms |
| **Body** | almost never | at most a block fade with its section; never split | 200 to 400 ms |
| **Eyebrow, meta, caption, label** | no entrance of their own | they arrive with their group or are already there | 0 to 300 ms |
| **Action** | the button may arrive; its words never move on their own | last in the sequence, because it is the destination | 300 to 500 ms |
| **Numbers** | only if the counting means something | count up once, tabular figures so the width does not jitter | 600 to 1200 ms |

**Order.** Larger before smaller, first-read before later-read, content before chrome, the action last. Roles overlap: the next starts before the previous ends, so the whole entrance lasts about one second, never one second per element.

**The timeline of a hero**, from `examples/html/motion-curves.html`. One table drives both the drawn bars and the animation:

| Role | Starts | Lasts | Motion |
|---|---|---|---|
| Eyebrow | 0 ms | 400 ms | fade |
| Display, line 1 | 80 ms | 800 ms | rises out of its mask |
| Display, line 2 | 170 ms | 800 ms | rises out of its mask |
| Deck | 520 ms | 500 ms | fade and 8px rise |
| Action | 700 ms | 450 ms | fade and 8px rise |

Everything is done at 1150 ms. Verified in Chromium: at 120 ms the eyebrow is already 87% visible and the first line is moving while the deck and the action are still waiting; every animation has finished by 1150 ms; with reduced motion, no animation runs and all the text is simply there.
</hierarchy_in_time>

<reading_while_moving>
1. **Readable at every frame, or hidden.** A line rising out of a mask is hidden, then whole. A line that fades from 0 to 1 is half-readable for most of its duration; keep that short.
2. **Split by lines or words, never letters**, for anything longer than two words. Letter-by-letter makes a sentence arrive at the speed of a typist, and splits it for screen readers unless the split is labelled (stage 14b).
3. **Blur only on large type, and briefly** (under about 700 ms). Blurred small text is noise, and `filter` is expensive on large areas.
4. **Text never loops.** A headline that keeps moving cannot be read (law 4).
5. **Never animate what the person is reading right now.** Scroll-triggered motion fires before the text reaches the reading zone, not inside it.
6. **Reduced motion: the words are there.** At most an opacity fade under 200 ms. Never hide content behind a motion that will not run.
7. **The motion must not reflow the page.** Animate `transform`, `opacity`, `clip-path`. Weight and width changes on a variable font do reflow: use them on a single line whose box is fixed.
</reading_while_moving>

<keyframes>
A keyframe is a pose: where something is, and how it looks, at a moment. Motion is the in-between, and the curve decides how the in-between is spent.

**Pose to pose.** Before code, write the poses: start, end, and any hold. For a line rising out of a mask: hidden below (`translateY(105%)`), then in place. For a focus pull: blurred and transparent, then sharp. Two poses are usually enough for text. A third pose is a hold or an overshoot, and needs a reason.

**In CSS, the timing function applies to each interval between keyframes, not to the whole animation.** Verified in Chromium: an animation from 0 to 500px at 50% and 1000px at 100%, over 1000 ms with `cubic-bezier(.22, 1, .36, 1)`, was at 480.7px at 250 ms. That is the curve applied to the first interval (480.7px), not to the whole animation (which would be 764.9px). So a three-pose `@keyframes` with one ease-out eases out twice. To control each interval, set `animation-timing-function` inside a keyframe:

```css
@keyframes settle {
  0%   { translate: 0 1.5rem; opacity: 0; animation-timing-function: cubic-bezier(.22, 1, .36, 1); }
  70%  { translate: 0 -.15rem; opacity: 1; animation-timing-function: cubic-bezier(.45, 0, .55, 1); }
  100% { translate: 0 0; }
}
```

Verified in Chromium: the element rises fast, passes its mark by 2.4px at 70%, and settles to 0 at the end, with a different curve on each interval.

**A hold** is the same pose twice: `40%, 60% { opacity: 1; }`.

**In the Web Animations API**, the `easing` in the options applies to the whole iteration; an `easing` inside a keyframe object applies to that interval. **In GSAP**, a timeline places tweens with the position parameter: `"<"` starts with the previous tween, `"-=0.2"` overlaps by 0.2 s, a label names a moment.

```js
const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: 0.8 } });
tl.from('.eyebrow', { autoAlpha: 0, duration: 0.4 })
  .from(split.lines, { yPercent: 105, stagger: 0.09 }, 0.08)   // at 0.08 s, absolute
  .from('.deck', { autoAlpha: 0, y: 8, duration: 0.5 }, 0.52)
  .from('.action', { autoAlpha: 0, y: 8, duration: 0.45 }, 0.7);
```

Verified in Chromium with GSAP 3.15.1 and a SplitText `split`: the timeline lasts 1.15 s and its tweens start at 0, 0.08, 0.52 and 0.7 s, the same numbers as the table above; at 0.6 s the deck is two thirds visible and the action has not started.
</keyframes>

<styles>
| Style | What it says | Use it for | Never for | Cost |
|---|---|---|---|---|
| **Line mask**: each line rises out of a clipped box | precise, editorial, confident | the display line, large headings | body text, small sizes | low: transform only |
| **Rise**: fade and short rise, as a block | calm, quiet arrival | headings, decks, groups | every block of a long page | low |
| **Focus pull**: from blurred to sharp | memory, film, dream, an object coming into view | one large line at a peak (`island/04-cinema.md`) | small text, interface labels | `filter` on a large area: watch the frame rate |
| **Weight or width morph**: a variable axis moves | voice, emphasis, a word that gains force | one word or one line with a fixed box | paragraphs; anything that reflows | high: re-layout every frame |
| **Scramble or decode**: characters shuffle into the word | code, systems, secrets | a short technical word, once | names, sentences, anything that must be read now | medium; unreadable while it runs |
| **Typewriter**: characters appear in order | a terminal, a dialogue being typed | a command line, a chat demo | headlines: it makes people wait for each letter | low, but slow to read |
| **Rolling digits or split-flap** | a value changing, a departure board | prices, counts, times that really change | static numbers dressed as live | medium |
| **Scroll-scrubbed**: text moves with the scroll | the reader controls time | a scroll story (`island/`) | interface pages: it hijacks reading | depends on what moves |
| **Letter stagger** | play, a single word with character | one or two words, a logo moment | sentences | medium |

Choose the style from the brand's motion dialect (stage 13: dry, precise, heavy, elastic). One style for headlines across the product. A second style, if any, belongs to one moment.
</styles>

<graphs>
Every easing can be drawn twice, and `examples/html/motion-curves.html` draws six of them:

- **The value graph** shows progress over time. It starts at 0 and ends at 1. Above 1 means it went past the mark (overshoot); below 0 means it pulled back first (anticipation).
- **The speed graph** shows how fast it moves over time. A tall peak is a burst of speed. A flat line at zero is stillness. Below zero, it is moving backwards. Linear is a flat line at 1.

How to read the six:

| Curve | CSS | Value graph | Speed graph | Use |
|---|---|---|---|---|
| Arrive | `cubic-bezier(.22, 1, .36, 1)` | climbs steeply, then lands slowly | starts near 4.5 times linear and decays to zero | things entering, answering, settling |
| Travel | `cubic-bezier(.77, 0, .175, 1)` | flat, steep, flat | one tall peak in the middle | moving between two places on screen |
| Leave | `cubic-bezier(.55, 0, 1, .45)` | flat, then steep at the end | rises until it leaves the chart | only things that leave for good |
| Overshoot | `cubic-bezier(.34, 1.56, .64, 1)` | passes 1, comes back | goes below zero after the peak | light things landing, once |
| Spring | `linear(...)`, sampled | passes 1 by about 9%, settles | a staircase, because `linear()` joins points with straight lines | what the hand throws, in CSS |
| Linear | `linear` | a straight diagonal | flat at 1 | scrubbing, loops, progress |

Verified in Chromium: each curve drawn on the page was compared with the browser's own animation at eleven moments, and the largest difference was 0 to four decimals.

**The four numbers of a cubic Bézier.** `cubic-bezier(x1, y1, x2, y2)`: the first pair is how the motion leaves the start, the second pair is how it arrives at the end. A first point high and to the left (`.22, 1`) means a fast start. A second point far right and low (`1, .45`) means a fast end. A `y` above 1 or below 0 overshoots or anticipates. The `x` values must stay between 0 and 1.

**From a designer's graph editor.** After Effects' Easy Ease puts zero speed at both keyframes with an influence of 33.33%; on a value graph that is `cubic-bezier(.33, 0, .67, 1)`. A larger influence on the incoming side means a longer landing: move `x2` toward 0 and keep `y2` at 1.

**Springs and bounces in CSS** use `linear()` with sampled points. This one is a damped spring (damping ratio 0.6, 10 rad/s, sampled every 4%), which overshoots by 9.5% and differs from the true spring by at most 0.0155:

```css
--spring: linear(0, 0.068 4%, 0.227 8%, 0.422 12%, 0.615 16%, 0.783 20%, 0.914 24%, 1.006 28%, 1.062 32%, 1.089 36%, 1.095 40%, 1.086 44%, 1.070 48%, 1.051 52%, 1.033 56%, 1.018 60%, 1.006 64%, 0.998 68%, 0.993 72%, 0.991 76%, 0.991 80%, 0.992 84%, 0.994 88%, 0.995 92%, 0.997 96%, 1);
```

```js
// how the points were made: x(t) of a damped spring, sampled at 25 intervals
const z = 0.6, w = 10, wd = w * Math.sqrt(1 - z * z);
const x = (t) => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
const css = 'linear(' + Array.from({ length: 26 }, (_, i) => i === 0 ? '0' : i === 25 ? '1' : `${x(i / 25).toFixed(3)} ${i * 4}%`).join(', ') + ')';
```

**A curve drawn by hand, in GSAP**, with CustomEase and an SVG path. Verified in Node with GSAP 3.15.1: a "heavy" curve `M0,0 C0.2,0 0.1,1 1,1` is at 0.527 a quarter of the way through and 0.850 halfway; a "settle" curve with a second segment peaks at 1.042 and returns to 1.

```js
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
gsap.registerPlugin(CustomEase);
CustomEase.create('settle', 'M0,0 C0.12,0.6 0.2,1.08 0.42,1.04 0.62,1 0.8,1 1,1');
gsap.from('.price', { y: 24, autoAlpha: 0, duration: 0.7, ease: 'settle' });
```
</graphs>

<code>
**The display line, masked, in CSS only.** The words are written as lines; the mask is a clipped box with room for descenders.

```html
<h1 class="display" aria-label="Fire your own cup.">
  <span class="mask" aria-hidden="true"><span class="line">Fire your</span></span>
  <span class="mask" aria-hidden="true"><span class="line">own cup.</span></span>
</h1>
```

```css
.display .mask { display: block; overflow: clip; padding-block-end: .08em; }   /* descenders stay inside */
.display .line { display: block; }
@media (prefers-reduced-motion: no-preference) {
  .display .line { animation: rise .8s cubic-bezier(.22, 1, .36, 1) both; }
  .display .mask:nth-child(2) .line { animation-delay: 90ms; }
}
@keyframes rise { from { transform: translateY(105%); } }
```

Verified in Chromium: at the start each line sits 105% of its height below, fully hidden by its mask; the second line waits 90 ms; both end in place. Hand-written lines only work when the lines cannot rewrap (a fixed measure, a short headline). When the width changes the lines, split them in the browser.

**The same with GSAP SplitText**, which splits by rendered lines, masks them, labels the heading and re-splits when the width or the fonts change. Verified in Chromium with GSAP 3.15.1: the heading became three masked lines with `overflow: clip`, the heading carried the sentence as `aria-label` and the pieces were `aria-hidden`; the lines were moving up out of their masks 60 ms after the start; with reduced motion, nothing was split and the heading stayed plain text.

```js
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
gsap.registerPlugin(SplitText);
gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  SplitText.create('.hero-title', {
    type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, { yPercent: 105, duration: 0.8, stagger: 0.09, ease: 'expo.out' }),
  });
});
```

Returning the tween from `onSplit` lets SplitText carry the animation's progress over when it re-splits on resize.

**Four styles on the same two lines** (line mask, rise, focus pull, weight) are in `examples/html/motion-curves.html`, each replayable. The weight style animates the `wght` axis from 300 to 640 and back, on a line whose box does not change.
</code>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| A new landing page | "Every section fades up as it enters." | "The display line is the scene. Headings rise once. Body text is just there. One entrance of about a second, then stillness." |
| The headline | "Letters fly in one by one, it looks premium." | "Six words letter by letter take two seconds to read. Lines out of masks: whole words, readable at once." |
| Choosing the curve | "ease-in-out, the default." | "It enters, so it arrives: fast start, soft landing. I check the speed graph: no burst at the end." |
| A bounce is requested | "A JavaScript spring library for one button." | "A spring sampled into `linear()`, in CSS, or a CustomEase if GSAP is already there." |
| Three poses in `@keyframes` | "One ease-out for the animation." | "The curve applies to each interval. I set a timing function per keyframe." |
| Reduced motion | "Skip the animation duration, keep the opacity at 0 until JS runs." | "The words are there without any script. Motion is added on top, never required." |
| A tech brand | "Scramble every heading." | "One short word decodes once, at the peak. The headings stay readable." |
</thinking>

<examples>
<example verdict="reject">
A portfolio where the name types itself letter by letter (2.4 s), each project title scrambles on hover, every paragraph slides in from the left as it enters, and a marquee of skills loops under the hero.

The wrong reasoning: text motion as decoration, decided element by element. Four styles, no hierarchy, the name unreadable for over two seconds, and a loop that keeps pulling the eye (laws 4 and 17).
</example>

<example verdict="ship">
The same portfolio: the name in two lines rising out of their masks in 900 ms, the role fading in under it 200 ms later, the first project's title arriving with its image as one block, and nothing else moving until the visitor acts. Project titles answer hover with an underline that grows from the left in 150 ms. Under reduced motion, everything is simply there.
</example>
</examples>

<gate>Paste the timeline of the entrance: each role, its start, duration, style and curve. Name the curve of every motion and describe its speed graph in one line. Show that at every frame the moving text is readable or hidden, and that with reduced motion every word is on screen without any script.</gate>
