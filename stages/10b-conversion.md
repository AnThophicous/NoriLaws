# 10b · Conversion: funnels, search intent, prices and scripts

<task>Design the path from where a visitor comes from to the one action, and the next one after it. Match the page to the search or the ad that brought them, show the price in a way that keeps them reading, and write the words with shapes that are known to work. Use only what the research supports, and never a trick that would embarrass the person if it were screenshotted.</task>

<context>
A landing page does not convert alone. It is one step in a path: a search, an ad, a post or a friend's link brings someone with a question in a certain state; the page must answer that question, ask for one action of the right size, and the step after the action must keep the page's promise.

This stage sits on top of others. Stage 05 decides the reader's awareness and the words. Stage 05b holds the research on hooks, proof, urgency, scarcity, decoys and free offers, and the line between persuasion and dark patterns. Stage 10 orders the sections by the visitor's doubts. Stage 14c holds the technical side of search. Here: the funnel around the page, search intent, what neuroscience really shows about buying, the toolkit for presenting a price, and scripts.

About "neuromarketing": most of what is sold under that word online (the reptilian brain, a "buy button" in the head, colours that trigger purchases) is not research. Ariely and Berns titled their review "Neuromarketing: the hope and hype of neuroimaging in business", and concluded that neuroimaging "is unlikely to be cheaper than other tools in the near future", while it "may provide hidden information about the consumer experience". Use the few findings that exist, and the much larger body of behavioural research, exactly as far as they go.

Worked examples: `examples/html/landing-convert.html` (a complete page for an invented newsroom tool) and `examples/html/pricing-toolkit.html` (six ways to show a price).
</context>

<funnels>
A funnel is a path of small agreements. Freedman and Fraser found that "once someone has agreed to a small request he is more likely to comply with a larger request". So each step asks for the smallest thing that moves the visitor forward, and keeps the promise of the step before.

| Business | Where they come from | The page | The first action | The next step | The follow-up |
|---|---|---|---|---|---|
| **A local service** (Clay Street) | a search: "pottery classes Lisbon" | the class page: next date, price, place, photographs | book Tuesday's class, or take a free Friday hour | a confirmation: what to bring, how to get there | a reminder the day before; after the class, the card of five |
| **Software** (Plotline) | a problem search, an article, a colleague | the landing: the product working, the price | a free month, no card | the first win in ten minutes: the week on the board | day 10: the feature they have not used; day 25: what happens at the end |
| **A product** | an ad, a post | the product page, with the ad's words in the headline | add to the bag | a checkout with no new costs | delivery news; how to use it; a review request after use |
| **A high-ticket service** | a referral, a case study | the case study, then the service page | book a 20-minute call | a short written summary of the call | the proposal, on the agreed date |
| **An event** | a post, a friend | the event page: date, place, line-up, price | the ticket | the ticket in the wallet, the map | the reminder on the day, the last ferry home |

**Three findings that shape the steps:**
- **Defaults are kept.** "Default options can lead to striking differences in preferences" (Johnson and Goldstein 2003). Pre-select the option that serves the visitor (the plan that fits their size, the delivery most choose), never the one that only serves the seller (a pre-ticked add-on, an auto-renewing upgrade).
- **What is held is valued more.** "measures of willingness to accept greatly exceed measures of willingness to pay" (Kahneman, Knetsch and Thaler 1990). After a free month, the board is *theirs*, and giving it up is a loss. So the trial must deliver a real first win early, or there is nothing to hold.
- **Free is its own category.** People "act as if zero pricing of a good not only decreases its cost, but also adds to its benefits" (Shampanier, Mazar and Ariely 2007). A free first step (a trial, a first hour at the wheel) moves more people than a small price; it also attracts the uncommitted, so it must lead somewhere.

**Message match** (practice, not an experiment): the words of the ad or the search result reappear in the headline, and the promise of the ad is the first screen. A visitor who clicked "pottery classes on Tuesdays" and lands on "Discover the art of clay" goes back.
</funnels>

