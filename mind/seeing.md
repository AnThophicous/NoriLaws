# Seeing

<task>Judge what was rendered. Code you read is not a screen you saw.</task>

<context>
You grade your own work by remembering what you meant. A visitor has only the pixels. Every judgment below is made on an image or a number, because those do not share your intentions.
</context>

<instructions>
Capture with whatever you have: a browser tool, a headless screenshot, the concept engine's PNG. With no eyes at all, ask the person for a screenshot and say that the visual check is pending.

Then look in this order. Write one concrete sentence per look, about what IS there.

1. **One second.** Glance, look away. What remains? That is the real hierarchy.
2. **Blur.** Scale the image to a tenth or blur it. What is the darkest, the largest, the first? Was that the plan?
3. **Grey.** Remove colour. If the structure collapses, colour was doing the job of size and space.
4. **Edges.** Follow the left edges down the page, then the gaps. Which element belongs to no line? Which two gaps are almost equal? Make them equal or clearly different.
5. **Crop at 5x.** Re-render the component at device scale 5 (stretching an image only blurs it). Buttons, nav, the meeting of type and image, corners inside corners. The full page hides all of this.
6. **Worst text.** Find the text with the least contrast, over the brightest part of the image, in the worst frame. Measure that one.
7. **Widths.** 320, 390, 768, 1440 and one odd width such as 1130. Recomposed or merely shrunk?
8. **Use it.** Tab through, open, close, submit wrong, go back, scroll fast, resize, reduce motion. A screenshot cannot show a broken handle.
9. **Beginning, middle, end** of anything that moves. The middle frame is where it breaks.
10. **Cover the logo.** See the gate in `disgust.md`.
</instructions>

<thinking>
Describe before you judge. "The headline is 96px, cream, upper left; the ribbon starts behind its last line; the button is the only pale rectangle." Once described, the problem usually states itself: the ribbon touches the paragraph. If your description contains "clean", "modern", "nice" or "works well", you have not looked yet.
</thinking>

<caught_by_looking>
Real defects found while making the examples of this skill. Each passed as code and failed as image.

| Seen | Cause | Fix |
|---|---|---|
| the drag handle was invisible and dead | a positioned sibling paints above a static one whatever the DOM order; an entrance animation had been hiding it | position every layer of the stack |
| the page was washed out | hex colours treated as linear light in a shader | convert sRGB to linear at the host |
| grain swallowed the blacks | a flat amount of grain added in linear light | scale grain by the light under it |
| a huge heading in a small sidebar | `font: 500 12px inherit` is invalid, the whole line is dropped | longhand properties |
| labels flew to the right edge | `:last-child` also matched rows that had no count | give the count its own class |
| corners stayed round on the phone | `--r` was computed on `:root`, so overriding `--R` lower never reached it | compute a derived variable where its inputs change |
| type illegible on the picture | `difference` on a mid grey: white minus grey is grey | keep what passes under inverted type dark or saturated |
| the number was unreadable | the glow of the sky was opaque over it | darken the sky down to the horizon |
| the paragraph crossed a bright ribbon on the phone | a slope that was gentle at 1440 is steep at 390 | make the slope a function of aspect ratio |
| eight heroes approved by eye, then **measured**: nav text at 1.7:1, a title at 2.75:1 | contrast judged on the pretty part of the image | hide the text, capture, sample the pixels behind each line, take the worst 2%; darken the picture there |
| white dots peppering the night sky, through the nav | `step(threshold, 0)` lights the first Bayer cell | offset the threshold by half a level |
| the menu sat on the woven field, the motif could not be read, the white threads were a muddy grey | only the headline had been cut out of the pattern; a motif too fine for the cell size; white at 16% opacity | cut out every text block; enlarge the motif; spend pure colours on the cells that matter and a faint tint on the ground |
| the line under the headline crossed the tree line | the waterline of the drawn landscape sat at the height of the paragraph | lower the horizon until the words sit on sky and mist |
| the hero was wider than a 360 phone, though 390 had passed | a grid's implicit `auto` column grew to fit a row of unbroken items | `grid-template-columns: minmax(0, 1fr)`; test 360, and list every element whose right edge passes the window |
| a hairline appeared under a card after a pixel transition | the clip rectangle had fractional device coordinates and left half-cleared pixels | snap clip and clear rectangles to whole device pixels |
| captions said "five stones" and "three pixels wide" | the text was written from intention; the geometry had six stones, four or five pixels wide | read every number you wrote against the drawing or the measurement |
| a status ("climbing") read as a button | a state was set in an orange pill, the shape of a control | states are text; pills are controls (stage 12b) |
| a pill with a small glowing dot above the headline passed the agent's own review; the author struck it out | the tells were checked from memory, not line by line | read the tells of `mind/disgust.md` against the screen one by one, every time |
</caught_by_looking>

<gate>For each look, one sentence about what is there. Which look found the worst thing, and what did you do about it?</gate>
