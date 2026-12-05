# 13b · WebGL, shaders and three.js

<task>Use the GPU when a surface, a field of light or an object in space carries the idea, and make it light, robust and silent when it must be.</task>

<context>
A shader is the most expensive way to say something on a web page and the most beautiful when it is the right thing. Agents reach for it to look advanced: a particle globe, a rotating blob, a mesh gradient. The questions in this file decide whether it is earned and then how to build it so a five-year-old laptop and a phone on battery do not pay for your taste.
</context>

<decide>
| The idea needs | Use | Cost |
|---|---|---|
| a field of colour or light, texture, dither, glass | one full-screen fragment shader | low if capped |
| treatment of an image (halftone, refraction, ASCII) | a fragment shader with one texture | low |
| a few object-like shapes (orb, drop, blob) | SDF raymarching in a fragment shader | medium |
| a real model, a space, a camera | three.js or React Three Fiber | high |
| many moving things (particles, instances) | three.js instancing or points | medium to high |
| a recorded motion | a video, not WebGL | download cost only |

Ask first: would a still image, a video or CSS do it? If yes, they win. Most "3D heroes" are a looping video in disguise.
</decide>

<fragment_shaders>
Practices that make a full-screen shader cheap and right. All are implemented in `examples/html/lib/nori-gl.js`, a host of a few kilobytes with no dependency.

- **One triangle**, not two: the vertex shader builds it from `gl_VertexID`.
- **Work in linear light.** Convert sRGB colours and textures to linear, mix, then convert back. Mix colours in OKLab so gradients do not cross grey mud.
- **Dither the output** by half a level (`(hash - .5) / 255`). Banding disappears.
- **Resolution budget.** Draw at 0.5 to 0.75 of `devicePixelRatio` and cap the total pixels (about 1.5 million). A soft field does not need retina pixels; dither and type do.
- **Static by default.** Draw once. Animate only when motion is the point, at 30 fps or less for slow fields.
- **Stop when unseen**: IntersectionObserver, `visibilitychange`, `prefers-reduced-motion`.
- **Measure yourself.** If frames exceed budget, lower resolution; if still slow, freeze on a composed frame. A software renderer froze our live aurora until the host learned this.
- **Survive context loss** (`webglcontextlost`, prevent default, rebuild on restore).
- **A CSS fallback** under the canvas, used only when WebGL is missing, never as a muddy background showing under transparent pixels.
- **`aria-hidden`** on the canvas, and the meaning in text.
- **One context** for many effects: browsers cap contexts. Draw offscreen and copy, or use one canvas behind everything.
- **Precision and branches.** `highp` for positions, avoid large loops, avoid `if` on pixel data where `mix` and `step` do.

```glsl
// the core of a host: everything else is a habit around it
vec3 lin(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }
vec3 srgb(vec3 c){ c = clamp(c,0.,1.); return mix(c*12.92, 1.055*pow(c, vec3(1./2.4))-.055, step(.0031308, c)); }
void main(){ vec2 f = gl_FragCoord.xy; vec4 c = shade(f/uRes, (f-.5*uRes)/uRes.y);
  outColor = vec4(srgb(c.rgb) + (hash(f)-.5)/255., c.a); }
```

**Techniques with their earned uses** (code in the examples): domain warping for liquid (`hero-liquid-lens`), cylinder-lens ribs (`hero-reeded-glass`), rotated AM halftone (`hero-halftone`), posterise then ordered dither with a scroll threshold (`hero-dither`), additive ribbons with strands along the path (`hero-light-ribbons`), curtains with a hard hem and climbing rays (`hero-aurora`), refraction of a sphere over a field (`hero-liquid-lens`).

**Paper Shaders** (`@paper-design/shaders-react`, Apache 2.0 since 0.0.77, pin the exact version: breaking changes ship under 0.0.x) gives many of these as React components: `MeshGradient`, `GrainGradient`, `Dithering`, `ImageDithering`, `HalftoneDots`, `HalftoneCMYK`, `FlutedGlass`, `Water`, `GodRays`, `LiquidMetal`, `PaperTexture` and others. Use `speed={0}` with a `frame` for a still frame, `maxPixelCount` to cap cost.
</fragment_shaders>

<three>
**When**: a model (product, object, character), a space you move through, many instances, real light on real geometry.

**Rules**
1. **Assets first.** Models in glTF/GLB, compressed with Draco or Meshopt, textures in KTX2 (Basis). A 40 MB model is a design error, not an engineering task.
2. **Draw calls.** Merge static meshes, instance repeated ones, share materials. Count calls with `renderer.info`.
3. **Pixel ratio** `Math.min(devicePixelRatio, 1.75)`; lower it while moving, raise it at rest.
4. **Render on demand** when nothing animates (React Three Fiber `frameloop="demand"` and `invalidate()`).
5. **Light** with an environment map (one HDR, small) before adding lamps. Shadows are expensive: bake them, or use contact shadows.
6. **Colour management**: `outputColorSpace = SRGBColorSpace`, a tone mapping (ACES or AgX), textures tagged as sRGB when they are colour.
7. **Post-processing** in one composer pass where possible (`postprocessing` merges effects). Every full-screen pass costs a frame of fill.
8. **Dispose** geometries, materials, textures and render targets you own when the component leaves.
9. **Interaction** through raycasting on simple proxies, not on the detailed mesh.
10. **Fallback**: a poster image of the scene, used for reduced motion, no WebGL, and as the LCP while the scene loads.
11. **Load after content**: the page is readable and interactive before the first frame of 3D.

```tsx
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, useGLTF, ContactShadows } from '@react-three/drei';
import { useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import type { Group } from 'three';

function Vial() {
  const { scene } = useGLTF('/models/vial.glb');                    // Draco or Meshopt compressed
  const ref = useRef<Group>(null);
  const still = useReducedMotion();
  useFrame((state, dt) => { if (!still && ref.current) ref.current.rotation.y += dt * .15; });
  return <primitive ref={ref} object={scene} />;
}
export function VialScene() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, .2, 3.2], fov: 30 }} gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-hidden style={{ background: 'url(/vial-poster.avif) center / cover' }}>
      <Environment files="/hdr/studio-small.hdr" />
      <Vial />
      <ContactShadows position={[0, -.62, 0]} opacity={.45} blur={2.4} far={1.2} />
    </Canvas>
  );
}
useGLTF.preload('/models/vial.glb');
```
</three>

<pointer_and_scroll>
- Pointer into a shader: pass a uniform, smooth it (`p += (target - p) * .08` per frame) and stop the loop when it settles.
- Scroll into a shader: pass progress, not raw pixels, and let it be read in `requestAnimationFrame`, one write per frame.
- Touch has no hover: the effect that lives at the cursor needs a resting composition, or a gentle automatic path that stops after a few seconds.
</pointer_and_scroll>

<examples>
<example verdict="reject">
A three.js particle globe with 40,000 points rotating forever behind a headline, a 6 MB bundle, no poster, 100% GPU on a laptop fan.
Error: the subject was "global". The world did not need to be shown; the customer did.
</example>
<example verdict="ship">
`hero-liquid-lens.html`: one fragment shader, about 0.9 million pixels at most, 30 fps, paused when hidden, frozen when reduced, a CSS ground under it, and the drop only bends what is already there.
</example>
</examples>

<gate>Would a still or a video say the same? Frame time on the slowest device you have? What does reduced motion show? What is the poster? What does it cost to download?</gate>
