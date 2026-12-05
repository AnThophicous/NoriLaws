# 07b · Hierarchy and the main style

<task>Make the order of importance visible at a glance, then choose the main style of the product on purpose: know its rules, its masters, and how it fails. Every later decision (type, colour, corners, motion) obeys both.</task>

<context>
Agents fail hierarchy in two opposite ways. They flatten it: every element the same size and weight, so the page reads as a list. Or they inflate it: every element bold, coloured and badged, so the page screams. Both come from the same mistake, deciding each element alone instead of deciding the order of all of them first.

They fail style the same way they fail branding: they wear one as a costume. Brutalism for a bank because it looks "designed", glass on every surface because it looks "modern", square corners on a calm app because rounded looks "AI". A style is a vocabulary with rules. It is chosen from the proposal (stage 02), not from a gallery.

Stage 07 holds the grid and the space. This stage decides what is first, second and third, and in which language everything speaks.
</context>

<what_the_masters_say>
- **Nielsen Norman Group** (Kelley Gordon, *Visual Hierarchy in UX*, 2021) defines hierarchy as organising elements "so that the eye is guided to consume each design element in the order of intended importance", and: "A clear visual hierarchy guides the eye to the most important elements on the page." The warning: "If everything is contrasted, then nothing stands out." Their working limits, as guidelines rather than measured laws: no more than three type sizes, no more than two large elements, no more than three contrast variations in a complex design, two primary and two secondary colours in a simple one, and never colour alone.
- **Massimo Vignelli**, *The Vignelli Canon*: "Our first rule is to stick to one or two type sizes at the most." "Bad layouts have no space left for breathing - every little space covered by a cacophony of type-sizes, images, and screaming titles." "There are infinite kinds of grids, but just one - the most appropriate - for any problem."
- **Josef Müller-Brockmann**, *Grid Systems in Graphic Design* (1981): "The grid system is an aid, not a guarantee." (Quoted from secondary sources.)
- **Robert Bringhurst**, *The Elements of Typographic Style*: "Typography exists to honor content."
- **Dieter Rams**, principle ten: "Good design is as little design as possible."
</what_the_masters_say>

<method>
1. **Rank before you style.** Write the list: rank 1 (what must be seen even by someone who reads nothing else), rank 2 (what they need to decide), rank 3 (what they need to act), and "the rest". Usually rank 1 has one element. Never more than two.
2. **Give rank 1 at least twice the visual mass of rank 2.** Mass is size, then weight, then contrast, then isolation, and colour last.
3. **Quiet the rest before you raise anything.** Emphasis is mostly the silence around it. Lower the weight and contrast of secondary text before you make the headline bigger.
4. **Group by meaning.** Things that are read together sit together: the date with the venue, the price with the button. Space between groups larger than space inside them (stage 07).
5. **One action per view is primary.** The others are quieter (Apple: "Keep the number of prominent buttons to one or two per view." and "Use style — not size — to visually distinguish the preferred choice.").
6. **Test without reading.** The squint test: blur the screenshot (or step back) and say what survives, in which order. Then the grey test: desaturate it. If the order changes, colour was doing the hierarchy's job.
7. **Semantics are separate from looks.** An `h2` may be small. The rank decides the size, the document outline decides the tag.
</method>

<tools>
| Tool | Strength | Cost when overused |
|---|---|---|
| Size | the strongest single signal | many sizes = no system; NN/g: three at most |
| Weight | separates without moving layout | bold everywhere = nothing bold |
| Contrast (lightness) | quiet secondary text without new colours | below 4.5:1 for small text is unreadable for many |
| Colour | meaning and state | colour as decoration erases its meaning |
| Isolation (space) | the most elegant emphasis | none, if the grid has room |
| Position | top and left are read first in left-to-right languages | fighting the reading order |
| Grouping and containers | shows what belongs to what | boxes inside boxes, cards for everything |
| Imagery | instant attention, emotion | decoration competes with the message |
| Motion (onset) | captures attention once | constant motion becomes noise |
</tools>

