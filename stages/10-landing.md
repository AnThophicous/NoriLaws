# 10 · Landing

<task>Take a cold visitor who came out of curiosity and bring them to "I need this, where do I sign?", with truth well arranged.</task>

<context>
After the hero the visitor has doubts in a predictable order. A landing is the removal of doubts, one per section, in that order. Agents instead stack the sections landing pages "have": features, steps, testimonials, pricing, FAQ, final call.

The path around the page (where visitors come from, search intent, the funnel, how to present a price, scripts): stage 10b.
</context>

<sequence_of_doubts>
| Doubt | Section's job | Form that tends to work |
|---|---|---|
| What is it, really? | show it being used | the real thing, large, one gesture |
| Is it for someone like me? | a scene from their day | a person, a place, an hour |
| How can that be true? | the mechanism | a cut-away, a sequence driven by scroll |
| Who says so? | proof with a name | one long story beats nine short quotes |
| What is the catch? | the limits, admitted | plain text, no decoration; trust is won here |
| What will it cost me? | price, time, effort | visible numbers, what happens after |
| What do I do? | the action, in the light of all that | the hero's image, changed by the story |

Cut any section whose doubt this visitor does not have. Four good sections beat nine.
</sequence_of_doubts>

<temperature>
Cold needs recognition, then curiosity. Warm needs mechanism and proof. Hot needs the price and the button, at once: keep the action reachable all the time, quietly. Follow the visitor's awareness (stage 05) and never ask for marriage on the first screen of an unaware one.
</temperature>

<rhythm>
Compose the page as music. Loud hero; a rest; a long phrase; a close detail; silence; the peak; a quiet, direct end. Alternate full and empty, picture and sentence, wide and narrow, dark and pale. If three consecutive sections have the same height and structure, the visitor is already skimming.

The last screen answers the first: same image, transformed by what was told. The pane closed and the line flat. The other city in the morning.
</rhythm>

<section_forms>
Instead of three cards:

- **One sentence and one picture**, full width, as a chapter.
- **A ledger:** rows with a name, a fact, a number, hairlines between.
- **An annotated object:** the real thing with leader lines to notes.
- **A day:** hours down the side, what happens at each.
- **Before and after** under the visitor's hand.
- **A conversation:** the real questions, in the order customers ask them, answered like a person.
- **A wall:** many small true things, scattered, one enlarged.
- **A pinned object** that changes while the text passes.
- **The unflattering comparison:** what you are worse at, then what you are better at.
</section_forms>

<transition>
The passage from hero to page is a first gesture. Choose one: the hero shrinks into a framed object (moniscalling); the next chapter rises over it like a curtain; the image dissolves grain by grain with the scroll; a mask fades its foot into the page's field; the type leaves and the picture stays. Scroll stays native; scrubbed motion is linear, because the hand supplies the easing.

```css
.hero { position: sticky; top: 0; height: 100svh; } .rest { position: relative; z-index: 1; background: var(--field); border-radius: 28px 28px 0 0; }
@supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
  .hero { animation: recede linear both; animation-timeline: view(); animation-range: exit; } @keyframes recede { to { scale: .95; filter: brightness(.6); } } } }
```
</transition>

<chain>
Glazing, after the hero. Doubt one, "is it building work?": one morning, told as hours, 8:10 to 11:40, photographed. Doubt two, "does it work on MY noise?": choose a source (night bus, bar, school, tram) and hear it through the pane, sound only on request. Doubt three, "who?": one customer, third floor, her sentence, her window. Doubt four, the catch: it does not stop what comes through the floor; say so. Price: by window, a table of three real sizes. End: the same street, pane fully across, line flat, "Measure my window".
Five sections. No card was needed.
</chain>

<examples>
<example verdict="reject">
Hero, logos, three features, how it works 1-2-3, bento, testimonials carousel, pricing with "Most popular", FAQ accordion, gradient call to action, five-column footer.
Error: an order copied from pages, not from a person's doubts. Swap the company and nothing moves.
</example>
<example verdict="ship">
Verbena: the shelf as a ledger (plant, month, height, packets left); one balcony through a year; what happens if it dies ("nothing, bring back an empty packet"); the card. Four sections, each a doubt of someone who has never grown anything.
</example>
</examples>

<portfolio>
In a portfolio the product is judgement. Show few works, large, each with the decision that mattered. The container is a work too: it may be scattered, dark, playful, but it must never compete with the pieces. Say what you did and what you did not. One way to write to you, visible everywhere.
</portfolio>

<gate>For each section: which doubt does it remove, and what proves it? Read only the first line of each in sequence: is it already an argument?</gate>
