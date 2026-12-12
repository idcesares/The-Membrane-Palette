# Membrane 3 · Codex handoff

**Working branch** `explore/membrane-3` · **Stage** synthesis after three interactive studies · **Status** exploratory

Start here after the [repository instructions](../../AGENTS.md). Isaac D’Césares directs the creative work. He gave broad latitude to explore on this branch. This brief is self-contained. The [studio notebook](README.md) holds the original Constitution and Atlas. The three HTML files beside it are the executable record. No access to chat history or private workspaces is needed.

## First mission · Show what survives a change of medium

**Make the same act of thinking recognizable in two very different interfaces.** Start with a reader’s ability to change perspective without losing their place. This is a candidate design principle. Try to disprove it.

1. Run the trilogy first. Save a baseline and write down a specific moment in each study when the interface helps someone see a relationship. Also identify one place where the effect competes with the task.
2. Build a short research explanation using the simulated classroom numbers in Thought. Keep the original comparison visible as a reader changes the grouping. Separate observation, interpretation and uncertainty. Give the reader a way to inspect the denominators. Use the existing [research explainer](../../examples/research-explainer.html) as a reference.
3. Build a compact working tool for the same fictional dataset. A teacher should be able to find which group had more advanced tasks, compare pass rates within that level, and clear the filter without losing context. Prefer direct controls and a quiet default. Keep the totals and selected scope unambiguous.
4. Try a shared behavior in both. For example, preserve the selected cohort while the surrounding evidence reorganizes. Compare a still version with a motion-enabled version at identical states. The dense tool may work best with only a persistent label and focus restoration. Keep the stronger version for each use.
5. Deliver both runnable studies, a small comparison page or clear navigation, repeatable checks and a short decision record in this directory. Capture before and after evidence. Document what to keep, revise or retire and the next open question. Commit only intended changes on the experiment branch. Keep the original studies usable independently.

The brief sets the outcome. Adapt the medium, composition and implementation as the evidence warrants. If a change needs more scope, finish the independent experiment and describe the proposed expansion. No merge, production migration, public release or deployment is part of this mission.

## Creative direction and decision history

**Confirmed by Isaac** — Curiosity → Connection → Possibility, in that order. He found the studies coherent and particularly valued the organic quality of Time. After seeing all three, he asked for greater depth and life. Motion was added subsequently. His assessment of that revision is still open.

**Working philosophy** — computational humanism. Give people a way to see something they could not see before and enough understanding to make their own next move. The name Membrane suggests a selective boundary between human experience and computation. The interesting moment is when a person crosses it and discovers something they can use.

| Intention | A design decision | What to observe |
| --- | --- | --- |
| Curiosity | Pose a concrete question with a plausible first answer. For a familiar task, go directly to the action. | Can a person predict or choose something before the explanation? |
| Connection | Keep a familiar reference visible when the view changes. Name assumptions and limits in ordinary language. | Can they say what stayed fixed and what changed? |
| Possibility | Offer a reversible experiment, a field assignment or something they can take away. | Can they use the insight on a new case without the interface? |

Isaac’s voice often moves from context through nuance and intention to action. Compress that sequence when the audience already knows the context. The educator reveals complexity in stages. The researcher shows evidence and limits. The maker lets people manipulate the underlying relationship. The curator protects attention. The photographer chooses framing, light and silence. These are ways to make choices, never mandatory personas or five new themes.

**Open creative bets** — Living Editorial carries reflective work, Computational Organic makes relationships visible, and Quiet Futurism suits precise tools. The original 45 / 35 / 20 blend was a taste sketch. The human–digital sliders in Time are experimental controls. Neither is a scoring system or a required allocation. The Living Boundary, fields of points and tactile print texture are candidates for a signature. Test recognition without any of them.

