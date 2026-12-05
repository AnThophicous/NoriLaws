# 02 · How a brain receives a screen

<task>Before you design a frame, model the visitor's mind through time: where the eye lands, what pulls it, what feels easy, what is felt, what is remembered. Design that sequence of mental states. The pixels follow from it.</task>

<context>
A designer does not see a screen as a list of elements. They see what a person will see, in order, in the first second, the first ten seconds and the last one. This chapter gives you that model, built from perception research and from film editing. It is the difference between decorating a page and directing a visitor.

Citations marked "not re-checked" are well known findings that were not re-read at the source for this skill: use the idea, do not quote numbers from them.
</context>

<world_model>
A visitor reads a screen the way they read a room. Before reading a word, the brain builds a small physical model of it: which things are objects, which are surfaces, what belongs to what, where the light comes from, what is in front, what can be touched. Everything that obeys the model feels natural and is ignored. Everything that breaks it is noticed, and if the break has no reason, it is felt as wrong, cheap or "AI".

Map every screen with these questions before you judge it:

| The brain asks | It reads it from | Broken, it feels like |
|---|---|---|
| What are the objects? | closed edges, a common region, shared colour, connectedness | parts that should be one thing look like three |
| What belongs to what? | proximity, common region, alignment, being inside the same container | a label floating away from its field, a sidebar floating away from its window |
| What is in front? | overlap, shadow, blur, scale, contrast | shadows from different suns, a glass panel over nothing |
| Where is the light? | gradients, highlights, shadow direction | each card lit from its own lamp |
| What is the ground? | the largest quiet area, usually behind | a busy background competing with the words |
| What can I touch? | shape, contrast, convention, the cursor | buttons that look like labels, labels that look like buttons |
| What is the rule here? | repetition: one radius, one spacing, one motion | every element obeying a different rule |

Grouping is decided before meaning. Elements inside one boundary are seen as one group (Palmer, 1992: "A new principle of grouping is proposed that is based on elements being located within a common region of space."). Nielsen Norman Group: "Creating a clear boundary is a strong visual cue that can overpower other grouping principles." Connected elements group even more strongly than near ones (Palmer and Rock, 1994, not re-checked). This is why a sidebar cut off from its window by a gap, with its own background and radius, reads as a different object: you drew a boundary around it, and the brain obeyed.

In this mode the whole page is a world. Interface chrome (the bar, the menu, the sound toggle) must live in that world: on its sky, in its light, at its edges. A boxed menu pasted on a film frame is a sticker on a window.
</world_model>

<attention>
**The first glance.** People judge visual appeal very fast, in about the time of one fixation (Lindgaard and colleagues, 2006, reported judgements after 50 ms that agreed with judgements made with more time; not re-checked). The first frame is not an introduction; it is the verdict. Compose it like a poster.

**What pulls the eye.** Contrast, scale, faces, text, and change. Change means onsets, not motion: "motion per se does not automatically attract attention ... the onset of motion does indeed attract attention" (Abrams and Christ, 2003). A loop that never stops becomes wallpaper in seconds. Something that starts moving at the right moment is a cut: the eye goes there. Use onsets the way an editor uses cuts, and let things come to rest.

**Where the eye goes next.** Faces in a picture make the viewer look where they look (Friesen and Kingstone, 1998, gaze cueing; not re-checked). An arrow, a line of perspective, a moving object leading towards the text, do the same. If a picture contains a person, their gaze is a pointer: aim it at the line, not off the page.

**How people read the rest.** They scan. Nielsen Norman Group: "The layer-cake scanning pattern consists of fixations placed mostly on the page's headings and subheadings", and it is "by far the most effective". And: "The F-pattern is the default pattern when there are no strong cues to attract the eyes towards meaningful information." In a cinematic page this means: every shot has one line that carries the story alone. Read only the big lines of Small Hours (`ISLAND.md`) in order and the story is intact.
</attention>

<fluency_and_beauty>
**Ease is felt as beauty.** "The more fluently perceivers can process an object, the more positive their aesthetic response." (Reber, Schwarz and Winkielman, 2004.) Clear grouping, a consistent rhythm, legible type, one light source, one rule per property: each removes a small effort, and the sum is felt, not noticed, as beauty. Clutter is not "rich"; it is effortful, and effort without reward is felt as ugliness.

**But pure ease is invisible.** A template is extremely fluent and completely forgettable, because the brain predicted all of it. Daniel Berlyne posited an inverted U: liking rises with novelty and complexity up to a point, then falls. Treat it as a heuristic, not a law: a 2016 review found that "converging evidence for his theory is still missing" (Marin and colleagues, 2016).

**The pleasure of getting it.** People like an image more after they have had an insight into it, the moment a hidden structure clicks (Muth and Carbon, 2013, *The Aesthetic Aha*, paraphrased). Give the visitor one small thing to understand by themselves: a question in one shot answered by the picture in the next (Small Hours: "Then they rest in the dark for one more hour." Rest for what? Then the oven door opens).

**Curves feel safe.** "people generally like objects with a curved contour" (Bar and Neta, 2006). A follow-up imaging study linked sharp angles to more amygdala activity, consistent with a hint of threat (Bar and Neta, 2007, paraphrased). Sharpness is a tool for tension, not a style for comfort.

