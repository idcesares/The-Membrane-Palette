# Can you keep a pause?

[Draw with the wind](wind.html) · [Play A sea of bells directly](bells.html) · [Watch two returns in silence](evidence/passage.webm)

Brush the poppies and choose **Hold this frame**. Turn the wind the other way. Follow **Play A sea of bells**. Touch two bells quickly, wait, then touch a third. When the lights come back, try **Reverse**. Where did the long gap go?

## A choice for Isaac

| [With the question](evidence/passage-question.jpg) | [Destination alone](evidence/passage-direct.jpg) |
| --- | --- |
| ![The held pair with Can you keep a pause?](evidence/passage-question.jpg) | ![The identical pair with a direct link](evidence/passage-direct.jpg) |

I'd keep the question here. Wind lets me notice a movement, hold the part I care about and try another. Bells lets me do that with the interval between touches. The little stem with two close seeds and a distant third suggests a phrase. The instrument starts empty. I can leave an entirely different rhythm.

The direct link gives the print a quieter ending. I would switch to it if people read the question as an assignment. Both captures use the same frame at 1280 pixels. The question was removed for the comparison only.

[Phone comparison with the name covered](evidence/passage-phone.jpg) · [Motion off with three notes](evidence/passage-still.jpg) · [Back in the meadow](evidence/passage-return.jpg)

On the phone the serif opening, warm italic ending and short invitation carry across the cut. I removed the redundant sound icon on small screens to give the return words room. I kept the two prints together. The cost at 360 × 800 is a scroll to find the invitation. **The moment I'd change next** is the second departure. Once a phrase exists, “Play A sea of bells” gives no hint that the score is waiting. Try “Return to your phrase” after the first note, reverting on Clear.

## What survives the cut

Ordinary navigation from local Wind to Bells and Back in Playwright Chromium restored “First impression” and hid the held image at 360 and 1440 pixels. [The visit](passage.js) now opens one local frame on demand. Each instrument retains its own document, pixels, controls and export. Only the visit state and motion choice cross a private message channel. No image or score enters storage or the URL. The second document costs memory until reload.

- Hold reveals one optional link. Compare alone does nothing to the route. The immediate cut gives the first returning light all the emphasis. There is no automatic melody.
- The return link uses browser Back. Focus goes to the Bells heading on arrival and the originating link on return. **One print** keeps the reference out of sight until **Compare**. A new hold replaces it.
- Leaving stops painting, shortcuts and the loop, silences sources and suspends live audio. Forward or another visit keeps the edited score paused with sound off. Manual motion follows the visitor. The system's reduced-motion setting takes precedence.
- A reload ends the visit. Opening the destination in a new tab or following a copied Bells link starts independently.

## Evidence and limits

The held image in the question and return views had the same caption, “Held 1 · Hand swept · 11% reach”, and the same SHA-256 over raw RGBA pixels, `bc73f794d923667d968b6435ee7ff04fb768b81e592f5c82cc2ff65c5f74d266`. The live half can move.

The uninterrupted silent recording starts empty. F3, G3 and C4 landed at 0, 557 and 2802 ms. Watch the blue light near 5, 13 and 21 seconds. Chromium frames were encoded with their capture times because the first video compressed the gaps. The pointer follows automated mouse events through a capture-only overlay.

Run from the repository root with Playwright Chromium installed.

```sh
node experiments/membrane-3/check-passage.mjs
node experiments/membrane-3/check-voice-examples.mjs
node experiments/membrane-3/check-classroom.mjs
node experiments/membrane-3/check-wind.mjs
node experiments/membrane-3/check-bells.mjs
```

The round trip passed at 360, 768 and 1440 CSS pixels in Chromium with keyboard, emulated touch, motion on and off, live preference changes, axe and overflow checks. It compares two successive holds through both return paths and checks focus, edits, Clear, silent re-entry, inactive clocks and shortcuts, downloads and offline entry. Physical devices, screen readers and other browser engines remain untested.

No independent visitor tried this. Invite someone to play with sound off, ask what they expect next and see if they anticipate the return. Then ask them to find their print. Recognition and discovery remain open. Keep this local until there is a reason for another pair of studies to share navigation.

## ILLUSTRATIVE wording for editorial review

| English | Português brasileiro |
| --- | --- |
| Can you keep a pause? | Dá pra guardar uma pausa? |
| Play A sea of bells | Tocar em Um mar de sinos |
| Back to your print | Voltar à sua imagem |
| Visit Wind | Conhecer o estudo Vento |
