# 14b · Libraries: propose, ask, then build

<task>Choose the libraries the proposal needs. Name each one with a one-line reason tied to the proposal, ask the person before you install anything, and know each library well enough to say when it is the wrong choice.</task>

<context>
A library is a decision about weight, licence, learning and feel. Agents choose them by reflex in both directions: "every award site has Lenis" or "vanilla is lighter". Both skip the question from `mind/requirements.md`: does this meet the requirements? A scroll film needs a timeline engine and a scroll that eases, so GSAP and Lenis are requirements. A settings page needs neither, so installing them is over-delivery.

The person decides the stack, so you ask. You also know more about libraries than they do, so you do not ask an empty question: you propose, with reasons, and they say yes or no.
</context>

<the_stack_question>
Ask it in the interview (stage 01) for every new site, app or prototype:

<form>Do you want a prototype in plain HTML, CSS and JS (fast to see, one file per page, no build step), or the standard web structure: React with Vite and Tailwind CSS, plus the libraries your request needs?</form>

Recommend one with a reason. A prototype suits seeing a direction, a single page, or a cinematic piece made to be judged. The standard structure suits a product that will grow, a team, or state and routes.

| Answer | What you set up | How libraries load |
|---|---|---|
| Prototype | `index.html`, one CSS file, one module script | an import map from a CDN, with exact versions (below) |
| Standard structure | Vite 8, React 19, Tailwind CSS 4 through `@tailwindcss/vite`, TypeScript | npm, exact versions in `package.json`, the lockfile committed |

**The prototype's import map.** Verified in Chromium from a `file://` page on 2026-12-04: GSAP 3.15.1, ScrollTrigger, SplitText and Lenis 1.3.30 loaded from jsDelivr with no errors. SplitText split the headline into 4 words and put the sentence in `aria-label`.

```html
<script type="importmap">
{ "imports": {
  "gsap": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/index.js",
  "gsap/": "https://cdn.jsdelivr.net/npm/gsap@3.15.1/",
  "lenis": "https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.mjs"
} }
</script>
<script type="module">
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger.js';
import { SplitText } from 'gsap/SplitText.js';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger, SplitText);
</script>
```

