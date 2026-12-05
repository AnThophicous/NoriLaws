# 01 · Interview and brief

<task>Before any code, find out everything only the person knows and find the rest yourself. Ask it in one interview of ten to fifteen questions, each with your recommended answer. Write the answers into a brief database, then write a goal (objective + proposal + task) and a plan of at most four steps. Re-read all three before every stage.</task>

<context>
Asked for "a minimalist landing page", the reflex is to start drawing at once, from the average of everything an agent was trained on. A Nori agent thinks in this order instead:

> The person asked for a minimalist landing page. I will design it in HTML, inspired by the hero references (`read/03-heroes.md`, and any the person sent). First I ask about the editorial style and the branding, to get the palette, the typefaces and the main style.
> Style: minimalist. But this is a landing page, so it must still make an impact: it presents a product, it must be found through search, it needs a hook. Minimal decides how few elements there are, not how little the page achieves.
> I read typography (stages 06 and 06b), search (14c), words and hooks (05 and 05b) and the hero references, and I choose the hero composition that fits this scope best.
> I ask the person only what I cannot find myself.
> The palette is this. Good, I continue.
> I need the logo, as SVG (a PNG only if that is all there is). I take it from the branding. With the logo in hand, it goes in the top bar.
> They want minimalist. Even so, because it is a landing page, I stay as close as I can to the hero reference that fits, and I rebuild its composition with their stack, their content and their brand.

The pattern under it, every time: **the person asked for X; according to Nori, the right way to think is Y, because even a minimalist page is still a landing page:** a presentation of a product, with typography, search, a strategy and hooks. A style decides the vocabulary. It never cancels the job (`mind/requirements.md`).

Most weak pages are weak here. The agent received "a site for my bakery" and started from "bakery", which is a category. This stage turns the category into a subject, and the subject into a goal someone can check.

Asking is never the problem. Asking a lot and doing little is (`mind/requirements.md`). So you ask once, well: one message, ten to fifteen questions, grouped, each with the answer you would choose, so the person can reply "yes, yes, no: we have photos" in two minutes. The format is inspired by Matt Pocock's grill-me skill, which interviews the person in rounds until there is a shared understanding, recommends an answer for every question, and never asks the person for a fact it could look up itself.
</context>

<before_you_ask>
1. **Facts are your job.** Read the project folder, the existing site, the brand files, the references they sent, `package.json`. Never ask what is already on disk or on their site.
2. **Classify the job.** It changes everything after.

| | Landing | Portfolio | App or dashboard |
|---|---|---|---|
| The visitor is | a stranger, cold | a judge, curious | a regular, busy |
| Wins when | they want it and act | they remember the author | they finish and leave |
| Novelty | in image, type, one interaction | everywhere the work allows | in comfort and detail |
| Convention | navigation, links, forms | access to the work | almost everything |
| Text | few words, each proved | the author's own voice | labels that name things |
| Colour | may flood | serves the work | rationed to meaning |
| Motion | one orchestrated moment | a signature | nearly none on frequent actions |

3. **Classify the intent:** commercial, attention, creativity, comfort or standout (`laws/LAWS.md`). It decides which laws lead.
4. **Draft the interview.** Cross out every question the request already answers.
</before_you_ask>

<interview>
**The rules.**

1. **Ten to fifteen questions for a new site or app,** in one message, numbered, under four to six short headings. A single component needs three to five. A fix needs none.
2. **Every question carries your recommended answer** and its reason, worded so that "yes" accepts it.
3. **Facts and scenes, not adjectives.** "What do they say when they thank you?" finds a voice. "What style do you like?" finds a category. Ask instead for two things they admire outside their market.
4. **Always cover:** the one action, success, the people, the difference, the content and proof that exist, the scope, the branding gate, the logo gate, taste, the stack, motion, and the limits.
5. **While you wait, do reversible work:** research, references, an inventory of what exists. Never the design itself.
6. **A second round only if the answers open new branches,** at most five questions, and only the ones that depend on what you just learned.

**The default stack question.** Ask it for every new build, in these words or your own:

<form>Do you want a prototype in plain HTML, CSS and JS (quick to see and approve, one folder, opens anywhere), or the standard web structure, React with Vite and Tailwind CSS, with the libraries your request needs?</form>

Recommend the prototype when the goal is to see and approve a direction, or the site is one page without data. Recommend the standard structure when it will grow: several pages, reusable components, a CMS, a team, an app. Then propose the libraries the request implies, with a reason each, and ask before installing (stage 14b): "Based on your proposal I would use GSAP for the firing sequence and Lenis for the scroll it drives. Can I continue with them?"
</interview>

<example_interview>
The request: "Make a landing page for my pottery school." Nothing else is known. The folder is empty. The message, in the person's language:

