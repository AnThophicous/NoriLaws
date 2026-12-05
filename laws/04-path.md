# Laws 25 to 32 · The path

<context>
A page is a path: the visitor arrives, looks, chooses, acts, waits, and leaves with a memory. These eight laws are about making that path short and certain: one clear next step, choices that are easy, targets that are easy to hit, words that promise the right destination, answers that come at once, and an ending worth remembering.
</context>

<law n="25" name="One view, one first action">
<rule>Each view has one primary action, visibly first. Other actions are visibly secondary. The more equal choices a view offers, the longer people take to choose any of them.</rule>

<why>Hick measured choice reaction times and found that "the rate of gain of information is, on the average, constant with respect to time", so each added alternative adds information to process and time to decide. Hyman summarised the classic result: when a person "has to respond to one stimulus chosen from a number of equally probable alternatives, his reaction time increases with the number of alternatives."</why>

<think>Name the one thing this view exists for. Is it the only filled button? Are the other actions quieter: a text link, an outline? The person who is not ready gets one secondary path, not four.</think>

| Bad thought | Good thought |
|---|---|
| "Buy, Learn more, Watch the video, Contact us: four buttons, so everyone finds theirs." | "One filled button, 'Book a trial evening'. One text link for the person who is not ready: 'See the classes'." |
| "Two equal buttons look balanced." | "Balanced means undecided. One is first." |

<example>
```html
<a class="action" href="#book">Book a trial evening</a>
<a class="quiet-link" href="#classes">See the classes</a>
```
</example>

<source>Hick 1952, "On the rate of gain of information", Quarterly Journal of Experimental Psychology 4(1). Hyman 1953, "Stimulus information as a determinant of reaction time", Journal of Experimental Psychology 45(3).</source>
</law>

<law n="26" name="Make choosing easy, not merely short">
<rule>A long list of options can stop people from choosing, but not always, and the cure is not just cutting. Make the decision easy: group the options, recommend one with its reason, make the differences comparable in a few words, and choose sensible defaults.</rule>

<why>Iyengar and Lepper found that "people are more likely to purchase gourmet jams or chocolates or to undertake optional class essay assignments when offered a limited array of 6 choices rather than a more extensive array of 24 or 30 choices." But a meta-analysis of 50 experiments by Scheibehenne, Greifeneder and Todd "found a mean effect size of virtually zero but considerable variance between studies": choice overload appears under some conditions (options hard to compare, no clear preference, no expertise), not as a constant.</why>

<think>Can a newcomer tell the options apart in a few words each? Is there an obvious place to start for someone who does not know? Experts want the full list; newcomers want a recommendation. Give both: a recommended start, then the rest grouped.</think>

| Bad thought | Good thought |
|---|---|
| "Fourteen workshops in one grid, they can choose." | "Grouped by level: first time, wheel, glaze. 'First time here? Start with the trial evening.' The rest are found by those who know." |
| "Only show a few options, because of the jam study." | "The business has what it has. I make the decision easy; I do not hide what they sell." |

<source>Iyengar and Lepper 2000, "When choice is demotivating", Journal of Personality and Social Psychology 79(6). Scheibehenne, Greifeneder and Todd 2010, "Can there ever be too many options?", Journal of Consumer Research 37(3).</source>
</law>

<law n="27" name="Big and near is fast">
<rule>The time to reach a target grows with its distance and shrinks with its size. Make the main action large and close to where the hand or pointer already is. Keep destructive actions small and away from the main path.</rule>

<why>Fitts showed that movement time follows the difficulty of the movement, which grows with the logarithm of distance over target width (the index of difficulty, log₂(2D/W)). Doubling the distance or halving the size adds the same cost.</why>

<think>On a phone, is the main action within the thumb's reach, at the bottom of the screen, and at least 44px tall? On a desktop, is the submit button right after the last field, not far across the page? Are "Delete" and "Save" side by side at the same size? Separate them.</think>

| Bad thought | Good thought |
|---|---|
| "The booking button lives in the header, top right, on mobile too." | "On a phone, a bar at the bottom holds the one action, within the thumb's reach, and it leaves room for the system's home indicator." |
| "Cancel and Delete account, same style, next to each other." | "Delete is a text button, apart, and asks to confirm with the account's name." |

<example>
```css
@media (max-width: 40rem) {
  .book-bar { position: fixed; inset: auto 0 0; padding: .75rem 1rem calc(.75rem + env(safe-area-inset-bottom)); }
  .book-bar .action { display: block; min-block-size: 48px; }
}
```
</example>

<source>Fitts 1954, "The information capacity of the human motor system in controlling the amplitude of movement", Journal of Experimental Psychology 47(6).</source>
</law>

<law n="28" name="Every link smells like where it goes">
<rule>People follow the scent of information: they choose the link whose words best promise what they want, and they leave when the scent fades. Label links and buttons with what the person will find or do, in their words, and make the destination start with those words.</rule>

<why>Pirolli and Card's information foraging theory models people looking for information like animals foraging for food: they follow cues ("information scent") and weigh the expected gain against the cost of continuing. Weak or misleading cues make them give up or go back.</why>

<think>Read each link out of context: "Learn more", "Discover", "Solutions", "Click here" carry no scent. Does the label say what is behind it? When they arrive, does the page's first heading repeat the words they clicked, so they know they arrived?</think>

| Bad thought | Good thought |
|---|---|
| "'Discover' is elegant and short." | "'Class times and prices' is what they are looking for." |
| "The menu says 'Solutions', the page says 'What we do'." | "The menu and the page's h1 use the same words." |

