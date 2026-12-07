# 14d · Code craft: code that a person can read, change and trust

<task>Write front-end code that does what it says, survives the next change and does not lie to the browser, the screen reader or the next developer. For every pattern below, recognise the rejected version in your own draft and replace it with the shipped one, for the reason given.</task>

<context>
A page can look right in one screenshot and be wrong in every way that matters: a button that is a div, a colour typed in eleven places, a layout held by absolute positions, a canvas blurred on every phone, an animation that ignores the person who asked for less motion. Agents write this code because it is the most common code they were trained on. Each pair below is a mistake that is easy to make and easy to see once named. Several were made and caught while building this skill's own examples; the story is told where it happened.

Read the pairs as reasons, not as rules to paste: the reason decides the cases the pair does not show.
</context>

<pair n="1" name="Controls are elements, not styled boxes">
<examples>
<example verdict="reject">

```html
<div class="btn" onclick="book()">Book a repair</div>
```

A div cannot be reached with the keyboard, is not announced as a button, does not answer Enter or Space, and has no disabled state.
</example>
<example verdict="ship">

```html
<button type="button" class="btn" onclick="book()">Book a repair</button>
<a class="btn" href="https://wa.me/351900000000?text=Hello">Book on WhatsApp</a>
```

A button does something on this page; a link goes somewhere. The element gives focus, keys, role and states for free.
</example>
</examples>
</pair>

<pair n="2" name="Decisions live in tokens, once">
<examples>
<example verdict="reject">

```css
.hero h1 { color: #eeeeea; }  .card p { color: #9a9e9f; }  .price { color: #e8b23a; }
.footer a { color: #eeeeea; } .tag { color: #e8b23a; }     /* and eleven more */
```

The palette is scattered: changing the accent means a search, and nobody can see that the accent now has three jobs.
</example>
<example verdict="ship">

```css
:root {
  --ground: #111315; --ink: #eeeeea; --quiet: #9a9e9f;
  --accent: #e8b23a;               /* one job: the booking action and the pick-up hour */
  --space-1: .5rem; --space-2: 1rem; --space-3: 2rem; --radius: 12px;
}
.price { color: var(--accent); }
```

Every colour, space and radius is named once, with its job beside it. The token list is the design record the code can enforce.
</example>
</examples>
</pair>

<pair n="3" name="Sizes flow; they do not jump">
<examples>
<example verdict="reject">

```css
h1 { font-size: 72px; }
@media (max-width: 768px) { h1 { font-size: 40px; } }
@media (max-width: 480px) { h1 { font-size: 32px; } }
```

Three sizes, two jumps, and every width between the breakpoints is wrong. Pixels also ignore the reader's font setting.
</example>
<example verdict="ship">

```css
h1 { font-size: clamp(2.4rem, 1.1rem + 4.6vw, 4.6rem); line-height: 1.04; text-wrap: balance; }
```

One rule, a floor and a ceiling in rem, a smooth path between them.
</example>
</examples>
</pair>

<pair n="4" name="A grid column never grows to fit its longest row">
<examples>
<example verdict="reject">

```css
.first { display: grid; grid-template-rows: auto 1fr auto; }
.band  { display: flex; overflow-x: auto; }
.band span { white-space: nowrap; }
```

The implicit column is `auto`, so it widens to the band's unbroken row, and on a narrow phone the whole hero is pushed past the right edge while the clipping parent hides the evidence. This happened in `landing-atmosphere.html`; the author saw it on a phone after the 390 pixel test had passed.
</example>
<example verdict="ship">

```css
.first { display: grid; grid-template-rows: auto 1fr auto; grid-template-columns: minmax(0, 1fr); }
@media (max-width: 46rem) { .band { flex-wrap: wrap; } }
```

`minmax(0, 1fr)` lets the column be narrower than its content; the row then wraps or scrolls inside itself. Test at 360 as well as 390, and list every element whose right edge passes the window.
</example>
</examples>
</pair>

<pair n="5" name="Layout comes from the flow, not from coordinates">
<examples>
<example verdict="reject">

```css
.card { position: relative; height: 420px; }
.card canvas { position: absolute; bottom: 0; height: 62%; }
```

Fixed heights and absolute layers work for the text that was there when the screenshot was taken. On a phone, longer text ran under the drawing in `cards-generated.html`.
</example>
<example verdict="ship">

```css
.card { display: flex; flex-direction: column; }
.card canvas { flex: 1 1 0; min-height: 0; }      /* the drawing takes what the words leave */
```

The text keeps its space and the drawing fills the rest. Absolute positioning is for things that truly float: a menu, a tooltip, a badge on its item.
</example>
</examples>
</pair>

<pair n="6" name="Motion moves only what is cheap, and stops for whoever asked">
<examples>
<example verdict="reject">

```css
.reveal { position: relative; top: 40px; transition: top .6s, height .6s; }
.reveal.in { top: 0; }
```

`top` and `height` force layout on every frame, and nothing respects `prefers-reduced-motion`.
</example>
<example verdict="ship">

```css
.reveal { opacity: 0; translate: 0 1.5rem; transition: opacity .6s, translate .6s cubic-bezier(.2, .7, .2, 1); }
.reveal.in { opacity: 1; translate: 0 0; }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; translate: none; transition: none; } }
```

Transform and opacity run on the compositor. Reduced motion shows the final state at once; it never hides content.
</example>
</examples>
</pair>

