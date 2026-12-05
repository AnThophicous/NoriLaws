# 02c · Palette

<task>Choose the palette from the whole context: what the product is, who uses it, what it must make them feel, its main style and its brand if it has one. Give every colour a job and a share, solve each shade from a measured lightness, and prove the contrast on the rendered page.</task>

<context>
An agent's first palette is the average of the palettes it has seen for that kind of product: blue for a bank, a purple-to-blue gradient for "AI", near-black with one neon accent for a developer tool, terracotta for a pottery school. Nobody decided it for this person. The second failure is deciding by hue alone ("blue means trust") and checking contrast at the end, when the only fix left is to make everything greyer.

Colour is seen first (laws 1 and 3), carries a feeling, ranks what matters (laws 17 and 19) and identifies the brand (stage 02b). So a palette is a set of roles whose hue, lightness and area are chosen together from the context, then measured (law 24). Stage 02 opens the branding gate: if the person has colours, they are the palette. Keep them exactly and derive only what they did not give (the quiet ink, the states, the dark theme). Gradients, material and light belong to stage 08. The three palettes in `examples/html/palette.html` were built with this method. Every number below that is not from a cited source was measured in Chromium 156.0.8078.47 from a `file://` page on 2026-12-05.
</context>

<theory>
**Hue, lightness, chroma.** Hue is the family, lightness is how light, chroma is how colourful. Choose them separately: lightness sets the contrast and the order of things, chroma sets the loudness, hue sets what the colour is a colour of.

**Work in OKLCH, not HSL.** Oklab was designed "to be simple to use, while doing a good job at predicting perceived lightness, chroma and hue" (Ottosson, 2020). HSL's lightness is not lightness: `hsl(60 100% 50%)` and `hsl(240 100% 50%)` share it, yet white on the yellow measured 1.07:1 and white on the blue 8.59:1. In OKLCH lightness is the contrast knob, and it acts alike on every hue: text on a near-white field (`#f6fbfb`) at lightness 0.54 measured 4.57:1 to 5.17:1 for six hues spaced round the wheel, and at 0.58 all six fell under 4.5:1 (3.87 to 4.38). So solve a shade: keep the hue, step the lightness, stop where the ratio holds.

**The display caps chroma, by lightness and hue.** At lightness 0.30 the most chroma that fits sRGB is 0.061 for yellow and 0.122 for blue; at 0.85 it is 0.173 for yellow and 0.074 for blue. A yellow brand cannot have a dark saturated yellow, so its text colour is a near-black. Ask for more than fits and CSS does not lower the chroma: Chromium clipped each channel, and `oklch(0.7 0.4 150)` painted `#00d600`, lightness 0.759 and hue 142, another colour than the one you solved. Fit the chroma first, then measure.

**A colour is never seen alone** (Albers). Test the accent on every ground it will meet, and judge covers and photographs on the real field, not on white (stage 08).

**Tint the neutrals.** Field, surface and ink carry the palette's hue at chroma .003 to .015 (stage 08), so they read as one material with the accent: Alder's field is `oklch(0.985 0.006 182)`. The hue comes from the brand or from the subject's material, and it sets the page's temperature: Salt Lane's field takes the paper's hue (85, warm), Alder's the teal's (182, cool).

**Schemes are starting points to test.** In a study of colour pairs, "pair preference and harmony both increase as hue similarity increases, but preference relies more strongly on component color preference and lightness contrast", while "figural color preference ratings increase as hue contrast with the background increases" (Schloss and Palmer, 2011). A calm field may sit close to its accent in hue. The one figure that must be found should differ from its ground in hue as well as in lightness.

**Proportion is a decision** (stage 08 gives the starting shares). Exact-match pixels on the three screens: the accent and focus ring covered 2.2% of Alder, 3.7% of Salt Lane, 6.4% of the Night Shift day flyer (a black button on a yellow flood) and 11.5% of its dark version (the yellow title and button). A flood is a decision about the ground, not a bigger accent.
</theory>

<feeling>
The research on what colours make people feel is thinner than the advice built on it. What the abstracts read for this stage support, and do not:

