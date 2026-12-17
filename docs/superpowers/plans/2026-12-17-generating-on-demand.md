# Generating on Demand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let any agent generate a self-contained Membrane piece that starts from the idea and passes the repo's own rules.

**Architecture:** The build's token CSS and markup lints, and the verbal sample-safety patterns, move into `scripts/lib/` as pure functions. A new checker builds its registry from the committed manifest and token JSON and applies them, plus sandbox rules, to any HTML file. A guide, a starter and one specimen show the contract.

**Tech Stack:** Node ESM scripts, `node --test`, no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-17-generating-on-demand-design.md`

## Global Constraints

- No new dependencies; no runtime or framework.
- `showcase/index.html` is not touched.
- `npm run build:system` must leave a clean tree after the refactor (lint behavior unchanged).
- Example pages link `../membrane.css` and `../components/membrane.js`; CDN URLs only in comments, pinned to `package.json` version (2.2.0 until the release commit).
- Sample content is illustrative and labeled; no biography, metrics or offerings beside Isaac's name.
- English authority docs; no em dash in pt-BR copy.

## Review Focus

- SVG paint attributes (`fill="#fff"`, `stroke="red"`) in generated art: must fail like CSS colors.
- `style=""` attributes and multiple `<style>` blocks: each linted.
- A CDN URL for another repo or a font host (`fonts.googleapis.com`): must fail; another Membrane version must pass.
- `fetch(`, `XMLHttpRequest`, `WebSocket`, `import(` in inline script: must fail (a sandbox piece transmits nothing).
- A missing or empty `membrane-idea` meta, or missing `<html lang>`: must fail with a message naming the guide.

---

### Task 1: Extract shared rules

**Files:**
- Create: `scripts/lib/lint.mjs`, `scripts/lib/verbal.mjs`
- Modify: `scripts/build-components.mjs`, `scripts/check-verbal-system.mjs`

**Interfaces:**
- Produces: `tokenRegistry(tokenJson) -> Map<cssName,{path,tier,deprecated,description}>`; `lintTokenCss(css, where, {tokens, prefixes=["--mp-"]}) -> string[]`; `markupRegistry(components: {slug, classes:string[], dataAttrs:Record<string,Set<string>>}[]) -> {allClasses, ownerOfClass}`; `lintMarkup(html, ctx, ids:Map, {registry, globalDataAttrs, onAttr?}) -> string[]`; in verbal.mjs `NAME, CLAIM, REPORTED` regexes and `sampleSafety(text, file) -> string[]`.

- [ ] Move code verbatim; build pushes returned messages into its `errors`; `record` becomes the `onAttr(owner, key, value)` callback.
- [ ] Run `npm run build:system && git status --short` → only intended source files changed; `npm run check:verbal` passes; `npm run test:build` passes.

### Task 2: Checker

**Files:**
- Create: `scripts/lib/generated.mjs`, `scripts/check-generated.mjs`, `scripts/tests/generated.test.mjs`
- Modify: `package.json` (`"check:generated": "node scripts/check-generated.mjs"`)

**Interfaces:**
- Consumes: Task 1.
- Produces: `loadRules(root) -> rules` (from `components/manifest.json`, `tokens/membrane.tokens.json`); `checkGenerated(html, file, rules) -> string[]`. CLI: files as args, exit 1 with listed errors, `✓ <file>` otherwise.

- [ ] Write failing tests: a valid minimal piece passes; each Review Focus case fails with a message containing respectively `fill`, `style`, `network`, `transmit`, `membrane-idea`/`lang`; unknown class `mp-nope` and `data-variant="loud"` on `.mp-button` fail; `<img>` without alt fails; Isaac's name beside "workshop" fails; `examples/generative-starter.html` and `examples/generated-specimen.html` pass.
- [ ] Run `node --test scripts/tests/generated.test.mjs` → fails (module missing).
- [ ] Implement. Allowed network: `https://cdn.jsdelivr.net/gh/idcesares/The-Membrane-Palette@<semver>/(membrane.css|components/membrane.js)` and relative paths ending in `membrane.css` or `components/membrane.js`; data: URIs and `#` fragments allowed. CSS knob prefixes `--mp-`, `--piece-`. SVG paint attributes `fill|stroke|stop-color|flood-color|lighting-color|color` must be `none`, `currentColor`, `transparent`, `inherit`, a `url(#…)` or contain `var(`.
- [ ] Run tests → pass.

### Task 3: Guide, starter, specimen, wiring

**Files:**
- Create: `docs/composition/generative.md`, `examples/generative-starter.html`, `examples/generated-specimen.html`
- Modify: `scripts/lib/guides.mjs` (map entry `generative`), `scripts/build-cloudflare-pages.mjs` (llms-full list), `scripts/build-components.mjs` (llms.txt rule line), `docs/composition/README.md` (link), `CHANGELOG.md` (Unreleased entry)

- [ ] Write guide: idea step, form choice, open vs component generation, Passage, sandbox contract (CDN swap), checker command.
- [ ] Starter and specimen pass `npm run check:generated -- examples/generative-starter.html examples/generated-specimen.html`.
- [ ] `git add` new files; `npm run build:system`, `npm run check:verbal`, `npm run test:build`, full `npm test` pass.
- [ ] Commit locally; ask before pushing.
