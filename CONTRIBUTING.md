# Contributing to The Membrane

The system has two kinds of files: **sources** you edit, and **generated** files the build writes. Almost every mistake comes from editing the wrong one, so start here.

| Edit these | Never hand-edit these (the build overwrites them) |
|---|---|
| `tokens/membrane.tokens.json` | `tokens/design-tokens.css`, `tokens/base.css`, `tokens/membrane-tailwind.css`, `tokens/tokens.resolved.json` |
| `components/<name>/<name>.css`, `components/<name>/README.md` (outside the `GENERATED:API` markers), `components/membrane.js` | `components/membrane-components.css`, `components/manifest.json`, `membrane.css`, `llms.txt` |
| `showcase/index.html`, `DESIGN-SYSTEM.md` (outside `GENERATED:*` markers), `examples/*.html`, `tests/*.spec.mjs`, `scripts/*` | everything between `<!-- GENERATED:… -->` markers; `dist/` |
| `fonts/fonts.json` (and the woff2 files it lists) | `fonts/fonts.css` |
| `scripts/render-brand-marks.py`, `scripts/render-social-image.mjs`, `docs/figures/src/*.html` (run the script, commit its output) | `brand/*.svg`, `showcase/assets/*.png`, `docs/figures/*.png`, `components/membrane.d.ts` |
| — | `tests/visual.spec.mjs-snapshots/`: recorded only in the Playwright container (CI's `visual` job), never by hand |

## Setup

```bash
npm install
npx playwright install --with-deps chromium firefox webkit   # once, for npm test
```

## The loop

```bash
npm run build:system   # tokens (contrast gate) → components (lint + coverage) → generated docs
npm test               # build dist/, html-validate, type check, then 3 browsers: axe, overflow, links, keyboard + motion
npm run test:visual    # pixel baselines; canonical only in the Playwright container (see step 6)
npm run dev            # look at it: http://localhost:3456
```

Commit the regenerated files together with your source change. CI runs all three layers and fails if a generated file is stale.

## Changing a token

1. Edit `tokens/membrane.tokens.json`. Give every semantic token a `$description` — it feeds the spec table, the manifest and agents.
2. If UI will put one color on another, add the pair to `GATE` in `scripts/build-tokens.mjs` (4.5 for text, 3.0 for non-text). Translucent backgrounds are composited over the page; add a second entry over `bg-secondary` if it can sit on a card.
3. Renaming or removing? Don't. Add `"$deprecated": "Use --x instead."` and keep it until the next major (see `DESIGN-SYSTEM.md` §15).

## Adding a component

1. `components/<name>/<name>.css` — root class `mp-<name>`, parts `mp-<name>__<part>`, options as `data-*` attributes, **states from native attributes/ARIA only**, knobs named `--mp-<name>-*`, semantic tokens only. Colors go through knobs, and each pair that carries information gets a `COMPONENT_GATE` entry in `scripts/build-components.mjs`. `@media` widths must be breakpoint steps (`DESIGN-SYSTEM.md` §4.4).
2. `components/<name>/README.md` — frontmatter (`name`, `category`, `status`, `summary`, optional `exempt`), prose (when to use / not), `## Examples` with `### Title` + `html` blocks, `## Accessibility`, and empty `<!-- GENERATED:API -->` markers.
3. Add `<name>` to `ORDER` in `scripts/build-components.mjs`.
4. `npm run build:system`. The build fails if:
   - the CSS uses a raw color, an unknown/deprecated token, a Tier 1 primitive, or a non-`--mp-` custom property;
   - an example uses a class, attribute or value the CSS doesn't implement, repeats an `id` used by another example, has an icon-only button without `aria-label` or an `<img>` without `alt`;
   - a class or `data-*` value the CSS implements is never shown in an example (coverage). Use `exempt:` only for token scales and runtime-only state, and say why in the README.
5. If it needs behavior, add it to `components/membrane.js` (event delegation, no init call, no `innerHTML` with data) and a test to `tests/behavior.spec.mjs`.
   If it moves, follow `DESIGN-SYSTEM.md` §8: exit timing on the closed state, enter timing on the open state, hover effects inside `@media (hover: hover)`, and a reduced-motion rule that removes movement (loaders pulse instead). Cover it in `tests/motion.spec.mjs`.
6. `npm test`. axe runs on the showcase, which renders every README example.
7. Visual baselines. Pixels depend on the machine's font rasterizer, so baselines are recorded only in the Playwright container that CI's `visual` job uses. When an example changes on purpose, that job fails, records fresh baselines in the container and uploads them as the `visual-baselines` artifact: look at the diff in `playwright-visual`, then commit the new files into `tests/visual.spec.mjs-snapshots/`. With Docker you can record them locally instead:
   ```bash
   docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.56.1-noble sh -c "npm ci && npm run test:visual -- --update-snapshots"
   ```
   A diff you didn't expect is the bug the test exists to catch.

## Writing

Interface copy follows `DESIGN-SYSTEM.md` §16 and `VOICE.md`; public-brand expression also uses `BRAND-VOICE.md`, and any personal claim must come from `PROFILE.md`. Buttons name actions, errors say how to fix the problem, and empty states teach the next step.

## Pull requests

Branch from `master`, keep one concern per PR, and add an entry under `[Unreleased]` in `CHANGELOG.md` that leads with *why*.

## Proposing a pattern or component

Start with a real task and try the [existing components](DESIGN-SYSTEM.md#63-catalog), [composition guidance](docs/composition/README.md) and [task patterns](docs/patterns/README.md) first. A local composition is often enough. Proposals can be short; unknown user evidence is an honest starting point, not a reason to invent findings.

```text
Problem: Who needs to do what, and where do they get stuck?
Existing alternatives: Which native elements, components or patterns were tried?
Grew from: The component it started from and the question that opened it, if there was one.
User evidence: Observations, research or issue links; write "unknown" if unavailable.
Contexts: Devices/layouts, languages, input methods, themes and relevant constraints.
Usability/accessibility evidence: What was checked, with which method and outcome?
Owner: Who maintains the proposal and follows up on unresolved evidence?
Limitations: Unknowns, excluded cases and the next useful validation step.
```

Link a small working example when it clarifies the need. Retain native semantics, use the documented token/component contracts and keep illustrative content visibly labelled. Define empty, loading, error and recovery behavior where the task needs them. Explain any new API instead of treating page-specific styling as a library component.

Component `stable`/`beta` status describes the API contract and its maturity; it does not mean users have validated the task or that assistive-technology testing has occurred. Record automated coverage separately from verified runs and manual observations in [accessibility evidence](docs/accessibility/README.md). Mark unperformed checks `not-tested`, with no invented testers, software versions or results. A proposal can advance with known evidence gaps when those gaps, an owner and the validation plan are explicit.