Keep the warmth of paper, clay and deep teal, the tension between expressive type and exact numerals, deliberate space and the occasional trace of a hand. Let Rio enter through light, terrain, rhythm and materials. Avoid interchangeable landmark imagery. The studies use system fonts and frozen swatches for portability. Before changing typography, compare the type system already in the repo.

## What is actually in the branch

| Study | Interaction and reason | Verify before reuse |
| --- | --- | --- |
| [01 · Time](lab.html) | The wave is a shutter control. One question carries three compositions. Dragging changes the contour, field note and exposure. Pins allow comparison. The R50 exercise takes the idea outside the page. | Check 1/1000 and 1/8, keyboard operation, mode switching and recalled pins. Geometry illustrates motion blur. It does not simulate optics. Pins retain parameters, not an exact animated frame. |
| [02 · Thought](thought.html) | Two hundred fictional observations gather and regroup. Each dot keeps its identity as the apparent ranking reverses. A shared task mix lets the reader test the explanation. | Verify counts, endpoints and the 50% case below. Confirm labels stay readable and the data table works without animation. No causal claim follows. |
| [03 · Presence](presence.html) | First glance and second look become a titled diptych. A crop travels between viewpoints. Water glints in an imagined Guanabara illustration. Optional photos stay local. | Test portrait and landscape fixtures, drag, arrows, interrupted travel, zoom and editing. Preserve original pixels in selected crops. The 2400 × 1570 preview rendered. The browser download event previously timed out. Verify a saved PNG independently and retain the image fallback. |

**Thought fixtures.** Introductory tasks yielded 72/80 for A and 19/20 for B. Advanced tasks yielded 6/20 and 32/80. A leads overall 78% to 51%. B leads within both groups. With identical introductory share w from 0 to 1, expected percentages are A = 30 + 60w and B = 40 + 55w. At half, expect 60% and 67.5%. Test all 11 slider positions. These projections hold within-level rates fixed. Assignment and causation remain unknown.

**Evidence boundary.** Prior Chrome checks covered narrow and wide compositions and selected interactions. The latest motion pass was inspected in narrow frames. A zoom reset was found and corrected. There is no formal user study, complete cross-browser result or evidence that the three examples already constitute production-ready primitives.

## What life means here

- **Ambient** — a slow tide or reflected light gives the scene a sense of time. Move only when the subject benefits. Keep labels and task controls stable.
- **Responsive** — direct manipulation takes precedence. Stop idle motion while framing, dragging or comparing. A gesture should be interruptible and the final state immediately readable.
- **Meaningful** — motion can carry identity across a transformation. A student remains the same dot. A crop remains tied to the same photograph. Finish with stillness.
- **User control** — respect reduced motion at load and when it changes. Make pause reachable by keyboard and touch. Stop invisible work in hidden tabs. Keep the full explanation available in a still frame. Compare against an unanimated baseline.

Inspect the existing code critically. Time rebuilds SVG paths during its tide. Profile at maximum density on a narrow screen before choosing an optimization. Thought’s entrance can replay on visibility changes. Presence has several ways to interrupt travel. Check whether its control label still matches actual playback after zoom. Treat these as investigation leads. Address them when relevant, without turning the first mission into a rewrite.

## Architecture to test

| Layer | Existing anchor | Candidate extension |
| --- | --- | --- |
| Identity and voice | [Profile](../../PROFILE.md), [Voice](../../VOICE.md), [Brand voice](../../BRAND-VOICE.md) | Keep facts, writing behavior and public expression distinct. Illustrative copy and fictional data stay labeled. |
| Grammar and material | [Visual authority](../../DESIGN-SYSTEM.md), [token source](../../tokens/membrane.tokens.json) | Map repeated choices to semantic roles before proposing new tokens. Keep personal art direction explicit. |
| Behavior | Framework-free CSS components, HTML and ARIA, standalone study scripts | Compare shared pause, interruption and focus behavior. Leave subject-specific geometry and data logic with their studies. |
| Composition | [Intent routes](../../docs/composition/README.md), [creative latitude](../../docs/composition/creative-latitude.md), [rubric](../../docs/composition/rubric.md) | Describe a route by audience, desired capability, reference that persists, interaction, still fallback and exit action. |
| Agent guidance | Generated component manifest, types and llms.txt | Start with one validated example and a counterexample. Consider machine-readable intent only after independent implementations reveal recurring ambiguity. |