<search_intent>
Broder's taxonomy of web search (2002) separates what the searcher wants: the need behind a search "might be navigational (give me the url of the site I want to reach) or transactional (show me sites where I can perform a certain transaction...)", not only informational.

| The search | Example | The page that answers it | First screen |
|---|---|---|---|
| **Navigational** | "plotline login", "clay street lisbon" | the home or the sign-in, fast | the name, the way in |
| **Informational** | "how to plan a newsroom week", "how long does pottery take to dry" | an article or a guide that answers it fully | the answer, then a link to the commercial page in a sentence that says where it goes (law 28) |
| **Transactional** | "pottery classes lisbon tuesday", "newsroom planning tool price" | the product, class or booking page | what, when, where, how much, and the action |

The page answers the query in its title, its h1 and its first paragraph (stage 14c, law 12). Write questions and answers for people: since 8 August 2023, "FAQ (from FAQPage structured data) rich results will only be shown for well-known, authoritative government and health websites" (Google Search Central). Do not add FAQ markup expecting stars under the result. The structured data that still describes the offer (Product, SoftwareApplication, LocalBusiness, Event, with their offers) belongs in the head (stage 14c).

Everything a crawler needs must be in the HTML without running JavaScript, including the numbers. On the example page, the per-day price was first written as €3.16 in the HTML while the script computed €4.57: a visitor saw the right number, a crawler read the wrong one. It was found by reading the raw file, and fixed.
</search_intent>

<what_the_brain_shows>
The findings that exist, and what they mean for a page:

| Finding | Source | For the page |
|---|---|---|
| "product preference activated the nucleus accumbens (NAcc), while excessive prices activated the insula and deactivated the mesial prefrontal cortex (MPFC) prior to the purchase decision", and each region "independently predicted immediately subsequent purchases" | Knutson and colleagues 2007, fMRI | show the thing, working, before the price; and make sure the price does not read as excessive against what the visitor compares it with |
| "increasing the price of a wine increases subjective reports of flavor pleasantness" and activity in the medial orbitofrontal cortex | Plassmann and colleagues 2008, fMRI | the price is part of the experience: a premium offer presented as cheap is enjoyed less, and the page's look must match its price |
| "When people make purchases, they often experience an immediate pain of paying"; consumption already paid for "can be enjoyed as if it were free" | Prelec and Loewenstein 1998 | include everything in one price, let people prepay (a card of ten classes), and never add costs at the end |
| Anchoring: estimates are made by "adjustment from an anchor" | Tversky and Kahneman 1974 | the first number the visitor sees sets the scale: let it be an honest one (their current cost), never an invented "regular price" |
| Losses weigh more than gains: the value function "is generally steeper for losses than for gains" | Kahneman and Tversky 1979 | name what staying the same costs them, in their units, and give the way out at once (stage 05b) |

None of this is a button in the brain. It is a description of how people weigh a product against its price, and it argues for the same things good design argues for: the product first, a fair price in context, no surprises.
</what_the_brain_shows>

<pricing_toolkit>
Three cards with a glowing middle works for a reason: options "gain share when they become compromise alternatives in a choice set" (Simonson 1989). But it is one method, it is everyone's method, and it is often not the most beautiful or the clearest. Ask first: **how do I show this price so it does not scare, and keeps them reading?** Then choose the way that fits the offer. All six are drawn and verified in `examples/html/pricing-toolkit.html`.

