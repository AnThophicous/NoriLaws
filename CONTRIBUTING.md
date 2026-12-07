# Contributing to NoriLaws

NoriLaws is a skill: a folder of Markdown that an AI agent reads, plus example pages the agent learns from. A change is good when an agent that reads it decides better. This file holds the conventions that keep a large skill coherent. They were read from the files that exist, so if a file and this document disagree, fix one of them in the same change.

Before you open a pull request, run the checker. It needs Node.js 18 or newer and nothing else:

```bash
node scripts/check.mjs
```

It exits with 1 and says where the problem is when a link is broken, a module breaks the house style, a forbidden name or an e-mail address appears, the `SKILL.md` frontmatter breaks the specification, or the version differs between `SKILL.md`, `CHANGELOG.md` and `README.md`. `node scripts/check.mjs --list` names the checks.

## What belongs here

A teacher, not a rulebook (`Main.md`). The skill gives an agent the reasoning a senior front-end designer carries: what the eye does, why a choice is right for this person, how to look at a render and judge it. It does not give lists of prohibitions without reasons, and it does not give pieces to paste. Pasting an example's subject, words or palette onto another business is the failure the skill exists to prevent.

Two audiences read this repository. The agent reads `SKILL.md`, `Main.md` and the modules; people read `README.md`, `CHANGELOG.md`, `CREDITS.md` and this file. Write each for its reader.

## The conventions

### 1. English, agent to agent

All skill text is English, addressed to the agent ("You can already write code that runs"). It stays English whatever language the person speaks: the agent answers in theirs (`mind/identity.md`). Do not write the text for a human reviewer's taste. Write it for the agent that will read it at the start of a long task.

The checker flags common Portuguese words in Markdown, because the skill's author speaks it and a slip is easy.

### 2. One module, one shape

A module is one Markdown file. The shape, read from all the stages, the island chapters and the mind files:

```markdown
# 07b · Hierarchy and the main style

<task>One or two sentences: what the agent does in this module.</task>

<context>
Why it matters, and what goes wrong without it.
</context>

<instructions>
The method, in tags named for what is inside (instructions, thinking, method, examples...).
</instructions>

<examples>
<example verdict="reject">The common mistake.
Error: what the wrong reasoning was.</example>
<example verdict="ship">What a senior would do, with the reason.</example>
</examples>

<gate>The question the agent must answer, with evidence, before it may leave.</gate>
```

- The first line is the title, and it carries the module's number: `# 07b · Hierarchy and the main style`.
- `<task>` is the first block after the title. `<gate>` is the last block. Tags open and close.
- Name the tags after what is inside them, in lower case with underscores. Use the names that already exist before you invent one.
- A gate asks for evidence, not belief: "What did you run, at which widths, with what result?" A gate that can be answered with "yes" is not a gate.
- Two shapes differ, and the checker knows both. `mind/identity.md` is a stance and has no gate: its closing `<sincerity>` block does the work of one. The law chapters have their own shape (below).

**The law format** (`laws/01-eye.md` to `laws/04-path.md`): a title `# Laws 1 to 8 · The eye`, a `<context>`, then one `<law n="1" name="...">` block per law with a `<rule>`, a `<why>` that names the research, a `<think>`, a table headed `Bad thought | Good thought`, an optional `<example>`, and a `<source>`. Laws are numbered 1 to 32 in order, eight to a chapter, and `laws/LAWS.md` lists them under the same names. The README lists them again; the checker compares all three.

### 3. Teach reasoning, not rules

Show the thought, not only the output. Two shapes are in use:

- **Bad thought and good thought,** in a table. A bad thought names a style or a component. A good thought names a person, what their eyes and mind will do, and the decision that follows.
- **Reject and ship,** as `<example verdict="reject">` with an `Error:` line, then `<example verdict="ship">`. Say what the wrong reasoning was: a model learns from a bad example only when the error is explained (`mind/thinking.md`).

Give every rule its reason. A rule without one is how an agent ends up avoiding a default and landing on the next most probable one.

### 4. Code that was run

Every code block was rendered and looked at, or run, and the measured numbers are written beside it: contrast ratios on the rendered pixels (not on the CSS colours), frame times on a weak device, sizes in kilobytes, pixel values read back. Say what ran, where and when, with exact versions, in the style the stages already use: "Verified in Chromium from a `file://` page on 2026-12-04".

Code that was not run says so, as the mobile stage does for its SwiftUI and Compose snippets ("not compiled here"). Never claim what you did not run (`Main.md`). When you change an example, render it again, measure again, and update every number a stage quotes from it.

