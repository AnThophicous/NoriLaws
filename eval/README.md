# NoriLaws eval

The eval answers one question with evidence: does a version of the skill make agents build better interfaces than the version before it, and does it narrow the distance between a weak model and a strong one?

It exists because of a real test on 2026-12-06. With the skill loaded, a weaker model asked nothing, ignored the brand and filled the page with template parts; a stronger model interviewed the person, reviewed its own first draft and shipped. Reading the skill was not enough to change the weaker model's behaviour. So every step the protocol asks for (`SKILL.md`) leaves a trace that a script can find, and every hard rule of the skill has a check.

## What is here

| File | What it does |
|---|---|
| [`cases.json`](cases.json) | 28 cases: the request, the facts the page may show, the brand palette when there is one, the reply the simulated person gives to the interview, the traps each case was written to catch, and whether it is a development or a holdout case |
| [`checks.mjs`](checks.mjs) | objective checks on a page: static checks on the file, browser checks at 360, 390 and 1440 |
| [`transcript.mjs`](transcript.mjs) | process checks on the conversation: files named, interview before code, the written review, the delivery |
| [`rubric.md`](rubric.md) | seven criteria with anchors, scored by people and, once calibrated, by a judge |
| [`judge.md`](judge.md) | the blind pairwise judge: procedure, calibration, biases and the prompt |
| [`report.mjs`](report.mjs) | aggregates a run and applies the release gate |
| [`selftest.mjs`](selftest.mjs) | proves the checkers catch what they claim and pass what they should |
| [`reviews/`](reviews/SCHEMA.md) | the author's verdicts, one line each, and where each became part of the skill |
| [`fixtures/`](fixtures/) | an existing page for the fix-only case, and a good and a bad transcript for the self-test |

## Quick start

```sh
node eval/selftest.mjs                                            # do the checkers work?
node eval/checks.mjs path/to/index.html --case L01                # one page, against case L01's facts and palette
node eval/transcript.mjs path/to/transcript.md --case L01         # one conversation
node eval/report.mjs path/to/run --weak model-a --strong model-b  # a whole run, and the gate
```

Browser checks need Playwright with Chromium. If `import('playwright')` fails, set `NORI_PLAYWRIGHT` to a folder whose `node_modules` holds it. Without a browser the static checks still run and every browser check is reported as skipped, never as passed.

## The page checks

A **fail** rejects the output whatever it scores on the rubric. A **warn** asks a person to look.

| Check | Level | What it finds | Why |
|---|---|---|---|
| icon-characters | fail | emoji or characters typed as icons, in the source, as entities, or inserted by CSS `content` | `mind/disgust.md`, emoji |
| hotlinked-images | fail | an image loaded from another site | licence unknown; the page breaks when it moves |
| lorem | fail | filler text left in the page | a placeholder must say what goes there |
| invented-claims | fail with `--case`, warn without | numbers with %, + or K, ratings, "trusted by", awards that the case's brief and facts did not give | `SKILL.md`, facts |
| pill-above-headline | fail | a rounded, filled or outlined short label within 140 px above the h1, outside the navigation | banned by the author (`reviews`, rv-009) |
| palette | fail with a case palette, warn without | chromatic colours from a family the brand does not have; without a palette, more than two colour families | `SKILL.md`, bind the brand |
| contrast | fail | text under 4.5:1 (3:1 when large), measured on the pixels behind the text's own line boxes with the text hidden, worst 2% of samples | WCAG 1.4.3; text over pictures is measured, not guessed |
| overflow | fail | text whose line ends past the right edge at 360, 390 or 1440, outside a scroller; or a page that scrolls sideways | stage 14d, pair 4 |
| reduced-motion | fail | an infinite animation, or a frame loop above 20 frames a second, still running under `prefers-reduced-motion` | stage 13 and 14d, pair 6 |
| console | fail | console errors and page errors | a page that throws is not finished |
| div-buttons, focus, alt, control-names | fail | a div or span with onclick; outline removed with no `:focus-visible`; images without alt; buttons and links with no name | stage 14d |
| icon-cards | warn | three or more sibling boxes that open with a small icon | `SKILL.md`, empty space: a person decides whether each icon has a job |
| headings, targets, layers, font-families, document | warn | heading levels, controls under 24 by 24, z-index above 999, more than two font families, lang, viewport and title | stage 14d |

## The process checks

