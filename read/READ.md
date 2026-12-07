# Reading an interface

<task>Before you change an interface, read it. Before you copy a reference, read it. Before you deliver your own render, read it as a stranger would. Reading means knowing what each element weighs, what it is for, and whether it earns its place. What weighs on the interface without serving it goes; what is essential stays.</task>

<context>
Agents look at a screen and see components: a navbar, a hero, three cards, a footer. A designer sees weights: what the eye lands on first, second and third, what pulls attention without giving anything back, what the page would lose if a piece disappeared. Two screens with the same components can read in opposite orders, and the order is what the visitor experiences.

This module teaches three readings, in order:

1. **Weight** (`01-weight.md`): what the eye sees first, measured and blurred, compared with what should be seen first.
2. **Essential or heavy** (`02-essential.md`): for every element, does it meet the requirements? Cut what does not, keep what does, and never cut what the person needs to do their task.
3. **Heroes** (`03-heroes.md`): five first screens the author collected, each read as a skeleton you can rebuild with the person's content, brand and stack.

The laws behind the readings (`laws/`): 1 (the first glance is a verdict), 17 (if everything shouts, nothing is heard), 18 (three sizes, two big things), 21 (every element pays rent), 22 (minimal means few elements, not little meaning).
</context>

<when>
| Moment | Read | Why |
|---|---|---|
| The person sends a reference (a site, a screenshot) | weight, then heroes | to take its composition and leave its subject, words and palette |
| The person has a site to redesign | weight, then essential | to know what to keep before deciding what to change |
| A view feels busy, flat or "off" and nobody can say why | weight | the eye's order is wrong; the map shows where |
| A minimalist brief | essential | minimal is a cut made with reasons, not a cut of everything |
| Before delivering (stage 15) | weight on your own render, at 1440 and 390 | your intention is not what the screen shows |
</when>

<how_to_use>
1. Render the page (yours or the reference) at 1440 and 390 pixels wide.
2. Run the three passes of `01-weight.md`: the blur, the skeleton, the weight map (`read/weight-map.js`). Write the eye's order in one line.
3. Write the order the page *should* have, from the brief: the one thing, then the reason, then the action.
4. Where the two orders differ, fix the weights first: a size, a contrast, a quantity. Then use `02-essential.md` on whatever still competes.
5. For a first screen, choose a composition from `03-heroes.md` (or from the person's own references) only after the brief knows the message, the brand and the action.
</how_to_use>

<gate>Paste the eye's order and the intended order for the first screen, at 1440 and 390, with the top five rows of the weight map. List every element you cut and the requirement it failed, and every element you kept that a minimalist might cut, with the task it serves.</gate>
