# Living Membrane

A comma can take up space on paper and time on a screen. A line can hold perfectly still while the rain changes what it means. Start with what the audience can discover.

[Shape a print](../../showcase/index.html#living) · [Watch the studies](../../showcase/index.html#films) · [Prepare a brief in Portuguese](../../examples/art-direction.html#pedido)

## Direction for an agent

Read the request and preserve its explicit constraints. Use [art direction](art-direction.md) for the audience, original material, voice, rights and delivery format. Ask yourself five questions. Answer through the work. A user who gave you a sentence usually needs the piece, not a questionnaire.

1. **What stays recognizable?** Keep one relationship, such as the distance between two people or the cadence of an authored phrase.
2. **What may change?** Choose the scale of the change. It might be a letter, the weather around a drawing or the whole arrangement.
3. **What causes it?** Find a cause in the material, an action or an evolving collection. Name what the change reveals.
4. **Whose time is it?** Decide who sets the pace and where a pause makes a difference.
5. **Where does it rest?** Compose the moment that holds the idea without playback. Give it the same care as the movement.

When the brief is open, consider genuinely different readings, including a still one. Pick the strongest or invent another. Check recent pieces in a series. Keep what helps someone recognize the family and change what has become a habit. An agent may use an entirely different mechanism from anything here. The six principles below are independent possibilities. There is no quota.

## Six ways to give change a purpose

| Principle | Try it | Test it |
|---|---|---|
| Breath | Let repeated words part to give one voice room. | Is there enough quiet to read the last word? |
| Response | Let a touch, a key or a choice change the drawing. | Can the reader understand the consequence and reverse it? |
| Continuity | Carry a bend in a path from a sketch into a map. | Can the reader locate the bend after the change? |
| Metamorphosis | Hold an arc steady as the sea gives way to rain. | Does the second reading surprise without losing the first? |
| Emergence | Give each example its own stroke. Let their crossings describe the collection. | Can you explain the whole by following one stroke? |
| Memory | Bring the detail someone kept on the map into a later print. | Is the cause legible? Can the reader remove it? |

## Choose who sets the pace

**Authored time.** For a Story, film or moving post, sketch the beats, the transitions and the holds. Let the subject determine duration. Give every frame a job. Design for silent viewing first, then consider original or cleared sound. A request for motion deserves a playable export. Deliver the still, caption text and an accessible summary alongside it. Test the actual crop, controls, first and last frames and a muted playthrough on a phone. A loop earns its return when a second viewing reveals something.

**Reader time.** On a site, in an explanation or across a carousel, the reader decides when to go on. Keep navigation available throughout. Tie the change to a concrete choice. Support keyboard, touch and pointer. Respect natural scrolling, focus and history. Keep essential information available immediately. For data, keep the true scale, labels and underlying values available at rest. Avoid invented intermediate values.

**Implied time.** A still image can suggest a before and after. In a cover, protect the subject from the avatar and mobile crop. On a business card, try letting a line leave one face and reappear on the reverse. Check trim, orientation and registration tolerance on a physical proof. In every format, choose the best composition for its own proportions. A video thumbnail may need a new drawing.

## One idea across a family

Try a series about the first rain. A Story can leave enough time to mistake the umbrella for a sun. A carousel can ask readers to draw the next line before a swipe offers an answer. A quiet cover could leave the arc open at the horizon. A page might let a reader change the weather. A printed invitation might catch a single drop just before it lands. The arc is one possible anchor for this assignment. Start again from the material on the next one.

## Build a piece that can evolve

Choose a stable input for each contribution. Keep the mapping explainable, repeatable and independent of sort order. Try an empty collection, one item, an addition and a removal. Keep the published edition if future comparison matters. Never collect personal history for ornament.

In *After the walk*, the build uses the filename of each HTML example to position one stroke. Adding a page adds a line. Renaming a file changes its line. The map and print share choices in the current document. The slider changes the folds directly. Saving the frame captures the current geometry and theme as a 1584 × 396 SVG. Reloading needs no stored profile. This is an illustration of a collection, not a quantitative chart.

## Implement and verify

- Follow [motion in the design system](../../DESIGN-SYSTEM.md) for controls. Leave reading surfaces steady. The drawing has its own timing. Use one finite gesture, interrupt it on input, settle it offscreen and avoid idle animation frames.
- The showcase uses a small optional module at `showcase/assets/settle.mjs`. Call `gesture(element, paint, milliseconds)`. Its `play()` advances from zero to one. Always design `paint(1)` as a complete result. Call `finish()` before scrubbing and `destroy()` on unmount. The helper responds to visibility and motion preference changes. No framework or global registration is required.
- Serve a meaningful first frame in HTML. With reduced motion show the result immediately, remove automatic travel and preserve the choice. Keep films opt-in with pause, seeking, captions and text equivalents. Verify light and dark, small screens, zoom, no script and a live preference change.
- Rebuild the collection with `npm run build:system`. For editable films, see `scripts/motion/arc.html`, `pause.html` and `weather.py`. The manual command `npm run render:motion` requires installed Playwright Chromium, FFmpeg with libx264, Python 3, NumPy and SciPy. It writes MP4 masters and poster frames into `brand/motion/`. Retiming a film also requires reviewing the English and Portuguese WebVTT files.

## Further viewing

[Oi](https://onformative.com/work/oi/) connects sound to identity. [Visit Nordkyn](https://neue.no/work/visit-nordkyn/) gives weather a role in a changing series. [San Francisco Symphony](https://wearecollins.com/story/sfsymphony/) lets music shape type. [Emergence](https://www.universaleverything.com/art/emergence) explores individual and collective behavior. [Carbon](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) distinguishes everyday feedback from expressive moments. Borrow the question each work asks. Make original forms.
