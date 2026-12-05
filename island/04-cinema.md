# 04 · Cinema: shots, cuts, camera, light, sound, rhythm

<task>Turn the one idea into a film the visitor plays with their scroll. Write a storyboard of six to ten shots, decide the camera, the cuts, the light and the sound of each, and mark the peak and the end before you build anything.</task>

<context>
A cinematic website is not a website with video in it. It borrows the grammar of film: a sequence of composed frames, joined by cuts or camera moves, paced so that feeling builds to a peak and resolves. The difference from film is decisive: **the visitor holds the playhead.** They can stop, go back, rush. Every shot must survive being paused, every transition must work in reverse, and nothing may take the playhead away from them.

Nielsen Norman Group's research on scroll hijacking is clear: "Our research findings tell us that scrolljacking leads to more user pain than benefits." And: "Altering the normal pace or direction of scrolling can contradict user expectations, control, and freedom." Immersive Garden's Audemars Piguet experience was "designed around a continuous cinematic track where users move forward and backward". The scroll is the track, not a trigger for an autoplaying film.
</context>

<rule_of_six>
Walter Murch, editor of *Apocalypse Now* and *The English Patient*, ranks what a cut must respect, in *In the Blink of an Eye*:

| Priority | Weight | In a scroll film it means |
|---|---|---|
| Emotion | 51% | Does the visitor feel what this moment needs? |
| Story | 23% | Does this shot move the story forward? |
| Rhythm | 10% | Does it arrive at the right moment, for the right length of scroll? |
| Eye-trace | 7% | Is the eye already where the next thing appears? |
| Two-dimensional plane of the screen | 5% | Is the composition of the frame right (thirds, balance, direction)? |
| Three-dimensional space of action | 4% | Are positions and directions continuous in the world? |

When they conflict, give up the lower one. A shot that is felt and slightly off-grid stays. A grid-perfect shot that is not felt goes.
</rule_of_six>

<shots>
The vocabulary you need. Each shot type has a job; pick by the job.

| Shot | Job | On the web |
|---|---|---|
| **Establishing** | Where are we, what is this? | The first frame: place, subject, one line. Small Hours: a dark street, one lit window. |
| **Wide** | Context, scale, loneliness, grandeur | Small subject in a large field; a lot of sky; type small or absent. |
| **Medium** | The subject acting | The product in use, the person at work. |
| **Close-up** | Emotion, detail, texture | A material, a hand, a mechanism, one word huge. |
| **Insert** | One piece of information | A price, a time, a spec, a map, shown alone. |
| **Reaction** | How it feels to someone | A face, a quote, a sound. |
| **The reveal** | Hidden, then shown | Camera moves or a mask opens; the peak is often a reveal. |

