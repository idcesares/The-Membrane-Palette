# Membrane 3 · From seven studies to one experience

**Current Codex handoff · 16 December 2026 · explore/membrane-3**

Read [AGENTS.md](../../AGENTS.md) first. Isaac asked us to consolidate the seven studies. This brief replaces the [original classroom assignment](https://github.com/idcesares/The-Membrane-Palette/blob/12e24f32d65810a55b80ca4a0e4a22ecec123900/experiments/membrane-3/CODEX-HANDOFF.md). Studies 04 and 05 already exist. Work inside this experiment and preserve concurrent edits. Leave the released system, master, publishing and public identity unchanged.

## The creative decision

**Let someone recognize a choice they made, even as the medium changes.** This is a design hypothesis. Isaac confirmed the order **Curiosity → Connection → Possibility**. Keep that order in the experience. Visitors need never see those words.

Consider the moment just after drawing across a meadow. Your hand has stopped. The grass still moves. You hold a print because you want to keep that particular arrangement. Under water, the same question takes a different form. Can you keep the time between two touches? When the lights return, even the hesitation belongs to the piece.

This is where Computational Humanism becomes practical. Give a person enough control to make a difference, enough evidence to recognize it and the freedom to decide what happens next. Let people go straight to the tool they came for.

## What the seven studies contribute

| Study | What the visitor can recognize | Design consequence |
| --- | --- | --- |
| [Time](lab.html) | How a shutter choice changes the trace of a wave | Keep the setting near the hand as the image changes. |
| [Thought](thought.html) | The same fictional students under a different grouping | Keep counts legible through the change. |
| [Presence](presence.html) | Two readings of one photograph | Preserve both crops and their titles. Keep private photos local. |
| [Reading](reading.html) | Why a ranking reverses | Keep the overall rates visible. Let movement explain the regrouping once. |
| [Register](register.html) | Which rows still count after filtering | Resolve immediately. Keep columns and focus predictable. |
| [Wind](wind.html) | A particular bend among moving stems | Preserve the exact held print even when it is out of view. |
| [Bells](bells.html) | The rhythm of a phrase, including its gaps | Keep the visitor's timing intact. Let light, score and optional sound share it. |

The register is the strongest counterexample to adding atmosphere everywhere. In the [classroom trial](CLASSROOM.md), the animated lookup moved a target by about 93 pixels. Keep the final instant lookup as the control when judging whether the family feels coherent.

## What should feel related

**Composition.** Let Wind keep its paper grain, warm margins and crisp horizon. Let Bells fill the screen with depth and translucent light. Carry the relationship between the serif title, the brief invitation and the instrument across the change. Compare the two at phone size with the wordmark covered. If the only resemblance comes from the logo, revisit spacing, type and placement of the action. Use the existing semantic tokens where they fit. Keep pigments and drawing physics local.

**Behavior.** The print stays still because someone chose to hold it. The bells repeat because someone played them. Give those events priority over ambient effects. Try an immediate cut first. Keep a transition only if it helps a visitor find their place. Leave room for the first return without a tooltip, countdown or automatic melody.

**Voice.** The [bilingual gallery draft](README.md) belongs at collection scale. Inside the work, keep the two-line Bells invitation. Offer a single optional passage near a deliberately held print. Make the destination clear in visible text. The return is plain and practical.

| ILLUSTRATIVE copy | English | Português brasileiro |
| --- | --- | --- |
| Invitation | Can you keep a pause? | Dá pra guardar uma pausa? |
| Destination | Play A sea of bells | Tocar em Um mar de sinos |
| Return from a connected session | Back to your print | Voltar à sua imagem |
| Standalone destination without a held print | Visit Wind | Conhecer o estudo Vento |

Try the copy in the current English interface. Keep Portuguese available for editorial review. If the question competes with the print, test the destination alone. Preserve the [identity evidence rules](IDENTITY.md) and [verbal guidance](VERBAL-SYSTEM.md). All new wording is illustrative.

## Build this now · Wind ↔ Bells

Start with the existing [Wind](WIND.md) and [Bells](BELLS.md) pages. Make one working round trip. Use the current standalone URLs as independent entry points. Skip the new gallery, eighth artwork and production component extraction for this pass.

In Wind, brush a few stems and choose **Hold this frame**. Offer the passage only after that deliberate hold. The reference canvas is filled on initialization too, so its pixels alone cannot signal intent. Keep drawing, comparing, replacing a print and saving a pair available. Opening Bells should be a choice.

Arrive in Bells with a clean score on first entry and sound off. Let the visitor play their own rhythm. Keep a visible way back outside the help dialog. Returning should reveal the exact held image and label, the arrangement the visitor chose, and a sensible focus position. Browser Back should agree with the visible return. If someone goes back into Bells during the same visit, preserve their edits and pause playback until requested. Respect Clear and the newest hold.

**Architecture to try.** Prefer a small in-memory host that keeps the two instruments alive for the connected visit if that is the simplest reliable way to preserve pixels offline. Compare it with ordinary navigation before committing to it. Keep each instrument responsible for its drawing, score and export. The shared layer needs only navigation, visibility, focus and the lifetime of the visit. Avoid serializing images into URLs or depending on the browser's back/forward cache. A reload may end the visit. No durable storage is needed.

Check [comparison.js](comparison.js) and [bells.js](bells.js) before choosing the host. Hiding a panel with CSS can leave its document visible to the browser. Explicitly suspend hidden rendering, audio, clocks and shortcuts. Avoid duplicate IDs, competing globals, focusable hidden controls and accumulating listeners. Handle direct entry, Back and Forward without history traps. Keep sound opt-in and reduced motion independent. Document any simpler architecture that passes the same checks.

## Evidence to bring back

Run from the repository root with the project's dependencies and Playwright Chromium available. Serve the repository root for the font review. Also exercise the standalone files offline.

```sh
git status --short --branch
git log -5 --oneline
node experiments/membrane-3/check-voice-examples.mjs
node experiments/membrane-3/check-classroom.mjs
node experiments/membrane-3/check-wind.mjs
node experiments/membrane-3/check-bells.mjs
python3 -m http.server 4173 --bind 127.0.0.1
```

Add a repeatable round-trip check beside the existing checks. At 360, 768 and 1440 CSS pixels exercise keyboard, touch emulation, motion on, motion off and a live reduced-motion change. Compare the held canvas pixel hash and caption before and after both return paths. Replace the print and repeat. Verify focus, score preservation, silent return, inactive shortcuts, download behavior, direct links and no overflow. Run the existing checks after the changes. Distinguish actual devices from emulation.

Capture one uninterrupted silent performance starting with an empty score. Touch twice close together, wait, then touch a third bell. Keep the pointer and score visible through two returns of the whole phrase, about 20 seconds. The [existing recording](evidence/bells.webm) lasts about 7.9 seconds. It shows the artwork but ends before the first full loop. Include a motion-off still and comparable views of the held print before and after the trip.

A pixel match answers an engineering question. To check the human one, invite a person to play without explaining the loop. Ask what they expect to happen next and see whether they anticipate the return with sound off. Ask them to find their print again. If nobody tried it, leave recognition and discoverability open.

Commit the implementation and concise evidence on the experiment branch. Report the runnable entry point, commit, checks, limitations and the one moment you would change. Give Isaac a concrete choice between the question and the direct link, with comparable renders. If the connection feels forced, keep the studies independently accessible and show where it broke.

## After this pass

Use the result to decide whether a collection needs a shared navigation layer. Test the same reasoning against Reading and Register, where the useful thing to carry is the selected comparison. Record the evidence in [Decisions](DECISIONS.md) before proposing a shared pattern. Keep the emotional order, the public wording and production promotion as separate decisions.
