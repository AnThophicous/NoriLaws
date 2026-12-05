# 14c · SEO: found, understood, shared

<task>Make the page findable and understandable by search engines, and by people who meet it as a search result or a shared link: the words people search, one clear structure, a fast first screen, and metadata and structured data that tell the truth. A minimalist or cinematic page is still a page someone has to find.</task>

<context>
A landing page nobody finds is a poster in a basement. Search is part of a landing page's job, and the style never cancels the job (`mind/requirements.md`): a minimal page with one beautiful sentence and no searchable words has failed half of its brief.

SEO is not keyword stuffing and not a trick. Google writes that its automated ranking systems "are designed to prioritize helpful, reliable information that's created to benefit people". Most of what makes a landing page rank is what this skill already teaches when it is done right: real words, a clear hierarchy, a fast first screen, honest alt text. This stage adds what nobody sees on the screen: the title, the description, the outline, the structured data, the sharing card, the languages, and how the page is rendered.
</context>

<words>
**Find the words before you write the page.** Ask in the interview (stage 01): "What would a customer type into a search to find you?" Then check the phrase with the person: the service, the place, the problem in their words ("pottery classes Lisbon", "night bakery near me", "sound-proof windows for a flat").

**Title.** What it is, for whom or where, then the brand. Google's guidance: "Make sure every page on your site has a title specified in the `<title>` element." "Write descriptive and concise text for your `<title>` elements." "Avoid repeated or boilerplate text in `<title>` elements." "Brand your titles concisely."

**Description.** One or two sentences that would make a person choose this result: the offer, the place, a concrete detail. Unique per page: "Identical or similar descriptions on every page of a site aren't helpful when individual pages appear in search results." Google may write its own snippet from the page ("Google primarily uses the content on the page to automatically determine the appropriate snippet"), so the first paragraph must also say what this is.

**The h1 says what this is, in searchable words.** A slogan alone ("Built for legends", "We start at one") ranks for nothing. Keep the slogan as the display line and put both in one heading, so the visual hierarchy and the document outline agree:

```html
<h1 class="hero-title">
  <span class="display">Fire your own cup.</span>
  <span class="descriptor">Pottery classes in Lisbon, fired in a wood kiln</span>
</h1>
```

**Keywords are words, not decoration.** A few descriptive terms where a person would expect them: title, h1, first paragraph, a heading or two, image alt text where true. Google: "Avoid keyword stuffing."
</words>

<head>
The head of a landing page. Every line has a job; nothing here is visible on the screen, and all of it must be true. (`.example` is the domain reserved for examples.)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pottery classes in Lisbon, wood-fired · Clay Street</title>
  <meta name="description" content="Evening classes for adults in Graça. Make a cup, then fire it yourself in our wood kiln. Trial class €35, Tuesdays and Thursdays.">
  <link rel="canonical" href="https://claystreet.example/">

  <!-- languages: one URL per language, each listing all of them -->
  <link rel="alternate" hreflang="en" href="https://claystreet.example/">
  <link rel="alternate" hreflang="pt" href="https://claystreet.example/pt/">
  <link rel="alternate" hreflang="x-default" href="https://claystreet.example/">

  <!-- the card people see when the link is shared: the hero as a poster, 1200 x 630 -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="Fire your own cup · Clay Street">
  <meta property="og:description" content="Pottery classes in Lisbon, fired in a wood kiln.">
  <meta property="og:image" content="https://claystreet.example/og.jpg">
  <meta property="og:url" content="https://claystreet.example/">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/display-subset.woff2" as="font" type="font/woff2" crossorigin>

  <!-- structured data: describes what is visible on the page, nothing more -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Clay Street",
    "description": "Pottery classes for adults, fired in a wood kiln.",
    "url": "https://claystreet.example/",
    "image": "https://claystreet.example/og.jpg",
    "address": { "@type": "PostalAddress", "streetAddress": "Rua da Graça 12", "addressLocality": "Lisboa", "postalCode": "1170-000", "addressCountry": "PT" },
    "openingHours": "Tu,Th 18:30-21:30"
  }
  </script>
