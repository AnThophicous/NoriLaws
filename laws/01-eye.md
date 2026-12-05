# Laws 1 to 8 · The eye

<context>
Before a visitor reads a word, their eyes have already judged the page, found or missed its main thing, and decided whether it looks like something they know. These eight laws are about that moment: what the eye catches, what it ignores, and what it feels before the mind arrives.
</context>

<law n="1" name="The first glance is a verdict">
<rule>The first screen is judged as a picture before it is read: within about 50 ms, mostly on how complex it looks and how typical it is of its kind. Design the first screen to survive a blink: one clear figure, few elements, a structure people recognise.</rule>

<why>Lindgaard and colleagues showed web pages for 50 ms and for 500 ms and found the ratings agreed: "Thus, visual appeal can be assessed within 50 ms, suggesting that web designers have about 50 ms to make a good first impression." Tuch and colleagues found what that first judgement measures: "Results reveal that VC and PT affect participants' aesthetics ratings within the first 50 ms of exposure" (VC is visual complexity, PT is prototypicality), and "Overall, websites with low VC and high PT were perceived as highly appealing." Meaning arrives as fast: in Potter's experiments people detected a named picture shown for 13 to 80 ms, and "performance was significantly above chance at all durations".</why>

<think>Look at the first screen the way a stranger does: blurred, for a moment. Is there one shape that reads as the subject? How many separate blobs compete? Would someone who knows this kind of site recognise what kind of site it is? If the blink says "busy" or "what is this?", no sentence will rescue it.</think>

| Bad thought | Good thought |
|---|---|
| "They will read the headline and understand." | "They see a picture before they read. Is it one picture, and the right one?" |
| "More elements above the fold show more value." | "Every element raises complexity at first sight. Which three survive the blink?" |

<example>
A squint view to judge the blink, toggled while you work:

```css
html.squint { filter: blur(6px) grayscale(1); }
```

Blurred and grey, the first screen should show one dominant shape, a secondary mass of text, and the action. Four or more shapes of equal weight mean the blink will read noise.
</example>

<source>Lindgaard, Fernandes, Dudek and Brown 2006, Behaviour and Information Technology 25(2). Tuch, Presslaber, Stöcklin, Opwis and Bargas-Avila 2012, International Journal of Human-Computer Studies 70(11). Potter, Wyble, Hagmann and McCourt 2014, Attention, Perception and Psychophysics 76(2).</source>
</law>

<law n="2" name="Familiar structure, new surface">
<rule>Be new in the picture, the words and the one idea. Be typical in structure, navigation and controls. People like the most novel design that still looks like what it is.</rule>

<why>Hekkert and colleagues found that "people prefer novel designs as long as the novelty does not affect typicality," and that "Preferred are products with an optimal combination of both aspects." Nielsen gives the practical side: "Users spend most of their time on other sites. This means that users prefer your site to work the same way as all the other sites they already know." Typicality is also part of the 50 ms verdict (law 1).</why>

<think>First list what every site of this kind has, and where: the logo top left, the navigation at the top, the action in the hero, the contact in the footer, the cart top right. Keep those. Then ask where the surprise can live without breaking them: the hero's picture, the headline, one interaction, the way the page ends. Novelty in the furniture makes people lost; novelty in the picture makes them stay.</think>

| Bad thought | Good thought |
|---|---|
| "To stand out, the menu goes vertical in the middle of the screen." | "The menu stays where hands look for it. The surprise is the photograph: a single flame inside the kiln, and the headline beside it." |
| "Everyone has the logo top left, so I won't." | "The logo top left costs nothing and saves a search. I spend the novelty where it earns attention." |

<example>
The furniture stays typical: a header with the wordmark at the start and four links, the action at the end. Everything new lives in the hero's `figure` and `h1`.

```html
<header class="bar">
  <a class="wordmark" href="/">Clay Street</a>
  <nav aria-label="Main"><a href="#classes">Classes</a> <a href="#kiln">The kiln</a> <a href="#visit">Visit</a> <a class="action" href="#book">Book a trial class</a></nav>
</header>
```
</example>

<source>Hekkert, Snelders and van Wieringen 2003, British Journal of Psychology 94(1). Nielsen 2000, "End of Web Design", Nielsen Norman Group.</source>
</law>

<law n="3" name="One difference is seen at once">
<rule>To make one thing found instantly, make it differ from everything around it in one strong feature (colour, size or shape), and let nothing else share that feature. A thing that differs only by a combination of features has to be searched for.</rule>

