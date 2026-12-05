# 06 · Weight

<task>Give the interface weight: the feeling that every element is exactly where it must be, that nothing could be moved, that the page has mass and silence. Get it by subtraction, scale and consequence, never by volume.</task>

<context>
People call a site "heavy" in the good sense when it feels inevitable: like a carved object, a poster you cannot improve, a film frame. Agents try to produce that feeling by turning everything up: bigger type, more effects, darker backgrounds, more motion. That produces noise, which feels cheap.

Vignelli drew the line exactly: "Visual strength is an expression of intellectual elegance and should never be confused with just visual impact - which, most of the time, is just an expression of visual vulgarity and obtrusiveness." In his own words, quoted as written: "Some people who talk loud and tend to scream trying to persuade you, love to increase the size and weight of type to make the message louder. That is exactly what I consider intellectual vulgarity". And the cure: "In a world where everybody screams, silence is noticeable. White space provides the silence."
</context>

<sources_of_weight>
| Source | What it does | How |
|---|---|---|
| **Scale contrast** | One thing is enormous because everything else is small. The ratio creates weight, not the size. | One display size, then a jump down to text. Vignelli's office: "Our first rule is to stick to one or two type sizes at the most." |
| **Silence** | Empty space makes the remaining element feel deliberate and expensive. | Fewer elements per frame. "It is really the white that makes the black sing." (Vignelli) |
| **Tension at the edges** | Elements near the frame's edge feel charged; centred and padded feels calm. | Vignelli: "Tight margins establish a tension between text, images and the edges of the page. Wider margins deflate the tension and bring about a certain level of serenity to the page." Choose which you need, per shot. |
| **Alignment** | Things that share an edge feel bolted together. | One grid, few axes. Every exception is a decision you can explain. Müller-Brockmann: "The grid system is an aid, not a guarantee." |
| **Mass in motion** | Heavy things accelerate slowly and settle without bounce; light things flutter. | Long ease-out, no overshoot for heavy elements; inertia on the camera (a dolly, not a drone). |
| **Consequence** | Weight is felt when an action changes the world. | A click that changes the light of the whole page weighs more than a button that bounces. |
| **Material** | One material, rendered consistently, reads as an object. | Light, paper, glass, metal, ink: one per world (stage 08). |
| **Sound** | Low frequencies and silence are felt as mass. | A soft low drone that opens at the peak; no click sounds on every hover. |
| **Stillness** | The still frame is the heaviest. | Most of the time, nothing moves. Motion arrives as an event. |
</sources_of_weight>

<type_with_weight>
- **One family.** The winners measured in `01-judges.md` use one family each (Lusion: one family at one weight; Cuberto: one family at 400 and 500). Weight comes from the scale, not from a mix of fonts.
- **Display sizes tight, text sizes loose.** At 120px and above, line height near .86 to .95 and negative tracking; at 18px, line height near 1.5 and no tracking (stage 06).
- **Light weights at huge sizes, regular at small sizes.** A thin weight at 200px has the elegance of a hairline, a thin weight at 14px disappears. A variable family lets one line run from 250 at display size to 400 in the text below it.
- **Fewer, larger, longer-lived.** A line that stays on screen for a whole shot weighs more than five lines that rotate.
</type_with_weight>

<subtraction>
Weight is what is left. Run this before every review:

1. List every element of the frame (the inventory from `mind/editor.md`).
2. For each, ask what the frame loses without it. If the answer is "a bit of decoration", remove it.
3. Remove one more thing than feels comfortable. Look again. Put it back only if the frame now fails.
4. Reduce the sizes to two. Reduce the colours to the world's palette plus one accent at most.
5. Make the most important element larger and the second one smaller. Distance between them is weight.

Rams, principle ten: "Good design is as little design as possible." Vignelli: "Design without discipline is anarchy".
</subtraction>

<code>
The same hero, loud and heavy. The loud one is what agents write when asked for "impactful".

```html
<!-- loud: everything raised, nothing weighs -->
<section class="hero">
  <span class="badge"><!-- a sparkle emoji --> New</span>
  <h1 class="gradient-text">The Future of Artisan Bread Is Here</h1>
  <p class="lead">Experience revolutionary handcrafted baking with passion in every bite.</p>
  <div class="actions"><a class="btn glow">Order Now</a><a class="btn ghost">Watch Our Story <!-- a play-triangle character --></a></div>
  <div class="stats"><b>10K+</b> customers <b>4.9</b> <!-- a star character --> rating <b>50+</b> recipes</div>
</section>
```

```html
<!-- heavy: two sizes, one promise, the photograph does the rest (Small Hours, ISLAND.md) -->
<section class="line first">
  <h1>We start at one.</h1>
  <p class="lede">Small Hours bakes through the night on Tanner Street and sells until the shelf is empty.</p>
</section>
```

```css
h1 { font-size: clamp(4rem, 1.6rem + 11vw, 13rem); font-weight: 250; line-height: .88; letter-spacing: -.045em; text-wrap: balance; }
.lede { margin-block-start: 1.5rem; max-inline-size: 32ch; font-size: clamp(1.0625rem, .95rem + .45vw, 1.3rem); color: var(--ink-2); text-wrap: pretty; }
```

The loud version has nine elements and five sizes and says nothing a stranger can check. The heavy one has two elements, two sizes and one promise, and the photograph behind it (one lit window in a dark street) is the rest of the composition.
</code>

<examples>
<example verdict="reject">
To make a portfolio "feel premium", the agent sets every heading in 900 weight uppercase with a gradient, adds a glow to every button, a marquee of skills and a counter of years of experience.

The wrong reasoning: weight as volume. Everything is raised, so nothing stands out (NN/g: "If everything is contrasted, then nothing stands out"). Vignelli would call it screaming.
</example>

<example verdict="ship">
A portfolio home with one sentence at 9vw in a light weight, the name in the corner at text size, one image that fills the right two thirds and bleeds off the edge, and nothing else. It feels expensive because so little was allowed in, and the image's tension with the edge does the shouting.
</example>
</examples>

<gate>Count the type sizes and colours of your key frame. Name what you removed to get there. Point at the element that carries the weight, and at the empty space that makes it possible.</gate>