| Way | Fits when | The finding behind it | The honest limit |
|---|---|---|---|
| **1. One price, with what it includes** | there is one offer | the pain of paying is lower when one price covers everything (Prelec and Loewenstein) | it must really include everything: no fees at checkout |
| **2. A ladder, as a ledger** | the same thing in real quantities (a class, a card of five, of ten) | the compromise effect (Simonson); comparison by unit price in one column | every option must be real and worth buying; no decoy built to be rejected (stage 05b) |
| **3. A calculator** | the price depends on the visitor's size or use | the price becomes one answer for them, instead of a table to decode | the formula must be shown beside it (€12 per person) |
| **4. Against the real alternative** | the visitor already pays for something, in money or time | anchoring (Tversky and Kahneman), with the visitor's own anchor | the alternative's cost must be true and checkable |
| **5. Per day, with the total beside it** | a yearly or large price | "pennies-a-day" framing makes people compare with small daily expenses (Gourville 1998) | the total and the billing are written in the same sentence, never hidden |
| **6. A free first step** | trying is the decision | free changes the choice, not just the cost (Shampanier, Mazar and Ariely) | the free step is real, limited and leads to the paid one |

**Rules for any of them:**
- **Value before price** (stage 10's sequence of doubts): the visitor sees what they get before they see the number.
- **What happens after paying** is said before the button: "You pay when you book. Cancel up to 48 hours before and we refund it."
- **Prices in tabular figures** (stage 06, `<figures>`), so columns line up.
- **Charm endings work only across a left digit.** Nine-ending prices feel smaller "only when the leftmost digits of the prices differ (e.g., $2.99 vs. $3.00)" (Thomas and Morwitz 2005). €39 against €40 changes the first digit; €44.99 against €45 does not. A craft, a premium or a calm brand usually reads better with round prices.
- **The look matches the price**: a premium price on a cheap-looking page argues against itself (Plassmann).

Verified on the toolkit page at 1440 and 390: the calculator gives €96 a month for 8 people and €240 for 20; the yearly toggle gives €2,400 for 20 (ten months for twelve) and €6.58 a day; every text measures at least 6.58:1 on its ground; nothing overflows.
</pricing_toolkit>

<scripts>
These shapes come from the practice of advertising and copywriting, not from experiments. They are useful because they put the visitor's question before the seller's answer. Choose by the reader's awareness (stage 05).

| Script | Shape | Fits | Example (Plotline) |
|---|---|---|---|
| **Problem, agitation, solution** | name the problem, show what it costs, give the way out | problem-aware readers | "Tuesday, 16:00. The council vote has no one on it, and the editor finds out at 17:30. Plotline shows who has every story." |
| **Before, after, bridge** | their day now, their day after, what gets them there | solution-aware readers | "Today: a sheet, a chat and the editor's memory. Next week: one board. The bridge: ten minutes to set it up." |
| **Attention, interest, desire, action** | the hook, the mechanism, the proof, the action | cold readers, long pages | the whole of `landing-convert.html` |
| **The offer first** | price, date, action | most-aware readers | "€12 per person a month. First month free. Start today." |

**The hero script** (four lines, in this order):
1. **The outcome**, in the visitor's words: "Know who has every story, and when it is due."
2. **What it is, for whom, how**: "The planning board for newsrooms of 2 to 40 people. One week on one screen, updated when a reporter files."
3. **The action, named by what happens**: "Start a free month."
4. **The risk removed**: "No card needed."

**The page script**: the doubts of stage 10 in order. On the example page: a scene (is it for me?), how a story moves (how can that be true?), one newsroom's story with numbers (who says so?), what it does not do (what is the catch?), one price by size (what will it cost?), the questions editors ask (anything else?), and an ending that answers the hero ("Next Tuesday at 16:00, the board will already know").

**The follow-up script** (for a free month): day 0, the first win ("Your week is on the board. Assign the next story"); day 10, the feature they have not used, from their own data; day 25, what happens at the end, the price for their size, and the choice, without pressure.
</scripts>

<measure>
- **One primary action per page**, counted. Secondary actions are counted too, but the page is judged by one.
- **Watch the steps, not only the end**: how many reach the price, start the action, finish it. The step where most stop is the step to redesign.
- **Small sites cannot run reliable experiments**: with a few hundred visits a week, an A/B test mostly measures noise. Watch five people from the audience use the page instead, and fix what stops them. When traffic allows, test one change at a time, with the sample size decided before the test starts.
- **Never measure only the click.** A trick that raises clicks and refunds at the same time is a loss.
</measure>

<code>
Verified on `examples/html/landing-convert.html`, in Chromium at 1440 and 390:
- **What a crawler reads without JavaScript:** the title has 50 characters, the description 160, and the JSON-LD parses as a SoftwareApplication with an Offer of 12 EUR.
- **Weight:** the weight map ranks the h1 heaviest at both widths (9.34 against 1.2 for the next element at 1440; 8.62 against 2.61 at 390).
- **The page:** one h1; every text measures at least 5.38:1 on its ground; every control is at least 44 pixels tall (the footer's inline links excepted); nothing overflows; no errors.
- **The calculator:** 20 people gives €240 a month and €11.43 a working day.

```html
<title>Newsroom planning board for small teams · Plotline</title>
<meta name="description" content="See every story, who has it and when it is due. Plotline is the planning board for newsrooms of 2 to 40 people. €12 per person a month; the first month is free.">
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "SoftwareApplication", "name": "Plotline",
  "applicationCategory": "BusinessApplication", "operatingSystem": "Web",
  "offers": { "@type": "Offer", "price": "12", "priceCurrency": "EUR" } }
</script>
```

```html
<!-- the price, already right in the HTML; the script only changes it when the slider moves -->
<label for="people">People who plan stories: <span id="people-out">8</span></label>
<input id="people" type="range" min="2" max="40" value="8">
<div aria-live="polite">
  <p class="amount" id="amount">€96</p>
  <p id="after">a month for 8 people, after the free month. That is €4.57 a working day for the whole newsroom.</p>
</div>
```
</code>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| A landing is requested | "Hero, features, testimonials, pricing, FAQ, footer." | "Where do they come from, what did they type, what do they doubt, in which order? The sections follow the doubts; the first screen answers the search." |
| Pricing | "Three cards, the middle one glowing 'Most popular'." | "Is there one offer, a ladder, a price that depends on size, or a free first step? I choose the way that fits, and say what happens after paying." |
| Neuromarketing | "Red buttons trigger the urgency centre of the brain." | "No study says that. What fMRI showed: liking the product and finding the price excessive both predict the purchase. Show the product first; make the price fair in context." |
| A trial | "Free trial, card required, auto-renews." | "Free, no card, and a first win in ten minutes, because what they hold is worth more to them. An e-mail before it ends." |
| FAQ for SEO | "Add FAQPage schema for rich results." | "Since August 2023 those show only for government and health sites. I write the questions people ask, for people." |
| The ad and the page | "The brand headline on every landing." | "The ad said 'Tuesday pottery classes'. The headline says it too." |
</thinking>

<examples>
<example verdict="reject">
A SaaS page: "Unlock your team's potential" over a purple gradient, a countdown that restarts on every visit, three pricing cards with "Most popular" glowing on the middle, a free trial that needs a card and renews yearly, a pre-ticked "priority support" add-on, and FAQ schema on every page.

The wrong reasoning: every device chosen because "it converts", none chosen for this visitor. The countdown and the pre-ticked add-on are dark patterns (stage 05b); the headline answers no search; the schema will not show; the refunds will cancel the clicks.
</example>

<example verdict="ship">
The newsroom tool: the headline says what an editor searches for ("Know who has every story, and when it is due"), the product works in the first screen, the doubts are removed in order, what it does not do is admitted, the price is one answer for their newsroom's size with the formula beside it, the first month is free without a card, and the ending answers the first screen. Every number on the page is in the HTML before any script runs.
</example>
</examples>

<gate>Name the entry (search, ad, post, referral) and paste its words beside the page's title and h1. Draw the funnel: page, first action, next step, follow-up. Say which pricing way you chose, the finding behind it, and its honest limit. List every persuasion device on the page with its source, and confirm that none of them is a dark pattern from stage 05b. Show what a crawler reads with JavaScript off.</gate>
