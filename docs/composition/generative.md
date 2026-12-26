# Generating on demand

Sometimes a piece is made in the moment: an agent answers a question with a diagram, turns an explanation into something to try, or streams a small interface into a chat sandbox such as CopilotKit's Open Generative UI or a Claude artifact. The piece may never be reviewed by a person before someone sees it. This guide is the contract for that case. Everything in [creative latitude](creative-latitude.md) still applies; this page adds what a generated piece must carry on its own.

For time, interaction and series that evolve, use [Living Membrane](living.md). Preserve the discovery when the piece is still.

For a finished social image, cover or printed object, follow [art direction](art-direction.md). The sandbox contract below applies to generated HTML. Check each exported image or print proof in its own medium.

## Start from the idea

Before choosing a form, answer three questions in a sentence each:

1. **What was noticed?** The particular detail, relationship or question that makes this piece worth making. A topic is not enough; "the same route keeps different details when drawn and when mapped" is.
2. **Who receives it?** The person and what they already know. This decides language (see [Language follows the audience](../../BRAND-VOICE.md#language-follows-the-audience)), density and how much explanation the piece carries.
3. **What crosses over?** The one detail or decision the receiver should be able to experience for themselves. This is the membrane: the passage between what Isaac notices and what someone else can experience for themselves.

For generated HTML, write the idea into the document as `<meta name="membrane-idea" content="…">`. The checker requires it. Then check whether the rendered piece makes that idea the first thing someone sees.

## Choose the form

What does the person want to do with the answer? When the format is open, a sentence may be enough. Consider three questions about the [same courtyard](../../examples/generated-specimen.html).

- **When does the shadow reach the wall?** In this illustration, it reaches the wall in late afternoon. The answer can end here.
- **How do morning and late afternoon differ?** Show both shadows together. Keep the post, wall and scale fixed so the change in direction is easy to see.
- **Can I try different times of day?** Let the reader choose a time. Show where the shadow ends and describe it in words.

| The idea is… | Possible form | Membrane supplies |
|---|---|---|
| A relationship or sequence | A diagram or a short sequence of states | The [visual language](../visual-language/README.md): organic gesture over precise structure, routes, frames |
| Something to try | An explorer: one control, immediate feedback, a visible result | Choice, switch, tabs and field components; [interaction patterns](../patterns/README.md) |
| Two readings of one thing | A comparison with the changing detail marked | The Passage register: `data-tone="passage"` on tag, card, text and quote |
| A task someone completes | An interface built from the existing components | The component library. When one action carries the idea, [let that component grow](#let-a-component-grow) |
| A mood or an opening | A scene: type at scale, a restrained gradient, an original drawing | Fraunces, the semantic colors and the system gradients |

Draw the scene freely. Use existing controls for the reader’s choices so keyboard access, focus, contrast and reduced motion carry through.

If parts arrive at different times, make the first useful part stand on its own. In the courtyard, the selected time and its description can work while the drawing loads. When it appears, show the reader’s current choice and leave focus in place. [Mark partial results](../patterns/states-and-recovery.md) when missing information could change the answer.

## Let a component grow

A library component is one answer to something a person does. Sometimes the action is the idea of the piece, and another answer would carry it better. Go back to the root and ask.

**The root** is what every version keeps. There are [seven of them](roots.md), and this section follows the first. Someone can tell that it acts, use it and trust it. One thing turns into another and the person sees it happen. Shape, color, type, size, material and place are all open.

**Ask three *what ifs*** that come from this material, this place and this person. Build the one that surprises you and still answers the request. Show it working. Leave behind the question it opened. If you were given an earlier version, grow from that one if you like. Keep the odd ones.

Take a button that turns day into night. Here are seven questions it has already been asked, and what each one opened.

| What if it… | What opened |
|---|---|
| had a shadow? | The shadow stretches as the day ends. |
| were water? | The edge becomes a puddle, and a press leaves ripples. |
| had an echo? | The day makes noise around it. The night goes quiet. |
| were a word? | It joins a sentence, and the sentence follows it. |
| held what comes next? | The moon waits inside until someone calls it. |
| had the other side inside? | Night comes out through an opening in the button. |
| remembered? | Every night leaves a star. |

The answers combine. A puddle can remember. Seven questions already make 128 buttons, and the eighth is yours. An answer can also be an amount, so a button can be a little like water.

**What if the person is in a hurry?** Paying, deleting and asking for help usually go better with the button they already know. A screen where everything has grown is hard to read. Let one thing be alive and give it quiet neighbors.

**When a version goes out to other people,** give it what any control needs: a real `<button>`, a name a screen reader can say, the keyboard, both themes, a phone width, and the same result with reduced motion. None of that judges the idea. It lets everyone into it. Use your own class names and `--piece-*` properties, since `mp-` belongs to the library, and write down where the version came from: `grew from: button, water`.

## Liveness through interaction

**What could someone discover here with one gesture?** Ask this while composing a generated artifact or artwork. Look for a detail already in the piece that can answer. A line can reveal where it leads. Changing one value can show which others depend on it. Let the rest of the composition stay still so the eye can follow the answer.

In Isaac’s Portfolio, the four drawings are complete at rest. On hover, a small pulse follows the drawing’s own geometry. The moment worth watching differs in each one.

| Portfolio artwork | What moves | What becomes easier to see |
|---|---|---|
| Passage | A warm pulse follows the curve, turns teal at the seam and continues along the stepped line. | The gesture and the precise route are one continuous path. |
| Confluence | Three pulses travel different distances and reach the ring together. The ring expands once. | The separate paths share a meeting point. |
| Field Notes | Two annotation marks respond in sequence as the pulse reaches them. | Each note belongs to a particular place on the curve. |
| Learning Loop | A pulse follows the return curve once and fades at the open end. | The loop leaves room for another pass. |

The Portfolio gives each response about 1.6 seconds. Take the timing cue from the relationship in your own piece. Let the ring respond when the paths meet, or the annotation appear when the reader reaches its subject. A fresh gesture can invite another response. Holding the pointer still should let the piece settle.

For a generated teaching artifact, imagine a learner changing the angle of a turn. Keep the starting point fixed and let the old path bend into the new one. The learner can follow what changed and see where the line lands. Leave the chosen angle and the resulting shape visible. With reduced motion, show that same result immediately.

Use the existing link or control for keyboard and touch interaction. Keep taps free to activate links and scrolling free to move the page. Decorative artwork needs no extra tab stop. Omit its trace under reduced motion. Reserve loading feedback for real work in progress. If the gesture reveals nothing, keep the piece still.

## The sandbox contract

A generated piece is one self-contained HTML document:

- It loads Membrane from the CDN and nothing else: `https://cdn.jsdelivr.net/gh/idcesares/The-Membrane@3.2.0/membrane.css` (the current release; the checker accepts only the version its rules describe), plus `components/membrane.js` when it uses tabs, menu, combobox or toast. No font links, no other scripts, no module imports or workers from other hosts, no images or `srcset` candidates from other hosts. Draw images inline as SVG or embed them as `data:` URIs. No `<base>`, no `<meta http-equiv="refresh">`, no `javascript:` URLs.
- It transmits nothing: no `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `postMessage`, `window.open`, dynamic `import()`, `ping` or form that submits elsewhere. Interaction stays in the page.
- It declares `lang` on `<html>` and on every phrase in another language.
- Colors come from semantic tokens everywhere, including SVG: `fill="var(--color-digital-text)"` or `currentColor`, never a hex value or a color name. Local custom properties are named `--piece-*`.
- Classes and `data-*` values exist in the [component manifest](../../components/manifest.json).
- Content is labeled as illustrative unless it comes from a verified source. Never put Isaac's name beside an offering, audience or metric that `PROFILE.md` does not support.
- Motion follows the system: animate opacity, transforms and colors, and remove movement under `prefers-reduced-motion`.

Start from the [starter](../../examples/generative-starter.html). The [specimen](../../examples/generated-specimen.html) is a complete piece that passes.

## Check the piece

```bash
npm run check:generated -- path/to/piece.html
```

The checker applies the repository's own lint rules (the token contract, component classes and values, image alternatives, unique ids, sample safety) and the sandbox contract above. It reads the committed manifest and token source, so it works on any file without a build. Fix every reported line; a passing check is the minimum, not the review. Then look at the render and use the [rubric](rubric.md).

## What a generated piece never does

- Invent a personal experience, a result or a credential.
- Imitate another brand, product or person's work.
- Ask for personal data, or suggest that something was saved or sent.
- Redraw a component to do what it already does. Use the component, or grow a version that opens something new.