</head>
```

- **Structured data.** Google: "In general, Google recommends using JSON-LD for structured data if your site's setup allows it". Choose the type that matches the business (`LocalBusiness`, `Organization`, `Product` with `offers`, `Course`, `Event`) and mark up only what the page shows. Invented ratings in structured data are invented ratings (`mind/requirements.md`).
- **Languages.** Google: "Use `hreflang` to tell Google about the variations of your content". It can be declared in the HTML, in HTTP headers or in the sitemap. Set `lang` on `<html>` too: screen readers and hyphenation use it.
- **Sharing card.** Social previews read the HTML; design the image like the hero's poster frame, with the type large enough to read in a feed.
</head>

<structure>
The page's outline is read by machines before anyone reads its words.

- Landmarks: `header`, `nav`, `main`, `footer`. One `h1`, headings in order, never chosen for their size (the rank decides the size, the outline decides the tag: stage 07b).
- Links say where they go ("Course prices", not "Click here"); buttons do things, links go places.
- Content is text, not pictures of text. A headline drawn in a canvas, a shader or an image is invisible to search unless the same words exist in the HTML (the scroll films in `island/` keep every line as HTML for this reason).
- Images: alt text by the decision tree in stage 08b. Google: "When writing alt text, focus on creating useful, information-rich content that uses keywords appropriately" and "Avoid filling `alt` attributes with keywords (also known as keyword stuffing)".
</structure>

<speed>
Speed is part of ranking and part of the first impression. web.dev's thresholds for a good experience, measured at "the 75th percentile of page loads":

| Metric | Good | What usually breaks it on an expressive landing page |
|---|---|---|
| Largest Contentful Paint | "within 2.5 seconds" | a hero video or WebGL scene treated as the first content; a display font blocking the headline |
| Interaction to Next Paint | "200 milliseconds or less" | heavy JavaScript on the main thread at load: a 3D runtime, a physics engine, a big hydration |
| Cumulative Layout Shift | "0.1" or less | images without `width` and `height`, fonts swapping metrics, a cookie bar pushing the page |

Expression survives all three (`mind/requirements.md`): the hero's poster image or headline is the LCP and arrives first; the film, the shader or the scene starts after it; the display font is subset and preloaded; every image and canvas has its space reserved.
</speed>

<rendering>
**A prototype in plain HTML is the friendliest page a crawler can meet:** the words are in the file.

**A React and Vite app renders its content with JavaScript.** Google renders JavaScript, and still writes that "server-side or pre-rendering is still a great idea because it makes your website faster for users and crawlers". Two verified facts decide what to do:

1. React 19 renders `<title>`, `<meta>` and `<link>` written inside a component and moves them into the document head. Verified in Chromium with React 19.3 and Vite 8.4: the title, the description and the canonical link were in the head after the app ran.
2. The HTML file the browser downloads first still contained only the title written in `index.html`. A crawler that does not run JavaScript, and most link-preview robots, see that file only.

So: put the landing page's title, description, canonical link, sharing card and structured data in `index.html` itself, and let React update them per route. For a site of many pages that must rank, render them to HTML at build time (stage 14: Astro, or Next with static output). Routes use real URLs: Google asks you to "use the History API to implement routing between different views of your web app", and "don't use fragments to load different page content."
</rendering>

<checklist>
Run before delivery, and write the result in the delivery report.

- [ ] The title and description are unique, true, and say what this is and where.
- [ ] One `h1`, in searchable words, with the slogan inside it if there is one.
- [ ] `lang` on `<html>`; `hreflang` for every language version.
- [ ] Canonical URL. A sharing card with a 1200 by 630 image, tested in a link preview.
- [ ] JSON-LD that matches the visible content, with no invented data.
- [ ] Every image has width, height and the right alt text; the hero image is not lazy.
- [ ] The words of the first screen are in the HTML before any script runs.
- [ ] LCP, INP and CLS measured on a phone profile (Lighthouse or the browser's performance panel), with the numbers written down.
- [ ] For a multi-page site: `sitemap.xml`, `robots.txt` that does not block CSS or JavaScript, and the sitemap submitted in Search Console.
</checklist>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| The page is minimalist | "Few words is the style, so SEO does not apply." | "Few words, so each must work: the h1 holds the searchable phrase, the description sells the click, the alt texts are true." |
| A cinematic hero in WebGL | "The headline is drawn in the shader, it looks better." | "The words live in the HTML over the scene. Search, screen readers and translation need them." |
| A React SPA | "Google runs JavaScript, so it is fine." | "The landing page's head goes into `index.html`; routes get real URLs; many pages that must rank get rendered at build time." |
| No reviews exist | "Add `aggregateRating` 4.9, it shows stars in results." | "No reviews, no rating markup. Ask the person for real reviews." |
| The person wants to rank for twenty phrases | "Put all twenty in the title and the footer." | "One phrase per page. If twenty phrases matter, they need pages with real content, and that is a scope question for the person." |
</thinking>

<examples>
<example verdict="reject">
`<title>Home</title>`, no description, the h1 "Welcome", the slogan drawn as an SVG, the hero a 9 MB autoplay video as the first content, and a footer with forty city names "for SEO".

The wrong reasoning: SEO as something added at the end. Every element above fails a person before it fails a crawler: the tab says nothing, the first words say nothing, the slogan cannot be read aloud or translated, the video makes the phone wait, and the list of cities is spam.
</example>

<example verdict="ship">
The pottery school landing page (stage 01): title "Pottery classes in Lisbon, wood-fired · Clay Street", the h1 with the display line "Fire your own cup." and the descriptor "Pottery classes in Lisbon, fired in a wood kiln", a description with the price and the days, `LocalBusiness` structured data with the real address and hours, English and Portuguese URLs linked by `hreflang`, the kiln photograph as the sharing card, and the hero still as the LCP, with the firing sequence loading after it; LCP, INP and CLS measured on a phone profile and written in the delivery report.
</example>
</examples>

<gate>Paste the head of the page. Show the h1 and the first paragraph, and the search phrase they answer. Show the structured data and point at the visible content each field comes from. Write LCP, INP and CLS measured on a phone profile. Confirm the words of the first screen are in the HTML before any script runs.</gate>
