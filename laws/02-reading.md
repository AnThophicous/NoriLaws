# Laws 9 to 16 · Reading

<context>
On a screen, reading is a decision the visitor makes after scanning. Eyes jump three or four times a second, land on a few words, and decide whether the page deserves more. These eight laws are about writing and setting text for that behaviour, so that a person who reads only what their eyes land on still gets the message and goes straight where they need to go.
</context>

<law n="9" name="People scan; reading is earned">
<rule>Write every page to be scanned: headings that say something, short paragraphs with one idea each, the key words where the eye lands. Word-by-word reading happens only after the person has decided to stay.</rule>

<why>Nielsen's studies: "People rarely read Web pages word by word; instead, they scan the page, picking out individual words and sentences." "79 percent of our test users always scanned any new page they came across; only 16 percent read word-by-word." The eye samples in jumps: Potter describes the visual system extracting meaning "with every new eye fixation, three or four times a second."</why>

<think>Read your page as a scanner: only the headings, the first words of paragraphs, the bold words, the buttons. Does that skeleton tell the whole argument and lead to the action? If the skeleton is "Welcome / Our story / Services / Contact", it says nothing.</think>

| Bad thought | Good thought |
|---|---|
| "A rich paragraph about our philosophy shows we care." | "Heading: what they get. One sentence: the proof. One link: the next step. The philosophy can live one click deeper." |
| "Short copy looks lazy." | "Short copy that says the specific thing is the opposite of lazy." |

<example>
```html
<!-- the skeleton a scanner reads is the whole argument -->
<h2>Make a cup in your first evening</h2>
<p><strong>No experience needed.</strong> You throw on the wheel, we fire it in the wood kiln, you collect it ten days later.</p>
<a href="#book">Book a trial evening</a>
```
</example>

<source>Nielsen 1997, "How Users Read on the Web", Nielsen Norman Group. Potter, Wyble, Hagmann and McCourt 2014, Attention, Perception and Psychophysics 76(2).</source>
</law>

<law n="10" name="Give the eye a layer cake, not an F">
<rule>Without cues, eyes fall into an F: a long first line, a shorter second, then down the left edge, missing the right and the bottom. Give strong, regular headings and subheadings so people can scan in layers and stop at the one they need.</rule>

<why>Pernice: "The F-pattern is the default pattern when there are no strong cues to attract the eyes towards meaningful information." "Make no mistake, the F-shaped scanning pattern is bad for users and businesses". And the better pattern: "The layer-cake scanning pattern consists of fixations placed mostly on the page's headings and subheadings." "Aside from reading almost every word, the layer-cake pattern is by far the most effective way in which users can scan pages."</why>

<think>Squint at the page: do the headings form a ladder down it, evenly spaced, clearly larger or bolder than the text? Could someone stop at any rung and know where they are and what is below? A heading every screen or so is a good rhythm for a landing page.</think>

| Bad thought | Good thought |
|---|---|
| "Bold phrases scattered through long paragraphs will guide them." | "Scattered bold is spots, not layers. Each section gets a heading that is a statement." |
| "Headings as labels: 'Process', 'Team', 'Pricing'." | "Headings as statements: 'Fired for 30 hours in a wood kiln', 'Taught by two potters', '€35 for a first evening'." |

<source>Pernice 2017, "F-Shaped Pattern of Reading on the Web: Misunderstood, But Still Relevant (Even on Mobile)". Pernice 2019, "Text Scanning Patterns: Eyetracking Evidence". Both Nielsen Norman Group.</source>
</law>

<law n="11" name="The first two words decide">
<rule>Put the words that carry the meaning at the start of every heading, link, button, list item and title. The rest of the line is read only if the start earned it.</rule>

<why>Nielsen: "Users typically see about 2 words for most list items." His test of list items looked at "the first 11 characters". Pernice adds: "Start headings and subheadings with the words carrying most information", and describes the "bypassing pattern", which "occurs when people deliberately skip the first words of the line" when many lines start with the same words.</why>

<think>Cover everything after the second word of each heading and link. Is it still clear what each one is about? Do several lines start with the same words ("Learn more about...", "Our...")? Then the eye will bypass them all.</think>

| Bad thought | Good thought |
|---|---|
| "Learn more about our evening pottery classes" | "Evening classes: wheel and hand-building" |
| "Our approach to glazing", "Our approach to firing" | "Glazes we mix ourselves", "Firing: 30 hours of wood" |

<source>Nielsen 2009, "First 2 Words: A Signal for the Scanning Eye". Pernice 2017 and 2019. Nielsen Norman Group.</source>
</law>

<law n="12" name="The conclusion comes first">
<rule>Lead with the answer: the offer, the outcome, the price, the date. Details and reasons follow for those who want them. This holds for the page, for each section, and for each paragraph.</rule>

<why>The inverted pyramid, in Schade's definition: "the most important information (or what might even be considered the conclusion) is presented first." Pernice's first antidote to the F-pattern: "Include the most important points in the first two paragraphs on the page."</why>

<think>If a visitor reads only the first sentence of this section, what do they know? Is it the thing they came for, or a warm-up? Agents write warm-ups ("In today's fast-paced world..."); the conclusion is usually the second or third sentence. Move it up.</think>

