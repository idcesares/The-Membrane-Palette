# AGENTS.md

This file provides guidance to AI coding agents (OpenAI Codex and others that read `AGENTS.md`) when working with code in this repository.

Across websites, illustrations, series, film and print, use [Living Membrane](docs/composition/living.md). Decide what stays recognizable, what can change, what causes it, who sets the pace and where the piece rests. Preserve creative freedom, including stillness. For requested animation deliver playable motion, a still and an accessible account of the idea. Keep interactive outcomes available with reduced motion.

For photography, social posts, Stories, carousels, profile covers and print, use [art direction](docs/composition/art-direction.md). Infer the brief from the request. Preserve source material, facts and identity. Choose the composition for the intended experience, adapt each surface and inspect the exported file. The [studies](examples/art-direction.html) are examples, never a menu of required layouts.

Every component grows from a root, something a person does. When the action itself carries the idea of a piece, start from that root and ask three *what ifs* that come from this material, this place and this person. Build the one that surprises you and still answers the request, show it working and leave behind the question it opened. You can grow from an earlier version too. Keep the odd ones. [Let a component grow](docs/composition/generative.md#let-a-component-grow) shows one button opening into many.

## Verbal System

Membrane translates Isaac’s point of view across media. Begin with the purpose of this piece, the person receiving it and the particular detail or decision worth preserving. Read the opening of `VOICE.md` before choosing a register. Curiosity → Connection → Possibility guides the work without imposing a page sequence. Keep direct actions direct. Treat professional titles, classroom examples and archived studies as context only. Build in the actual requested surface. Preserve authored wording and never invent a personal experience.

The repo separates personal facts, writing behavior, brand expression and visual/UI rules. Treat them as distinct authorities:

1. `PROFILE.md` — factual identity and current biographical claims.
2. `VOICE.md` — writing behavior and register adaptation.
3. `BRAND-VOICE.md` — public-facing brand application.
4. `DESIGN-SYSTEM.md` — visual and interface behavior.

Never infer biography from examples. If a requested personal claim is not supported by `PROFILE.md` or a specific verified project source, omit it or mark it for verification. Writing examples classified as `OBSERVED`, `APPROVED` and `ILLUSTRATIVE` have different evidentiary status; illustrative copy must never be promoted into personal history.

**Language follows the audience.** The authorities are written in English, one source for every agent; do not translate them. Write each piece in its audience's language: Brazilian Portuguese (pt-BR) for a Brazilian audience, English for an international one, both when the piece crosses. Observed writing and approved bios stay in the language Isaac wrote them in; never present a translation as his words. Set `lang` on the page and on every phrase in the other language (`DESIGN-SYSTEM.md` §16.2).

## Commands

```bash
npm run build:tokens      # Regenerate tokens/design-tokens.css, base.css, membrane-tailwind.css, tokens.resolved.json, fonts/fonts.css and the spec/showcase token tables; runs the WCAG contrast gate (every `GATE` pair × light/dark) and aborts on failure
npm run build:components  # Lint components + README examples + pattern pages + @media widths against the breakpoint scale, require every data-mp-* hook membrane.js reads to be documented in a README, run the component-token contrast gate (COMPONENT_GATE × variants × light/dark), then write components/membrane-components.css, membrane.css, components/manifest.json, components/membrane.d.ts, tokens/tokens.mjs + tokens.d.mts, llms.txt, the README API sections and the showcase gallery; then scripts/build-reference.mjs writes reference/*.html
npm run build:system      # Tokens, original visual assets, then components — run after source changes
npm run build             # Cloudflare build: build:system, then assembles dist/ (adds llms-full.txt)
npm run check:verbal      # Validate Verbal System v2 authorities, the single membrane definition, factuality boundaries and obsolete identity semantics; scans the showcase, every component README, examples and figures for Isaac's name beside an offering or metric
npm run test:build        # Check color/token, contrast-gate and breakpoint build failures using temporary fixtures, and the CDN surface (every jsDelivr link, url() and export names a git-tracked file — `git add` new generated files before running it)
npm test                  # Build, html-validate dist/, type-check membrane.d.ts, serve dist/, run Playwright in Chromium/Firefox/WebKit: axe-core on every page in both themes, phone-width overflow, link integrity + self-containment, keyboard/focus/ARIA, motion (full/reduced/touch)
npm run test:visual       # Pixel baselines of every gallery example, light + dark. Canonical only inside mcr.microsoft.com/playwright:v1.56.1-noble (CI's `visual` job). After an INTENDED visual change, commit the baselines CI uploads as the `visual-baselines` artifact, or record them in that image (command in tests/visual.spec.mjs)
npm run render:motion      # Manually rebuild both films and posters. See docs/composition/living.md for dependencies.
npm run render:art-direction # Rebuild screen exports and the two-page card proof from examples/art-direction.html (manual)
npm run render:social     # Re-render the og:image and apple-touch icon in showcase/assets/ (manual; commit the PNGs)
npm run render:figures    # Re-render the report figures (docs/figures/src/*.html → PNG, light + dark) after a visual change (manual; commit the PNGs)
npm run render:visuals    # Regenerate brand/visuals/*.svg and catalog.json from source geometry + resolved semantic tokens
npm run render:composition # Re-render composition previews (desktop, phone and deck canvases, light + dark); manual, commit the PNGs
npm run dev               # Build, then start local dev server at localhost:3456
npm run preview           # Alias of dev
npm run deploy            # Build, then `wrangler deploy` — uploads dist/ as Cloudflare Workers static assets per wrangler.toml. Pushes are also deployed by Cloudflare's Workers Builds integration (releases: docs/RELEASING.md)
```

Four layers of checks live in CI (`.github/workflows/ci.yml`): the verbal authority/factuality guard (`check:verbal`), the contrast gate (`build:tokens`), the component/docs/coverage lint (`build:components`), and the browser suite (`npm test`, `tests/*.spec.mjs`). CI also fails if any committed generated file differs from a fresh build. Run `npm test` after changing component CSS, `membrane.js`, the showcase or an example page. `dist/` is gitignored and fully generated — never commit it or hand-edit it.

## Architecture

A **token-based design system with a framework-free CSS component library**:

- `tokens/membrane.tokens.json` — **Source of truth for values.** DTCG-flavored JSON (custom `$type`s: `tint` = alpha wash, `mix` = oklab mix of two tokens, `cssValue`). Edit this; never hand-edit generated CSS.
- `components/<name>/<name>.css` — **Component source.** Plain CSS; the bundler wraps it in `@layer components`.
- `components/<name>/README.md` — **Component docs.** Frontmatter (`name`, `category`, `status`, `summary`), `## Examples` with `### Title` + ```` ```html ```` blocks (rendered in the showcase and copied into the manifest), and a generated `## API` section between `<!-- GENERATED:API -->` markers.
- `components/membrane.js` — hand-written behaviors: tabs, menu and combobox keyboard patterns, toast API, tooltip Escape, dialog invoker fallback.
- `fonts/fonts.json` — **source for the self-hosted fonts** (files, unicode ranges, measured fallback overrides). `build:tokens` writes `fonts/fonts.css`; `build:components` inlines it at the top of `membrane.css` with `fonts/` URLs. Pages need no Google Fonts link; a test fails on any third-party request. After replacing a font file, rerun `scripts/measure-fonts.py` (needs Python fontTools).
- `brand/` — outlined brand-mark SVGs from `scripts/render-brand-marks.py` (needs fontTools + uharfbuzz and the full Fraunces variable font). Never hand-edit the paths. `brand/visuals/*.svg` and `catalog.json` are separate generated original artwork from `scripts/render-visual-assets.mjs`, using resolved semantic tokens. Edit that source geometry. The [visual language guide](docs/visual-language/README.md) defines roles and arrangements; the [specimen](examples/visual-language.html) demonstrates website, presentation and teaching use. The build regenerates and ships these assets.
- `scripts/build-tokens.mjs` / `scripts/build-components.mjs` — the two builds (see Commands).
- **Generated, committed, never hand-edited:** `fonts/fonts.css`, `components/membrane.d.ts` (TypeScript types from the manifest), `tests/visual.spec.mjs-snapshots/` (recorded only in the Playwright container, never edited), `tokens/design-tokens.css`, `tokens/base.css` (includes `:where()`-level page defaults for `body`), `tokens/membrane-tailwind.css` (Tailwind v4 theme), `tokens/tokens.resolved.json`, `components/membrane-components.css`, `components/manifest.json`, `membrane.css`, `llms.txt`, `tokens/tokens.mjs` + `tokens.d.mts`, `reference/*.html` (the component reference: one page per component, from the manifest and READMEs, linked from the showcase gallery), and the `GENERATED:*` marker regions in `showcase/index.html`, `DESIGN-SYSTEM.md` and each component README.
- `showcase/index.html` — static reference site; its gallery, token table and contrast matrix are generated.
- `DESIGN-SYSTEM.md` — authoritative specification (§6 = component conventions).
- `examples/*.html` — complete page and composition references; linted by `build:components` like README examples. `examples/*.css` is authored local composition CSS, checked by the library's shared color/token guard. Local `--composition-*` and `--mp-*` knobs must be declared in the same stylesheet; design-token redefinitions are forbidden. Presentation printing uses the named `membrane-slide` page so other references keep their paper settings.
- `docs/composition/` — intent routes, creative latitude, visual rubric and rendered previews. The showcase includes a Compositions gallery; the site build ships the guidance and includes it in `llms-full.txt`.
- `docs/patterns/` and `docs/accessibility/` — complete task behavior, source-backed recommendations and evidence inventory. The English/pt-BR explorer and form journey are local demonstrations; they transmit and persist nothing. Keep manual accessibility/usability status honest, independent of automated coverage and API stability. The build ships these guides and public test sources for inspection.

Distribution: consumers link `membrane.css` (or the split files) from jsDelivr. npm publishing is not set up; the CDN link in `README.md` is the only supported channel.

**Changing a token value:** edit the JSON, run `npm run build:system`. A new color pairing that UI depends on also gets a `GATE` entry in `scripts/build-tokens.mjs`; a pair a component paints through its knobs gets a `COMPONENT_GATE` entry in `scripts/build-components.mjs`.

**Changing or adding a component:** edit/create `components/<name>/<name>.css` + `README.md`, add new names to `ORDER` in `scripts/build-components.mjs`, run `npm run build:system`, then `npm test` (a new or changed example also needs new visual baselines: review the diff, then commit CI's `visual-baselines` artifact). The component lint rejects: raw colors (hex/rgb/oklch/white/black), unknown or deprecated tokens, Tier 1 primitives (`--color-terracotta`, `--color-neutral-*`, alpha tints), and custom properties not named `--mp-*`. The docs lint rejects README examples that use classes, `data-*` attributes or values the CSS doesn't implement, duplicate ids across all examples, icon-only buttons without `aria-label`, and `<img>` without `alt`. The coverage lint requires every class and every `data-*` value the CSS implements to appear in at least one README example (so the showcase renders it); a README can opt an attribute or class out with a frontmatter line such as `exempt: data-gap, .mp-skip-link`, which should be reserved for token scales and runtime-only state.

**Behavior hooks:** `data-mp-*` attributes (e.g. `data-mp-toast`, `data-mp-value` on a combobox option) are read by `membrane.js` and are valid on any element. `window.MembranePalette.toast()` is the only JS API; it renders text with `textContent`, never HTML.

**Charts:** series colors are `--color-chart-1…6`, a palette validated for color-blind separation; assign in order, never cycle, max 2 series in scatter-type charts.

**Component conventions:** root class `mp-<name>`, parts `mp-<name>__<part>`, options as `data-*` attributes (`data-variant`, `data-size`, `data-tone`…; omit for default), **states from native attributes/ARIA only** (`disabled`, `aria-invalid`, `aria-current`, `aria-selected`, `aria-pressed`, `aria-busy`, `[open]`) — never state classes. Tier 3 knobs are `--mp-<name>-*`, declared on the component root and defaulting to semantic tokens.

**Breaking changes:** a token or component class/attribute rename or removal is breaking regardless of channel — deprecate first (`"$deprecated"` in the JSON), bump major on removal, and add a migration note to `CHANGELOG.md`.

## Design System Core Concepts

**The Membrane** — the membrane is the passage between what Isaac notices and what someone else can experience for themselves ([`docs/VISION.md`](docs/VISION.md)). It organizes all design decisions:

| Register | Role | Colors |
|---|---|---|
| Human | Warm, expressive, tactile | Terracotta `#B35530`, Amber, Burgundy |
| The Membrane | The canvas both registers share | Warm Cream `#FAF6EE`, Warm Gray |
| Digital | Precision, depth, code | Deep Teal `#1B756D`, Charcoal `#1A1B1F` (Steel Blue exists only as chart color `--color-chart-5`) |
| Passage | The crossing: where one reading becomes another (`data-tone="passage"` on tag, card, text, quote) | No new hue: a boundary from `--color-passage-start` (terracotta) to `--color-passage-end` (teal), neutral text |

**Typography:** self-hosted (`fonts/`), each with a metric-matched `"<Family> Fallback"` face in the font stack.
- `Fraunces` (variable serif) = human/heading register
- `Instrument Sans` = digital/body register
- `JetBrains Mono` = technical craft / code register

**Spacing:** 4px base unit (`--space-1` = 0.25rem, scale to `--space-32`)

**Shadows:** Warm-tinted in light mode via `light-dark()`, never pure black

**Dark mode:** `light-dark()` on every semantic token, driven by `color-scheme: light dark` on `:root`. Manual override via `[data-theme="dark"|"light"]` attribute (works on any subtree — pair with `.mp-surface`) (the legacy `.theme-dark` class was removed in v3.0: never generate it). Primitives (`--color-terracotta`, etc.) are immutable — never redefine them inside a theme override; only semantic tokens (`--color-action-primary`, `--color-focus`, etc.) theme.

**Controls:** `--size-control-sm/md/lg` = 36/44/52px; `--size-touch-target` = 44px. Compact controls grow to 44px on coarse pointers.

**Motion (spec §8):** Overlays use `--transition-exit` on the closed state and `--transition-enter` on the open state (`--transition-state` for in-place toggles); animate only opacity, transforms, colors and box-shadow, never layout properties (the accordion's `block-size`, behind `interpolate-size`, is the one exception). Hover-only effects go inside `@media (hover: hover)`. Under `prefers-reduced-motion` the `--duration-*`/`--transition-*` tokens become `0ms` (`--duration-slower` keeps `150ms`); `--duration-loop` is kept so loaders pulse in place instead of freezing — any new loader needs a reduced-motion pulse, and any movement (lift, nudge, slide) needs removing under reduced motion.

## Asset Naming Convention

`idcesares-{type}-{descriptor}-{variant}.{ext}`

Examples: `idcesares-logo-wordmark-primary.svg`, `idcesares-photo-speaking-header.jpg`
