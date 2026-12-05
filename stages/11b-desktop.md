# 11b · Desktop: one window, one object

<task>Build a desktop app (Electron, Tauri, a PWA in its own window, or a web app that must feel like one) as a single object: the sidebar, the toolbar, the content and the inspector are regions of one window, not separate cards floating inside it. Follow the platform's own rules for the title bar, the window buttons and the drag regions.</task>

<context>
The most common desktop mistake of generated interfaces: the sidebar becomes a floating card, with a gap around it, its own background, its own shadow and a radius larger than the window's; the header becomes a second card; the content a third. It looks like a web dashboard template pasted into a window. People feel it immediately, without knowing why: the app does not look like one thing.

The reason is perception, not taste. The brain groups what shares a region and what is connected before it reads anything (Palmer, 1992; Nielsen Norman Group: "Creating a clear boundary is a strong visual cue that can overpower other grouping principles."). Draw a boundary around the sidebar, separate it with a gap, and the brain obeys: it is a different object. Three floating cards read as three apps sharing a screen. The full model of how a designer's brain maps a screen is in `island/02-mind.md` (`<world_model>`) and `mind/editor.md` (`<belonging>`).

So the rule: **everything is one set.** Regions of one window are separated by a hairline or a change of tone, and they touch the window's edges.
</context>

<anatomy>
| Region | It is | Rules |
|---|---|---|
| **Window** | the object | Its corner radius and shadow belong to the operating system. You do not draw a second frame inside it. |
| **Title bar and toolbar row** | the top edge of the window, merged with your toolbar | One row, about 52px on macOS-style apps. Empty space in it drags the window. The window buttons live in it. Apple: the toolbar sits in the window frame. |
| **Sidebar** | the left region, full height | Touches the top, left and bottom edges of the window. Separated from the content by a hairline or a tonal step, never by a gap. The window buttons sit inside its top. Apple: "Avoid hiding the sidebar by default". |
| **Content** | the work | The calmest region, the field colour. Its own toolbar items sit in the same top row. |
| **Inspector** | the right region, optional | Mirrors the sidebar: full height, attached, hairline. |
| **Status bar** | the bottom edge, optional | A thin row attached to the bottom, the same tone as the sidebar or the field. |

Selection inside the sidebar is a rounded row inset from the sidebar's edges (8px radius, 8px inset). That is a highlight inside a region, not a card.
</anatomy>

<platform_rules>
**macOS (Apple Human Interface Guidelines).**
- "Avoid creating custom window UI." Keep the system's window buttons; let the system draw the frame, the radius and the shadow.
- The toolbar lives in the window frame, merged with the title bar. "Reduce the use of toolbar backgrounds and tinted controls."
- Split views use a thin divider.
- "Avoid hiding the sidebar by default".
- In the Liquid Glass design language, sidebars "can float above content in the Liquid Glass layer", with a background extension effect: the content continues underneath. That is the only floating sidebar that belongs: a layer over the same content, inset evenly, its corners concentric with the window, the content visible beneath it. Not a white card on a grey background.
- "Liquid Glass forms a distinct functional layer for controls and navigation elements". "Don't use Liquid Glass in the content layer."

**Windows (Windows app design guidance).**
- The title bar is 32px tall, or 48px when it holds a search box; the app icon is 16px.
- Caption buttons use the system glyphs E921 (minimise), E922 (maximise), E923 (restore) and E8BB (close), on the right; keep them native when you can.
- Every empty part of the title bar must be draggable.
- The title bar content is dimmed when the window is inactive.
- Mica and Mica Alt are the window backdrop materials. "Don't apply backdrop material more than once".

**Concentric corners.** A shape nested inside another shares its centre of curvature: inner radius = outer radius - the padding between them. A capsule's radius is half its height. If an inner radius is larger than the outer one, the nesting looks broken even to people who could never say why.
</platform_rules>

<code>
The window structure from `examples/html/desktop-window.html` (the Fold notes app from stage 02). Rendered and measured: one object, the sidebar attached on three edges, contrast worst 5.4:1.

```html
<div class="app">
  <aside class="side" aria-label="Notes">
    <div class="bar"><!-- the system's window buttons sit here --> <button class="icon-btn" aria-label="New note">…</button></div>
    <input class="search" type="search" placeholder="Search notes" aria-label="Search notes">
    <p class="group">Today</p>
    <ul class="list">
      <li class="row" aria-current="true"><b>Kitchen, Saturday</b><span>Paint the shelf before the tiles arrive</span></li>
      <li class="row"><b>Book club</b><span>Chapter nine, the lighthouse</span></li>
    </ul>
  </aside>
  <main class="main">
    <div class="bar"><button class="icon-btn" aria-label="Share">…</button></div>
    <article class="note">…</article>
  </main>
</div>
```