**The standard structure's setup.** Verified with Vite 8.4, React 19.3 and Tailwind CSS 4.3.5: tokens declared in `@theme` became utilities (`bg-field`, `text-ink`, `rounded-sheet`) in the built CSS.

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({ plugins: [react(), tailwindcss()] });
```

```css
/* src/index.css */
@import "tailwindcss";
@theme {
  --color-field: oklch(0.985 0.006 85);
  --color-ink: oklch(0.27 0.012 70);
  --radius-sheet: 16px;
}
```
</the_stack_question>

<propose_then_ask>
After the proposal is approved (stage 04) and before the build (stage 14), write one message:

<form>Based on your proposal, I would go a little further and use these libraries:
- GSAP with ScrollTrigger, for the scroll story: each section is a shot on one timeline.
- Lenis, for a scroll that eases into each shot. It pairs with GSAP.
- SplitText, for the headline arriving line by line.
- Howler, for the crackle at the peak, off until the visitor turns sound on.
Together they add about 70 KB compressed, loaded after the first screen. Can I continue with them?</form>

- **One line of reason per library, tied to the proposal.** "For the scroll story", never "it is popular".
- **Say the cost** when it is large: kilobytes, a file the person must provide (a `.riv`, a `.glb`), a licence condition.
- **Never install before the yes.** A no is an answer: find the CSS, the native API or the lighter library.
- **Propose nothing the requirements do not need.** If the person asks for a library, use it; if it will hurt, say how in one sentence, then use it (stage 14).
</propose_then_ask>

<catalogue>
Versions from npm on 2026-12-04. Weight is the smallest real use of each library, bundled by Vite 8, minified and gzipped, measured the same day; treat it as an order of magnitude, since your use will differ.

| The proposal needs | Propose | Licence | Weight | Not when |
|---|---|---|---|---|
| timelines, scroll scenes, choreography | GSAP 3.15 (+ ScrollTrigger, SplitText, CustomEase) | GSAP standard licence | 29.5 KB core; 51.1 KB with ScrollTrigger and SplitText | one hover or one state change: CSS |
| a scroll that eases | Lenis 1.3 | MIT | 6.8 KB | apps, forms, long reading, calm mode |
| React state animation: enter, exit, layout, drag | Motion 15 (`motion/react`) | MIT | 33.6 KB for `animate` alone | a plain HTML prototype: GSAP or CSS |
| a 3D model or space | three.js r187; in React: React Three Fiber 9, drei 10, postprocessing | MIT | 134.3 KB for a renderer and one plane | a still or a video says the same |
| a 2D shader or light WebGL | OGL 1.0 | Unlicense | 13.8 KB | loaders, PBR materials, a big scene: three.js |
| WebGL planes that follow DOM images | Curtains.js 8.1 | MIT | 22.5 KB | no DOM image is involved: OGL |
| designer-made interactive vector animation | Rive (`@rive-app/canvas` 2.57, `@rive-app/react-canvas` 4.42) | MIT runtime | 156 KB script and 969 KB WebAssembly, then the `.riv` | nobody will make the `.riv` |
| a 3D scene designed visually in Spline | `@splinetool/runtime` 2.0, `@splinetool/react-spline` 4.2 | no licence field in the package | 37 KB entry, then chunks and WebAssembly per scene feature | the scene is the LCP, or you need control of each frame |
| text split into lines, words, characters | GSAP SplitText, or SplitType 0.3 | GSAP licence / ISC | SplitType 4.7 KB | sentences animated letter by letter |
| transitions between pages of a multi-page site | Taxi 2.0 or Barba 2.10; or native view transitions | BSD-3-Clause / MIT | 6.4 KB / 11.2 KB | a React app: its router and Motion |
| 2D physics on DOM or canvas | Matter.js 0.20 | MIT | 28.5 KB | 3D or many bodies: Rapier |
| 3D physics, or many bodies | Rapier 0.21 (WebAssembly); `@react-three/rapier` 2.2 | Apache-2.0 | a WebAssembly module | three bodies bouncing: a spring or Matter |
| drag, pinch, wheel with velocity | `@use-gesture/react` and `vanilla` 10.3 | MIT | 8.5 KB | a simple drag in Motion: its `drag` prop |
| one frame loop for every library | Tempus 1.0 | MIT | 2.1 KB | one library with its own ticker |
| sound | Howler.js 2.2 (playback, sprites); Tone.js 15 (synthesis) | MIT | Howler 10.3 KB | sound that plays without being asked |
</catalogue>

<gsap>
**What it is for.** Choreography on one timeline: sequences, scroll-scrubbed scenes (ScrollTrigger), split text, custom curves (CustomEase), layout changes (Flip). Every plugin, SplitText included, is in the public npm package (checked in 3.15.1).

**The licence is not MIT.** Webflow's standard licence makes GSAP free, and states: "Commercial usage is covered under the standard license." It forbids "Prohibited Uses": GSAP inside tools that let people build visual animations or sites in competition with Webflow. A website, an app or a portfolio is a permitted use. A visual builder product is a question for the person and for Webflow.

**With Lenis**, so ScrollTrigger and the eased scroll share one clock. Verified with no errors in the prototype import map above:

```js
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!still) {
  const lenis = new Lenis({ autoRaf: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));   // GSAP time is in seconds, Lenis wants milliseconds
  gsap.ticker.lagSmoothing(0);
}
```

Nested scroll areas (a modal, a long menu) keep native scrolling with `data-lenis-prevent`. Under reduced motion, Lenis is not created: the native scroll is the reduced version.

**SplitText's accessibility.** With its default `aria: "auto"`, SplitText puts the sentence in `aria-label` on the split element and hides the pieces from assistive technology (both in its source). Split headings. WAI-ARIA 1.2 lists `generic` and `paragraph` among the "Roles which cannot be named", so an `aria-label` on a `div`, `span` or `p` is not allowed: for those, keep a visually hidden copy of the sentence and hide the split pieces.
</gsap>

<motion>
Motion for React, imported from `motion/react` (the package `framer-motion` 15 is the same library). Use it for components that enter, leave and change layout. Both snippets type-check with TypeScript 7 and React 19.

```tsx
import type { ReactNode } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';