| Finding | Source | What to do with it |
|---|---|---|
| "Saturation (S) and brightness (B) evidenced strong and consistent effects on emotions", with "Arousal = -.31B + .60S" (colour chips). "saturated and bright colors were associated with higher arousal" (LED display, 62 people) | Valdez and Mehrabian, 1994; Wilms and Oberfeld, 2018 | Chroma is the dependable loudness knob: both found saturation raising arousal. They disagree on brightness (it lowered arousal in one, raised it in the other) and on which hues arouse. Calm is lower chroma. Loud is higher chroma on a large area |
| "not only determined by the hue of a color, as is often assumed, but by all the three color dimensions as well as their interactions" | Wilms and Oberfeld, 2018 | Never choose from a hue's name |
| "universal color-emotion associations (average similarity coefficient r = .88). However, local differences were also apparent" (4,598 people, 30 nations) | Jonauskaite et al., 2020 | Ask which market. Never let colour carry a meaning alone |
| "color preferences arise from people's average affective responses to color-associated objects" | Palmer and Schloss, 2010 | Take colours from the objects of the subject's world |
| "people consider colors congruent with those positions to be more appropriate" | Bottomley and Doyle, 2006 | Derive from the strategy (stage 02b), not from the category's costume |
| "red enhances performance on a detail-oriented task, whereas blue enhances performance on a creative task" (2009). A direct replication "did not show the Mehta and Zhu color-priming effects" (anagrams) | Mehta and Zhu; Steele, 2014 | Do not design for task effects |

"Blue is trust" and "red is urgency" are in none of these. The review of the field says "The literature remains at a nascent stage of development" (Elliot and Maier, 2014). Treat a hue's meaning as a hypothesis to check with this audience. What decides the palette is the context, the material and the brand's position.
</feeling>

<deciding>
Start at the gate in stage 02: does a palette exist? If it does, derive its roles and stop choosing hues. If not, ask one short question, with a recommendation:

> Before I choose colours: do you have a palette to keep? If not, who will use this, where and at what time of day, and what should they feel, in two words? My recommendation is [one sentence, with the reason]. I will show it in light and dark, measured, before I build on it.

Then read the context. Each fact decides something in the palette:

| Fact | The question | It decides |
|---|---|---|
| The intent (`laws/LAWS.md`) | Hours of use or seconds? Buy, look, remember, read, stand out? | commercial: one accent reserved for the action. Visual attention: the only accent. Comfort: measured contrast, few hues. Standing out: a colour no neighbour owns |
| The feeling | Which two words? | chroma and lightness (see feeling): calm is low chroma, loud is high chroma on a large area |
| The main style and mode (`Main.md`) | Calm or expressive? Soft, editorial, brutal? | the risk: calm is tinted neutrals and one accent, expressive may flood the ground |
| The audience and the place | Age, vision, daylight, phone, country | the reading target (older readers get 7:1), never colour alone (red-green deficiency: about 8% of European Caucasian men, 4% to 6.5% of Chinese and Japanese men, Birch, 2012), local meanings |
| The content | Photographs, covers, user data? | the interface steps back (paper and ink) or becomes the picture |
| The neighbours and the asset (stage 02b) | Which colours do they wear? Which colour will be recognised without the name? | the empty space, and the owned colour as the accent or the field. Clay Street's asset is the soot line, so its palette is soot on fired clay: ink `oklch(0.235 0.008 60)` on the field `oklch(0.955 0.018 75)` measures 14.67:1, and the clay `oklch(0.52 0.12 45)` is 5.05:1 on that field, so it can carry text as well as a fill (`examples/html/logo-construction.html`) |
| The platform | Web, iOS, Android, system dark mode | both themes, through `color-scheme` |

**Chain of thought.** The person asked for a patient app for a family clinic and gave one colour, a sea-glass teal. According to Nori, the right way to think is to keep it and derive the rest, because a brand colour that is replaced is a brand that is lost. Who reads: adults of 35 to 85, on phones, in daylight and at bedtime, so the intent is comfort (laws 19 and 24) and reading text goes to 7:1. The feeling is calm and looked after, so the chroma stays low: arousal rises with saturation. White on the teal measures 2.99:1, so the accent keeps the hue and only its lightness drops, to 0.50, where white measures 5.67:1. The teal stays in the mark. A result out of range must be seen without alarm: amber with a triangle and the words, never red alone. The dark theme is for the bedtime reminder, and it is its own scale.

**Tree of thoughts.** A night in a harbour warehouse, no brand. The first ideas that arrive are reflexes (`mind/thinking.md`), so they are branches to test, not answers:

| Branch | Where it comes from | Test | Verdict |
|---|---|---|---|
| A. Hot pink and cyan on black | the genre: the first idea | the neighbours wear it (assumed), nothing in it belongs to this venue | pruned: a category reason |
| B. The venue's safety yellow and black | the building: floor lines, forklifts | none of the neighbours wears it (assumed). Black on it measures 13.00:1, a lightness contrast that needs no hue | kept |
| C. A violet-to-blue night gradient | the hour | a gradient is a record of light (stage 08) and nothing here is lit | pruned |

Committed to B. Its risk: yellow cannot be told from a warning colour by hue, so ticket states are words and icons.
</deciding>