<why>Treisman and Gelade's feature-integration theory: simple features such as colour and orientation are registered across the whole field at once, so a target that differs by one feature "pops out" whatever the number of distractors. A target defined by a conjunction of features (red and round, among red squares and blue circles) needs focused attention, item by item, and takes longer the more items there are.</why>

<think>Name the one thing this view must make findable. Choose the single feature reserved for it, usually the accent colour or the only filled shape. Then search the page for anything else that uses that feature: links, icons, badges, a decorative stripe. Each one steals the pop-out.</think>

| Bad thought | Good thought |
|---|---|
| "The accent goes on links, icons, badges and the button, for consistency." | "The accent belongs to the one action. Links are underlined in ink; icons are ink." |
| "The button is distinct: it's a bit bigger, a bit bolder and a bit bluer." | "Three small differences are a conjunction. One strong difference is a pop-out: it is the only filled shape on the screen." |

<example>
```css
:root { --ink: oklch(0.27 0.012 70); --accent: oklch(0.55 0.15 40); }
a { color: var(--ink); text-decoration-thickness: 1px; text-underline-offset: .2em; }
.action { background: var(--accent); color: white; }   /* the only element that uses --accent */
```

A useful audit: search the stylesheet for `--accent`. Every use beyond the one action needs a reason.
</example>

<source>Treisman and Gelade 1980, "A feature-integration theory of attention", Cognitive Psychology 12(1).</source>
</law>

<law n="4" name="Motion that starts calls the eye; motion that loops is ignored">
<rule>Use the start of a motion to call attention once, at the moment it matters. Continuous motion (marquees, floating blobs, pulsing badges, auto-rotating carousels) stops being seen and keeps taxing the eye.</rule>

<why>Abrams and Christ: "Although visual motion may seem salient, motion per se does not automatically attract attention." "We show here, however, that the onset of motion does indeed attract attention." Attention is captured by the change from still to moving, not by moving.</why>

<think>Ask what must be noticed, and when. Put a motion onset there, once, and let it come to rest. Then look at everything that loops: does it carry information (a progress indicator, a live value)? If not, it should be still, because a loop is either ignored or, worse, keeps pulling the eye away from the reading.</think>

| Bad thought | Good thought |
|---|---|
| "The button pulses forever so nobody misses it." | "The button arrives last in the hero's entrance, which is an onset, then rests. If they scroll past, a bar slides in once." |
| "A marquee of client logos adds life." | "A loop is wallpaper after two seconds. If the logos matter, they sit still where proof is needed." |

<example>
```css
@media (prefers-reduced-motion: no-preference) {
  .notice { animation: arrive .45s cubic-bezier(.22, 1, .36, 1) both; }   /* once, then still */
}
@keyframes arrive { from { opacity: 0; translate: 0 .75rem; } }
```
</example>

<source>Abrams and Christ 2003, "Motion onset captures attention", Psychological Science 14(5).</source>
</law>

<law n="5" name="Eyes follow eyes; real pictures are looked at, stock is not">
<rule>Faces pull attention, and the direction a face looks sends the viewer's eyes the same way. Use real people doing the real thing, looking at what matters. Never use stock people: visitors look straight through them.</rule>

<why>Friesen and Kingstone showed that a face's gaze shifts the viewer's attention even when the gaze predicts nothing ("The eyes have it! Reflexive orienting is triggered by nonpredictive gaze"). Nielsen's eye-tracking of photographs: "Users pay close attention to photos and other images that contain relevant information but ignore fluffy pictures", and "users ignore stock photos of generic people".</why>

<think>Is there a face in this view? Where is it looking: at the headline, at the product, or out of the frame, taking the visitor's eyes with it? Is this a real person who belongs to this business (the potter, the founder, the customer who agreed), or a stranger from a stock library? If there is no real person, a real object (the kiln, the bread, the product in use) beats any stock face.</think>

| Bad thought | Good thought |
|---|---|
| "A smiling woman with a laptop makes it feel friendly." | "The potter's hands on the wheel, her eyes on the clay. The visitor looks at the clay too, and the headline sits on the side she faces." |
| "We don't have photos, so stock people for now." | "No photos yet: a layout that does not depend on faces, and a request for real photographs (`mind/requirements.md`)." |

<example>
Crop so the gaze points into the page, toward the words:

```css
.hero img { object-fit: cover; object-position: 30% 40%; }   /* the potter on the left, looking right, toward the h1 */
```
</example>