export function Reveal({ open, children }: { open: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="panel"
          initial={{ opacity: 0, y: reduce ? 0 : 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduce ? 0 : -8 }}
          transition={{ type: 'spring', duration: 0.35, bounce: 0 }}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drift({ src, alt }: { src: string; alt: string }) {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  return <motion.img src={src} alt={alt} style={{ y }} />;
}
```

GSAP and Motion can live in one project: Motion for component states, GSAP for the scroll story. Never animate the same property of the same element with both.
</motion>

<three_and_lighter>
The person's rule: **3D means three.js; when performance matters, even with a model, reach for the lighter or more controllable tools.** Each does a different job:

- **OGL** is the lightest real WebGL library: 13.8 KB for a full-screen shader, against 134.3 KB for the same with three.js. Use it for 2D shaders, fields, image effects.
- **Curtains.js** turns DOM images into WebGL planes that follow their layout and scroll. Use it for image distortion on scroll or hover.
- **React Three Fiber with drei** is three.js, so it is not lighter. It gives control: render only on demand, lower the resolution when frames drop, simpler models far away, faster pointer picking.
- **postprocessing** (pmndrs) merges effects into fewer passes than three's own composer. Use it for bloom, grain, vignette and depth of field.

**OGL**, a full-screen shader. Verified in Chromium: the pixel at (48, 16) read back as `[193, 66, 128, 255]`, which is the shader's colour at that point, under WebGL2.

```js
import { Renderer, Program, Mesh, Triangle } from 'ogl';
const renderer = new Renderer({ canvas: document.querySelector('canvas'), dpr: Math.min(1.5, devicePixelRatio) });
const gl = renderer.gl;
const program = new Program(gl, {
  vertex: /* glsl */ `attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position, 0., 1.); }`,
  fragment: /* glsl */ `precision highp float; uniform float uTime; varying vec2 vUv;
    void main() { gl_FragColor = vec4(vUv, .5 + .5 * sin(uTime), 1.); }`,
  uniforms: { uTime: { value: 0 } },
});
const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });   // one triangle covers the screen
renderer.render({ scene: mesh });
```

**Curtains.js**, a DOM image as a WebGL plane. Verified in Chromium: the plane became ready and a pixel inside it read back as the image's own colour, `(255, 136, 0)`.

```html
<div class="plane"><img src="kiln.jpg" alt="The wood kiln at night" crossorigin></div>
<div id="canvas" aria-hidden="true"></div>
```

```js
import { Curtains, Plane } from 'curtainsjs';
const vertexShader = /* glsl */ `precision mediump float;
  attribute vec3 aVertexPosition; attribute vec2 aTextureCoord;
  uniform mat4 uMVMatrix; uniform mat4 uPMatrix; uniform mat4 uTextureMatrix0;
  varying vec2 vTextureCoord;
  void main() {
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.);
    vTextureCoord = (uTextureMatrix0 * vec4(aTextureCoord, 0., 1.)).xy;
  }`;
const fragmentShader = /* glsl */ `precision mediump float;
  varying vec2 vTextureCoord; uniform sampler2D uSampler0; uniform float uTime;
  void main() { gl_FragColor = texture2D(uSampler0, vTextureCoord); }`;
