# 09 · The director's cut

<task>Watch your work as a stranger, cut what does not serve the film, measure what you claim, and tell the person plainly what was bad, what was not worth it, what stays because it is logical, and what is still placeholder.</task>

<context>
A film is finished in the cutting room. Directors remove scenes they love because the film is better without them. Agents do the opposite: they keep everything they built, because building it felt like progress, and report the result as a success.

In this mode the temptation is stronger, because every effect took effort. The cure is a protocol you run every time, and a ledger you show the person.

Measurements are not taste. A film can pass every measured gate (contrast at every shot, frame rate on a weak GPU, reduced motion) and still be dull, or look cheap next to the person's references. Numbers catch defects; only a cold watch and the person catch dullness. So show the key frames before you build the film, show the rough cut before you polish it, and compare your frames side by side with the references the person gave you. Honest reports are part of the craft: a person who reads "this did not work, I removed it" trusts the rest of the report.
</context>

<protocol>
1. **Cold watch.** Open the build fresh, at 390px first, then at 1440. Scroll the whole film once without touching code, at the speed of a curious stranger, then once fast, then backwards. Write three lines: what you felt, what you remember, what annoyed you. Do not explain them away.
2. **Shot by shot.** Render every row of the storyboard at its scroll position, at both widths, with and without reduced motion. For each: is the line fully readable (contrast measured on the rendered pixels, not on the CSS colours)? Does the picture obey the line? Is there anything the eye lands on that you did not intend?
3. **The cut list.** Run the inventory from `mind/editor.md` on every element and effect. Each gets one verdict: keep, change, or cut. When unsure, cut, render, and look again.
4. **The device pass.** The weakest GPU you can reach, a phone viewport with CPU throttling, reduced motion, keyboard only, WebGL disabled, a slow network. Each one produces a screenshot or a number.
5. **The jury score** from `01-judges.md`, harshly, with one sentence of evidence per criterion.
6. **The ledger**, written for the person, in their language.
</protocol>

<ledger>
Four lists and one sentence. Every line has a reason.

| List | What goes in it |
|---|---|
| **Kept, because it is logical** | Elements and effects that serve the logline, with the reason in one line each. |
| **Cut** | What was built and removed, and why. This list proves the judgement. |
| **Not worth it** | What was tried or considered and abandoned because its cost (bytes, frames, attention, time) exceeded its value. |
| **Placeholder or unverified** | Invented content, facts not confirmed, images to replace, what you could not test. |
| **The weakest thing left** | One sentence. If you cannot name it, you have not looked hard enough. |
</ledger>

<worked_example name="A ledger for the Small Hours rough cut (illustrative: the film in ISLAND.md is a paper example)">
**First cold watch.** The night frames hold. On a phone the oven shot passes in one flick of the thumb, because the scroll shares were tuned with a mouse wheel at 1440. The flour drifting over every shot was invisible after five seconds.

**Kept, because it is logical**
- Real stills, one per shot, from one tripod position per room: the night is the bakery's own.
- The clock in every line: it is the structure of the story.
- The push in at the oven, the only camera move, saved for the peak.
- Sound off until asked; the crackle arrives with the peak and nowhere else.
- The end as information: price, weight, pick-up hours, one button.

**Cut**
- Flour particles drifting over every shot: a loop that stops being seen and never stops costing attention and frames.
- Steam drawn in WebGL over the peak still: the photograph already had steam, and the fake one floated in front of it in the wrong light.
- A counter of loaves sold ticking up during the film: invented data, and a second idea.
- The logo animating at the start: the name is a time, and the first line already says it.

**Not worth it**
- A 3D oven: weeks of modelling for a shot the photograph does better.
- Snapping the scroll to each shot: it took the playhead away on trackpads.

**Changed**
- The scroll share of the peak on phones, measured with a thumb at 390 wide, not with a wheel.

**Placeholder or unverified**
- The bakery, the street, the prices and the hours are invented.
- The oven temperature and the singing crust are true of sourdough in general; a real bakery confirms its own numbers.
- The photographs do not exist yet.

**The weakest thing left**
- Shot 2 explains instead of showing. A close-up of the dough's bubbles would say "eighteen hours" without the sentence.
</worked_example>

<engineering_notes>
Lessons from real builds of scroll films, true beyond any one page:
- Points and hairlines drawn in canvas pixels become squares when the host lowers the resolution. Size fine detail in CSS pixels.
- A `backdrop-filter` on a fixed bar over a moving canvas costs a blur pass on every frame, and its thin translucent fill lets bright details show through the label. A plain tinted fill reads better and costs nothing.
- Judge a GPU on the median of several frames, never on one hitch (a font loading, a cold browser). `examples/html/lib/nori-gl.js` does this, and retries a frozen field after 5 and 15 seconds.
- Move work that depends only on the story position from the shader to the CPU: it is computed once per frame, not once per pixel.
</engineering_notes>

<what_to_cut_in_this_mode>
The usual suspects. Each can be right in some film; none is right by default.

| Element | Cut unless |
|---|---|
| A "scroll down" indicator that bounces forever | it disappears after the first scroll and the first frame truly gives no hint |
| An intro animation longer than about 1.5 s | the intro is the idea itself |
| A modal asking to enable sound | never; use a toggle in the bar |
| A preloader that counts on a timer | never; measure real work, or show content first |
| A custom cursor | the cursor is a tool or a light in the story |
| Letter-by-letter text animation on sentences | the sentence is one or two words |
| A marquee of logos, skills or awards | it is the idea, not a filler |
| The same call to action in every shot | the film is long and the action is the point at every moment |
| Glass, blur or glow on interface chrome | the world is made of that material |
| Award badges overlaid on the work | the person insists, and then small, at the end |
</what_to_cut_in_this_mode>

<report>
The message to the person, in their language, short:

1. What was built, in one sentence (the logline).
2. How it was checked: widths, motion settings, devices, numbers (frame rate, size, contrast).
3. The ledger: kept, cut, not worth it, placeholder.
4. The jury self-score and the weakest criterion.
5. What you recommend next, and what you need from them (real content, real photographs, the facts to confirm).
6. The mode is off (`island/bin/island.sh off`), or still on if the work continues.

Never write "stunning", "immersive" or "award-winning" about your own work. Show the frames and the numbers; let the person say it.
</report>

<gate>Paste the ledger with every list filled. Attach the shot-by-shot renders at both widths, the device pass numbers, and the jury score with its evidence. If the "Cut" list is empty, run the protocol again: you did not cut, you only looked.</gate>
