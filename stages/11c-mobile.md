# 11c · Mobile: iOS, Android and the web in a pocket

<task>Design for a phone held in one hand, outdoors, interrupted. Follow the platform the person lives on (Apple's Human Interface Guidelines, Material 3 Expressive), with its navigation, type scale, touch targets, shapes and motion, and keep the brand in colour, type, voice and imagery rather than in reinvented controls.</task>

<context>
Agents make mobile by shrinking the desktop: the same hero, the same three columns stacked, hover effects nobody can trigger, a hamburger hiding everything, buttons the size of a word. A phone is a different posture. One thumb, a small and bright screen, short sessions, a system with strong conventions that people use hundreds of times a day.

On a phone, the main style is almost always **native platform** (`mind/editor.md`, styles table): the platform's controls, materials, metrics and corner logic. The brand lives in colour, type, imagery, icons and words. A custom tab bar that behaves differently from every other app on the phone is not creative; it is a tax on the person.
</context>

<research>
- **Material 3 Expressive** was grounded in 46 research studies with more than 18,000 participants. Google reports that expressive designs were preferred by up to 87% of 18 to 24 year olds, and that in eye-tracking people spotted key elements up to four times faster. Their write-up lists its own caveats: read them before quoting these numbers to anyone.
- In AndroidX, `MotionScheme.standard()` is documented as "Material's basic motion scheme for utilitarian UI elements and recurring interactions", and `MotionScheme.expressive()` as "Material's recommended motion scheme for prominent UI elements and hero interactions".
- **Apple's Liquid Glass**: "Liquid Glass forms a distinct functional layer for controls and navigation elements". "Don't use Liquid Glass in the content layer." Standard bars and controls take the material when you use the system components; custom imitations do not.
</research>

<metrics>
**Touch.** Apple: hit regions of at least 44 by 44 points (60 by 60 on visionOS). Material: at least 48 by 48 dp. The glyph can be 20 or 24; the target cannot.

**Reach.** Most people use their phone with one hand at least part of the time. Put the primary actions and navigation in the lower half; put rare and destructive actions at the top, where they are hard to hit by accident.

**iOS type** (Dynamic Type at the default "Large" size; body is 17 points, the minimum is 11). Use the text styles, never fixed sizes, so the app follows the person's chosen size.

| Style | Size / leading (pt) |
|---|---|
| Large Title | 34 / 41 |
| Title 1 | 28 / 34 |
| Title 2 | 22 / 28 |
| Title 3 | 20 / 25 |
| Headline (semibold) | 17 / 22 |
| Body | 17 / 22 |
| Callout | 16 / 21 |
| Subheadline | 15 / 20 |
| Footnote | 13 / 18 |
| Caption 1 | 12 / 16 |
| Caption 2 | 11 / 13 |

**Material 3 type scale** (from the AndroidX tokens: size / line height in sp, tracking in sp):

| Role | Large | Medium | Small |
|---|---|---|---|
| Display | 57 / 64, -0.25 | 45 / 52 | 36 / 44 |
| Headline | 32 / 40 | 28 / 36 | 24 / 32 |
| Title | 22 / 28 | 16 / 24, 0.15, medium | 14 / 20, 0.1 |
| Body | 16 / 24, 0.5 | 14 / 20, 0.25 | 12 / 16, 0.4 |
| Label | 14 / 20, 0.1 | 12 / 16, 0.5 | 11 / 16, 0.5 |

Expressive adds "emphasized" variants of each role, in medium or bold weights, for the moments that matter.

**Material 3 shapes** (corner radius in dp): extra small 4, small 8, medium 12, large 16, large increased 20, extra large 28, extra large increased 32, extra extra large 48, full (a capsule). Expressive uses the larger radii and shape changes on interaction (a button that becomes rounder or squarer when pressed).

**Apple shapes.** Capsules for buttons (radius = half the height) and concentric corners: a nested shape's radius is the parent's radius minus the padding between them.

**Material 3 motion: springs** (damping ratio / stiffness, from the AndroidX motion tokens):

| Spec | Standard | Expressive | Use |
|---|---|---|---|
| default spatial | 0.9 / 700 | 0.8 / 380 | position, size, shape |
| fast spatial | 0.9 / 1400 | 0.6 / 800 | small components |
| slow spatial | 0.9 / 300 | 0.8 / 200 | full-screen changes |
| default effects | 1 / 1600 | 1 / 1600 | colour, opacity |
| fast effects | 1 / 3800 | 1 / 3800 | |
| slow effects | 1 / 800 | 1 / 800 | |

Spatial springs (they may overshoot in the expressive scheme) move shape and bounds; effects springs (never overshoot) change colour and alpha. A colour that bounces looks broken.

Where a duration and an easing are needed instead of a spring, Material's tokens run from 50 to 1000 ms, with emphasized `cubic-bezier(.2, 0, 0, 1)`, emphasized decelerate `cubic-bezier(.05, .7, .1, 1)`, emphasized accelerate `cubic-bezier(.3, 0, .8, .15)` and standard `cubic-bezier(.2, 0, 0, 1)`.
</metrics>

<navigation>
- **iOS.** A tab bar at the bottom for the app's top-level sections. Apple: "Use a tab bar to support navigation, not to provide actions." A "new note" is a toolbar button, not a tab. Inside a tab, a navigation stack with a large title that collapses as you scroll. Sheets for focused tasks, with detents (half and full height).
- **Android.** A navigation bar at the bottom for three to five destinations, a top app bar, and a floating action button for the screen's single main action. Support predictive back: the system back gesture must always work.
- **Both.** Never block the edge swipe (no horizontal carousels starting at the screen edge). Never hide the main sections behind a hamburger on a phone app; the bottom bar exists so they are one tap away.
- **Mobile web.** The same logic: a bottom bar for an app-like site, a plain top bar with the brand and one action for a content site. Nothing that depends on hover.
</navigation>

<code>
**SwiftUI** (iOS 18 APIs; written against the documented API, not compiled here). Native controls, a tab bar for sections, the action in the toolbar, a sheet with detents:

```swift
struct RootView: View {
    @State private var notes = Note.samples
    @State private var composing = false

    var body: some View {
        TabView {
            Tab("Notes", systemImage: "note.text") {
                NavigationStack {
                    List(notes) { note in
                        NavigationLink(value: note) { NoteRow(note: note) }
                    }
                    .navigationTitle("Notes")
                    .navigationDestination(for: Note.self) { note in NoteDetail(note: note) }
                    .toolbar {
                        Button("New note", systemImage: "square.and.pencil") { composing = true }
                    }
                    .sheet(isPresented: $composing) {
                        NewNoteView().presentationDetents([.medium, .large])
                    }
                }
            }
            Tab("Search", systemImage: "magnifyingglass") { SearchView() }
        }
    }
}
```

Use `withAnimation(.snappy) { … }` or `.smooth` for state changes (springs, iOS 17), `.sensoryFeedback(.success, trigger: saved)` for a haptic when something is saved, and the text styles (`.font(.body)`, `.font(.largeTitle)`) so Dynamic Type works.

**Jetpack Compose** with Material 3 Expressive (`MaterialExpressiveTheme` and `MotionScheme` as they appear in the AndroidX source; written against that source, not compiled here; depending on your Material 3 version the expressive API may require an opt-in):

```kotlin
@Composable
fun FoldApp(content: @Composable () -> Unit) {
    // expressive colours, shapes and the expressive motion scheme, unless you pass your own
    MaterialExpressiveTheme(content = content)
}

@Composable
fun NoteCard(note: Note, open: Boolean, onToggle: () -> Unit) {
    val motion = MaterialTheme.motionScheme
    // shape and bounds move on a spatial spring; colour changes on an effects spring (it never overshoots)
    val radius by animateDpAsState(if (open) 28.dp else 16.dp, motion.defaultSpatialSpec(), label = "radius")
    val tint by animateColorAsState(
        if (open) MaterialTheme.colorScheme.secondaryContainer else MaterialTheme.colorScheme.surfaceContainer,
        motion.defaultEffectsSpec(), label = "tint",
    )
    Surface(onClick = onToggle, shape = RoundedCornerShape(radius), color = tint) {
        Column(Modifier.padding(16.dp)) {
            Text(note.title, style = MaterialTheme.typography.titleMedium)
            Text(note.preview, style = MaterialTheme.typography.bodyMedium, maxLines = 2)
        }
    }
}
```

**A web app on a phone** (installable as a PWA). Verified in Chromium at 390 by 844: two tabs of 195 by 64, the bar pinned to the bottom edge, `100dvh` and `env(safe-area-inset-bottom)` supported.

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f7f4ee">
<link rel="manifest" href="/manifest.webmanifest">
```

```css
:root { --bar: 64px; }
main  { min-block-size: 100dvh; padding: 16px 16px calc(var(--bar) + env(safe-area-inset-bottom) + 16px); }
.tabs { position: fixed; inset: auto 0 0; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr;
        padding-bottom: env(safe-area-inset-bottom); background: var(--field); border-top: 1px solid var(--line); }
.tabs a { min-block-size: var(--bar); display: grid; place-content: center; justify-items: center; gap: 4px; font: 500 12px/1 var(--font); }
.tabs a[aria-current="page"] { color: var(--ink); }
input, select, textarea { font-size: 16px; }   /* smaller text makes iOS Safari zoom into the field on focus */
```

```json
{
  "name": "Fold", "short_name": "Fold", "start_url": "/", "display": "standalone",
  "background_color": "#f7f4ee", "theme_color": "#f7f4ee",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

On the web, use `inputmode` and `autocomplete` on every field (the right keyboard, autofill), `:active` states instead of hover, and `100dvh` instead of `100vh` (the browser bars change the visible height).
</code>

<images_on_phones>
Serve @2x and @3x on iOS (@1x and @2x on macOS), and `srcset` with real widths on the web (stage 08b). App icons follow each platform's grid and mask; a maskable PWA icon keeps its content inside the central safe zone.
</images_on_phones>

<examples>
<example verdict="reject">
A phone version of a SaaS site: a hamburger at the top right hides all sections, the hero keeps its 72px headline in three lines, feature cards stack into a twelve-screen scroll, the "Book a demo" button is a 32px-tall text link, and a hover tooltip explains the pricing.

The wrong reasoning: the desktop page made narrower. Rewrite for the thumb: the headline at 34 to 40px, one action as a full-width button in the lower half, the sections reduced to what a person on a phone needs, no hover-only information.
</example>

<example verdict="reject">
An iOS app with a custom bottom bar: five icons without labels, a big plus in the middle that opens a menu, a custom swipe-back that conflicts with the system gesture, and a frosted card behind the list content.

The wrong reasoning: being different from the system. The tab bar is for navigation, not for actions ("New" belongs in the toolbar), labels are part of the tab, the back gesture belongs to the system, and the glass belongs to the controls layer, not to the content.
</example>

<example verdict="ship">
The Fold notes app on iOS: the system tab bar with Notes and Search, a large title that collapses, the native list with swipe actions, a "New note" button in the toolbar opening a half-height sheet, Figtree only in the note content and the brand's sage only for the current note's accent. On Android: `MaterialExpressiveTheme` with the brand colours mapped to the colour scheme, a navigation bar with the same two destinations, and the floating action button for "New note".
</example>
</examples>

<gate>Screenshot every main screen at 390 by 844 (and on the device if you can). Show the touch targets measured (44 pt on iOS, 48 dp on Android), the type styles used, which navigation pattern and why, and what the app does with the system's largest text size.</gate>