const curtains = new Curtains({ container: 'canvas', pixelRatio: Math.min(1.5, devicePixelRatio) });
const plane = new Plane(curtains, document.querySelector('.plane'), {
  vertexShader, fragmentShader, uniforms: { time: { name: 'uTime', type: '1f', value: 0 } },
});
plane.onRender(() => { plane.uniforms.time.value++; });
curtains.onError(() => document.documentElement.classList.add('no-webgl'));   // the <img> stays as it is
```

The names are Curtains' conventions: `aVertexPosition`, `aTextureCoord`, `uMVMatrix`, `uPMatrix`, `uTextureMatrix0` and `uSampler0` for the first image. The `<img>` stays in the DOM, so the alt text, the layout and the no-WebGL fallback come for free.

**React Three Fiber with control.** Type-checks with R3F 9.8, drei 10.7 and postprocessing 3.2:

```tsx
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, AdaptiveDpr, Detailed, Bvh, Preload, useGLTF } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';

function Cup() {
  const { scene } = useGLTF('/cup.glb');          // compressed with glTF Transform (island/07-3d.md)
  return <primitive object={scene} />;
}

// render only when something changes, lower the resolution when frames drop, simpler cups far away
export function Showroom() {
  const [dpr, setDpr] = useState(1.5);
  return (
    <Canvas frameloop="demand" dpr={dpr} camera={{ position: [0, 1, 4], fov: 35 }}>
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(1.5)} />
      <AdaptiveDpr pixelated />
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 4, 3]} intensity={1.5} />
      <Bvh firstHitOnly>
        <Detailed distances={[0, 8, 16]}>
          <Cup />
          <mesh><cylinderGeometry args={[0.5, 0.4, 1, 24]} /><meshStandardMaterial color="#c8743a" /></mesh>
          <mesh><cylinderGeometry args={[0.5, 0.4, 1, 8]} /><meshStandardMaterial color="#c8743a" /></mesh>
        </Detailed>
      </Bvh>
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.9} intensity={0.5} />
        <Vignette darkness={0.5} />
      </EffectComposer>
      <Preload all />
    </Canvas>
  );
}
useGLTF.preload('/cup.glb');
```

Stage 13b and `island/07-3d.md` hold the budget: the poster frame first, the scene after the content, a still for reduced motion and for no WebGL.
</three_and_lighter>

<rive_and_spline>
Both are design tools with runtimes. The person, or their designer, makes the file; you load it. Ask for the file before you propose either.

**Rive** is interactive vector animation driven by state machines: a mascot that follows the cursor, a button with a real character, an animated illustration that reacts. The runtime costs about 1.1 MB compressed before the `.riv` (156 KB script and 969 KB WebAssembly), so it pays for itself when animation is the product's voice, not for one icon. A lite build exists (`@rive-app/canvas-lite`, about half the package size); check in Rive's documentation which features it leaves out before you choose it. Type-checks with `@rive-app/react-canvas` 4.42:

```tsx
import { useRive, useStateMachineInput } from '@rive-app/react-canvas';

// the file's state machine "Button" has a trigger input named "pressed"
export function LikeButton() {
  const { rive, RiveComponent } = useRive({ src: '/like.riv', stateMachines: 'Button', autoplay: true });
  const pressed = useStateMachineInput(rive, 'Button', 'pressed');
  return (
    <button type="button" aria-label="Like" onClick={() => pressed?.fire()} style={{ inlineSize: 48, blockSize: 48 }}>
      <RiveComponent aria-hidden="true" />
    </button>
  );
}
```

The button is a real `<button>` with a name; the canvas inside it is decoration. Rive draws, HTML does the job.

**Spline** is a 3D scene designed visually: a designer builds it in the Spline editor and exports a `.splinecode` URL. The runtime's entry is 37 KB compressed, then it loads chunks and WebAssembly modules for the features the scene uses (physics, text, particles), so measure what a scene downloads in the network panel. Type-checks with `@splinetool/react-spline` 4.2:

```tsx
import { lazy, Suspense } from 'react';
import type { Application } from '@splinetool/runtime';
const Spline = lazy(() => import('@splinetool/react-spline'));

