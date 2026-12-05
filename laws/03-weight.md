# Laws 17 to 24 · Weight

<context>
Weight is what the eye feels before it reads: what is first, what belongs together, what is loud, what is quiet. Interpreting an interface is mostly reading its weight. What weighs the interface down leaves; what is essential stays. These eight laws are about hierarchy, subtraction, and minimalism done right.
</context>

<law n="17" name="If everything shouts, nothing is heard">
<rule>Contrast is a budget. Each view has a first thing, a second, a third, and everything else is quiet. Raising one element lowers all the others; raising all of them raises none.</rule>

<why>Gordon, on visual hierarchy: "If everything is contrasted, then nothing stands out."</why>

<think>Blur the view (law 1's squint) and name what is first, second and third. If two things tie for first, demote one. If something you did not choose lands among the first three (a badge, a decorative shape, a bright photo corner), it is stealing weight: quiet it or remove it.</think>

| Bad thought | Good thought |
|---|---|
| "The features are important too, make them bold." | "Being important does not mean being first. The features stay in text weight so the offer can be first." |
| "Make it pop: bigger headline, brighter button, bolder subheading." | "Popping is relative. I make one thing larger by making the rest smaller." |

<source>Gordon 2021, "Visual Hierarchy in UX: Definition", Nielsen Norman Group.</source>
</law>

<law n="18" name="Three sizes, two big things">
<rule>Use about three type sizes in a view (small, medium, large) and let at most two elements be big. The jump between the large size and the rest is what creates weight.</rule>

<why>Gordon's best practices for scale: "Use no more than 3 sizes — small, medium, and large." "Limit how many elements are big to a maximum of 2".</why>

<think>List every size in this view, including labels, captions and buttons. More than three or four? Merge neighbours. Count the big elements: a headline and an image is two; adding a big number, a big quote and a big icon makes five, and the view has no centre.</think>

| Bad thought | Good thought |
|---|---|
| "Each section gets its own heading size so it feels varied." | "One heading size per level across the page. Variety comes from content, not from sizes." |
| "The stat, the headline and the illustration should all be large." | "The headline and the photograph are the two big things. The stat becomes a sentence." |

<example>
```css
:root {
  --step-small: .875rem;                                   /* labels, captions */
  --step-text: clamp(1.0625rem, 1rem + .25vw, 1.1875rem);  /* reading */
  --step-display: clamp(3rem, 1.2rem + 7vw, 7.5rem);       /* the one big line */
}
```
</example>

<source>Gordon 2021, Nielsen Norman Group.</source>
</law>

<law n="19" name="Few colours, each with a job">
<rule>Give colour roles, not decoration. Keep to about two main and two secondary colours, and to about three levels of contrast in a complex design. Reserve the accent for the one thing that must be found (law 3).</rule>

<why>Gordon: "limit your color use to 2 primary and 2 secondary colors." "Use no more than 3 contrast variations for complex designs."</why>

<think>For each colour on the page, say its job in one word: field, ink, quiet ink, line, accent, danger. If a colour has no job, it goes. If two colours do the same job, merge them. The palette's method is stage 02c.</think>

| Bad thought | Good thought |
|---|---|
| "Each feature gets its own colour, it's more fun." | "Colour that means nothing teaches people to ignore colour, and then the accent stops working." |
| "Grey text at five levels for nuance." | "Ink, quiet ink, and the field. Three levels, each measured (law 24)." |

<example>
```css
:root {
  --field: oklch(0.985 0.006 85);   /* the page */
  --ink:   oklch(0.27 0.012 70);    /* text and lines */
  --quiet: oklch(0.47 0.01 70);     /* secondary text: 6.55:1 on the field (ink is 14.45:1) */
  --accent: oklch(0.55 0.15 40);    /* the one action: white on it is 5.18:1 */
}
```
</example>

<source>Gordon 2021, Nielsen Norman Group.</source>
</law>

<law n="20" name="Space makes groups; lines are the last resort">
<rule>Things that are close read as one group. Things that share a region (a background, a surface) read as one group even when far apart. Group with space first, with a shared surface second, and with a line or a border last.</rule>

<why>Proximity is one of the oldest Gestalt principles of grouping. Palmer added common region: elements inside one bounded area are grouped together, and the region can override proximity ("Common region: A new principle of perceptual grouping").</why>

<think>Remove every border and background in your head. From the empty space alone, can you tell what belongs with what? If not, the spacing is wrong, and a border would only hide that. Keep surfaces for things that are objects (a product, a dialog, a ticket), not for every group.</think>

| Bad thought | Good thought |
|---|---|
| "Each feature in a card with a border and a shadow, so it's organised." | "Space inside a group is small, between groups large, between sections larger. Cards only for things you could pick up." |
| "Add a divider between every section." | "If the sections need dividers to be told apart, the space between them is too small." |

<example>
```css
:root { --in: .5rem; --between: 1.5rem; --section: clamp(4rem, 2rem + 8vw, 8rem); }
.group > * + * { margin-block-start: var(--in); }
.groups > * + * { margin-block-start: var(--between); }
main > section + section { margin-block-start: var(--section); }
```
</example>

<source>Palmer 1992, Cognitive Psychology 24(3).</source>
</law>

<law n="21" name="Every element pays rent">
<rule>What weighs the interface down leaves; what is essential stays. For each element, name the job it does for this person's goal. If it has none, remove it. Then remove one more thing, look again, and put it back only if the page now fails.</rule>

<why>Rams, the tenth principle: "Good design is as little design as possible." Moran defines the minimalist strategy as one "that seeks to simplify interfaces by removing unnecessary elements". Every element costs attention (law 17), adds complexity at first sight (law 1) and asks memory to hold it (law 15).</why>

<think>Run the inventory from `mind/editor.md` on the view: every element, its job, the requirement it meets (`mind/requirements.md`). Badges, decorative icons, "trusted by" rows without real names, a second call to action, a counter, an illustration that repeats the headline: each must answer what the page loses without it.</think>

| Bad thought | Good thought |
|---|---|
| "Landing pages have a 'Trusted by' row, so add one." | "Do they have clients who agreed to be named? No: no row. Yes: a sentence where the doubt appears." |
| "It looks empty; add some icons to the features." | "Empty is not the problem. Is the hierarchy clear? If so, the space is working." |

<source>Dieter Rams, ten principles for good design. Moran 2015, "The Characteristics of Minimalism in Web Design", Nielsen Norman Group.</source>
</law>

<law n="22" name="Minimal means few elements, not little meaning">
<rule>Minimalism removes the unnecessary, never the necessary. Navigation people need, legible contrast, labels, and the information that decides all stay. A minimalist landing page is still a landing page: it presents a product, must be found, needs a hook and one action. Fewer things, each one heavier.</rule>

<why>Moran warns that minimalism done wrong hurts the task: "Just make sure you aren’t making your users’ primary tasks more difficult by removing or hiding content they need." "make sure you aren’t hiding tools or links that are critical to the tasks you want your users to perform". "Make sure your color scheme uses enough contrast to be legible to people with limited vision or color blindness."</why>

<think>The person said "minimalist". Think it through, in Nori's order: the style decides how few elements there are and how quiet they are. The job decides what must stay. For a landing page that is the hero composition, the exact type hierarchy, the hook, the offer, the action and the search basics (stage 14c). For an app it is every control the task needs. Remove decoration, never function.</think>

| Bad thought | Good thought |
|---|---|
| "Minimal: hide the menu behind an icon on desktop, light grey text, no labels." | "Minimal: four visible links, ink text, one photograph, one sentence, one action, and nothing else." |
| "Minimal, so a white page with a centred headline and a button." | "It is still a landing page. I choose the hero composition that fits from the references, set an exact hierarchy, and make each of the few elements heavier." |

<source>Moran 2015, Nielsen Norman Group. See also `mind/requirements.md` (style is not the job).</source>
</law>

<law n="23" name="Beauty buys patience, not usability">
<rule>Attractive interfaces are perceived as easier to use, and that perception survives use. So beauty is worth the work. It also hides real problems from you and from the people you test with. Judge usability by using, never by looking.</rule>

<why>Kurosu and Kashimura found that apparent usability was "strongly affected by the aesthetic aspects rather than the inherent usability." Tractinsky and colleagues found that "the degree of system's aesthetics affected the post-use perceptions of both aesthetics and usability, whereas the degree of actual usability had no such effect." Moran on the consequence: "this effect can mask UI problems during usability testing."</why>

<think>When a screen looks finished, become suspicious. Use it: by keyboard only, on a phone at 390px, on a slow network, with a wrong input, with 200% zoom. Watch for the moment the beauty stops helping. Report what you used, not what you saw (`mind/seeing.md`).</think>

| Bad thought | Good thought |
|---|---|
| "It looks great, ship it." | "It looks great, so I trust my eyes less. I run the booking path by keyboard and on a phone." |
| "The testers liked it, so it's usable." | "They liked how it looks. Did they finish the task, how fast, with which errors?" |

<source>Kurosu and Kashimura 1995, CHI '95 conference companion. Tractinsky, Katz and Ikar 2000, "What is beautiful is usable", Interacting with Computers 13(2). Moran 2024, "The Aesthetic-Usability Effect", Nielsen Norman Group.</source>
</law>

<law n="24" name="Legibility is a number">
<rule>Contrast is measured, not judged by eye: at least 4.5:1 for text, 3:1 for large text, 3:1 for the visible edges and states of controls and for meaningful graphics. Targets are at least 24 by 24 CSS pixels; this skill asks for 44 where there is room.</rule>

<why>WCAG 2.2, success criterion 1.4.3: "The visual presentation of text and images of text has a contrast ratio of at least 4.5:1", and large-scale text "at least 3:1". Criterion 1.4.11: user interface components and graphics need "a contrast ratio of at least 3:1 against adjacent color(s)". Criterion 2.5.8: "The size of the target for pointer inputs is at least 24 by 24 CSS pixels". Legible text is also fluent text (law 16).</why>

<think>Measure on the rendered pixels, not on the tokens: text over a photograph, over a gradient, over glass, in hover and disabled states, in dark mode. A colour that passes on white may fail over the image behind it. Write the ratios in the delivery report.</think>

| Bad thought | Good thought |
|---|---|
| "The grey looks readable on my screen." | "#8a8780 on the paper colour #fbf8f3 measures 3.38:1. It fails for text. The quiet ink goes darker." |
| "The headline is over a dark photo, so white is fine." | "The photo has a bright sky in the corner where the second line falls. I measure there and add a scrim if it fails." |

<example>
The WCAG contrast ratio between two colours. Verified with Node: #767676 on white gives 4.54, #777777 gives 4.48, black on white gives 21.

```js
const luminance = (hex) => {
  const [r, g, b] = hex.match(/\w\w/g).map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
contrast('#767676', '#ffffff');   // 4.54
```
</example>

<source>W3C, Web Content Accessibility Guidelines (WCAG) 2.2: success criteria 1.4.3, 1.4.11 and 2.5.8.</source>
</law>