**Camera moves:**
- **Push in** (dolly or zoom towards): increasing intimacy or tension (Small Hours' peak, towards the oven).
- **Pull out**: context, release, "this was part of something bigger".
- **Tilt up**: aspiration, scale, looking at the sky.
- **Pan or track**: following, travelling, a sequence of things side by side.
- **Locked off** (still camera): calm, observation. The default. Movement must earn its place against stillness.

One camera move per shot, at most. Two at once is a theme park ride.
</shots>

<cuts>
How one shot becomes the next. In a scroll film each cut is a range of scroll.

| Cut | What it says | Web technique |
|---|---|---|
| **Hard cut** | a new beat, a jolt | Swap at a scroll threshold, no tween. Use rarely; it is strong. |
| **Dissolve** (cross-fade) | time passes, things are related | Opacity over a range of scroll; for colour, interpolate in OKLab. |
| **Match cut** | this is like that | One shape or colour continues across two scenes: the lit window becomes the lamp over the bench; a card becomes the panel (GSAP Flip, View Transitions). |
| **Continuous move** | one world, no cut | One camera path driven by scroll; the shot changes because the camera arrived somewhere. |
| **Cut on action** | hides the cut in motion | Change the scene while something moves fast across it. |
| **Fade to black** | an ending, or a chapter | Rare. One per film. |

The best scroll films have few cuts and one continuous world. Small Hours has two, both match cuts: the lit window becomes the lamp, the orange of the oven becomes the orange of dawn. Between them, a still camera and light changing.
</cuts>

<light_and_colour>
Light tells the time and the mood before any word.

- **Choose the hour.** Dawn, noon, golden hour, blue hour, night, artificial. It sets the palette, the contrast and the emotion together. Small Hours runs from night to morning; its palette is the light of the room: one lamp, then fire, then dawn.
- **One key light.** Decide where it is. Every highlight, shadow and gradient obeys it. Two suns break the world model (see `02-mind.md`).
- **Colour script.** Pixar's art departments plan the colour of every scene of a film on one strip, before production. Do the same: one row of small swatches, one per shot, so you see the emotional curve at a glance. A film that is the same colour from start to end has no arc.
- **Interpolate in a perceptual space.** Between two colours of a dusk, mix in OKLab, never in sRGB, or the middle turns grey.
- **Contrast follows the story.** The peak can be the darkest or the brightest frame, never a medium one.
</light_and_colour>

<sound>
Sound is half of cinema and usually absent from the web, for good reasons: autoplay is blocked, most people browse muted, and unexpected sound is hostile.

- **Off by default, one honest toggle**, in the bar, with `aria-pressed`. Never ask with a modal before the content.
- **Sound follows the story, not the scroll speed.** Immersive Garden: "the audio could not simply accelerate unnaturally alongside the animation." Map the story position to filter, volume and layers, smoothed; never map scroll velocity to playback rate.
- **Sound as navigation.** In the Audemars Piguet lab, "audio became a core layer of the navigation system itself." A tone that rises as you approach the peak is a compass.
- **Silence is a sound.** A drone that thins out before the peak makes the peak louder.
- **Pause with the tab.** Suspend the audio context when the page is hidden.
- **Small.** A procedural drone (Web Audio oscillators and filtered noise) weighs nothing. A drone like that is a few dozen lines and zero kilobytes of audio files. For sampled sound (the crackle of a real crust), use Howler.js (2.2.4) or Tone.js (15.1.22); compress (Opus or AAC) and stream long files.
</sound>

<rhythm>
- **Scroll length is screen time.** A shot that gets 100vh of scroll is "long"; 30vh is a glance. Give the peak the most scroll, the setup less, the end enough to stop and act.
- **Alternate tension and rest.** Three intense shots in a row flatten each other. Put a quiet shot (a wide, a breath of near darkness) before the peak.
- **Hold the frame.** Let the visitor stop on each composed frame: in a scroll-driven page, the words should be fully readable over a range of scroll, not only at one exact position.
- **Inertia, not lag.** A little smoothing on the story value (about 0.1 to 0.2 seconds) makes a wheel feel like a camera dolly. More than that, and the page feels drunk. Under reduced motion, no smoothing at all.
- **Peak late, end calm.** The peak around 70 to 85% of the scroll, then a resolution that gives the visitor what they need to act (peak-end rule, `02-mind.md`).
</rhythm>

<storyboard>
Write it as a table before building. This is Small Hours' (the paper example in `ISLAND.md`).

| # | Scroll | Shot | Camera | Light | Line | Sound | Feeling |
|---|---|---|---|---|---|---|---|
| 1 | 0 | establishing, wide: the street | locked off | night, one warm window | **We start at one.** + the promise | (off until asked) | curiosity |
| 2 | .14 | medium, the bench (match cut from the window) | locked | one lamp, warm | This dough was mixed yesterday morning. It has been rising for eighteen hours. | room tone | intimacy |
| 3 | .28 | close-up, the hands | locked | the lamp | At two, we shape it by hand. Four hundred and twenty loaves. | soft thuds, flour | craft |
| 4 | .42 | wide, the room | locked | nearly dark | Then they rest in the dark for one more hour. | near silence | waiting |
| 5 | .58 | medium, the oven | **push in** starts | fire, the only light | At four, the oven reaches 250 degrees. | the oven's roar | heat, anticipation |
| 6 | .76 | **peak**, close-up, the rack | push in ends | the warmest frame | Listen. The crust is singing. | the crackle | delight |
| 7 | .90 | wide, the shop at dawn (match cut on orange) | locked | dawn outside, warm inside | We open at six. We close when the shelf is empty, usually before ten. | the street, a bus | the pang of scarcity |
| 8 | 1 | **end**, insert | rests | morning | **Reserve tomorrow's loaf tonight.** Price, weight, pick-up hours, button. | settles | ready to act |

Each row is testable: render the shot at its scroll position, at two widths, with and without reduced motion, and check that its line is readable over its whole range of scroll, not at one point.
</storyboard>

<code>
The scroll-to-story pattern. One number from 0 to 1 drives the world, with a little inertia (a camera has mass), and none under reduced motion. When the camera arrives, the loop stops. Words are plain HTML placed along the scroll, so they are readable, selectable and indexable. Verified in Chromium (a six-screen page, both motion settings): with a time constant of 0.14 s the value covers about 97% of a jump in half a second at 60 frames per second, snaps to the scroll position and stops the loop when it arrives; under reduced motion it equals the scroll position at once.

```js
/* scroll -> story, with a little inertia. Reduced motion: no inertia at all. */
const still = matchMedia('(prefers-reduced-motion: reduce)');
let target = 0, story = 0, raf = 0, last = 0;
const range = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

function tick(now) {
  const dt = Math.min(.064, (now - last) / 1000 || .016); last = now;
  story = still.matches ? target : story + (target - story) * (1 - Math.exp(-dt / .14));
  if (Math.abs(target - story) < 1e-4) story = target;
  render(story);                                   // your world: stills, a shader uniform, a video frame, CSS variables
  raf = story === target ? 0 : requestAnimationFrame(tick);
}
function follow() {
  target = Math.min(1, Math.max(0, scrollY / range()));
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', follow);
follow();
```

A film of real stills (Small Hours' case). Each still holds for part of its range and dissolves into the next in the middle, so every shot can be paused on. Later stills sit above earlier ones in the DOM; the lower one stays opaque while the upper one fades in, so the background never shows through a half-dissolve:

```js
const frames = [...document.querySelectorAll('.film img')];          // one still per shot, absolutely stacked
const hold = (f) => Math.min(1, Math.max(0, (f - .3) / .4));          // hold 30%, dissolve 40%, hold 30%
function render(s) {
  const x = s * (frames.length - 1), i = Math.floor(x), f = hold(x - i);
  frames.forEach((img, k) => { img.style.opacity = k === i ? 1 : k === i + 1 ? f : 0; });
  document.documentElement.style.setProperty('--story', s.toFixed(4));   // CSS can follow the story too
}
```

Each line of text gets a focus pull from CSS alone where supported. It reverses with the scroll, never traps, costs no JavaScript, and without support the lines simply stay visible. Verified in Chromium: a line is opaque and sharp in the middle of its range and fades with blur at both ends; the first line is fully readable at load and gone after 60vh of scroll; under reduced motion nothing animates.

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .line { animation: pull linear both; animation-timeline: view(); animation-range: cover 16% cover 84%; }
    .line.end { animation-name: arrive; animation-range: cover 5% cover 30%; }
    .line.first { animation-name: leave; animation-timeline: scroll(root); animation-range: 0 60vh; }
  }
}
@keyframes pull {
  0%       { opacity: 0; filter: blur(8px); translate: 0 1.5rem; }
  32%, 68% { opacity: 1; filter: blur(0);   translate: 0 0; }
  100%     { opacity: 0; filter: blur(8px); translate: 0 -1.5rem; }
}
@keyframes arrive { from { opacity: 0; filter: blur(8px); translate: 0 1.5rem; } }
@keyframes leave  { to   { opacity: 0; filter: blur(8px); translate: 0 -1.5rem; } }
```

The first line only leaves, on the page's own scroll, so it is readable on arrival wherever it sits; the last only arrives, because the visitor acts there. For a GSAP version with pinning and scrubbing, see `08-motion.md`.
</code>

<examples>
<example verdict="reject">
A scroll-driven product film: the scroll triggers a 12-second video that plays to the end whatever the visitor does, then unlocks the page.

The wrong reasoning: "it is cinematic". It takes the playhead away. The visitor who scrolls back gets nothing, the visitor who scrolls fast waits. Pain over benefit, exactly as NN/g measured.
</example>

<example verdict="reject">
Every section is a different scene with a different palette, a different camera move and a different transition: a zoom, then a page curl, then a glitch, then a 3D flip.

The wrong reasoning: variety as richness. It is a showreel of transitions. There is no world, so there is no story; there is no colour script, so there is no arc. Pick one world and one kind of cut.
</example>

<example verdict="ship">
Small Hours (`ISLAND.md`): one world, one night changing, two match cuts, one camera move saved for the peak, sound that is off until asked and arrives with the crust, words readable at every pause, and an end that is a price and an hour.
</example>
</examples>

<gate>Show the storyboard table. Mark the peak and the end. For each shot: the scroll range in which its line is fully readable, and a render at the middle of that range. Which cut types did you use, and why that one?</gate>