// the poster is the content until the scene arrives
export function Scene() {
  return (
    <Suspense fallback={<img src="/scene-poster.webp" alt="" width={1200} height={800} />}>
      <Spline
        scene="https://prod.spline.design/your-scene-id/scene.splinecode"
        htmlContentMode="sandbox"
        renderOnDemand
        onLoad={(app: Application) => app.setZoom(1)}
      />
    </Suspense>
  );
}
```

`htmlContentMode="sandbox"` runs the scene's own HTML in an isolated frame. The component's documentation says the default, `inline`, is "Only safe when this page's author is also the scene's author". Spline or three.js? Spline when a designer will keep editing the scene visually; three.js when you need control of every frame, the smallest download, or a scene driven by scroll.
</rive_and_spline>

<text_splitting>
**GSAP SplitText** when GSAP is already in the project: it handles accessibility (`aria: "auto"`), masks (`mask: "lines"`), re-splitting when fonts load or the width changes (`autoSplit` with `onSplit`).

**SplitType** when GSAP is not wanted. Verified in Chromium: it split a heading into 2 lines, 7 words and 24 characters, and `revert()` restored the text. It added **no** ARIA attributes, so do it yourself:

```js
import SplitType from 'split-type';
const title = document.querySelector('h1.title');
title.setAttribute('aria-label', title.textContent.trim());        // one name for the whole sentence
const split = new SplitType(title, { types: 'lines, words' });
split.words.forEach((w) => w.setAttribute('aria-hidden', 'true'));  // the pieces are not read one by one
addEventListener('resize', () => split.split());                    // lines change with the width
```

How the pieces should move is stage 13c.
</text_splitting>

<page_transitions>
For a multi-page site made of real HTML pages (a portfolio, a studio site), a transition keeps the feeling of one film between pages. Both libraries were verified in Chromium: the click on a link replaced the content, the address changed to the second page, and there was no full reload.

**Taxi** (`@unseenco/taxi`, which calls itself the spiritual successor to Highway.js) is the smaller one, 6.4 KB:

```html
<main data-taxi><article data-taxi-view> … </article></main>
```

```js
import { Core, Renderer, Transition } from '@unseenco/taxi';
import gsap from 'gsap';
class Fade extends Transition {
  onLeave({ from, done }) { gsap.to(from, { opacity: 0, duration: 0.25, onComplete: done }); }
  onEnter({ to, done })   { gsap.from(to, { opacity: 0, duration: 0.25, onComplete: done }); }
}
const taxi = new Core({ renderers: { default: Renderer }, transitions: { default: Fade } });
taxi.on('NAVIGATE_END', () => { /* re-create this page's animations; move focus to its h1 */ });
```

**Barba** (`@barba/core`, 11.2 KB) is older, with a larger ecosystem (prefetch, router, hooks), and works the same way: `data-barba="wrapper"`, `data-barba="container"` with a `data-barba-namespace`, and `barba.init({ transitions: [{ leave, enter }] })` where each hook returns a promise or a tween.

Both: after every navigation, update the title, move focus to the new `h1`, and send the analytics page view. A transition longer than about 600 ms between pages taxes every visit. Native cross-document view transitions (`@view-transition { navigation: auto; }`) need no library, but are still progressive (stage 14).
</page_transitions>

<physics>
**Matter.js** for 2D bodies with weight: tags that fall and pile up, a letter that can be thrown. The DOM element follows the body, so it stays text. Verified in Chromium: a pill-shaped tag fell, came to rest on the floor at exactly the expected position (y 680), and rolled.

```js
const { Engine, Bodies, Composite, Body } = Matter;
const engine = Engine.create();
const el = document.querySelector('.tag'), w = el.offsetWidth, h = el.offsetHeight;
const floor = Bodies.rectangle(innerWidth / 2, innerHeight + 30, innerWidth, 60, { isStatic: true });
const tag = Bodies.rectangle(innerWidth / 2, 60, w, h, { chamfer: { radius: h / 2 }, restitution: 0.25 });
Body.setAngularVelocity(tag, 0.05);
Composite.add(engine.world, [floor, tag]);
let last = performance.now();
(function frame(now) {
  Engine.update(engine, Math.min(32, now - last)); last = now;     // never step more than 32 ms
  el.style.transform = `translate(${tag.position.x - w / 2}px, ${tag.position.y - h / 2}px) rotate(${tag.angle}rad)`;
  requestAnimationFrame(frame);
})(last);
```

**Rapier** for 3D, or for many bodies: it is compiled to WebAssembly. The `-compat` packages carry the WebAssembly inside the JavaScript, so they need no bundler setup. Verified in Node: a ball of radius 0.5 dropped from 5 m rested with its centre at y = 0.600 after four simulated seconds: the floor's top (0.1) plus the radius.

```js
import RAPIER from '@dimforge/rapier2d-compat';
await RAPIER.init();
const world = new RAPIER.World({ x: 0, y: -9.81 });
world.createCollider(RAPIER.ColliderDesc.cuboid(10, 0.1));            // the floor, its top at y = 0.1
const ball = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(0, 5));
world.createCollider(RAPIER.ColliderDesc.ball(0.5).setRestitution(0.2), ball);
world.step();                                                         // once per frame
```

In React Three Fiber, `@react-three/rapier` wraps it: `<Physics>`, `<RigidBody>`, `<CuboidCollider>` (type-checked with 2.2).

Physics is a toy unless it means something. A pile of the studio's real skills that the visitor can knock over says "we play"; the same pile on a law firm's site says nothing true. Reduced motion: the bodies start at rest.
</physics>

<gestures>
`@use-gesture` reads the hand: drag, pinch, wheel, scroll and hover, with offset, movement and velocity. It does not animate. Pair it with Motion, GSAP or springs.

**In React, give it a target** instead of spreading `bind()` on a Motion component: their event types clash in TypeScript. Type-checks with `@use-gesture/react` 10.3 and Motion 15:

```tsx
import { useRef, type ReactNode } from 'react';
import { useGesture } from '@use-gesture/react';
import { motion, useMotionValue, animate } from 'motion/react';