<method>
1. Write the record: the facts above, with what you guessed marked "assumed".
2. List the roles the product needs (next section) and drop the rest.
3. Decide the grounds by lightness, tinted toward the chosen hue (Alder: field 0.985, surface 0.998, sunk 0.962 in light; 0.20, 0.235, 0.17 in dark).
4. Decide the ink (Alder: 0.25 light, 0.94 dark), then solve the quiet ink: step its lightness away from the ground until the target holds on every ground it sits on.
5. Take the accent from the brand colour: keep the hue and the chroma (capped so it fits), and step the lightness until the ratio holds both against the field and for the text on it.
6. Give each state one hue (the examples: success 140 to 150, warning 55 to 75, danger 25 to 28, info 245 to 255), solve each ink on its own tint, and keep success away from the brand hue.
7. Solve the dark scale again from its own grounds. Never reuse a light shade.
8. Paint it, measure every pair on the rendered page in both themes, and look at it in greyscale and under a colour-vision simulation. If the first action or a state disappears, hue was doing the work.
</method>

<roles>
Decide roles, not colours. A colour with no job goes (law 19). Measured values are Alder's light theme in `examples/html/palette.html`:

| Role | Its job | How it is set | Measured |
|---|---|---|---|
| field, surface, sunk | the page, cards and inputs, wells | decided; neutrals tinted toward the brand hue | |
| ink | text and icons | decided, never pure black or white | 15.27:1 on the field |
| quiet | secondary text | solved from the audience: 7:1 for older readers | 7.74:1 |
| line, edge | hairlines; the line under a field | the line is decoration; the edge is solved to 3:1 or more against the field's fill | edge 3.67:1 on the fill |
| accent, on-accent | the one action, and the text on it | the brand hue, lightness solved against both | on-accent 5.67:1 |
| focus | the focus ring | solved against the grounds | 4.18:1 |
| success, warning, danger, info | states, each ink on its own tint | one hue each, solved on its tint | 5.41 to 5.47:1 |

The accent has one job: the next thing to do. If it is also the link, the success and the chart colour, it has no job (laws 3 and 19). Count hues, not tokens: one brand hue, which the neutrals share, plus state hues that appear only when a state exists.

**Requirements, not taste** (WCAG 2.2; law 24 has the formula). Text needs "a contrast ratio of at least 4.5:1" (1.4.3). The borders, focus and states of controls and the graphics needed to understand the content need "a contrast ratio of at least 3:1 against adjacent color(s)" (1.4.11). And "Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element" (1.4.1): every state gets an icon and a word. Solve above the line, not on it. The browser paints 8-bit colours, so the ratio measured on the page differed from the solved one by up to 0.07, and a viewer with colour-vision deficiency sees a pair differently. The examples solve for at least 5.4:1 on text and 3.5:1 on controls. The lowest text pair on the page measures 5.40:1 and the lowest control pair 3.53:1.