Placeholders are visible: an HTML comment and a `data-placeholder` attribute on the element.

Every example passes the page checks of the eval: `node eval/checks.mjs examples/html/<name>.html` with no fail (`eval/README.md`). A part that a teaching page shows wrong on purpose (a rejected version, a menu trapped in its stacking context, a pair measured below 4.5:1) carries `data-demo` on its container, so the checks leave it out; anything else that fails is fixed, not marked.

### 5. Quotes and sources

Quote only what you have read, word for word, from the paper's abstract or the article, and put it in quotation marks. Work cited without a quote is cited for its well-known finding, and you say which. Never put words in a researcher's mouth.

Every source the skill uses is listed in `CREDITS.md`. A fact that changes (an award, a version, a price) says when it was checked: "checked in December 2026".

### 6. No third-party images, invented brands

No third-party artwork, photographs, logos or screenshots enter the repository. Describe a reference in words and write original code. Brands, people, places and numbers in the examples are invented, and the example says so. Fonts and icons are loaded at run time from open-licensed families and credited in `CREDITS.md`.

No e-mail addresses anywhere. A placeholder address in an example uses a reserved domain such as `example.com`.

### 7. Names

- **Stages** have two digits, in the order the work happens: `07-layout.md`. A module that deepens a stage takes the same number and a letter, in reading order: `07b-hierarchy.md`, `11c-mobile.md`. A new stage between two others takes a letter. It never renumbers: renumbering breaks every reference in the skill and in the decision records of people who use it.
- **File names** are lower case, hyphen-separated English nouns: `08b-icons-and-images.md`. The title line repeats the number.
- **Folders with an entry file** keep it in capitals: `island/ISLAND.md`, `laws/LAWS.md`, `read/READ.md`. Their chapters are numbered the same way as stages.
- **Examples** sit in `examples/html` with lower-case, hyphenated names that say what they are (`hero-aurora.html`, `app-calm.html`); the shared shader host is `examples/html/lib/nori-gl.js`.

## Adding a stage

1. **Number it.** The next free two digits, or a letter after the stage it deepens (see Names).
2. **Write it** as `stages/<number>-<name>.md` in the shape above. `stages/04-concept.md` is a short one to copy from.
3. **Route it in `Main.md`.** Add a row to the stage table (number, stage, what it decides, the question that lets the agent leave) and add it to every row of the routing table whose request needs it. `Main.md` is the only router: a stage it does not name is never read. The checker fails until it does.
4. **Give it an example** if a technique needs one: `examples/html/<name>.html`, verified as in convention 4, and listed in the README.
5. **Credit its sources** in `CREDITS.md`.
6. **Say it in the README** (the map of what is inside) and in the changelog under Unreleased, Added. If the stage opens a new kind of request, add its trigger words to the `description` in `SKILL.md`, which must stay at 1024 characters or fewer.
7. **Run the checker.**

## Versioning

NoriLaws follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html). A skill is prose, so:

- **Major** (2.0.0): the skill routes or promises something different. A stage is removed or renumbered, a gate changes, a mode does something else, the skill's `name` or folder changes.
- **Minor** (1.1.0): the skill can do more. A new stage, law, chapter, example or mode, or new material in a module that changes what the agent decides.
- **Patch** (1.0.1): nothing the agent decides changes. Wording, a broken link, a corrected number, a fixed example.

The version lives in three places, and the checker fails when they disagree: `metadata.version` in `SKILL.md`, the newest heading in `CHANGELOG.md`, and the badge in `README.md`.

The changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/): Added, Changed, Deprecated, Removed, Fixed, Security. Write for people who use the skill: what changes in the agent's behaviour, not the title of a commit.

## Releasing

1. `node scripts/check.mjs` exits with 0.
2. Open every example you changed in a browser, and check the numbers that a stage quotes from it.
3. Move the Unreleased entries under a new `## [x.y.z] - YYYY-MM-DD` heading and leave an empty Unreleased section above it.
4. Set `metadata.version` in `SKILL.md` and the badge in `README.md`. Confirm the description is 1024 characters or fewer.
5. Check the install paths in the README against each tool's documentation. They change.
6. Tag the release (`git tag -a v1.0.0 -m "NoriLaws 1.0.0"`), publish a release with the changelog entry, and add the compare links at the bottom of `CHANGELOG.md` once the repository address is known.

## Commits and pull requests

One logical change per commit. The summary is in the imperative and under 72 characters, and names the module when one changes ("stages/13c: keep words readable while they move"). The body says why. A pull request lists the modules it touches and what the agent will now do differently, and says what was and was not verified.
