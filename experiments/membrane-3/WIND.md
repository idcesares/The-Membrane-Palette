# Wind · comparison prototype

**Engineering finding, 16 December 2026** · Keep the reference available. Whether to keep it visible depends on what the person is trying to do. This is a local test of proposals 07 and 10 in the [experiment record](DECISIONS.md). No production API or creative approval is implied.

Open [Wind](wind.html) from the checkout or [watch the canvas recording](evidence/wind.webm). Sweep the stems on the left one way and the stems on the right the other way. Hold a frame. The arrows turn the whole meadow, and Center clears the local bends. Switch to One print to work at full size, then return to Compare. A held frame lasts until you replace it or reload. Save print and Save pair download the artwork without the controls.

## Technical direction for future studies

On 16 December 2026, Isaac asked that creative freedom and immersion guide Membrane’s technical development. Start with what a person might notice, feel or make. Follow **Curiosity → Connection → Possibility**. Let the choice of technology open up an interaction the person can shape.

In Wind, one brush stroke can bend a few stems while the rest of the meadow keeps moving. A future study might use WebGL, procedural geometry, particles, real-time physics, spatial audio or generative typography. Treat these as possibilities. Prototype the gesture, inspect its consequence and compare it with a still or quiet version. Keep the experience usable when motion or sound is off.

## One decision you can test

How much of the meadow should a short gesture move? Turn motion off and expand **How far does one stroke travel?** Set reach to 3%, hold that print, then set it to 45%. The test starts from center and covers the same 236 pixels of the 1440-pixel drawing each time. At the wider setting, even the gold flower well to the left of the stroke bends. Return to 3% to check the pose.

- [One print at 45%](evidence/wind-single.jpg) gives a single gesture the full drawing surface.
- [The same state beside 3%](evidence/wind-pair.jpg) makes the effect on neighboring flowers easier to inspect. At 1440 CSS pixels the working surface shrinks from 1248 to 616 pixels wide. On a phone the prints stack.

In [the drawing code](meadow.js), each sample contributes less as its distance from a stem increases. Reach controls that falloff. The moving version adds a breeze and a damped response per stem. It is a drawing instrument with invented physics. The visible grains belong to the same paper as the landscape. The eye can follow moving stems against that fixed background.

## What transferred

| Study | What stays | What moves |
| --- | --- | --- |
| [Reading](reading.html) | Overall rates and the selected method | A light follows the chosen method once. Two small groups exchange destinations and settle. |
| [Register](register.html) | Overall rows, column positions and keyboard access | Filtering resolves immediately. Clear returns focus to All levels. |
| [Wind](wind.html) | One exact impression, even while hidden | Brush strokes bend nearby stems. The breeze continues until paused or hidden. |

[Comparison controls](comparison.js) keep native buttons and a reference node mounted while the composition changes its own view. [Their CSS](comparison.css) uses the existing semantic colors, sizing, focus and spacing through local `--mp-comparison-*` properties. The experiment reads repository tokens and fonts directly, with fallbacks when serving only this directory. The illustration owns its pigments. Motion preferences and visibility share one listener policy, while the reading finishes its transition and the meadow freezes in place.

**Recommendation** · Keep this as composition guidance. A mandatory split view makes drawing harder to place precisely. A common animation would move the teacher’s numbers or make the meadow settle too early. Before extracting a component, ask a person to make two deliberately different prints and then adjust one stem. Watch when they hide the first print, and whether they can recover it unprompted.

## Repeat the engineering checks

With the repository dependencies and Playwright Chromium installed, run from the checkout root.

```sh
node experiments/membrane-3/check-classroom.mjs
node experiments/membrane-3/check-wind.mjs
```

The checks exercise ordinary and reduced motion, live preference changes, simulated visibility, stroke replay, held-pixel hashes, pair download dimensions, keyboard and emulated touch controls, layout and axe. Wind covers 360 light with reduced motion, 768 dark and 1440 light with motion and manual pause. Brush drags use a mouse. This evidence does not establish usability on physical devices, screen-reader behavior or learning outcomes.
