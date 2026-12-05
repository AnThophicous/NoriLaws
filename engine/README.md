# Nori Concept Engine

A tiny, zero-dependency renderer for **UI concepts**: brand boards, hero concepts, app screens, logo sheets. An AI agent writes one small HTML fragment (a few hundred tokens), runs one command, reads a short report and looks at one PNG. The client gets one self-contained HTML file to pan, zoom, flip between variants and leave notes on.

Why it exists: a concept written as plain HTML/CSS/JS costs 4k to 10k output tokens, so agents skip the concept step and gamble on the final build. Nori keeps the syntax the model already knows (it is HTML), and moves the cost into **vocabulary**: materials, procedural photographs, type that is already set well, components that are already optically corrected.

## Use

```
node engine/nori.mjs new hero --kind hero       # starter in ./.nori/
node engine/nori.mjs render .nori/hero.nori.html # -> .nori/out/hero.html + hero.png + report
node engine/nori.mjs render f.nori.html --sheet  # contact sheet of all <variant>s
node engine/nori.mjs check f.nori.html           # lint + measure, no PNG
node engine/nori.mjs tokens f.nori.html          # CSS custom properties + Tailwind v4 @theme
node engine/nori.mjs serve f.nori.html           # live viewer for the client, notes -> f.notes.md
node --test engine/test                          # unit tests
```

The agent reads **CHEATSHEET.md** (about 1,800 tokens) and nothing else. `examples/` holds ten finished concepts for invented brands. It needs Node 22 or newer (it uses the built-in WebSocket).

## What is in the box

- `nori.mjs` CLI. `lib/` Node side: tolerant parser with line numbers, vocabulary + did-you-mean, compiler (brand, concentric radii, components), font/icon/image fetch and cache, slop lint, report, tokens, notes, local server, a minimal CDP client. `runtime/` the page: CSS, one JS file, one shared WebGL2 context, 20 procedural subjects and one treatment shader.
- Output of a render is one HTML (runtime, fonts, icons, images inlined, works from `file://` and offline) and one PNG (1200 px wide by default; `--crop id@3` zooms into an element).
- Deterministic: all randomness is seeded; static unless an element opts in with `live`, and then it honours `prefers-reduced-motion`.
- Fonts come from Google Fonts (`css2`, woff2, latin + latin-ext only when the text needs it) and icons from Iconify (`set:name`), fetched at render time with a generic user agent and cached in the OS cache dir (`NORI_CACHE` to move it). Offline and uncached, the report says so on its own line and the page falls back to system fonts and placeholder icons.
- Capture uses any Chromium-family browser it finds (`NORI_BROWSER` to point at one; a `chrome-headless-shell` is preferred because it starts about three times faster). With no browser it still writes the HTML and says so loudly. It launches its own throwaway profile, talks CDP over the global `WebSocket`, and kills only the process group it spawned.

## Failing loudly

Every unknown tag, attribute, art name or value is an error with its line number and a did-you-mean; errors stop the PNG (`--force` overrides). The report also measures what actually rendered: contrast of every text against the real pixels behind it (text hidden, screenshot, sample), overflow, clipped text, text collisions, and shader/font/icon failures. A slop lint flags the usual AI-generated look, each with an element and a cure.

## Honest limits

- Fluted glass refracts the `art` of its parent only, not DOM content behind it; noise glass uses `backdrop-filter` and works over anything.
- Contrast is not measured for rotated text (its bounding box includes the background around it).
- Procedural subjects are stylised stand-ins for photographs: good for mood and treatment studies, not for product shots. Use `src=` with the client's real image for that.
- Software GL makes the first paint of a large art slow (hundreds of ms each); the runtime lowers internal resolution automatically.
- Tested with Chrome/Chromium on Linux only.
