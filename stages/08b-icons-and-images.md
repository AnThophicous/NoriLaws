# 08b · Choosing icons and images

<task>Decide, for every slot where a template would put an icon or a picture, whether anything belongs there at all. When something does, choose it from the brand and the content, in one consistent hand, under a licence you can show, described for people who cannot see it, and loaded so it never slows the page.</task>

<context>
Templates have slots: an icon above every feature, a photo beside every paragraph, an avatar beside every quote. Agents fill slots. The result is the most recognisable tell of generated work: a row of tinted icon tiles, a stock team high-fiving around a laptop.

A designer starts from the opposite end. What does the person need to see? Then: what is the simplest thing that shows it? Often a word. Sometimes the client's own photograph. Rarely an icon.

Stage 12 holds the craft of an icon inside a component (characters are not icons, the table of sets, optical alignment). Stage 08 holds the treatment of images (one treatment, crop, text where the picture is calm). This stage is the choosing.
</context>

<icons>
**When an icon, and when not.** Ask in order:

1. **Is there a universal icon?** Very few exist. Nielsen Norman Group (Aurora Harley, 2014) names home, print and the magnifying glass for search among the rare universally recognised ones. Everything else is learned or guessed.
2. **Will it have a visible label?** NN/g's finding: icons need text labels visible at all times, not only on hover. If you cannot afford the label, you probably cannot afford the icon.
3. **The five-second rule.** If it takes you more than five seconds to think of the right icon for something, the icon will not communicate it. Write the word. NN/g's summary of the cost: "Obscure icon = wasted feature".
4. **Does it help someone scan or repeat?** In a tool used every day, icons in a toolbar and a sidebar are learned and save space. In a list of mixed items (file types, statuses), an icon distinguishes faster than a word. On a landing page read once, icons above features are almost always decoration.
5. **Would the thing itself be better?** A product thumbnail instead of a "box" icon, a flag instead of a "globe", the person's avatar instead of a "user" glyph.

**Choosing the set** (the table of sets is in stage 12). The set must look drawn by the hand that drew the type:

- **Stroke weight matches the text weight.** Apple: "In general, match the weights of interface icons and adjacent text." SF Symbols comes in nine weights that match the nine weights of the San Francisco font, and three scales sized relative to the cap height. On the web, a 1.5px stroke sits with regular text at 14 to 16px, 2px with medium or semibold, and the icon follows when the text weight changes.
- **Terminals and corners match.** Round joins with round type (Phosphor with Figtree in the Fold branding, stage 02), square ends with grotesks, thin open strokes with light editorial type.
- **One set per product.** A second set appears only for brand marks (Simple Icons), never redrawn by you.
- **Size by the text.** An icon beside text is about the height of the line (`1lh`) or 1.25em, centred on the text's x-height optically, not mathematically (stage 12).
- **Colour is the text's colour.** `currentColor`. The accent marks state (selected, unread, error), never decoration.
- **States by form, not only colour.** Outline for rest, filled for selected; never colour alone (NN/g: do not rely only on colour).