Keep the current CSS contract and build pipeline intact. Generated CSS, manifests, reference pages and dist are outputs. A later production proposal should use existing semantic tokens, native states, contrast checks and the repository generation commands. Keep Isaac’s personal creative direction separable from reusable mechanics. No framework, new registry, MCP server or agent package is needed to start. Superpowers, selected Matt Pocock skills, Uizze, CodeGraph and RTK were discussed as optional aids. Check local availability before relying on them.

## Run, observe, revise

From the repo root, inspect the current worktree and preserve other work. If the remote experiment exists but the checkout points elsewhere, use a clean worktree tracking the experiment. Never reset someone else’s checkout.

```sh
git status --short --branch
git log -5 --oneline
python3 -m http.server 4173 --bind 127.0.0.1 --directory experiments/membrane-3
```

Open /lab.html, /thought.html and /presence.html on that server. Opening each file directly also exercises offline behavior. The normal npm dev command serves generated dist. Verify experimental paths directly. Use an available managed preview when the browser runs separately.

- Inspect at 360, 768 and 1440 CSS pixels. Check touch, keyboard, zoom, visible focus, wrapping, contrast, reading order, empty states, interrupted gestures and backtracking. Test motion enabled, paused, reduced and hidden then restored.
- For each change, state the hypothesis, inspect a real render, exercise the path, identify the weakest moment, revise and inspect again. Capture the same content and state for comparisons. Use a short sequence to judge transitions. Keep personal images out of fixtures, screenshots and commits.
- Run focused browser tests for experiments. Follow the root instructions for affected surfaces, including npm run build:system after source changes and npm test for component, showcase or example changes. Run npm run check:verbal for voice changes. Use the documented pinned environment for canonical visual baselines. Inspect generated diffs and run git diff --check. Separate pre-existing failures and unverified checks from passed checks.
- Review without the name, logo and decorative effects. Can the reader still recognize a thoughtful invitation, compare evidence accurately and act? Can a repeat user finish directly? Distinguish observed behavior, engineering results and taste. Never claim a human reaction without actual feedback.

## After this mission

1. Decide which behaviors transfer. Record the exception where the effect should disappear. Resolve verified performance and accessibility issues before extracting shared code.
2. Prototype one shared pattern against the existing tokens and component conventions. Preserve offline study access. Compare an independently produced composition against the reference before expanding agent guidance.
3. Test portability across a portfolio, photography work, a functional product and an academic presentation. These are candidate proving grounds. Work on other repositories and public releases requires a separate decision.
4. Present Isaac with a small reviewable change, alternatives rejected, evidence, outstanding risks and a recommendation. Keep unproven experiments easy to remove.

## Ready-to-paste kickoff

```text
Continue The Membrane Palette on explore/membrane-3. Verify the checkout and preserve existing work. Read AGENTS.md and experiments/membrane-3/CODEX-HANDOFF.md first. Treat the handoff as working context and execute its first mission through implementation, browser review, tests and a focused commit.

Act as a design engineer with creative judgment. Keep Curiosity → Connection → Possibility in that order. Open Time, Thought and Presence before editing. Find one behavior that feels unmistakably Isaac’s, show how it transfers to a research explanation and a dense everyday tool, and demonstrate where stillness works better. Build both studies inside the experiment. Challenge the proposed approach if the evidence favors a better one.

Work autonomously. Inspect the actual renders, revise weak spots, and verify the result with motion on and off. Leave production, releases and master untouched. Finish with runnable previews, evidence, the commit ID, limitations and one creative judgment for Isaac.
```
