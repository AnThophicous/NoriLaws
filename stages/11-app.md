# 11 · App

<task>Make a place where someone works every day: found in one second, read without effort, acted on quickly, pleasant for years.</task>

<context>
The person was already won. Persuasion here is noise. Comfort is the beauty of this room: much content, little weight. Agents bring the landing inside (greeting, badge, gradient, cards) and make a dashboard that photographs well and tires by Tuesday.
</context>

<principles>
1. **Content leads, chrome recedes.** Linear's phrase for its redesign: "Don't compete for attention you haven't earned." Navigation is a few notches dimmer than the work.
2. **Structure is felt, not seen.** Alignment and space first; then a 1px line at 7% ink; a box only for what can be moved, chosen or opened.
3. **One accent, one meaning.** Unread, or needs you. If the accent also paints buttons and icons it means nothing.
4. **Three levels of text**, all legible. Weight and level replace colour.
5. **Convention almost everywhere.** Creativity goes to the shell, the mark, the empty state, a chart nobody else needs, the exactness of things.
6. **Same place, always.** Muscle memory is the real interface.
7. **The keyboard works, and instantly.** Nothing done a hundred times a day is animated.
8. **Calm by default, loud by exception.** The loud state is worth designing precisely because it is rare.
</principles>

<measures>
Sources rarely give numbers, so these were measured on an app the author finds delicious to use, and on our own example. Starting points for a desktop tool.

| | Reference | app-calm.html |
|---|---|---|
| Rail | 44 | 56 |
| Sidebar | 168, row pitch 29, selected 28 high, inset 9 | 208, row 30, inset 8 |
| List | 260, row pitch 48, avatar 34 | 340, row about 61, avatar 32 |
| Header | 40 | 52 |
| Surfaces | rail #f3f3f3, sidebar #f7f7f7, list #fff | shell #0e0e10, sidebar #f4f4f2, list #fff |
| Selected | #eaeaea, no accent | 7.5% ink, no accent |
| Text | about 13 | 14, secondary 13, meta 12.5 |
| Avatars | one grey for all | one grey for all |
| Accent | one blue: unread, active | one ember: unread, and the peak on the chart |
| Art | outside the window only | outside the window only |
</measures>

<instructions>
1. List the jobs of one real day, in order, with frequency. The frequent owns the surface; the rare lives in menus.
2. Choose the archetype: inbox (triage), table (compare), canvas (make), timeline (sequence), document (read and write), console (watch). Most screens called dashboard are one of these in disguise.
3. Draw one screen with real, ugly data: long names, zero, one, four hundred, missing, late.
4. Rank the first three things read. Everything else goes one level down.
5. Design the states before the polish (table below).
6. Remove until someone would complain on Monday; put that back.
</instructions>

<numbers_and_charts>
A number alone in a tile answers nothing: compared to what, going where, so what? Length and position on a common scale are read before attention; area, angle and colour intensity are read badly (Nielsen Norman Group, preattentive attributes). So:

- prefer a sentence with the number inside: "Six orders in the kiln, two late";
- or a row: name, bar or sparkline, value, change, aligned and tabular;
- one chart per question, its title being the answer;
- no gauges, donuts, 3D, dual axes, rainbow series;
- label lines directly; legends are work;
- status is a shape or word first, colour second.

KPI tiles are right in one case: a wall screen watched from afar.
</numbers_and_charts>

<states>
| State | It must say | Form |
|---|---|---|
| First empty | what will live here and the one way to begin | a sentence and an action; one drawing if it is yours |
| No result | which filter did it, and undo | name the filter |
| Loading | nothing for 150 to 300 ms, then the final shape | skeleton with exact geometry, shown at least 300 ms |
| Partial | what is here, what is missing | content first |
| Error | what happened, what is safe, what to do | beside the thing, input preserved |
| Offline or stale | how old this is | quiet line with a time |
| Success | what is now true | in place; toast only if the thing left the screen |
| Destructive | object and consequence | undo if possible, confirmation if not |
| No permission | who can | a name, not a lock |
</states>

<room_for_creativity>
The mark in the rail. The thin shell (moniscalling). Art outside the window that changes with the hour or season. A cursor, a sound, a key that feels right. The empty state. The one chart only this trade understands (the firing curve, in ours). The exact wording. Density that breathes. None of it stands between the person and the task.
</room_for_creativity>

<chain source="app-calm.html">
Who? Six ceramicists, clay on their hands, one shared computer. Jobs: see what arrived (40 times a day), see what an order needs (30), move it forward (20), check the kiln (6), money (2). So: inbox archetype; order detail always open; one primary action that names the next step, "Mark packed", with its key shown; kiln status in the sidebar, two rows; money inside the order. No home screen: there is nothing to say there that the list does not.
Steps as a line, because an order has a place in time. Temperature as a curve, because potters read it as one. Total aligned with amounts, tabular. Notes from colleagues last and plain.
Colour: grey everywhere, ember for what needs a person. At a glance across the workshop: three orange points, three things to do.
</chain>

<branching>
When a screen feels "empty", branch: (a) add content, (b) enlarge the content, (c) reduce the window's width, (d) leave it. Agents always pick (a) with cards. The answer is usually (c) or (d): a calm screen is allowed to have less than it could.
</branching>

<examples>
<example verdict="reject">

```html
<h1>Good morning, James! <!-- a waving-hand emoji --></h1><p>Here's what's happening today.</p>
<div class="grid-4">
  <div class="card"><span class="tile bg-purple-100"><!-- a chart emoji --></span><small>TOTAL REVENUE</small><b>$45,231</b><em class="green">+20.1%</em></div> …×4
</div>
<div class="card"><h3>Overview</h3><div class="bars gradient"></div></div>
```
Error: an interface that greets instead of informing. Four numbers with no question. Pastel squares because tiles "have" icons. The chart is called Overview because nobody knew what it answers.
</example>
<example verdict="ship">

```html
<h1>In the kiln</h1>
<ul role="listbox" aria-label="Orders">
  <li role="option" aria-selected="true" class="item new"><span class="av">CL</span><b>Café Lindqvist</b><time>09:10</time><p>Reorder: 40 espresso cups, the speckled white from March</p></li>
</ul>
```
A name, a time, a need, a dot. It answers "what should I do now?" forty times a day.
</example>
</examples>

<gate>Name the three things read first. Where does the accent appear, and does it always mean the same? Do the day's most frequent job with the keyboard only: how many keys?</gate>
