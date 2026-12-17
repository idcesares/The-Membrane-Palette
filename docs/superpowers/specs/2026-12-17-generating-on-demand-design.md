# Generating on demand: design

**Status:** approved 2026-12-17, for v3.0.0.

## Intent

When an agent generates something with Membrane (a page, a visual, an explorer, a widget in a chat sandbox), the result should carry the system's idea, the passage between what Isaac notices and what someone else can experience, and not only its colors and components. CopilotKit's Open Generative UI (an agent streams HTML/CSS/JS into a sandboxed iframe) is the reference for how freely that generation can happen.

## Goals

- An agent that meets Membrane mid-generation knows how to start from the idea, which form to choose, and how to stay inside the vocabulary.
- A generated piece has a defined shape: one self-contained HTML document that runs in any sandbox (CopilotKit's iframe, a Claude artifact, a plain file).
- A generated piece can be checked with the same rules the repo enforces on itself.

## Non-goals

- No runtime, framework or CopilotKit dependency. Membrane stays framework-free CSS distributed by CDN.
- No changes to the showcase page (it would shift every visual baseline again).

## Anti-goals

- Generated pieces that invent biography, metrics or offerings.
- A second set of lint rules that drifts from the build's.

## Approaches considered

1. **Guidance only** (a guide and an llms.txt rule). Cheap, but nothing confirms the output stays on the system.
2. **Guidance, starter and checker sharing the build's rules** (chosen). The lints move into `scripts/lib/` so the build and the checker use one implementation; the checker reads the committed manifest and token JSON, so it runs on any file without a build.
3. **A CopilotKit integration package.** Ties the system to one React runtime and adds a dependency; rejected.

## Design

- **Guide** `docs/composition/generative.md`: the idea step (what was noticed, who receives it, which detail crosses), choosing the form (diagram, explorer, scene, interface), open generation for expressive pieces and the existing components for anything someone operates, Passage where a reading changes, the sandbox contract, and how to run the checker.
- **Idea in the document:** every generated piece declares its idea in `<meta name="membrane-idea" content="…">`, so the idea step is checkable.
- **Starter** `examples/generative-starter.html`: the skeleton an agent fills. It links local files like every example (the served site is self-contained) and names the CDN URLs in a comment.
- **Checker** `npm run check:generated -- <file…>` (`scripts/check-generated.mjs`, logic in `scripts/lib/generated.mjs`): manifest classes and attribute values, the token CSS contract on `<style>` and `style=""`, raw colors in SVG paint attributes, network limited to the Membrane CDN or local Membrane files, `lang`, the idea meta, `img alt`, icon-only labels, unique ids, and the sample-safety rule (Isaac's name beside an offering or metric).
- **Shared rules:** `lintTokenCss` and the markup lint move to `scripts/lib/lint.mjs`; the sample-safety patterns move to `scripts/lib/verbal.mjs`. The build and `check-verbal-system.mjs` import them unchanged in behavior.
- **Specimen** `examples/generated-specimen.html`: one generated piece that passes the checker, linked from the guide.
- **Wiring:** guide map and llms-full list, an llms.txt rule, the composition README, CHANGELOG.

## Left to the builder

The specimen's subject (illustrative, labeled, no biography) and the exact wording of the guide, within VOICE.md.