<source>Pirolli and Card 1999, "Information foraging", Psychological Review 106(4).</source>
</law>

<law n="29" name="Answer within a tenth of a second">
<rule>Every action gets a visible answer within 0.1 s: a pressed state, an optimistic change, a spinner placed where the eye is. Keep waits under a second to protect the person's flow. Beyond about ten seconds, show progress and let them do something else.</rule>

<why>Nielsen's response-time limits: "0.1 second is about the limit for having the user feel that the system is reacting instantaneously", "1.0 second is about the limit for the user's flow of thought to stay uninterrupted", and "10 seconds is about the limit for keeping the user's attention focused on the dialogue."</why>

<think>Does the button change on pointer-down, before the network answers? While the booking is saved, does the button say so? If it fails, does the message appear where they are looking (law 7)? A slow server is no excuse for a silent interface.</think>

| Bad thought | Good thought |
|---|---|
| "The request takes 800 ms; the page updates when it's done." | "The press shows at once, the button says 'Booking…' and is busy, and the result replaces it." |
| "A full-screen loader while the data arrives." | "The layout appears at once with its real structure; the data fills in." |

<example>
```css
.action:active { scale: .97; }                              /* answered on pointer-down */
.action[aria-busy="true"] { opacity: .7; cursor: progress; }
```

```js
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  button.setAttribute('aria-busy', 'true'); button.textContent = 'Booking…';
  const ok = await book(new FormData(form));
  button.removeAttribute('aria-busy');
  button.textContent = ok ? 'Booked' : 'Try again';
});
```
</example>

<source>Nielsen 1993, "Response Times: The 3 Important Limits", from Usability Engineering; Nielsen Norman Group.</source>
</law>

<law n="30" name="Progress pulls people forward">
<rule>People speed up as they approach a goal, and even the feeling of progress already made speeds them up. Show where they are and how close the end is. When some of the path is truly done, count it.</rule>

<why>Kivetz, Urminsky and Zheng found that "participants in a real café reward program purchase coffee more frequently the closer they are to earning a free coffee", and that "customers who receive a 12-stamp coffee card with 2 preexisting “bonus” stamps complete the 10 required purchases faster than customers who receive a “regular” 10-stamp card".</why>

<think>Is the path long enough to need a sense of progress (a booking in three steps, an onboarding, a long form)? Show "Step 2 of 3" and what is left. Count what they already did on a previous page. Never fake progress: a bar that jumps to 80% and then waits is a lie the person will feel.</think>

| Bad thought | Good thought |
|---|---|
| "A progress bar that starts at 20% so it feels faster." | "They already chose the class on the previous page. Step 1 is shown as done, because it is." |
| "No need for steps, it's just one long form." | "Eleven fields in three groups with a step count: they see the end approaching." |

<source>Kivetz, Urminsky and Zheng 2006, "The goal-gradient hypothesis resurrected", Journal of Marketing Research 43(1).</source>
</law>

<law n="31" name="A gap pulls">
<rule>Curiosity is the feeling of a gap in what we know. A heading or a first screen that opens a specific, small gap pulls people forward to close it. A vague gap does not pull, and a gap the page never closes is a lie. Open gaps the content truly closes.</rule>

<why>Loewenstein: "The new account interprets curiosity as a form of cognitively induced deprivation that arises from the perception of a gap in knowledge or understanding." His review also notes curiosity's "tendency to disappoint when satisfied", which is why the answer must be worth the question.</why>

<think>What does the visitor want to know next, at this point of the page? Can the heading open exactly that question, and the section answer it, with something they can see? The hooks of stage 05b are built on this law; so are the plants and payoffs of a scroll film (`island/05-words.md`).</think>

| Bad thought | Good thought |
|---|---|
| "You won't believe what happens in our kiln." | "Why a wood kiln makes every cup a different colour", then the answer, and three cups from the same firing side by side. |
| "Hide the price to make them curious." | "Hiding a fact they need is friction, not curiosity. The gap is in the story, never in the price." |

<source>Loewenstein 1994, "The psychology of curiosity: A review and reinterpretation", Psychological Bulletin 116(1).</source>
</law>

<law n="32" name="Peaks and ends are what is remembered">
<rule>People remember an experience mostly by its most intense moment and by its end, not by its length. Design one peak and design the end: the last section, the confirmation, the footer, the final frame of a film.</rule>

<why>Kahneman and colleagues had people hold a hand in cold water for 60 s, and in another trial for the same 60 s plus 30 s in water slightly less cold. "A significant majority chose to repeat the long trial, apparently preferring more pain over less." Retrospective evaluations "are often dominated by the discomfort at the worst and at the final moments of episodes."</why>

<think>Where is the peak of this page: the one moment the visitor would describe to a friend? Is there exactly one? And how does it end: with the action done and a human sentence, or with a sitemap and a newsletter box? For a flow, the end is the confirmation: it should say what happens next, concretely.</think>

| Bad thought | Good thought |
|---|---|
| "The confirmation page says 'Success!'." | "'You're booked: Tuesday 12 May, 18:30. Wear clothes you don't mind getting muddy. Add it to your calendar.'" |
| "Every section should be a highlight." | "Five highlights is no highlight (law 17). One peak; the rest leads to it and away from it." |

<source>Kahneman, Fredrickson, Schreiber and Redelmeier 1993, "When more pain is preferred to less: Adding a better end", Psychological Science 4(6).</source>
</law>
