# 02 · Essential or heavy

<task>For every element of a screen, decide whether it is essential (it meets a requirement) or heavy (it takes attention and gives nothing back). What weighs on the interface without serving it goes. What is essential stays, at the right weight. Never cut what the person needs to do their task, and never cut the person's content without asking.</task>

<context>
This is the pragmatic question of `mind/requirements.md`, asked of things already on the screen: **does this meet the requirements?** If it does, it stays and is done well. If it does not, it goes, however good it looks.

The same question guards the other direction. An element you are about to add (a testimonial, a statistic, a logo wall, a badge) must meet a requirement too, and its content must exist. Never invent it, and never add more than the scope without asking the person whether they have it.

Cutting is not the goal. A page with fewer elements that hides the price, the address or the way back is worse, not cleaner. Moran, on minimalism: "Just make sure you aren’t making your users’ primary tasks more difficult by removing or hiding content they need." Minimal means few elements, not little meaning (law 22). Every element pays rent (law 21): rent is paid in a requirement met.
</context>

<the_cut_test>
For each element of the first screen, then each section:

1. **Its job, in one line.** Which requirement, which role (stage 06b), which question of the visitor does it answer? "It looks nice" and "sites have one" are not jobs.
2. **Its weight**, from the weight map (`01-weight.md`). A heavy element with a small job is the first suspect.
3. **Remove it in the render and look.** Does the page still meet every requirement? Does the visitor lose a fact, a proof, a task, a way back?
4. **Decide.**
   - Nothing is lost: it goes.
   - Something is lost: it stays. Then ask whether it weighs the right amount, and whether its words do their job.
   - It is the person's content (a legal line, a partner's logo, a required notice): ask. Never cut it silently.
5. **Write it down**: element, job, verdict, the requirement it met or failed.

Removing it in the render, with Playwright. Use inline `display: none`, not the `hidden` attribute: verified in Chromium, an element whose stylesheet sets `display` (a `.btn` with `display: inline-block`) stays visible with `hidden` set.

```js
// hide every match, take the screenshot, then restore exactly what was there
async function cutAndLook(page, selector, path) {
  const cut = (on) => page.locator(selector).evaluateAll((els, on) => els.forEach((e) => {
    if (on) { e.dataset.was = e.style.display; e.style.display = 'none'; }
    else { e.style.display = e.dataset.was; delete e.dataset.was; }
  }), on);
  await cut(true);
  await page.screenshot({ path });
  await cut(false);
}
```

Verified on `examples/html/text-hierarchy.html`: cutting the eyebrow, the headings and the button of the flat version reflowed it (811 to 779, 669 and 758 pixels tall), and restoring brought it back to 811.
</the_cut_test>

<never_cut>
- **The primary task and what it needs:** the action, the form's labels, the price when the visitor is buying, the opening hours and address when they are visiting, the date when they are attending.
- **The way around:** navigation when the site has pages, the way back from a detail, the search where people search.
- **What makes it usable by everyone:** labels, focus styles, alternative text, captions, enough contrast. Removing them is not minimalism.
- **What the person is required to show:** legal text, consent, a partner's credit. Ask before moving it, never delete it.
- **What search needs** (stage 14c): the words people search with, in the title, the h1 and the first paragraph.
</never_cut>

<usual_suspects>
The same element can be essential on one page and heavy on another. The requirement decides, never the habit.

| Element | Essential when | Heavy when |
|---|---|---|
| **Eyebrow** above a heading | the page has real categories the visitor moves between | it repeats the heading ("FEATURES" over "Features"), or sits on every section in the accent colour |
| **Icon** beside an item | the icon is how the thing is recognised (a file type, a map pin, a payment method) | it decorates a word that already says it |
| **Second button** beside the main one | two real audiences arrive (members sign in, newcomers start) | "Learn more" beside "Get started": two doors to the same room |
| **Row of numbers** | the numbers are real, provable, and they are the argument ("24 degrees", "40 seconds") | invented, rounded up, or about the company instead of the visitor |
| **Logo wall** | the visitor's question is "who else trusts them?" and the logos are real and permitted | full colour above the offer, outweighing it (`01-weight.md`) |
| **Testimonial** | one real quote, with a name, next to the decision it supports | a rotating slider of anonymous praise |
| **Background effect** (shader, particles, gradient) | it carries the brand's one idea (stage 09: what carries the meaning) | it is there because heroes "have one" |
| **Feature blocks** | each states a benefit the visitor asked about, as a heading (stage 06b) | a row of identical boxes, each an icon, two words and a generic line |
| **Badge** ("New", "Popular") | the visitor is looking for what changed, or what others chose | on several items at once, so it means nothing (law 17) |
| **Introductory paragraph** | it gives the conclusion (law 12) | a warm-up: "We are excited to share..." |
| **Menu behind a button on a wide screen** | there are many pages and the first screen is a picture or a film | three links that would fit in the bar |
| **Footer** | it holds contact, address, hours, legal and the links people look for at the bottom | a second sitemap repeating the navigation |
</usual_suspects>