```css
:root { --bar: 52px; --r-row: 8px; }
.app  { display: grid; grid-template-columns: 252px 1fr; height: 100vh; background: var(--field); }
.side { display: flex; flex-direction: column; background: var(--sunk); border-right: 1px solid var(--line); }   /* attached: a hairline, no gap */
.bar  { height: var(--bar); display: flex; align-items: center; gap: 8px; padding-inline: 18px;
        -webkit-app-region: drag; app-region: drag; }                          /* empty bar space moves the window */
.bar button, .bar input { -webkit-app-region: no-drag; app-region: no-drag; }  /* controls inside it still work */
.row { padding: 8px 12px; border-radius: var(--r-row); }                       /* a highlight inside the region, inset by the list's 8px padding */
.row[aria-current="true"] { background: var(--accent-soft); box-shadow: inset 3px 0 0 var(--accent); }
```

**Electron 45** (main process, verified by the type checker). Hide the system title bar, keep the system's buttons, and put them on your bar:

```ts
import { app, BrowserWindow } from 'electron';

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 1100, height: 720, minWidth: 720, minHeight: 480,
    backgroundColor: '#f7f4ee',                        // the field colour: no white flash before the page paints
    titleBarStyle: 'hidden',                           // your page draws the bar; the system keeps its own buttons
    trafficLightPosition: { x: 18, y: 19 },            // macOS only: put the buttons on your bar's centre line (measure it)
    titleBarOverlay: { color: '#efebe3', symbolColor: '#2f2b26', height: 52 },  // Windows and Linux: caption buttons drawn over your bar
  });
  win.loadFile('index.html');
});
```

`titleBarStyle` accepts `'default'`, `'hidden'`, `'hiddenInset'` and `'customButtonsOnHover'`. `titleBarOverlay` also enables the Window Controls Overlay CSS variables, so your bar can avoid the caption buttons on Windows and Linux:

```css
.main .bar { padding-inline-end: calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw) + 12px); }
```

**Tauri 2.** In `tauri.conf.json`, set `"decorations": false` on the window, then mark the bar with `data-tauri-drag-region`. When the bar holds controls, drag manually (verified by the type checker against `@tauri-apps/api` 2.13) and grant the permissions `core:window:allow-start-dragging` and `core:window:allow-toggle-maximize` in your capability file:

```ts
import { getCurrentWindow } from '@tauri-apps/api/window';

const bar = document.querySelector<HTMLElement>('.bar');
bar?.addEventListener('mousedown', (e) => {
  if (e.buttons !== 1 || (e.target as HTMLElement).closest('button, input, a, [role="button"]')) return;
  if (e.detail === 2) void getCurrentWindow().toggleMaximize();
  else void getCurrentWindow().startDragging();
});
```

With `decorations: false` you draw the window buttons yourself on Windows and Linux: use the platform's glyphs and positions, not your brand's icons.
</code>

<thinking>
Before you style a desktop app, describe the window in one sentence as an object: "A notes window: a list on the left, the note on the right, one toolbar row on top." Then check every region against it:

- Does each region touch the window's edges it borders? If there is a gap, why?
- Is there more than one shadow inside the window? Shadows are for things that float above the window (menus, popovers, sheets), not for regions of it.
- Is any inner radius larger than the window's? Then the nesting is broken.
- Are the window buttons inside your bar, on its centre line?
- Can you drag the window from every empty part of the top row?
- With the window at its minimum size, does the sidebar collapse to a toggle the person can find, instead of overlapping the content?
</thinking>

<examples>
<example verdict="reject">
The lower window in `examples/html/desktop-window.html`: the sidebar is a white card 12px from the window edges with an 18px radius (larger than the window's 12px) and its own shadow; the header is a second card; the content a third, narrower than the space it sits in. The window buttons float above the cards on a grey ground that belongs to no one.

The wrong reasoning: "cards with soft shadows look modern and organised". Inside a window they read as three separate objects. The rounded corners are not the problem; the boundaries and the gaps are.
</example>

<example verdict="reject">
A desktop app whose window opens on a hero section with a gradient headline, a "Welcome back!" banner and three statistic tiles, above the actual list of documents.

The wrong reasoning: bringing the landing page inside the tool. A desktop app is a place someone works every day (stage 11). The first thing in the window is the work.
</example>

<example verdict="ship">
The upper window in `examples/html/desktop-window.html`: the sidebar runs the full height in a slightly deeper tone of the same paper, divided from the note by one hairline; the window buttons sit inside its top row; the share button sits in the same row above the note; the selected note is a soft sage row inset inside the list. It is soft and rounded, because Fold is calm, and it is one object, because it is one app.
</example>
</examples>

<gate>Screenshot the whole window at its default and minimum sizes. Point at every boundary inside it and say what it separates. Count the shadows inside the window (the answer is zero, unless something floats). Show the window buttons on the bar's centre line, and the drag test.</gate>