<pair n="7" name="Watch the page with observers, not with scroll handlers">
<examples>
<example verdict="reject">

```js
addEventListener('scroll', () => {
  document.querySelectorAll('.reveal').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
  });
});
```

Every scroll event reads the layout of every element, many times a second.
</example>
<example verdict="ship">

```js
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
```

The browser reports crossings; each element is watched once. For effects tied to the scroll position, use CSS scroll-driven animations inside `@supports`, or GSAP ScrollTrigger (stage 13).
</example>
</examples>
</pair>

<pair n="8" name="A canvas is sized in device pixels and drawn on purpose">
<examples>
<example verdict="reject">

```js
canvas.width = 600; canvas.height = 400;          /* CSS stretches it: blurred on every phone */
function frame() { for (let i = 0; i < 500; i++) ctx.fillRect(Math.random() * 600, Math.random() * 400, 4, 4); requestAnimationFrame(frame); }
frame();
```

The bitmap does not match the screen, the picture changes on every visit and every frame, and the loop runs forever, even in a hidden tab.
</example>
<example verdict="ship">

```js
const dpr = devicePixelRatio || 1, r = canvas.getBoundingClientRect();
canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// draw once from a seeded rule; redraw on resize (debounced); animate only while visible and only without reduced motion
```

One bitmap pixel per screen pixel, the same picture on every visit, and work only when someone can see it.
</example>
</examples>
</pair>

<pair n="9" name="Focus is designed, never removed">
<examples>
<example verdict="reject">

```css
*:focus { outline: none; }
```

Keyboard users lose their place on the page.
</example>
<example verdict="ship">

```css
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 6px; }
```

A focus ring in the brand, shown to the keyboard and not to the mouse.
</example>
</examples>
</pair>

<pair n="10" name="A field has a label, a type and its error">
<examples>
<example verdict="reject">

```html
<input placeholder="Phone">
<div class="error" style="display:none">Invalid</div>
```

The placeholder disappears as the person types, the keyboard is the wrong one, and the error is invisible to a screen reader.
</example>
<example verdict="ship">

```html
<label for="phone">Phone</label>
<input id="phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" aria-describedby="phone-error">
<p id="phone-error" class="error" hidden>Use a number with the country code, for example +351 912 345 678.</p>
```

The label stays, the phone opens the number pad, and the error says how to fix it, linked to its field.
</example>
</examples>
</pair>

<pair n="11" name="Layers have a scale, and what floats uses the top layer">
<examples>
<example verdict="reject">

```css
.menu { position: absolute; z-index: 99999 !important; }
```

A number picked to win a fight. It still loses inside a parent with a transform, and the next person picks 999999.
</example>
<example verdict="ship">

```css
:root { --z-raised: 10; --z-sticky: 20; --z-overlay: 30; }
```

```html
<button popovertarget="menu">Menu</button>
<div id="menu" popover> ... </div>
```

A short scale for what lives in the page, and the top layer (popover, dialog) for what must float above everything, without any z-index (stage 07c).
</example>
</examples>
</pair>

<pair n="12" name="An icon is drawn, or it is a word">
<examples>
<example verdict="reject">

```html
<a class="btn" href="#book">Book now &rarr;</a>
<span class="dot">&bull;</span> Open today
```

Characters typed as icons render differently on every system, are read aloud by name, and cannot take the brand's weight (`mind/disgust.md`, emoji).
</example>
<example verdict="ship">

```html
<a class="btn" href="#book">Book a repair</a>
<p class="open"><svg aria-hidden="true" width="8" height="8"><circle cx="4" cy="4" r="4" fill="currentColor"/></svg> Open today until 7 pm</p>
```

The action needs no arrow. Where a shape helps, it is an SVG in the text's colour, hidden from screen readers, and the words carry the meaning.
</example>
</examples>
</pair>

<pair n="13" name="Content is in the HTML">
<examples>
<example verdict="reject">

```html
<main id="app"></main>
<script>app.innerHTML = `<h1>Raio</h1><p>Same-day bicycle repairs in Porto.</p>`;</script>
```

A crawler, a link preview and a slow phone see an empty page.
</example>
<example verdict="ship">

```html
<main>
  <h1>Drop it before nine, ride home at six.</h1>
  <p>Same-day bicycle repairs in Porto.</p>
</main>
```

Text, headings and links are written in the document; scripts add behaviour on top (stage 14c).
</example>
</examples>
</pair>

<pair n="14" name="Fonts: few, preloaded, never blocking">
<examples>
<example verdict="reject">

```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&family=Playfair+Display&family=Poppins&family=Roboto+Mono" rel="stylesheet">
```

Four families and nine weights for one page: the text waits, and the page has four voices.
</example>
<example verdict="ship">

```html
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..800&display=swap">
```

One family with a variable weight range, `display=swap`, and a system fallback in the stack. Wait for `document.fonts.ready` before measuring text for a layout that depends on it.
</example>
</examples>
</pair>

<review_order>
Read your own code in this order before the visual review: the elements (pairs 1, 10, 12, 13), the tokens (2), the layout at 360 and 1440 (3, 4, 5), motion and scripts (6, 7, 8), focus and layers (9, 11), fonts (14). Write one line per pair that applied: found, or not present.
</review_order>

<gate>List every pair that applied to your page with what you found and changed. Paste the token block. Name the widths you tested, including 360, and every element whose right edge passed the window. Say what `prefers-reduced-motion` shows and whether any loop runs while the page is hidden.</gate>