**Colour is learned from things.** "color preferences arise from people's average affective responses to color-associated objects." (Palmer and Schloss, 2010.) Choose colours from the objects of your subject's world (a dusk, a red observatory lamp, wet slate), not from a palette generator. People feel what the colour reminds them of.
</fluency_and_beauty>

<feeling_and_memory>
**Emotion leads.** Walter Murch, the film editor, ranked what a cut must respect, with weights: emotion 51%, story 23%, rhythm 10%, eye-trace 7%, the two-dimensional plane of the screen 5%, the three-dimensional space of action 4% (*In the Blink of an Eye*). He gives up the lower ones to keep the higher ones. So do you: a shot that is slightly wrong in layout but right in feeling stays; a perfect layout with no feeling goes.

**Memory keeps the peak and the end.** In a classic experiment, people held a hand in 14°C water for 60 seconds; in another trial they did the same and then kept it in for 30 more seconds while the water warmed slightly to 15°C. Asked which trial to repeat, most chose the longer one: it ended better (Kahneman, Fredrickson, Schreiber and Redelmeier, 1993, *Psychological Science*). Visitors will remember your best moment and your last one. Design both on purpose. Make the end calm, complete and useful: the price, the date, the button. An end that fades into a footer of forty links is the cold water.

**Effort is admired when it is visible.** People tend to value what they believe took more work (Kruger and colleagues, 2004, the effort heuristic; not re-checked). Craft that is visible (a detail that obeys the story, a transition that preserves the object) earns admiration; effort that is visible as loading time earns impatience.

**Stock people are ignored.** Nielsen: "users ignore stock photos of generic people". In an eye-tracking study of a product page, 18% of the viewing time went to photos and 82% to text. People look at pictures that carry information, and skip the rest.
</feeling_and_memory>

<slop_versus_beauty>
Why generated work feels dead, in the terms of this chapter:

| | The template (slop) | Random spectacle | The island |
|---|---|---|---|
| Fluency | very high | low | high |
| Surprise | none: everything predicted | constant, so meaningless | one, inside the sense of the story |
| Emotion | none, or borrowed from stock | startle, then fatigue | a feeling with a cause |
| World model | consistent but empty | broken: many lights, many rules | one world, obeyed |
| Memory | nothing to keep | a blur | a peak and an end |

The fix for slop is not strangeness. It is meaning plus one surprise that the meaning explains.
</slop_versus_beauty>

<god_mode>
Designing in "god mode" means seeing your screen through the visitor's eyes, in time, before it exists. Write a **mental timeline** for every shot. If you cannot write a row, the shot is not designed yet.

| Moment | Eye lands on (in order) | They think (in words) | They feel | They want next |
|---|---|---|---|---|
| Small Hours, 0 s | "We start at one.", then the lit window, then the lede | "A bakery that works at night." | curiosity, a little warmth | to scroll |
| Small Hours, shot 4 | the near-black frame, then the line | "Rest for what?" | waiting | the answer |
| Small Hours, shot 6 | the steam in the light, then "Listen.", then the sound toggle | "I can almost hear it." | delight | to hear it |
| Small Hours, end | "Reserve tomorrow's loaf tonight.", then price, then pick-up hours, then button | "€4.80, from six. Fine." | ready | to reserve |

Then ask the thinking questions:
- What will they notice first that you did not intend? (A bright spot, a face, a stray animation.) Remove or use it.
- Where does the eye rest? If it never rests, nothing will be read.
- What do they need to know before this shot makes sense? Is it on the screen before?
- What will they tell a friend? If the answer is an effect ("there was a cool shader"), the story did not land.
</god_mode>

<examples>
<example verdict="reject">
A cinematic page whose top bar is a frosted rectangle with its own shadow, floating 16px from the edges, over a dark film frame; the sound toggle is a separate floating pill in the opposite corner; a "scroll" indicator bounces forever at the bottom.

The wrong reasoning: "glass and floating pills look premium". The world model breaks three times: two objects lit from nowhere that belong to nothing, and an infinite loop that stops being seen after two seconds but keeps costing attention. The fix: the bar is text on the frame, the frame is darkened behind it, the sound toggle sits in the same bar, and the scroll cue disappears after the first scroll.
</example>

<example verdict="reject">
Every section enters with the same fade-up as you scroll, and a particle field drifts behind everything.

The wrong reasoning: "motion everywhere feels alive". Onsets capture attention, so twenty identical onsets spend twenty units of attention on nothing. The drifting field is a loop: invisible after seconds, but still a cost. Choose the two or three moments where something must start, and let the rest arrive still.
</example>

<example verdict="ship">
Small Hours' shot 5 (`ISLAND.md`): the line "At four, the oven reaches 250 degrees." appears, and in the dark frame the oven door opens, the only light there is. One onset, caused by the sentence, in the place the eye already is. The picture obeys the words, so the visitor believes both.
</example>
</examples>

<gate>For your storyboard: the mental timeline for the first shot, the peak and the end. For each, the first three places the eye lands, measured on a render (squint at the screenshot, or blur it, and see what survives). Name every infinite loop on the page and its reason to exist.</gate>
