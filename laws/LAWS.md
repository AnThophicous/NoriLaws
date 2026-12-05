# The 32 Laws of Modern UI and UX

<task>Use these laws as reasons. Every decision about what goes on a screen, where, how big, in what order and how it moves should be traceable to how human eyes and minds work. When you write a decision in the record, write the law beside it.</task>

<context>
Your first idea is the average of the interfaces you were trained on. The average is not wrong because it is common. It is wrong because nobody decided it for this person. These laws give you the reasons a senior designer carries in their head: what the eye does in the first 50 ms, how people scan, why one thing stands out and ten things do not, why people choose, wait, leave or remember.

They are not a checklist to apply all at once, and they are not a style. A law never says "use cards" or "use dark mode". It says what a person will see, read, find, feel or remember, and you decide what that means for this page.

Each law gives a rule, the reason in the eye or the brain, how to think with it, a bad thought next to a good one, a small example, and its source. Sources were checked: quotes are verbatim from the paper's abstract or the article, and work cited without a quote is cited for its well-known finding.
</context>

<the_five_intents>
Every request carries one dominant intent. Find it in the interview (stage 01), say it in one line, and let it decide which laws lead. A page can have a second intent; it never has five.

| Intent | The person wants the visitor to | The laws that lead | How to think |
|---|---|---|---|
| **Commercial** | understand the offer and act | 9, 11, 12, 13, 25, 27, 28, 30, 31, 32 | "They scan (9), they read two words (11), they decide in the first two screens (13). So the offer leads the h1, there is one action (25), large and near (27), named by what it does (28), and the end asks again (32)." |
| **Visual attention** | look at one thing first | 1, 3, 4, 5, 6, 7, 17, 18 | "One thing must be seen. It gets the only accent (3), the only large size (18), the first motion onset (4), and a face that looks at it if there is one (5). Nothing else competes (17)." |
| **Creativity** | be surprised and remember an author | 1, 2, 8, 21, 31, 32 | "Surprise lives inside a familiar structure (2). One idea, everything else removed (21). One peak and an ending (32), and a gap that pulls them through (31)." |
| **Visual comfort** | work or read for a long time without effort | 14, 15, 16, 19, 20, 24, 29, 8 | "Effortless before beautiful: measured contrast (24), fluent text (16), groups by space (20), few colours with jobs (19), labels instead of memory (14), an answer within 0.1 s (29), soft contours (8)." |
| **Standing out** | tell this brand apart from its competitors | 2, 1, 3, 21, 23, 32 | "Different where it counts, typical where people navigate (2). One distinct element no competitor has (3), not ten (21). It must also work, because beauty hides problems from me (23)." |

When two laws pull in different directions, the intent decides. Standing out asks for novelty (law 2) and commerce asks for convention (law 2 again, read from the other side): put the novelty in the picture, the words and the one idea, and keep the convention in navigation, controls and the path to the action.
</the_five_intents>

<how_to_think>
The laws turn the person's words into decisions. Think in this shape, the same shape as `mind/requirements.md`:

> The person asked for a minimalist landing page for a pottery school. According to Nori the right thought is this. Minimal decides how few elements there are (law 22). It is still a landing page, so the intent is commercial: the offer leads (12), in words a scanner catches (9, 11), in the first two screens (13), with one action (25). The kiln photograph is the one large thing (18). The potter in it looks toward the headline (5). The page ends with the booking, not a sitemap (32).

A bad thought names a style or a component. A good thought names a person, what their eyes and mind will do, and the decision that follows.
</how_to_think>

<how_to_use>
1. **Interview (stage 01).** Classify the intent with the table above. Write it in the brief.
2. **Before the concept (stage 04).** Read the laws the intent leads with, in their chapters. Note which ones decide the first screen.
3. **In the decision record.** Write the law beside each decision: "accent reserved for the booking button (3)", "price in the first screen (12, 13)".
4. **In critique (stage 15).** For each leading law, show evidence on the render: the blurred first screen (1, 17), the first two words of every heading (11), the contrast numbers (24), the size and place of the action at 390px (27).
5. **When the person disagrees,** a law is a reason you give, not a veto you use. Say it once, with the evidence, and then the person decides (`mind/identity.md`).
</how_to_use>

<index>
**[01 · The eye](01-eye.md):** how the first glance works.
1. The first glance is a verdict.
2. Familiar structure, new surface.
3. One difference is seen at once.
4. Motion that starts calls the eye; motion that loops is ignored.
5. Eyes follow eyes; real pictures are looked at, stock is not.
6. What looks like an ad is not seen.
7. Nobody sees what they are not attending to.
8. Curves invite, angles alert.

**[02 · Reading](02-reading.md):** how people read on screens.
9. People scan; reading is earned.
10. Give the eye a layer cake, not an F.
11. The first two words decide.
12. The conclusion comes first.
13. The left half and the first two screens get most of the attention.
14. Show, do not make them remember.
15. About four things at once.
16. Easy to read is easy to like.

**[03 · Weight](03-weight.md):** hierarchy, subtraction, minimalism.
17. If everything shouts, nothing is heard.
18. Three sizes, two big things.
19. Few colours, each with a job.
20. Space makes groups; lines are the last resort.
21. Every element pays rent.
22. Minimal means few elements, not little meaning.
23. Beauty buys patience, not usability.
24. Legibility is a number.

**[04 · The path](04-path.md):** where people go, what they choose, what they remember.
25. One view, one first action.
26. Make choosing easy, not merely short.
27. Big and near is fast.
28. Every link smells like where it goes.
29. Answer within a tenth of a second.
30. Progress pulls people forward.
31. A gap pulls.
32. Peaks and ends are what is remembered.
</index>

<gate>Name the intent and the laws that lead it. For the first screen, give the law behind each element. If an element has no law and no requirement behind it, it goes (`mind/editor.md`).</gate>