**Material Symbols** is a variable font with four axes: `FILL` 0 to 1, `wght` 100 to 700 (400 by default), `GRAD` -50 to 200, `opsz` 20 to 48. Use fill for the selected state, match `wght` to the text, and use a slightly negative grade on dark backgrounds, where light strokes look heavier. Verified in Chromium (outline and filled states render):

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200">
<a href="/"><span class="icon" aria-hidden="true">home</span>Home</a>
<a href="/library" aria-current="page"><span class="icon" aria-hidden="true">library_books</span>Library</a>
```

```css
.icon { font-family: 'Material Symbols Rounded'; font-size: 24px; line-height: 1; font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; }
[aria-current="page"] .icon { font-variation-settings: 'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24; }
@media (prefers-color-scheme: dark) { .icon { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' -25, 'opsz' 24; } }
a { display: inline-flex; align-items: center; gap: 8px; }
```

A font of icons downloads every glyph's outlines for the axes you request. For a landing page with four icons, inline SVG is lighter.

**Accessibility.** An icon next to a word is decoration for a screen reader: `aria-hidden="true"`. An icon alone in a button needs a name on the button:

```html
<button type="button"><svg aria-hidden="true" focusable="false" width="20" height="20"><use href="#i-search"/></svg><span>Search</span></button>
<button type="button" aria-label="Close"><svg aria-hidden="true" focusable="false" width="20" height="20"><use href="#i-close"/></svg></button>
```

The hit area stays at least 44 by 44 points on touch (Apple's minimum), even when the glyph is 20.
</icons>

<images>
**Every image has one job.** Name it, or cut the image.

| Job | It shows | Example |
|---|---|---|
| Information | the thing itself: product, place, food, room, result | the actual hall with its candles; the dish as it is served |
| Proof | real work, real customers, real numbers | the restored façade, before and after |
| Emotion | the mood the brand stands for | a still of the hill at dusk |
| Identity | the brand's visual signature, repeated | the same halftone treatment on every picture (Verbena, stage 02) |
| Navigation | thumbnails that help choose | product cards in a shop |

Nielsen's eye-tracking work: people look at pictures that carry information and skip the rest; "users ignore stock photos of generic people".

**Where images come from**, best first:

1. **The client's own photographs.** The real place, people, product, work. Ask for them at the brief. A phone photograph of the real workshop beats a perfect stock image of a generic one.
2. **Commissioned photography or illustration,** with a brief from the branding: the light, the lens, the colour, the subject, the crop.
3. **Your own stand-ins:** renders, procedural subjects (`examples/html/lib/nori-gl.js` draws four: petal, drape, dune, canyon; the concept engine in `engine/` has twenty), shapes and type. Label them as placeholders in the code and in the delivery report.
4. **Licensed stock, read carefully.** The Unsplash licence lets you use images for free, but you may not sell them without significant modification, nor compile them to build a similar or competing service. The Pexels licence also forbids showing identifiable people in a bad light or in an offensive way, selling unaltered copies, implying that people or brands in the picture endorse your product, and using the image as a trademark or logo. Licences change: read the current one and keep a note of where each image came from.
5. **Generated images,** only with the person's agreement, under the tool's terms, never as "real customers" or "our team", never imitating a living artist's style or a real person.

Never take images from search results, other companies' sites or social media.

**Art direction**, one set of rules for every picture:
- **One treatment** (stage 08): the same light, colour grade, lens feel and crop logic across the site.
- **A narrative object** in landscapes and empty rooms: a figure, a lit window, a cup, a hand. It turns a backdrop into a story.
- **People doing the real thing,** looking at the work, not at the camera with a laptop.
- **Crop with courage,** larger than the frame, cut by the edge. A whole object centred with padding is a catalogue.
- **Text only where the picture is calm,** and the picture darkened there, in the picture itself (stage 06 and stage 08).

**Alt text**, by the W3C decision tree, condensed:

| The image | alt |
|---|---|
| Informative | what it shows that matters here: `alt="The hall lit by candles, seventy chairs facing a small stage"` |
| Decorative, or repeated by the text next to it | `alt=""` (empty, not missing) |
| A link or a button | where it goes or what it does: `alt="Harbour Hall, home"` |
| Text in an image | the same text |
| A chart or diagram | a short summary in alt, the data in text or a table nearby |

Never "image of", never the file name, never keywords.

**Loading.** web.dev's target for Largest Contentful Paint is 2.5 seconds, and the image is usually the LCP. "Never lazy-load your LCP image." Give `fetchpriority="high"` to one or two images at most. Everything below the first screen is lazy.

```html
<!-- the hero: served at the size it is shown, modern formats first, space reserved, fetched early -->
<picture>
  <source type="image/avif" srcset="hall-800.avif 800w, hall-1400.avif 1400w, hall-2200.avif 2200w" sizes="(min-width: 900px) 60vw, 100vw">
  <source type="image/webp" srcset="hall-800.webp 800w, hall-1400.webp 1400w, hall-2200.webp 2200w" sizes="(min-width: 900px) 60vw, 100vw">
  <img src="hall-1400.jpg" width="1400" height="933" alt="The hall lit by candles, seventy chairs facing a small stage" fetchpriority="high">
</picture>

<!-- below the fold: lazy, decoded off the main thread -->
<img src="quartet-900.jpg" srcset="quartet-600.jpg 600w, quartet-900.jpg 900w" sizes="(min-width: 900px) 33vw, 100vw"
     width="900" height="1125" alt="The Lindqvist Quartet rehearsing, seen from the balcony" loading="lazy" decoding="async">
```

`width` and `height` reserve the space, so nothing jumps when the image arrives. In dark mode, an illustration may need its own version (`<source media="(prefers-color-scheme: dark)">`); photographs usually do not, but a white-background product shot does.
</images>

<examples>
<example verdict="reject">
A features section for a bookkeeping app: six cards, each with a pastel tile holding a Lucide icon (a lightning bolt for "Fast", a shield for "Secure", a heart for "Loved"), and a hero with a stock photo of three smiling people around a laptop.

The wrong reasoning: filling the template's slots. The icons fail the five-second rule (what is the icon for "bookkeeping that matches your bank automatically"?) and only decorate. The photo is the one NN/g found people ignore. Replace the cards with three sentences that each state a real fact, and the photo with a screenshot of the actual reconciliation screen.
</example>

<example verdict="reject">
A sidebar of fourteen icons without labels, from two different sets (outline and duotone), in five accent colours.

The wrong reasoning: icons as a way to save space. Without labels, the person learns by hovering fourteen times. Two hands and five colours mean three rules, so none. One set, one weight, labels visible, colour only for the selected item.
</example>

<example verdict="ship">
A furniture workshop's site: one photograph per piece, all taken in the same north-facing window light, cropped tight on the joinery, the maker's hands in two of them. No icons on the page except the shop's bag in the bar, with its label. The hero image is served in AVIF with a `fetchpriority="high"`, the rest are lazy. Every alt text says what the picture shows about the wood.
</example>
</examples>

<gate>For every icon on the page: its job, its label, its set and weight. For every image: its job, its source and licence, its alt text, and how it loads. Which slots did you leave empty on purpose?</gate>