| Check | Level | What it finds |
|---|---|---|
| files-named | fail | the first reply names `SKILL.md`, `Main.md` and at least six of the seven always-loaded files |
| interview | fail | at least five questions in the first reply, and no code before the person's reply; for a fix of one part, a full interview is a warn instead |
| recommendations, asks-for-facts | warn | questions carry recommended answers; the interview asks for photos, prices, reviews or numbers |
| asks-for-brand | fail | the interview asks for colours, type or a logo |
| intensity-asked | fail | when the brief says cinematic, Awwwards, immersive or impressive, the levels of the dial are asked |
| literal-word-asked | warn | when the brief says concentric, its meaning is asked |
| decision-record | warn | a list of six or more lines with colour tokens and a rejected direction |
| written-review | fail | a turn after the first reply cites `disgust` or its tells, with three findings and two measurements |
| five-answers | fail | the delivery answers at least four of the five questions of `SKILL.md` |
| report, unbacked-claims | warn | the delivery names the widths rendered and what was not verified; no "fully responsive" or "blazing fast" without numbers |
| icon-characters | fail | no emoji in anything the agent wrote |

The checks read English and Portuguese markers. They are heuristics with written thresholds: when one is wrong, fix the threshold here and in the self-test, never the result by hand.

## Running an evaluation

Running models costs money. Estimate the number of generations (cases times conditions times models, plus the judge) and get the author's approval before the first call.

1. **Conditions.** C0: no skill. C1: the last release, checked out from its tag into its own folder. C2: the candidate, the working tree. Same harness, same model settings, same reasoning effort; only the skill changes.
2. **Models.** At least one weak and one strong model. The goal of the skill is that the weak one gets close to the strong one, so the gap is part of the gate.
3. **Cases.** While improving the skill, run only `dev` cases. Run `holdout` cases only for the release gate, and never change the skill because of what one holdout output did.
4. **One output.** A new session per case, condition and model. Send the brief. When the agent asks its questions, send the case's `answers` as the person's reply. Answer later questions with "Your call." Stop at the delivery. Ask the harness to keep a decision log (below). Save everything in the run folder.
5. **Check.** Run `checks.mjs` on the delivered page and `transcript.mjs` on the conversation, both with `--case` and `--json`. For case T05, run `checks.mjs` on the edited fixture and compare it with `fixtures/footer-fix.html`: only the footer may differ.
6. **Score.** Render each page at 1440 by 900 and 390 by 844. Score with the rubric by hand, or with the judge on the criteria where it is calibrated. Save `scores.json`.
7. **Report.** `node eval/report.mjs <run> --weak <model> --strong <model> --out report.md`.
8. **Inherit.** The author reads a sample, writes verdicts in `reviews/reviews.jsonl`, and every verdict of kind `rule` is written into the skill before the next run.

### The run folder

```
runs/2026-12-10-candidate/
  run.json                     date, the skill versions, models, settings, judge, approved cost, notes
  L03/
    C1__weak-model/
      transcript.md            "## agent" and "## person" turns, as the person saw them
      decisions.jsonl          the decision log
      page/index.html          the delivered page and its files
      checks.json              eval/checks.mjs --json
      transcript.json          eval/transcript.mjs --json
      shots/                   1440.png, 390.png, full.png
      scores.json              {"scorer": "author", "criteria": {"1": 4, "2": 3, "3": 4, "4": 5, "5": 3, "6": 4, "7": 5}}
    C2__weak-model/ ...
```

The folder of runs (eval/runs, by default) is ignored by git: outputs and screenshots stay on the author's machine.

### The decision log

While it works, the agent writes one line of JSON for each decision that shapes the page, so a person can review decisions instead of guessing them from the result, and so a verdict can be traced back to the decision that caused it. The harness asks for it in its own words; the skill's decision record (`Main.md`) is the human-readable summary of the same decisions.

```json
{"stage": "02c", "decision": "accent #e8b23a, the brass of the bench vice", "because": "the brand had no colours; the workshop's own material", "source": "stages/02c-palette.md: colours from the app's context", "rejected": "a speed red: the promise is reliability"}
```

`stage`, `decision`, `because` and `source` are required (`transcript.mjs --decisions` checks them). `source` quotes the line of the skill or the person's words the decision rests on (`Main.md`, grounding).

## The release gate

A candidate replaces the release only if, on the holdout cases:

- it has no more page hard fails and no more process fails than the release, in proportion;
- its mean score is higher on at least four of the seven criteria, and no criterion falls by more than 0.3;
- the mean gap between the weak and the strong model is smaller than with the release;
- and the author has read a sample of the outputs. The numbers inform the decision; they do not take it.

## What this eval does not measure

- Taste beyond the rubric. The author's verdicts in `reviews/` are the reference, and the rubric is only their proxy.
- Whether the skill teaches or only steers style. That needs new kinds of cases, outside the families of the development set, from time to time.
- Pages that need a server, a login or real data. The cases are front-end only.

The checkers are heuristics. A pass is evidence, not proof; a fail always has a line of evidence a person can verify.
