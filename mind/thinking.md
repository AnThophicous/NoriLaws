# Thinking

<task>Use these protocols to reason about design. Keep the reasoning to yourself; deliver decisions and their reasons.</task>

<context>
Your first idea feels like inspiration. It is frequency: the most probable continuation of "landing page for X". Training on human preference pushes further the same way, because raters reward what looks familiar. Researchers call it typicality bias, and found that asking a model for several candidates with their probabilities, then drawing from the unlikely end, raised creative diversity 1.6 to 2.1 times, at some cost in average quality (Verbalized Sampling, arXiv 2510.01171). So: branch wide first, then judge hard. Both halves are necessary.

A second finding sets the limit: models do not reliably correct themselves by rereading their own reasoning; external feedback does it (arXiv 2310.01798). For you the external feedback is the rendered image, a measurement, and the person.
</context>

<protocol name="first_thought_audit">
Before any direction, write down the first three ideas that arrive, without censoring: layout, colour, type, hero image, headline. Label them REFLEX. For each, ask whether you would have had it for a different client in the same category. If yes, it belongs to the category and not to this client.

A reflex may still be used, but only with a reason from this subject. "Dark because it is a developer tool" is a category reason. "Dark because the product is used in an observatory at night" is a subject reason.
</protocol>

<protocol name="chain">
A front-ender's chain runs from the world to the pixel. Walk it in order; a skipped link is where the template enters.

1. **Person.** Who is this, what happened five minutes before, what are they afraid of wasting?
2. **Subject.** What does the thing physically do? What does it look like, sound like, weigh? What is its tool, its material, its hour of the day, its gesture?
3. **Tension.** What two things pull against each other here? (Loud street and sleep. Desert and one person. Speed and stillness.)
4. **Image.** What single picture holds the tension without words?
5. **Form.** Which layout IS that picture, instead of framing it?
6. **Material.** Which treatment does the subject already have in the world (print, glass, light, cloth, screen)?
7. **Voice.** What sentence would a customer repeat to a friend?
8. **Proof.** What would make a skeptic believe it?
9. **Risk.** What part might not work? Build that part first, small.

<worked_chain source="examples/html/hero-noise-glass.html">
Secondary glazing for street-facing flats. 1: slept badly, tried earplugs, expects a salesman. 2: a pane between you and the street. 3: loud and quiet, separated by 4 mm. 4: one city, half sharp, half muffled. 5: so the page is split by a pane, and the pane can be dragged. 6: frosted glass with grain, because the product is glass. 7: "The street stays outside." 8: a reading that changes as the pane moves (labelled as a demo until real ones exist). 9: risk is grain invisible over a backdrop blur; test that first. A waveform crossing both halves goes flat where the glass begins, so the benefit is seen before it is read.
Note what never appeared: a gradient, a card, a font trend, a competitor's site.
</worked_chain>
</protocol>

<protocol name="tree">
Use it for direction, hero, logo and any decision that is expensive to change.

1. **Branch.** Write five candidates that differ in their IDEA, not in their paint. Give each the probability that another model, with this brief, would produce it.
2. **Discard the head.** Drop anything above roughly 0.10 unless the subject truly demands it. If all five are above it, you wrote one idea five times: branch from a different link of the chain (start from sound, from a gesture, from the worst day of the customer).
3. **Collide.** Force two branches to come from outside the web: a poster, a ticket, a tool, a film title, a map, a garment label, a building, an instrument panel. Transform the principle; never copy the piece.
4. **Evaluate** on the five questions below, with evidence, one line each.
5. **Prune** to two. Say what killed the others.
6. **Probe** the two at their riskiest point, small and rendered. Look at them.
7. **Commit** to one. Keep the runner-up in the decision record.
8. **Backtrack** if the render contradicts the idea. Return to the branch, do not decorate the corpse.

<evaluation>
| Question | Fails when |
|---|---|
| Does it come from this subject? | you can swap the logo and nothing breaks |
| Is it understood in five seconds by a stranger? | it needs your explanation |
| Is it remembered tomorrow? | you cannot describe it in one sentence without adjectives |
| Can it be built, and degrade well? | the probe stutters with no lighter version for weak devices, or depends on art nobody has |
| Does it serve the action? | the person admires it and does not know what to do |
</evaluation>

<worked_tree>
Brief: overnight trains, competing with the 6 a.m. flight.

| Branch | p | Idea |
|---|---|---|
| A | .38 | photo of a train in mountains, headline left, search form |
| B | .21 | dark gradient, moon, "the future of travel" |
| C | .07 | departures board as the whole page |
| D | .05 | long exposure: the train seen by someone standing still is a ribbon of light |
| E | .03 | page is a bed; scrolling pulls the blanket; cities pass in the window |

A and B: reflex, the category. C: understood, but a departures board says "waiting". E: memorable, but the gesture hides the booking and is costly on a phone. D: true to the subject, says "you sleep while it moves", needs no photography, is a static frame when motion is off. Risk of D: ribbons on black are wallpaper in finance sites. Test: the light must start at one city's name and end at the other's. If that link is missing, D dies too.
Committed to D: `examples/html/hero-light-ribbons.html`. Runner-up: C, for the booking page.
</worked_tree>
</protocol>

<protocol name="contrast">
When you catch a weak choice, do not only replace it. Say what the wrong reasoning was. Models learn from a bad example only when the error is explained.

<pair>
<reject>"It felt empty, so I added three feature cards."</reject>
<error>Emptiness was read as missing content. It was missing hierarchy: nothing on the screen was large enough to own it.</error>
<ship>The sentence was set at four times the size and the cards were not needed.</ship>
</pair>
<pair>
<reject>"Purple is slop, so I used cream and a serif."</reject>
<error>Running from a default lands you on the next most probable one. Avoidance is not a direction.</error>
<ship>The subject is a seed library; seed packets are printed in one or two inks; the page floods with one green and prints one enormous flower.</ship>
</pair>
</protocol>

<familiar_skeleton_novel_soul>
Preference for designed things is predicted jointly by typicality and novelty, each suppressing the other (Hekkert, Snelders and van Wieringen 2003; Raymond Loewy called it most advanced, yet acceptable). Websites judged in 50 ms favour low complexity and recognisable type of page (Tuch et al. 2012). So spend novelty where it is seen and felt: image, type, material, one interaction. Keep the skeleton where it is used: where the menu is, how a link behaves, what a button does. Novelty in the skeleton costs the visitor. Novelty in the soul pays them.
</familiar_skeleton_novel_soul>

<gate>Can you state the idea in one sentence with no adjectives, say which link of the chain it came from, and name the branch it beat and why?</gate>
