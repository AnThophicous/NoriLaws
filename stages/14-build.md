# 14 · Build

<task>Turn the approved picture into production code that is fast, accessible, maintainable and faithful to what was approved.</task>

<stack>
In an existing project, use what is there. In a new one, the person already answered the stack question in the interview (stage 01): a prototype in plain HTML, CSS and JS, or the standard web structure, React with Vite and Tailwind CSS. The libraries were proposed with reasons and accepted in [14b-libraries.md](14b-libraries.md); install nothing else without asking.

**The standard structure:** React 19, Vite 8, Tailwind CSS 4 through `@tailwindcss/vite`, TypeScript, and the accepted libraries (GSAP or Motion for motion, three.js only if there is a model or a space, Paper Shaders for surfaces), with shadcn as the base for accessible controls (restyled until nobody recognises it).

| Situation | Suggest instead |
|---|---|
| one page, no state | HTML, CSS, a little JS. No framework |
| content site, SEO, many pages | Astro or Next, static |
| app with data | the default plus a router and a data layer |
| client edits content | whatever their CMS speaks |
| person asked for X | X. One sentence if it will hurt, then X |

shadcn is behaviour, not identity. Keep its semantics and keyboard; replace its radii, shadows, type, spacing and icons with your tokens, or every product you make will be the same product. Compose its parts (Field, Group, Dialog with title) rather than hand-rolling them.
</stack>

<tokens_tailwind>
```css
@import "tailwindcss";
@theme {
  --color-field: #0c3b2a;  --color-ink: #ffe9ec;  --color-soft: #ff9db0;
  --font-brand: "Bricolage Grotesque", system-ui, sans-serif;
  --radius-shell: 1.375rem;  --ease-out-brand: cubic-bezier(.22, 1, .36, 1);
  --text-display: clamp(2.9rem, 1.1rem + 5.9vw, 6.9rem);
  --text-display--line-height: .92;  --text-display--letter-spacing: -.04em;
}
```
Use roles (`bg-field`), never raw palette classes (`bg-emerald-900`). A class list repeated three times is a component.
</tokens_tailwind>

<react_examples>
**Noise glass as a component** (the CSS is in stage 08):
```tsx
import type { ComponentPropsWithoutRef } from 'react';
type Props = ComponentPropsWithoutRef<'div'> & { blur?: number; tint?: string; grain?: number };
export function NoiseGlass({ blur = 22, tint = '24 23 22', grain = 0.22, className = '', style, ...rest }: Props) {
  return <div {...rest} className={`glass ${className}`} style={{ ['--blur' as string]: `${blur}px`, ['--tint' as string]: tint, ['--grain' as string]: grain, ...style }} />;
}
```

**A surface with Paper Shaders**, still when motion is reduced, with a CSS ground underneath:
```tsx
import { useReducedMotion } from 'motion/react';
import { Dithering } from '@paper-design/shaders-react';
export function Sky() {
  const still = useReducedMotion();
  return (
    <div aria-hidden className="absolute inset-0 -z-10 bg-[#1d3fc2]">
      <Dithering className="size-full" colorBack="#1d3fc2" colorFront="#f3f6ff" shape="warp" type="4x4" size={3} speed={still ? 0 : 0.2} frame={4000} maxPixelCount={1_200_000} />
    </div>
  );
}
```

**A GSAP scene that cleans up after itself:**
```tsx
import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
gsap.registerPlugin(useGSAP);
export function Scene({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-enter]', { y: 18, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 });
    });
  }, { scope: root });
  return <div ref={root}>{children}</div>;
}
```
</react_examples>

<code>
- The markup reads as the page reads. Semantics first; a `div` is a last resort.
- Names say what a thing IS in this subject: `.pane`, `.berth`, `.shelf`, not `.wrapper-2`.
- One source for each value. A derived variable is declared where its inputs change.
- Layout by the parent, appearance by the part. No margins that leak out.
- State in the DOM where possible (`aria-*`, `:has()`, `:checked`), so style and accessibility cannot disagree.
- Delete before adding. Dependencies must be justified in a sentence.
- Comments explain why, especially every optical correction.
</code>

<accessibility>
Part of the craft, and checked by use.

- Landmarks, one `h1`, headings in order, real buttons and links, `lang`.
- Keyboard: everything reachable, visible focus, no trap; dialogs return focus. Skip link on content sites.
- Names for icon-only controls; `alt` that says what the picture says; decoration hidden.
- 4.5:1 text, 3:1 large text and controls, measured over images. Never colour alone.
- Targets 44px (24 is the AA floor). Every drag has a single-pointer or keyboard alternative.
- 320px and 200% zoom with no loss and no sideways scroll. Text spacing may be changed by the user.
- `prefers-reduced-motion`, `prefers-contrast`, `prefers-reduced-transparency`, forced colours.
- Errors identified in text and tied to the field. Status changes announced once.
- A scanner passing is the beginning of the check.
</accessibility>

<performance>
- LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile of real users. A lab number is a lab number; call it that.
- The LCP element is in the HTML, not lazy, not waiting for JS, not behind a font.
- Images: AVIF or WebP, real `width` and `height`, `sizes`, lazy below the fold only.
- Shaders: half to three quarters of device resolution, capped pixels, paused when unseen, loaded after the content.
- Large blurs, `backdrop-filter`, blend modes and filters multiply with area. Two per screen.
- No layout reads inside loops that write. Pointer work in one rAF.
- Test on something slow. If you have nothing slow, throttle and say so.
</performance>

<platform_dec_2026>
| Safe with a guard or alone | Progressive only |
|---|---|
| `text-box`, `sibling-index()`, scroll-driven animations (all Newly, 2026) | `corner-shape` (Chromium) |
| same-document view transitions, `@starting-style`, `@property` | cross-document view transitions |
| `oklch`, `color-mix`, relative colour, `light-dark()` | `interpolate-size`, `calc-size()` (Chromium) |
| container queries, `:has()`, subgrid, popover, dialog | `if()`, `random()`, scroll-state queries |
| `svh`/`dvh`, `lh`, `cap`, `linear()` | `text-wrap: pretty` (no Firefox), `backdrop-filter: url()` (Chromium) |
| typed division in `calc()` is Newly (late 2026): give a fallback | full anchor positioning: partial in Firefox |

Newly means recent: older devices exist. Check before relying on this table; it ages.
</platform_dec_2026>

<fidelity>
Put the approved concept and the build side by side, same width, same content. List the differences. Each is either announced with its reason or fixed. "The browser renders it differently" is not a reason.
</fidelity>

<code_craft>
Before the visual review, read your own code against [14d, code craft](14d-code-craft.md): fourteen pairs of rejected and shipped code, from a div that pretends to be a button to a grid column that grows past the phone's edge. Write one line for each pair that applied.
</code_craft>

<gate>What did you run (build, types, lint, tests), open (which browsers), measure (which widths), use (which path, by keyboard)? What did you not?</gate>
