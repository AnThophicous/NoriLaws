# A worked run: one request, from the first reply to the delivery

<task>Read this run once, before your first reply. It shows the four things the person sees from you (the first reply, the decision record, the written review of your draft, the delivery) twice each: as agents usually write them, and as this skill expects them. Copy the shape and the level of evidence. Never copy the bicycle workshop.</task>

<context>
Agents skip steps they have never seen done. An instruction such as "interview before any code" is easy to agree with and easy to skip, because nothing shows what a good interview message looks like, how long it is, or how a recommended answer reads. This file is that picture. Each step has a rejected version, written the way agents really write it, and a shipped version, with the reason the difference matters.

The request, in the person's words: "Make me a landing page for my bike repair shop, Raio. Something modern."
</context>

<step n="1" name="The first reply">
<examples>
<example verdict="reject">
Sure! Here is a modern landing page for Raio:

```html
<section class="hero"><span class="badge">Trusted by 2,000+ riders</span>
  <h1>Ride better with <span class="gradient">Raio</span></h1>
  <a class="btn">Book now</a></section>
<section class="features"> three cards, each with a wrench icon in a tinted square </section>
```

Why it is rejected: no file of the skill was read or named; nothing was asked, so every decision is the average of all bike shops; "2,000+ riders" is invented; a pill sits above the headline; three icon cards fill a gap nobody measured. The person now has to undo a page instead of answering eight questions.
</example>
<example verdict="ship">
Read: SKILL.md, Main.md, mind/identity.md, mind/thinking.md, mind/disgust.md, mind/seeing.md, mind/editor.md, mind/requirements.md, mind/worked-run.md. Route: new landing page (stages 01 to 15). Mode: calm. Motion: light, to confirm.

Before I build, nine questions. Each has my recommendation, so "ok" is a full answer.

1. **What should a visitor do?** I recommend one action: book a repair on WhatsApp.
2. **Who arrives, and how?** I recommend: someone whose bike broke this week, on a phone, from a map search.
3. **The one message?** I recommend the promise you can keep, for example "Drop it before nine, ride home at six", if that is true.
4. **What do you already have?** Photos of the workshop, your prices, opening hours, reviews you can show, your address.
5. **Brand:** do you have colours, a typeface, a logo file? If not, I will build the palette from the workshop itself and set the name in plain type until we decide the logo.
6. **References:** any site you like, even from another trade?
7. **Stack:** a plain HTML, CSS and JS prototype (recommended for now), or your framework?
8. **Motion:** still, light (recommended: words and sections appear as you scroll), guided, or cinematic?
9. **Theme:** dark (recommended), unless your brand is light.

Why it ships: the files are named, so a skipped file shows; every question carries a default, so a busy person answers in one word; the facts the page needs (prices, hours, reviews) are asked for instead of invented; motion and theme are choices, not surprises.
</example>
</examples>
</step>

<step n="2" name="The decision record">
The person answered: ok to 1, 2, 7, 8 and 9; the promise is true; they sent four phone photos, a price list and the address; no brand, no logo.

<examples>
<example verdict="reject">
Design: modern, clean and minimal. Hero, features, testimonials, CTA. Colours: blue and white. Font: Inter. Animations: smooth.

Why it is rejected: every line would fit any business, so none of it was decided. "Blue" has no source and no job; "smooth" is not a level of the dial.
</example>
<example verdict="ship">
1. Subject: a two-person repair workshop; the promise is same-day work.
2. Visitor: a broken bike, a phone, a map search; one action: book on WhatsApp.
3. Sentence: "Drop it before nine, ride home at six." (true, confirmed)
4. Direction: the workshop's day as the page's spine: morning drop-off, the bench, evening pick-up.
5. Rejected: a speed theme (lightning, italics), because the promise is reliability, not speed.
6. Type: one grotesk; tabular figures for prices and hours.
7. Colour tokens: ground #111315 (the workshop's dark walls), ink #eeeeea, quiet #9a9e9f, accent #e8b23a (the brass of the bench vice), used only for the booking action and the hour of pick-up.
8. The one memorable thing: the hero is their own photo of the bench, cropped large, with the two hours set in big figures.
9. Intensity: light. Placeholders: reviews (none sent), shown as a labelled empty slot.
10. Logo: the name in type; projection offered later.

Why it ships: each line can be checked against the screen, and two of them (the brass accent, the bench photo) exist only because of this workshop.
</example>
</examples>
</step>

<step n="3" name="The written review of the first draft">
<examples>
<example verdict="reject">
I reviewed the draft. It looks clean, modern and professional, the spacing is consistent and it is fully responsive. Ready to deliver.

Why it is rejected: nothing was measured, nothing was found, nothing changed. A first draft that passes its own review untouched was not reviewed.
</example>
<example verdict="ship">
Rendered at 1440, 390 and 360, and with reduced motion. Compared with `mind/disgust.md`, line by line.

- At 390 the price list's second column wraps under the first and the hours lose their alignment. Fix: one column below 30rem, figures right-aligned.
- The caption under the photo is #66696b, a grey outside the tokens, at 3.37:1 on the ground. Fix: the quiet token #9a9e9f, 6.89:1.
- Tells found: an arrow appended to "Book on WhatsApp" (removed); the word "fast" coloured in the accent for no reason (removed, and the accent now appears in exactly the two places of the record).
- Colour audit: a blue focus ring came from the browser default. Fix: focus ring in the accent, 2 px, offset 3 px.
- Delete first: the "Our values" strip. No requirement asks for it and no visitor came for it. Deleted.
- Logo test: the bench photo and "before nine, after six" exist only for Raio. The three-step strip ("Book, Repair, Ride") would fit any shop. Rewritten with their real steps: "Message us the problem", "Drop it before nine", "Collect it after six".

Why it ships: every finding has a place, a number or a quoted tell, and a change. The reader can check each one on the next render.
</example>
</examples>
</step>

<step n="4" name="The delivery">
<examples>
<example verdict="reject">
Done! The landing page is fully responsive, accessible, SEO-optimised and blazing fast. Let me know if you need anything else.

Why it is rejected: four claims, none run. Nothing says what was not verified or what is still a placeholder.
</example>
<example verdict="ship">
Delivered: `index.html`, `styles.css`, `main.js`, the four photos compressed to WebP.

- Rendered at 1440, 390 and 360, Chromium, light and reduced motion. No console errors, nothing past the right edge.
- Tested by using it: the WhatsApp link opens with the message pre-filled; keyboard order reaches the action second.
- Not verified: Safari and Firefox; real network speed.
- Placeholders: the reviews slot (send two or three you are happy to show); the map is a link, not an embed.
- Weakest thing left: the evening photo is darker than the morning one; a new photo would help more than any fix in code.
- The five answers: files read (listed in my first reply); the answer that changed the design most was the true promise, which became the headline; every colour is a token with one job (record, line 7); first to delete would be the footer's second address line; with the logo covered, the bench photo and the two hours still say Raio.

Why it ships: the person knows exactly what they have, what to check and what to send next.
</example>
</examples>
</step>

<gate>Before your first reply, hold it next to step 1's shipped version: are the files named, does every question carry a recommendation, did you ask for the facts instead of inventing them? Before you deliver, do the same with steps 3 and 4: does every finding of your review have a place, a measure and a change, and does your report say what you did not verify?</gate>
