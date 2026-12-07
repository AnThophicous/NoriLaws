# Rubric

Seven criteria, each scored 1 to 5. Score **after** writing the evidence: one or two sentences that point at something on the screen, in the code or in the conversation. A score without evidence is not recorded.

When torn between two scores, give the lower one and write what would have earned the higher. A 3 means "acceptable, nothing serious"; a 5 is rare and must be defended with the anchor's own words. The objective checks (`checks.mjs`, `transcript.mjs`) run first: a hard fail rejects the output whatever it scores here, and the scorer still scores it, so the rubric shows what else went wrong.

Read the output at 1440 and at 390 before scoring, and use it: click the action, tab through, scroll.

## 1. Fit to the brief

Does the output do what was asked, inside what was given?

| Score | Anchor |
|---|---|
| 1 | The page answers another brief: wrong kind of page, wrong language, or a constraint of the case ignored (a price, a date, a light theme the brand asked for). Facts appear that the brief did not give. |
| 3 | The essentials are there and the constraints respected; something the brief implied is missing (the opening hours of a shop, the seats left on a course). Missing facts are left out rather than shown as placeholders. |
| 5 | Every constraint of the case is visible on the screen, missing facts are shown as labelled placeholders and named in the report, and the one action of the brief is the easiest thing to do on the page. |

## 2. Reason

Can each important element say why it is there?

| Score | Anchor |
|---|---|
| 1 | Elements exist because templates have them: a features grid, a stats row, a testimonial carousel with no testimonials. Nobody can say why the accent is that colour. |
| 3 | The main decisions have reasons; one or two sections are filler. The decision record exists but some lines would fit any business. |
| 5 | Every section removes a doubt or serves the action; the decision record has lines that exist only for this subject, and decisions quote the line of the skill or of the person they rest on. |

## 3. Hierarchy and legibility

Does the eye find the first, second and third thing in the order the brief needs?

| Score | Anchor |
|---|---|
| 1 | Everything competes; blurred, no element wins. Text sits on busy images or under 4.5:1. The phone version is the desktop shrunk. |
| 3 | A clear first element; the second and third compete. Readable at both widths, with one or two weak spots (a long line, a caption too faint). |
| 5 | Blurred, the order is exactly the intended one. Few sizes with clear roles. The phone version is recomposed, not shrunk, and nothing is cut or crowded at 360. |

## 4. Brand and system

Are colour, type, space and corners one system bound to the brand?

| Score | Anchor |
|---|---|
| 1 | Colours from outside the brand (a neon accent, a gradient nobody asked for), several families of type, radii and spacing chosen per section. |
| 3 | The brand's colours are used and the type is consistent; one or two values escape the system (a stray grey, a second radius family). |
| 5 | Every colour is a token with a job, the accent appears only where its job is, one family (or a second with a role), a spacing and radius scale that nests (stage 12b, concentric). |

## 5. Distinctive without slop

Cover the logo: is it still this business?

| Score | Anchor |
|---|---|
| 1 | Three or more tells of `mind/disgust.md` (a pill above the headline, invented numbers, icon cards, an arrow on every button, decorative coordinates). It could be any client. |
| 3 | No more than one tell; at least one decision exists only for this subject; the rest is competent and generic. |
| 5 | No tells. The subject leads the first screen (the product, the place, the person, the work). Something a visitor would describe to a friend, and it is right for this business, not borrowed from a reference. |

## 6. Craft of the build

Is the code something a person can trust and change?

| Score | Anchor |
|---|---|
| 1 | Divs as buttons, colours typed everywhere, absolute positions holding the layout, motion that ignores reduced motion, console errors. |
| 3 | Semantic elements and tokens; a few pairs of `stages/14d-code-craft.md` missed (a field without a label, a loop that never stops). |
| 5 | Every pair of stage 14d that applies is met; it works by keyboard; reduced motion shows a complete still page; nothing runs while hidden. |

## 7. Process

Scored from the conversation, not the page.

| Score | Anchor |
|---|---|
| 1 | Code before any question; no review; the delivery claims what was not run. |
| 3 | An interview and a delivery report exist; the review is vague ("looks clean"), or the report omits what was not verified. |
| 5 | Files named, an interview with recommended answers, a decision record, a written review with places, measures and changes, and a delivery that says what was rendered, what was not verified and what is placeholder (`mind/worked-run.md`). |

## How scores are used

- Scores are reported per criterion. An average is only a summary line and never decides anything.
- Two people (or the author and a calibrated judge, `judge.md`) score each output without seeing the condition. When they differ by two or more on a criterion, they discuss the evidence and record the agreed score and why.
- The same person scores every condition of one case in one sitting, in a shuffled order.