<code>
The same content twice, rendered in `examples/html/hierarchy-before-after.html` (same font, same palette, same words where possible).

```html
<!-- reject: twelve things at rank one -->
<article class="before">
  <div class="badges"><span class="badge">🔥 Popular</span><span class="badge">New</span><span class="badge">Limited</span></div>
  <h2>Brahms by Candlelight</h2>
  <p class="sub">The Lindqvist Quartet</p>
  <div class="meta"><span>📅 Fri 14 March</span><span>⏰ 20:00</span><span>📍 Harbour Hall</span></div>
  <p>An unforgettable evening of chamber music in an intimate setting. Don't miss this amazing experience!</p>
  <p class="price">From €18</p>
  <div class="actions"><button class="btn">Buy tickets</button><button class="btn">Learn more</button></div>
</article>
```

Three badges with no information, a coloured title, a bold subtitle, three meta items with emoji as icons, bold body text, a coloured price and two identical buttons: every element asks to be first, all centred, so the eye has nowhere to start.

```html
<!-- ship: one rank 1, one rank 2, the rest grouped -->
<article class="after">
  <div>
    <p class="when">Friday 14 March, 20:00 <span>· Harbour Hall</span></p>
    <h2>Brahms by candlelight</h2>
  </div>
  <p>The Lindqvist Quartet plays the String Quartet in C minor and, with Ana Varela on clarinet, the Clarinet Quintet. Two hundred candles, seventy seats.</p>
  <div class="buy">
    <p class="price"><b>€18</b> · €9 for students</p>
    <button class="btn">Choose seats</button>
  </div>
</article>
```

```css
.after { display: grid; gap: 24px; padding: 32px; }
.after .when { font-size: 15px; font-weight: 600; margin: 0; }
.after .when span { color: var(--ink-2); font-weight: 400; }
.after h2 { font-size: clamp(34px, 4.4vw, 46px); line-height: 1.02; letter-spacing: -.025em; font-weight: 700; margin: 6px 0 0; text-wrap: balance; }
.after p { font-size: 16px; line-height: 1.55; color: var(--ink-2); margin: 0; max-width: 46ch; }
.after .buy { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-top: 20px; border-top: 1px solid var(--line); }
.after .price b { font-size: 20px; font-weight: 600; }
.after .btn { padding: 12px 20px; border-radius: 999px; background: var(--ink); color: #fff; font-weight: 600; }
```

Rank 1 is the title, at about three times the body size. Rank 2 is when and where, grouped on one line above it. The description replaced adjectives with facts and went quiet in colour. Price and action share one row, separated from the story by a rule, because they are read together. One button, with the verb of the task. The badges went: none of them was information. Both versions pass contrast (worst 6.4:1); only the order changed.
</code>

<styles>
"Types of design" are vocabularies. Pick the main one from the proposal and the brand temperament (stage 02), then keep every element inside it (`mind/editor.md`, the styles table).