| Bad thought | Good thought |
|---|---|
| "Founded in 1998 by two friends who loved clay..." | "Make a cup in your first evening. €35, Tuesdays and Thursdays." |
| "First build interest, then reveal the price at the end." | "The price is a fact they need to decide. It goes where they decide." |

<source>Schade 2018, "Inverted Pyramid: Writing for Comprehension". Pernice 2017. Nielsen Norman Group.</source>
</law>

<law n="13" name="The left half and the first two screens get most of the attention">
<rule>Place by value. The most important content goes in the first two screens and toward the start of the line (the left in left-to-right languages). Below that, every section has to earn the scroll.</rule>

<why>Fessenden measured where viewing time goes: "Web users spend 80% of their time viewing the left half of the page and 20% viewing the right half." Vertically, "users spent about 57% of their page-viewing time above the fold", and "74% of the viewing time was spent in the first two screenfuls, up to 2160px."</why>

<think>What must the person who leaves after two screens have seen? The offer, the proof that matters most, the action. Is all of it there? People do scroll when the first screen promises something, so the fold is a slope of attention, not a wall. In right-to-left languages, mirror the reasoning, not just the layout.</think>

| Bad thought | Good thought |
|---|---|
| "The price goes at the bottom, after they are convinced." | "The price is in the first screen, in one sentence. The convincing follows for those who need it." |
| "The important picture goes on the right, the text on the left, because that's the template." | "Text on the left gets read first. If the picture is the argument, it may lead; I decide which one is first." |

<source>Fessenden 2017, "Horizontal Attention Leans Left". Fessenden 2018, "Scrolling and Attention". Nielsen Norman Group.</source>
</law>

<law n="14" name="Show, do not make them remember">
<rule>Show options, labels, examples, previous choices and the current state. Never make people remember something from another screen, a tooltip or a hidden menu to finish a step.</rule>

<why>Budiu: "Recalling items from scratch is harder than recognizing the correct option in a list of choices", and "Recognition is easier than recall because it involves more cues".</why>

<think>At this step, what must the person remember from before: the plan they chose, the format of a code, the meaning of an icon, where a setting lives? Can you show it instead? A label next to every icon in navigation, the chosen class repeated on the payment step, an example inside the field's hint.</think>

| Bad thought | Good thought |
|---|---|
| "Icons without labels look cleaner." | "Unlabelled icons ask for recall. Icon and word in the navigation; a tooltip is not a label." |
| "They chose the class on the previous page, the form doesn't need to repeat it." | "The form starts with 'Wheel, Tuesday 18:30, €35', with a link to change it." |

<example>
```html
<label for="code">Discount code</label>
<p id="code-hint" class="hint">8 letters, for example CLAY2026</p>
<input id="code" autocomplete="off" aria-describedby="code-hint">
```
</example>

<source>Budiu 2024, "Memory Recognition and Recall in User Interfaces", Nielsen Norman Group.</source>
</law>

<law n="15" name="About four things at once">
<rule>Working memory holds about four chunks. Group information in sets of about four, and never require people to hold more than that in mind to make one decision or finish one step.</rule>

<why>Cowan's review: Miller's famous "seven" "was meant more as a rough estimate and a rhetorical device than as a real capacity limit", and the evidence points to "A single, central capacity limit averaging about four chunks". Chunking (a phone number in groups, features under a few headings) lets more fit inside four.</why>

<think>Count what the person must keep in mind at this decision: the plans and their differences, the steps of a process, the items of a menu. More than four? Chunk them under a few headings, show a comparison instead of making them remember, or split the decision in two.</think>

| Bad thought | Good thought |
|---|---|
| "Nine top-level menu items, they are all important." | "Four visible items. The rest grouped where those four lead." |
| "Seven plus or minus two, so seven features per plan is fine." | "Seven was a rhetorical number. Four chunks, and the plans compared side by side so nothing is held in memory." |

<source>Cowan 2001, "The magical number 4 in short-term memory", Behavioral and Brain Sciences 24(1).</source>
</law>

<law n="16" name="Easy to read is easy to like">
<rule>What is easy to process feels better. Text with strong figure-ground contrast, a familiar text face, a comfortable size and line length, and a steady rhythm is judged more pleasing. Let the display type be expressive; keep the reading type fluent.</rule>

<why>Reber, Schwarz and Winkielman: "The more fluently perceivers can process an object, the more positive their aesthetic response." The variables they trace to fluency include "figure-ground contrast, stimulus repetition, symmetry, and prototypicality".</why>

<think>Is reading this text effortless? Measure the contrast (law 24). Keep paragraphs near 45 to 75 characters per line, body text at 16px or more on phones (17 to 18 is calmer), leading near 1.5. A thin, grey, small text face reads as elegant in a screenshot and as tiring in use. Expression belongs to the large sizes (stage 06).</think>

| Bad thought | Good thought |
|---|---|
| "Light grey 14px text looks refined." | "Refinement lives at display size. Body text is regular weight, 17px, ink on the field at 14:1." |
| "An unusual text face will make it memorable." | "The display face can be unusual. The reading face must disappear into the reading." |

<example>
```css
.prose { font: 400 clamp(1.0625rem, 1rem + .25vw, 1.1875rem)/1.55 var(--font-text); max-inline-size: 65ch; color: var(--ink); text-wrap: pretty; }
```
</example>

<source>Reber, Schwarz and Winkielman 2004, "Processing fluency and aesthetic pleasure", Personality and Social Psychology Review 8(4).</source>
</law>