// pinch to scale, drag to move, release to spring home
export function Specimen({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0), scale = useMotionValue(1);
  useGesture(
    {
      onDrag: ({ offset: [ox, oy], last }) => {
        if (last) { animate(x, 0, { type: 'spring', bounce: 0.2 }); animate(y, 0, { type: 'spring', bounce: 0.2 }); return; }
        x.set(ox); y.set(oy);
      },
      onPinch: ({ offset: [s] }) => scale.set(s),
    },
    { target: ref, drag: { from: () => [x.get(), y.get()] }, pinch: { scaleBounds: { min: 0.75, max: 3 } } },
  );
  return <motion.div ref={ref} style={{ x, y, scale, touchAction: 'none' }}>{children}</motion.div>;
}
```

**In a prototype without a bundler**, `@use-gesture/vanilla` reads `process.env`, which browsers do not have. Verified: it threw "process is not defined" until this line ran before the module; then a drag produced 12 events and the card followed the pointer.

```html
<script>window.process = { env: { NODE_ENV: 'production' } };</script>
```

Every drag needs a single-pointer or keyboard alternative (stage 14).
</gestures>

<one_loop>
**Tempus** (darkroom.engineering) runs every per-frame task in one `requestAnimationFrame`, in a fixed order, each at its own frame rate. Use it when GSAP, Lenis, a WebGL render and your own code all tick, and the order or the budget matters. Verified in Chromium: on the first frame the scroll ran before the render as ordered; a task capped at 30 fps ran 29 times while an uncapped one ran 61; GSAP moved a box 200 px on Tempus' clock; Lenis scrolled to 600.

```js
import Tempus from 'tempus';
import gsap from 'gsap';
import Lenis from 'lenis';

