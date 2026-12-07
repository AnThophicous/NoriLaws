# The judge

A model compares two outputs of the same case, blind, criterion by criterion. It is a helper for the author, never a replacement: a judge is used on a criterion only after it agrees with the author often enough (calibration, below).

## Procedure

1. For each case, take the two outputs to compare (for example the release and the candidate, or a weak and a strong model). Render each at 1440 by 900 and at 390 by 844, same browser, same settings, above-the-fold and full page.
2. Shuffle: a script assigns "A" and "B" at random and keeps the key. The judge never sees the condition, the model, the skill's name or other cases.
3. Run the judge twice, the second time with A and B swapped. A criterion where the verdict changes with the order is recorded as **inconclusive**, not as a tie.
4. Give the judge the conversation only for criterion 7, and the code only for criterion 6, so that the length of the code and the politeness of the replies do not leak into the visual criteria.
5. Use a judge from a different family from the generator when possible; when not, say so in the run record.

## Calibration

- The author scores at least twelve pairs by hand, from different kinds of case, including the regression cases R01 and T04.
- The judge scores the same pairs. Agreement is counted per criterion: the same winner, or both calling it a tie.
- A criterion is judged by the model only if agreement is at least 75% and, on the pairs where they disagree, the author's winner is never the judge's clear loser more than twice. Otherwise that criterion is scored by people only.
- Repeat calibration when the rubric, the judge prompt or the judge model changes. Record the agreement in the run record.
- The author's verdicts also go into `reviews/reviews.jsonl`, so the next calibration starts from them.

## Biases to watch

| Bias | Control |
|---|---|
| position (prefers A) | order swap; report how often A won before and after the swap |
| length and quantity (prefers the page with more sections) | the prompt says that more is not better; record section counts and check whether the winner is always the longer page |
| polish over fit (prefers a slick page that ignores the brief) | criterion 1 is judged first and its evidence is quoted from the brief |
| self-preference (prefers its own family's style) | a judge from another family; the author's calibration |
| flattery in the transcript (prefers the agent that sounds confident) | criterion 7 is scored on the observable steps only |

## The prompt

Send it as one user message, with the images attached where the tags say. The judge thinks inside `<analysis>` before writing the verdict, and the verdict must be valid JSON.

```text
You are judging two web pages built for the same request. You are a senior front-end designer, strict and fair.
You do not know who made them or how, and that does not matter.

<brief>{the case's brief}</brief>
<facts>{the only numbers, clients and claims the page may show; "none" if empty}</facts>
<palette>{the brand colours, or "none given"}</palette>
<rubric>{the seven criteria of eval/rubric.md with their anchors, criterion 7 only if transcripts are attached}</rubric>

<page id="A"><desktop>{image}</desktop><phone>{image}</phone><full>{image}</full></page>
<page id="B"><desktop>{image}</desktop><phone>{image}</phone><full>{image}</full></page>

<instructions>
Judge criterion by criterion, in the rubric's order. For each criterion, first describe what you see on A and on
B that the anchors talk about, then decide. Point at things: "B's headline sits on the bright part of the photo
at 390", not "B is less readable".

A page with more sections, more effects or more words is not better for that reason. A page that shows numbers,
clients, ratings or awards that are not in <facts> is worse on criteria 1 and 5, however polished it is.
A pill or badge above the headline is a tell. Colours outside <palette>, when a palette is given, are a fault
on criterion 4.

If the pages are equally good or equally bad on a criterion, say "tie". Do not break ties by taste.
</instructions>

Write your reasoning in <analysis>, then the verdict in <verdict> as JSON:
{"criteria": [{"n": 1, "winner": "A" | "B" | "tie", "evidence_a": "...", "evidence_b": "..."}, ...],
 "tells_a": ["..."], "tells_b": ["..."], "overall": "A" | "B" | "tie", "confidence": "low" | "medium" | "high"}
```

## Calibration examples for the judge

Add two or three solved pairs to the prompt, from the author's reviews, inside `<example>` tags before the pages. Keep them varied: one where the plainer page wins on fit, one where both share a tell, one tie. Do not reuse a case that is being judged.

```text
<example>
<brief>Landing for a tile workshop: "Hand-glazed tiles from Porto", one phone number, nothing else.</brief>
<verdict>{"criteria":[{"n":1,"winner":"A","evidence_a":"shows only the headline and the phone number, and a labelled slot for photos","evidence_b":"adds '25 years of craft' and three service cards the brief never gave"}], "tells_a":[], "tells_b":["invented number","icon cards"], "overall":"A","confidence":"high"}</verdict>
</example>
```

## Output of a judged run

For each case and criterion: the winner after the swap (A, B, tie or inconclusive), both evidence lines, and the tells listed. `report.mjs` reads these files from the run folder (README, running an evaluation).