<worked_cut>
The flat version of `examples/html/text-hierarchy.html`, read with the cut test. The requirements of the story: say what reopens, when, at what price, what is new, the hours, and lead to the timetable.

| Element | Job | Verdict | Why |
|---|---|---|---|
| Eyebrow "NEWS" in red | none: the whole page is news | **cut**, then replaced by "City · Summer", a real section of the paper | it failed contrast (4.38:1) and told nothing |
| h1 "Lido Reopening Update" | name the story | **kept, rewritten** | the job is essential; the words were a label: "The Quay Street lido reopens on 1 June, heated to 24 degrees" |
| Meta in pale grey, author last | who wrote it and when | **kept, rewritten** | the date is a requirement; the grey failed at 2.66:1, and the reading time was missing |
| Heading "Overview" | none: a label | **cut** | it named a section instead of saying something |
| "We are excited to share..." | none: a warm-up | **cut** | the conclusion moved into the lede: opening time, price, free week |
| Heading "Details" | none | **cut**, replaced by "Solar panels heat the water" | the new heading carries a fact |
| The diagram | show where the slow lane is | **kept, sharpened** | the slow lane is a requirement; the caption now says which lane is which |
| Heading "Hours" | name the hours | **kept, rewritten** | "Open until 21:00 on weekdays": the scanner gets the answer from the heading |
| Button "Learn more" | lead to the timetable | **kept, rewritten** | the action is essential; its words were not: "See this week's timetable" |
| "Updated every Friday." | promise freshness | **kept**, set as microcopy beside the action | it answers "is this timetable current?" |

Nothing essential was lost and the order of the story became the order of the page. The ordered version is the result, measured in stage 06b.
</worked_cut>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| A minimalist brief | "Minimal: remove the nav, the footer and the text, keep the big picture." | "Minimal: every element has a job. The nav, the price and the hours stay because the visitor needs them; the badges and the second button go." |
| An element looks good | "It's beautiful, it stays." | "Which requirement does it meet? If none, it goes, however good it looks. If one, it stays, and I make it this good." |
| The section feels empty | "Add three feature cards and some stats." | "Does the person have real facts for this section? I ask. If not, the section is shorter, not padded." |
| The person's legal line is long | "Delete it, it ruins the footer." | "It is theirs and maybe required. I set it smaller and quieter, and ask before changing its words." |
| A redesign | "Start from a blank page." | "Read the current site first: list what is essential there. The redesign keeps all of it and changes everything else." |
</thinking>

<examples>
<example verdict="reject">
Asked to make a clinic's site "cleaner", the agent removes the phone number from the header, folds the opening hours into an accordion, replaces the address with a "Contact us" button and deletes the list of accepted insurances. The page looks calm.

The wrong reasoning: cutting by appearance. Each removed element answered a question patients arrive with; the page is now cleaner and useless for the primary task (Moran's warning).
</example>

<example verdict="ship">
The same clinic: the phone number stays in the header, with the hours beside it in one line. The insurances become a plain list under the booking button, since many patients have one question before booking. Cut are the stock photo of a smiling doctor, the three "Why choose us" boxes, the newsletter pop-up and the duplicate navigation in the footer. The cut list is in the record, with the requirement each removed element failed.
</example>
</examples>

<gate>Paste the cut table for the first screen: element, job, verdict, requirement. Name every element a minimalist would cut that you kept, with its task. Name every piece of the person's content you moved or shortened, and confirm you asked.</gate>