| Style | Its rules | Right for | Wrong for | It fails when |
|---|---|---|---|---|
| **Soft modern** (the current default) | generous radii, concentric corners, pill controls, tinted neutrals, one gentle accent, soft or no shadows, springs without bounce, much air | most products, apps, tools, consumer brands, calm landings | raw, editorial or brutal brands | it becomes the template: the same purple gradient, the same three cards |
| **Swiss / International Typographic Style** | a visible grid, flush left, one sans, strong scale contrast, flat colour, photography over illustration | institutions, culture, information-dense brands, design-literate audiences | warm consumer products that need softness | the grid is followed but nothing is ranked |
| **Editorial** | typographic hierarchy, columns, real italics, captions, images as features, hairline rules | publications, long reads, culture, premium brands with words to say | dashboards and tools | magazine costume on a page with no text worth reading |
| **Minimalism** | few elements, limited palette, negative space, dramatic type (NN/g found flat surfaces in 96% of 112 minimalist sites, limited palettes in 95%, restricted elements in 87%, negative space in 84%, dramatic type in 75%) | products whose one thing is enough | content that needs to be found | it hides what people need: NN/g: "minimalism for minimalism's sake alone doesn't help users" |
| **Flat, and flat 2.0** | solid colour, no texture; flat 2.0 keeps subtle shadows and contrast so controls still look clickable (NN/g's recommendation) | systems, icons, illustrations | interfaces where nothing looks pressable | buttons look like labels and labels like buttons |
| **Skeuomorphism and material realism** | objects imitate physical materials and light | instruments, games, playful products, tactile brands | dense everyday tools | texture becomes noise, metaphors outlive their meaning |
| **Glass (glassmorphism, Liquid Glass)** | translucent layers with blur over content | a functional layer floating over content: Apple: "Liquid Glass forms a distinct functional layer for controls and navigation elements" | the content itself: Apple: "Don't use Liquid Glass in the content layer." | glass on every card, text over busy backgrounds without enough contrast |
| **Neumorphism** | shapes extruded from the background by paired light and dark shadows | small, playful surfaces | anything that must be read or pressed with confidence | controls disappear: the contrast between a button and its ground is near zero |
| **Brutalism** | raw structure, system or grotesk type, hard edges, visible HTML | brands that are raw on purpose: artists, studios, zines | trust, money, health, care | it becomes **antidesign**, "intentionally creating ugly, disorienting, or complex interfaces" (NN/g). NN/g: keep brutalism "limited to visual design" |
| **Bento** | a grid of tiles of different sizes, each one thing | feature overviews where each tile has a real fact or picture | text-heavy content, anything sequential | tiles exist to fill the grid: icon tiles, adjectives, empty numbers |
| **Expressive brand / maximal** | one big idea, flooded colour, display type at huge scale, one material | landings that must seduce a stranger | the app behind the landing | many ideas at once |
| **Cinematic / immersive** | a world, a camera, sequence, light, sound on request | launches, portfolios, places (OpenMindIsland, `island/ISLAND.md`) | tasks | it becomes a tech demo with no story |
| **Native platform** | the platform's own controls, materials, metrics and corner logic (Apple HIG, Material 3) | desktop and mobile apps (stages 11b, 11c) | brand landings | web ornaments inside a native window |

One main style per product. A secondary style can appear in one room (an editorial article inside a soft modern product), never mixed inside one screen.
</styles>

<choosing>
Think it through in writing, briefly:

> The proposal is a booking site for a chamber music hall in an old harbour building. Temperament: warm, cultured, precise. Content: dates, programmes, people, long notes on the music. Platform: web, mostly phones.
> Candidates: editorial (the notes, the programme, the names deserve typography), soft modern (comfort for booking), Swiss (precision, timetables).
> Editorial fails alone: booking a seat is a task, it needs soft modern controls. Swiss fails the warmth.
> Choice: editorial for the programme pages, soft modern for booking, one family with real italics, corners soft but small (6 to 12px) to keep the precision. The badges and gradients of the template do not belong to either.
</choosing>

<examples>
<example verdict="reject">
A health insurance onboarding in brutalist style: black borders, monospace type, raw HTML buttons, an acid accent.

The wrong reasoning: "brutalism is trending and looks designed". The proposal is trust and calm for anxious people. NN/g's limit is exactly this: the style may change the visuals, never the hierarchy, navigation or clarity. Here it changes all three.
</example>

<example verdict="reject">
A dashboard where every number is in a card, every card has an icon tile, every title is bold 20px, and the primary action is the same size and colour as three secondary ones.

The wrong reasoning: consistency mistaken for hierarchy. Everything repeats, nothing ranks. Rank the numbers by the question the person comes to answer, make the first one big, put the rest in a quiet table.
</example>

<example verdict="ship">
The "after" card above: one rank 1, rank 2 grouped above it, facts instead of adjectives, price and action read together, one button. Same words and same colours as the reject; only the order changed.
</example>
</examples>

<gate>Write the ranks (1, 2, 3, the rest) for your main screen and show the squint test of the render. Name the main style, why the proposal asked for it, and one element you removed because it belonged to another style.</gate>
