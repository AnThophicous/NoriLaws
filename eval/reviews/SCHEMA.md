# The review database

One line of JSON per verdict of the author on a piece of work: an element, a pattern, a page, a reference. It is how a decision made once is inherited by every model that loads the skill later: the verdict is recorded here, and when it is a rule, it is written into the skill itself (`promoted_to`).

| Field | Meaning |
|---|---|
| `id` | `rv-` and a number, never reused |
| `date` | the day of the verdict, `YYYY-MM-DD` |
| `reviewer` | `author`, or the role of another reviewer; never a personal name or contact |
| `subject` | what was judged, described in words so it stands alone without an image |
| `verdict` | `approved` or `rejected` |
| `kind` | `rule` (applies everywhere), `taste` (a preference to teach with its conditions), `benchmark` (an output to compare future outputs with) |
| `reason` | why, in the reviewer's sense, short |
| `promoted_to` | the files where the verdict became text, code or a case; empty while it is only recorded |

## How a verdict becomes part of the skill

1. The agent records its decisions while it works (the decision log, `eval/README.md`).
2. The author reviews the output and adds a verdict here for each decision that mattered.
3. A `rule` is written into the skill at once, in the file where an agent will meet it at the right moment, with the reason. A `taste` is promoted when the same verdict appears three times, or when the author says so. A `benchmark` becomes a case or a reference.
4. The judge's calibration (`judge.md`) starts from these verdicts.

Keep images out of this file and out of the repository. Describe what was seen.