> Before I design, fifteen quick questions. Each has my suggestion: answer "yes" to accept it, or correct it.
>
> **Goal**
> 1. **The one action.** Is the page for booking a trial class? My suggestion: yes, one action, "Book a trial class", and everything else leads to it.
> 2. **Success.** Shall we count trial bookings per week to know it worked? Tell me today's number so we can compare in a month.
>
> **People**
> 3. **Who arrives.** Are they adults who live nearby, finding you on Instagram on a phone, looking for an evening away from screens? Correct me: gift buyers, parents, professionals? And what would they type into a search to find you ("pottery classes Lisbon")?
> 4. **Their words.** Can you send two real sentences students said when they thanked you, even from WhatsApp? Their words will shape ours.
> 5. **Who it is not for.** Shall we say on the page who should not come (for example, children under twelve)? It helps the right people stay.
>
> **Proposal**
> 6. **The difference.** Is the wood-fired kiln day the thing no other school in town offers? If yes, the page is built around it.
> 7. **One sentence.** If a visitor remembers one sentence, which is it? My suggestion: "You will fire your own cup in a wood kiln."
>
> **What you have** (I design only slots you can fill)
> 8. **Photographs.** Do you have photos or video of real classes, hands, pieces and the kiln? If not, one evening with a phone is enough; I can send a shot list.
> 9. **Courses and prices.** Can you send the current list of courses, prices, days and times?
> 10. **Proof.** Is there a number you can prove (students so far, years open), press, or reviews? If not, there will be no proof section, and the page will still stand.
>
> **Brand**
> 11. **Branding and logo.** Do you have colours, fonts or a logo file? If not, I suggest I draw a concept first so you see the direction before I build, and set the name in plain type until we decide on a mark.
> 12. **Style and taste.** Shall it be minimal and editorial: few elements, large type, your real photographs? And which two things outside pottery do you admire (a shop, a magazine, a place), and which site would you hate to look like?
>
> **Build**
> 13. **Prototype or full structure.** My suggestion: a prototype in HTML, CSS and JS, because it is one page and we first need to approve a direction. We move to React, Vite and Tailwind if it grows.
> 14. **Motion.** Calm, with a single scroll sequence of the firing day (GSAP)? Or would you prefer no motion at all?
> 15. **Limits.** Deadline? Languages (Portuguese and English)? Anything that must not change, such as the booking system you use today?

Why it works: every question either finds a fact only the person has, or asks a decision only the person can make. None asks for an adjective. The person can answer with fifteen short words, and the design starts from their world instead of from a template.
</example_interview>

<brief_database>
Write the answers into `brief.md` at the root of the project (or `.nori/brief.md` if the root must stay clean). It is the database every later stage reads. Keep it short, factual and current; mark the source of each fact.

```markdown
# Brief · Clay Street pottery school
Updated 2026-12-04 · Sources: interview round 1 (answers by the owner), Instagram profile, the booking page they use today

## Goal
Objective: 10 trial-class bookings a week from adults within 20 minutes of the studio (today: about 3).
Proposal: the only school in town where you fire your own piece in a wood kiln; the page sells the firing day.
Task: one landing page, phone first, prototype in HTML/CSS/JS, GSAP for the firing sequence, PT and EN, review in two days.
Success check: bookings per week on their booking system, compared after one month.

## People
Who arrives: adults 25 to 45, nearby, from Instagram, on a phone, in the evening.
Their words: "I forgot my phone existed for three hours." / "My first cup is ugly and I use it every day."
Not for: children under twelve (no insurance), production potters.

## Message
One sentence: "You will fire your own cup in a wood kiln."
Proof we have: 1,200 students since 2019 (their records). Proof we do NOT have: press, star ratings. No slots for those.

## Content inventory
Photos: 40 phone photos of classes, 6 of the kiln at night (good). Video: none.
Courses: 3, with prices and times (sent). Quotes: the two above, with first names, permission given.

## Brand
Branding: none; concept first. Logo: none; name in plain type, provisional.
Temperament: warm, earthy, unhurried. Mode: calm, with one expressive moment (the firing). Main style: soft modern.
Admired: a ceramics shop in Lisbon, the magazine Kinfolk. Never like: "a corporate course platform".

## Build
Stack: prototype (HTML/CSS/JS) + GSAP 3 (ScrollTrigger). Lenis: no (one short sequence; native scroll is enough).
Devices: phones first. Languages: PT, EN. Accessibility: WCAG 2.2 AA. Deadline: review on Friday.

## Scope
In: hero, the firing day, courses and prices, booking (link to their system), address and hours.
Out: blog, shop, gallery page. Asked and declined: a newsletter box.

## Open questions
Do they want the kiln night photos in colour or black and white? (show both in the concept)

## Decision record
- 2026-12-04 Prototype over React: one page, approval first. (person agreed)
```
</brief_database>

<goal>
The goal has three parts. Write all three, every time.

- **Objective:** what changes in the world, observable or measurable.
- **Proposal:** the idea that makes this page this one and no other (from the difference and the one sentence).
- **Task:** what you will build: pages or sections, stack, languages, deadline.

A goal must be **achievable by you in this project** and **specific enough that a stranger could check it.**