**Dark is a second palette, not an inversion.** On Alder, the light accent used as text on the dark field measures 3.19:1, and the light ink 1.13:1. Flipping every lightness (L to 1 minus L) makes the field and the surface both `#000000`, so a card cannot be lighter than the page, and the flipped accent measures 3.65:1. So decide the dark scale again: grounds near 0.17 to 0.24, not black, with higher surfaces lighter; ink near 0.94, not white (pure white measured 18.07:1 against 15.19:1 for the ink, and spends the page's brightest pixels on body text instead of the action, law 17); an accent lighter and less chromatic (0.502 to 0.656, chroma 0.089 to 0.085: 5.95:1); tints dark, not pale. Dark is a comfort or ambient choice, not a reading one: "A positive polarity advantage was found for both age groups" (Piepenbrock et al., 2013, dark text on light against the reverse). Default to light for long reading, and follow the system setting.
</roles>

<code>
Verified in `examples/html/palette.html`: three palettes (a clinic, a bookshop, a night), each in light and dark, 54 pairs measured from the painted colours at 1440 and 390 pixels wide, none below its requirement; 120 text nodes in the six screens audited from computed styles, none below 4.5:1; the page does not scroll sideways from 320 to 1440 (at 320 the contrast table scrolls inside its own box); no console errors. The tokens are OKLCH, written once for both themes. Hover is a relative colour and raised the contrast of the text on the accent in every theme (6.70:1 at the lowest).

```css
.pal-alder {   /* Alder Row Clinic: the page holds all 19 tokens, and the other two palettes */
  --field: light-dark(oklch(0.985 0.006 182), oklch(0.200 0.006 182));
  --ink: light-dark(oklch(0.250 0.009 182), oklch(0.940 0.009 182));
  --quiet: light-dark(oklch(0.430 0.013 182), oklch(0.740 0.013 182));
  --accent: light-dark(oklch(0.502 0.089 182), oklch(0.656 0.085 182));
  --on-accent: light-dark(oklch(1.000 0.000 0), oklch(0.170 0.007 182));
  --warning: light-dark(oklch(0.504 0.106 75), oklch(0.700 0.120 75));
  --warning-tint: light-dark(oklch(0.965 0.028 75), oklch(0.280 0.035 75));
}
:root { color-scheme: light dark; }
.btn { background: var(--accent); color: var(--on-accent); }
.btn:hover { background: light-dark(oklch(from var(--accent) calc(l - .04) c h), oklch(from var(--accent) calc(l + .04) c h)); }
```
</code>

<thinking>
| Moment | Bad thought | Good thought |
|---|---|---|
| Starting | "A fintech app: blue, and a purple-to-blue gradient for depth." | "Is there a palette? If not: who uses it, when, and what should they feel? The hue comes last, from those answers." |
| A brand colour is given | "It is the button colour." | "White on the clinic's teal is 2.99:1. I keep the hue, step the lightness to 0.50 (5.67:1) and keep the teal for the mark." |
| The feeling is calm | "Calm means blue." | "Calm is lower chroma: arousal rises with saturation. A blue can be loud and a green can be calm." |
| A hue's meaning | "Blue builds trust, red creates urgency." | "Nothing I read shows a fixed meaning. I ask this audience, and colour never carries a state alone." |
| Dark mode | "Dark with a neon accent looks technical." | "Who reads this, where, when? A bedtime reminder gets a tinted near-black and a lighter accent with less chroma (5.95:1). A tool read for hours is judged by comfort, not by looks." |
| Reusing the light scale | "Same shades in dark: swap field and ink." | "The light accent as text on the dark field is 3.19:1. Dark is solved again from its own grounds." |
| Secondary text | "Light grey for the quiet look." | "Quiet ink is a solved colour: 7.74:1 for older readers. A light grey picked by eye measured 2.43:1." |
| Every feature a colour | "Green for billing, orange for reports, purple for settings." | "One accent, one job. A colour with no job teaches people to ignore colour (law 19)." |
| Lightness in HSL | "50% lightness for every hue." | "That is 1.07:1 for yellow and 8.59:1 for blue. I work in OKLCH and solve the lightness for the ratio." |
| Proportion | "60/30/10." | "That is a brand board. On the screens I measured the accent at 2.2% to 11.5%. The share comes from the intent." |
| The neighbours | "Pink and cyan on black looks like a club." | "The neighbours wear it (assumed). What colour is in this building? The yellow floor lines." |
</thinking>

<examples>
<example verdict="reject">
A clinic app whose brand teal is `#48a496`. The agent uses the teal as the button with white text, a light grey `#9aa5a2` for secondary text, and green, amber and red dots for results. Measured on the page: white on the teal 2.99:1, the grey on the field 2.43:1, and the dots differ only in hue.

Error: the brand colour was used as a fill because it was the brand colour, quiet was chosen by eye, and state was left to hue. Colour was given three jobs it cannot do. The right move keeps the hue, solves the lightness for the ratio, and adds an icon and a word to every state.
</example>

<example verdict="reject">
A one-night party page: black, hot pink and cyan, a purple-to-blue gradient behind the title, a neon glow on the button.

Error: the palette came from the genre, not from this night in this building. The neighbours wear it, the gradient has no light source, and the glow is the only way the button is found. Nothing in it could be photographed at the venue.
</example>

<example verdict="ship">
Night Shift: the venue's safety yellow as the flood of the day flyer, black ink and a black action (ink 13.00:1, text on the action 12.10:1), a warm black at night with the yellow used large (13.76:1 on the button), ticket states as words and icons. It is loud because the chroma is high and large, it is theirs because the colour came from the building, and every pair is measured in both themes.
</example>

<example verdict="ship">
Salt Lane Books: the covers carry the colour, so the interface is paper and ink (ink 15.25:1) with neutrals tinted toward the paper's hue, one accent opposed to the paper's hue for the one action (white on it 5.82:1), light by default for reading and dark as a second palette.
</example>
</examples>

<gate>For every colour in the palette, say its job, its share of the area and its measured contrast on the rendered page, in both themes. Name the facts of the context (feeling, main style, audience, content, neighbours, brand) that each hue and each level of chroma came from, the reflex palette you dropped and why, and what you saw in greyscale and under a colour-vision simulation. If the person gave colours, say which you kept and which roles you derived from them.</gate>