<source>Friesen and Kingstone 1998, Psychonomic Bulletin and Review 5(3). Nielsen 2010, "Photos as Web Content", Nielsen Norman Group.</source>
</law>

<law n="6" name="What looks like an ad is not seen">
<rule>Never give important content the look of an advertisement: boxed apart from the flow, in a side rail, as a banner-shaped strip, animated, with stock imagery or promotional words. And never dress an ad as content.</rule>

<why>Pernice: "Banner blindness is a long-known web user behavior: it describes people’s tendency to ignore page elements that they perceive (correctly or incorrectly) to be ads." And: "Legitimate content elements that have certain ad-like characteristics are ignored, too."</why>

<think>For each element you want seen, ask whether it resembles something people have trained themselves to skip: a coloured promo box, a full-width strip above the header, a carousel, a sidebar block, a pop-up. If it does, move the information into the flow, where the decision happens, in the same typography as the content.</think>

| Bad thought | Good thought |
|---|---|
| "Free delivery goes in a bright banner above the header so everyone sees it." | "Free delivery is a line under the price, in the text style, where they decide." |
| "A sidebar box with our best class." | "The best class leads the list of classes, as content." |

<example>
```html
<p class="price">€35 for a first evening <span class="note">clay, glaze and firing included</span></p>
```
</example>

<source>Pernice 2018, "Banner Blindness Revisited", Nielsen Norman Group.</source>
</law>

<law n="7" name="Nobody sees what they are not attending to">
<rule>People do not notice objects or changes outside their focus, even large ones. Put feedback where the eye already is: on the pressed button, under the field, at the pointer. Never rely on a change somewhere else on the page being seen.</rule>

<why>Simons and Chabris: "these findings suggest that we perceive and remember only those objects and details that receive focused attention." Rensink, O'Regan and Clark: "Identification of changes becomes extremely difficult, even when changes are large and made repeatedly", and "attention is required to perceive change".</why>

<think>At the moment of each action, ask where the eyes are. After a press, they are on the button. After typing, on the field. So the answer appears there. A toast in a far corner, a cart count changing in the header, an error summary at the top of a long form: each needs a motion that leads the eye there, or it will be missed.</think>

| Bad thought | Good thought |
|---|---|
| "The error message appears at the top of the form." | "The error is under its field, tied to it, and the field's border changes. A summary at the top helps long forms and screen readers." |
| "The cart icon updates its number; they'll see it." | "The button they pressed says 'Added', and the item flies to the cart once, so the eye follows." |

<example>
```html
<label for="email">Email</label>
<input id="email" type="email" aria-invalid="true" aria-describedby="email-error">
<p id="email-error" class="error">Add the @ and the domain, for example ana@example.com</p>
```
</example>

<source>Simons and Chabris 1999, "Gorillas in our midst", Perception 28(9). Rensink, O'Regan and Clark 1997, "To see or not to see", Psychological Science 8(5).</source>
</law>

<law n="8" name="Curves invite, angles alert">
<rule>Contour carries a feeling before it carries a meaning. Curved forms are approached; sharp angles read as tension. Choose by intent: curves for comfort, care and things people touch every day; angles, sparingly, where urgency, energy or an edge is the point.</rule>

<why>Bar and Neta: "We hypothesized that sharp transitions in contour might convey a sense of threat, and therefore trigger a negative bias. Our results were consistent with this hypothesis." The type of contour, sharp angled or curved, "has a critical influence on people's attitude toward that object".</why>

<think>What should the person feel at first contact: safe or charged? A banking app, a clinic, a calm tool: soft, concentric radii. A club night, a sports drop: one hard, angled element where the energy is, with controls still soft enough to touch. Rounded corners are not slop; corners that ignore the brand's feeling are.</think>

| Bad thought | Good thought |
|---|---|
| "Square corners everywhere so it doesn't look AI-made." | "This is a sleep app. People should feel safe. Soft, concentric radii, decided by the brand's feeling, not by fear of a cliché." |
| "Angles look modern, so the clinic's buttons get sharp cuts." | "Sharp cuts signal threat. A clinic needs the opposite." |

<example>
Concentric radii: an inner corner equals the outer one minus the space between them.

```css
.sheet { --r: 24px; --pad: 8px; border-radius: var(--r); padding: var(--pad); }
.sheet > .inner { border-radius: calc(var(--r) - var(--pad)); }
```
</example>

<source>Bar and Neta 2006, "Humans prefer curved visual objects", Psychological Science 17(8).</source>
</law>