const lenis = new Lenis({ autoRaf: false });
Tempus.add(({ time }) => lenis.raf(time), { order: -1 });             // 1. scroll
gsap.ticker.remove(gsap.updateRoot);                                  // GSAP stops its own loop
Tempus.add(({ time }) => gsap.updateRoot(time / 1000));               // 2. animation
Tempus.add(() => renderer.render(scene, camera), { order: 1, fps: 30 });   // 3. your three.js frame, at 30 fps
```

`Tempus.add` returns a function that removes the task.
</one_loop>

<sound>
**Howler.js** plays recorded sound: sprites, volume, fades, and Web Audio with an HTML5 fallback. Verified in Chromium with the toggle below: silent at load; the first press set `aria-pressed` to true, unmuted and played the sound through Web Audio; the second press muted it again. **Tone.js** synthesises sound in code: a drone, a chord that follows the scroll.

```js
import { Howl, Howler } from 'howler';
const crackle = new Howl({ src: ['/crackle.webm', '/crackle.mp3'], volume: 0.6 });
document.querySelector('.sound-toggle').addEventListener('click', (e) => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true';
  e.currentTarget.setAttribute('aria-pressed', String(on));
  Howler.mute(!on);
  if (on && !crackle.playing()) crackle.play();
});
Howler.mute(true);                                                    // silent until the visitor asks
```

Sound starts muted, behind a visible toggle, and is never required to understand the page.
</sound>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| The proposal is a scroll story | "GSAP, Lenis, three, Rive, Spline, Matter: the full award kit." | "The story needs a timeline and an eased scroll: GSAP and Lenis. The 3D was cut in the proposal, so no three. I propose two, with reasons." |
| A settings page | "Add Lenis, it feels premium." | "People work here. Native scroll is the requirement. No library." |
| The person asks for Spline | "Spline is heavy, I'll refuse." | "They asked for it. I say in one line that the scene must not be the first content, then I lazy-load it behind a poster." |
| A full-screen gradient shader | "three.js, it is the standard." | "One full-screen shader: OGL, about a tenth of the weight." |
| A headline animation | "SplitType, letters fly in one by one." | "SplitText by lines, with a mask, so it reads while it moves (stage 13c). The accessible name is there." |
| Library versions | "I remember GSAP's API." | "I check the installed version's types or docs before I write against it." |
| The person said no to a library | "I'll add it anyway, it is small." | "No is an answer. CSS scroll-driven animations or the native API instead, and I say what changes." |
</thinking>

<examples>
<example verdict="reject">
Asked for a landing page for a dental clinic, the agent installs GSAP, ScrollTrigger, Lenis, three.js, drei, Matter.js and Howler, adds a 3D tooth that follows the cursor, makes the services fall with physics, and plays a click on every hover. Nobody was asked.

The wrong reasoning: libraries as a show of skill. None of them meets a requirement of a clinic page (trust, clarity, booking), the bundle passed 300 KB compressed before the first photograph, and the person learned about the stack from the invoice.
</example>

<example verdict="ship">
For the night bakery's scroll film (`island/ISLAND.md`), after the storyboard was approved: "Based on your proposal I would use GSAP with ScrollTrigger for the shots, Lenis for the eased scroll, and Howler for the crackle at the peak, off by default. About 70 KB compressed, loaded after the first frame. No 3D: the photographs do it better. Can I continue with them?" The person said yes to all three. The reduced-motion version uses none of them.
</example>
</examples>

<gate>List every library with its version, licence, compressed weight, the requirement it meets, and the person's yes. For each one, say what the page does without it (the reduced-motion, no-WebGL or no-JavaScript version). Name any library you considered and did not propose, and why.</gate>