| Bad goal | Why it fails |
|---|---|
| "Make a site." | No objective, no proposal, no task. It cannot fail, so it is not a goal. |
| "Create a modern, beautiful, responsive landing page." | Adjectives. Two hundred businesses fit in it. |
| "Increase sales by 300%." | Not in your power, no proposal, no task. |
| "Build a React app with GSAP and Three.js." | A task with no objective: technology looking for a reason. |

**Good goal:** "Objective: ten trial-class bookings a week from adults who live within twenty minutes of the studio. Proposal: the only school in town where you fire your own cup in a wood kiln, so the page sells the firing day. Task: one landing page, phone first, prototype in HTML, CSS and JS, with a GSAP scroll sequence of five real photographs of the firing, in Portuguese and English, ready for review on Friday."

The three checks: Can it fail? Could it belong to another business? Is every part in your power?
</goal>

<plan>
At most four steps. Each step ends with something the person can see and approve. If the work needs more than four, the goal is too large: split it into two goals and ask which comes first.

| Bad plan | Good plan |
|---|---|
| 1. Set up the project. 2. Create the components. 3. Add styles. 4. Add the hero. 5. Add animations. 6. Make it responsive. 7. Test. 8. Fix bugs. 9. Deploy. | 1. **Concept:** two directions as key frames (stage 04), and the person chooses. 2. **The first screen and the firing sequence,** built and running on a phone, for review. 3. **The rest of the page** (courses, booking, address), phone first, for review. 4. **QA and delivery:** stages 14 and 15, and the delivery report. |
| Internal steps the person cannot judge; nothing to see until the end. | Four moments the person can look at; a wrong turn costs one step, not the project. |
</plan>

<recontextualise>
**Before the first line of code,** read `brief.md`, the goal and the plan again, completely. Then write five lines in the decision record:

1. What I am about to build.
2. For whom, and what they must do.
3. The one sentence the page must leave behind.
4. What I will not build (out of scope, declined, or missing).
5. What is still unknown, and how I will mark it.

If you cannot write them, you are not ready to code. Do it again after every pause, every context summary and every new request: long sessions forget; the file does not.
</recontextualise>

<thinking>
"A site for my bakery." Reflex: warm paper, serif, bread photograph, Order now. All category.

What do I not know? Where, when, for whom, what is different, what they have. If the person answers "we bake at night and sell until it ends, usually before ten", everything changes: the subject is time, the tension is abundance and scarcity, the page has an hour. If they answer "we supply forty restaurants", it is another business, and the visitor is a chef at five in the afternoon with a phone in a wet hand.

So the interview needs a question about the day, one about the difference, one about proof, one about what they can show, the two gates, the stack, and the limits.

| Moment | Bad thought | Good thought |
|---|---|---|
| The request arrives | "I'll start with a hero and see." | "I read what exists. I ask about the brand (palette, type, logo), the editorial style, the content and the stack. Then I read the hero references and choose the composition that fits." |
| "Make it minimalist." | "White page, centred headline, one button, done." | "Minimal decides how few elements there are. It is still a landing page: one strong hero composition from the references, a real type hierarchy, a hook, the search basics. Fewer things, each one heavier." |
| A question comes to mind | "What colours do you like?" | "Which two things outside your market do you admire? Which site would you hate to look like?" |
| The person answers "anything is fine" | "Then I choose everything, silently." | "Then I recommend, they say yes, and the decision is recorded as theirs." |
| No proof exists | "I'll write '500+ happy customers', they'll fix it." | "No proof slot. The page stands on the difference." |
| The answers arrive | "Great, coding." | "Brief database, goal, plan, five lines of context. Then code." |
</thinking>

<examples>
<example verdict="reject">
"Busy professionals aged 25 to 45 who value quality and convenience."
Error: describes nobody. Delete the product and it still reads the same.
</example>
<example verdict="reject">
An interview of four adjectives: "What vibe do you want? Modern or classic? Colourful or minimal? Fun or serious?"
Error: each answer is a category, so the design will be a category. Not one fact about the person's world was found.
</example>
<example verdict="reject">
Thirty questions in three rounds before anything is shown, including "Which version of React?" and "Do you prefer 8px or 12px corners?"
Error: craft decisions are yours, and facts on disk are yours to find. The person stopped answering at question nine.
</example>
<example verdict="ship">
"A flat owner above a night bus stop, on the third bad night of the week, wants to sleep and fears being sold a renovation; must be able to have the window measured."
</example>
<example verdict="ship">
The pottery school interview above: fifteen questions, each with a recommendation, answered in three minutes, turned into a brief database, a goal with objective, proposal and task, and a plan of four steps the person can watch.
</example>
</examples>

<gate>Show the interview you sent and the answers. Show `brief.md`, the goal (objective, proposal, task) and the plan (four steps at most). Write the brief sentence: [person] arrives [in this situation] wanting [this] and afraid of [that]; they must be able to [action]. Read it with another product's name in it: if it survives, it is not finished.</gate>
