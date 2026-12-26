<p align="center">
  <img src="brand/idcesares-logo-monogram-primary.svg" width="64" alt="dc monogram">
</p>

<h1 align="center">The Membrane</h1>

<p align="center">Isaac D’Césares’ design system for writing, images and software.</p>

<p align="center"><em>Formerly The Membrane Palette. The repository is now <code>idcesares/The-Membrane</code>; GitHub redirects the old address, and jsDelivr serves the same files under both names, so existing links and installs keep working. The showcase stays at membrane-palette.dcesares.dev.</em></p>

<p align="center">
  <a href="https://membrane-palette.dcesares.dev/"><strong>Live showcase</strong></a> ·
  <a href="docs/README.md"><strong>Start here</strong></a> ·
  <a href="#quick-start">Install</a> ·
  <a href="https://membrane-palette.dcesares.dev/reference/">Components</a> ·
  <a href="#for-ai-agents">For agents</a>
</p>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-3.2.0-B35530?style=flat-square" alt="Version 3.2.0"></a>
  <a href="#components"><img src="https://img.shields.io/badge/components-36-1B756D?style=flat-square" alt="36 components"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-7A3345?style=flat-square" alt="MIT License"></a>
</p>

## The Concept

**The membrane is the passage between what Isaac notices and what someone else can experience for themselves.**

<p align="center">
  <a href="https://membrane-palette.dcesares.dev/examples/art-direction#carrossel"><img width="23%" src="brand/art-direction/begin.png" alt="An open arc asks what you see."></a>
  <a href="https://membrane-palette.dcesares.dev/examples/art-direction#carrossel"><img width="23%" src="brand/art-direction/sun.png" alt="Waves turn the arc into a sunset."></a>
  <a href="https://membrane-palette.dcesares.dev/#films"><img width="23%" src="brand/art-direction/rain.png" alt="Rain turns the same arc into an umbrella."></a>
</p>

The same arc becomes a sunset or an umbrella. Compare the [carousel](https://membrane-palette.dcesares.dev/examples/art-direction#carrossel) with the [14-second film](https://membrane-palette.dcesares.dev/#films). In one, the reader controls when the weather changes. In the other, you hear the rain arrive.

[Take a walk through the showcase](https://membrane-palette.dcesares.dev/#drawings). Choose which details of a sketch belong on the map. Those decisions shape a print you can take away. A photograph, an essay and an interface can each give someone that same freedom to notice and decide.

[Curiosity → Connection → Possibility](docs/VISION.md) describes the experience. The [overview](docs/README.md) connects each principle to examples, production guidance and technical references.

## Find what you need

| If you’re working on… | Start here | See it in use |
|---|---|---|
| A sentence or a caption | [Voice](VOICE.md) | [The same thought in Portuguese and English](VOICE.md#one-voice-at-different-distances) |
| A collection | [Brand voice](BRAND-VOICE.md#the-structure-of-a-collection) | [A drawing, an essay and a tool](examples/starter.html) |
| Motion, generative artwork and stillness | [Living Membrane](docs/composition/living.md) | [Make a print](https://membrane-palette.dcesares.dev/#living) · [Watch the films](https://membrane-palette.dcesares.dev/#films) |
| Social graphics, covers or a business card | [Art direction for agents](docs/composition/art-direction.md) | [Compare the studies](examples/art-direction.html) · [Prepare a brief](https://membrane-palette.dcesares.dev/examples/art-direction.html#pedido) |
| A photograph, a page or a talk | [Composition](docs/composition/README.md) | [Framing a photograph](docs/composition/creative-latitude.md#personal-photography-and-social-graphics) · [Slides](examples/presentation.html) |
| A working interface | [Install](#quick-start) · [Component reference](reference/index.html) | [Search and return to a result](examples/resource-explorer.html) · [Review and correct an answer](examples/form-journey.html) |

The [profile](PROFILE.md) supplies factual claims. The [design system](DESIGN-SYSTEM.md) governs visual decisions and interface behavior.

**New in 3.1** · [Living Membrane](docs/composition/living.md) brings motion, art direction and an interactive print to the system. [Latest release notes](CHANGELOG.md#311--2026-12-20)

Upgrading from 2.x? See the [3.0 migration notes](CHANGELOG.md#300--2026-12-17) for the removed text-size aliases and theme class.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/figures/idcesares-figure-membrane-dark.png">
  <img src="docs/figures/idcesares-figure-membrane-light.png" alt="Three columns. Human register: warm, expressive, tactile; Fraunces; terracotta, amber, burgundy. The membrane: the canvas both share; Instrument Sans; warm cream and warm gray. Digital register: precise, deep, code; JetBrains Mono; deep teal and charcoal. Below, a row of real components: a terracotta primary button, a human tag, a passage tag with a terracotta-to-teal border, a digital tag and a teal secondary button.">
</picture>

Steel Blue exists only as a data color (`--color-chart-5`); it never appears in UI chrome.

Choose a register by the work a detail does. Warm accents can bring a gesture forward. Cooler accents can clarify relationships and fine distinctions. The neutral canvas gives either room to breathe. Where one reading becomes another, the **passage** register (`data-tone="passage"`) marks the crossing with a boundary that runs from terracotta to teal. Keep the semantic colors for actions and status consistent across subjects.

<br>

## Quick Start

### Option A — CDN (jsDelivr, recommended)

Save this as an HTML file and open it in a browser to see a styled button.

```html
<!-- Everything: tokens + base + components -->
<link rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/idcesares/The-Membrane@3.2.0/membrane.css">
<button class="mp-button" type="button">Save draft</button>
```

Add the script if you use Tabs, Menu, Combobox or Toast.

```html
<!-- Adds component behaviors and tooltip Escape and dialog fallbacks -->
<script src="https://cdn.jsdelivr.net/gh/idcesares/The-Membrane@3.2.0/components/membrane.js" defer></script>
```

The fonts come with it: `membrane.css` declares self-hosted Fraunces, Instrument Sans and JetBrains Mono (variable, latin + latin-ext, `font-display: swap`) with size-matched fallbacks, so there is no Google Fonts link to add and almost no layout shift while they load. To start downloading the body font sooner, preload it: `<link rel="preload" href="…/fonts/instrument-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`.

Only want the tokens? Link `tokens/design-tokens.css` (and optionally `tokens/base.css`) instead — the component bundle is a separate file, `components/membrane-components.css`, and the fonts are `fonts/fonts.css`.

> **Note:** Do not use `raw.githubusercontent.com` — GitHub serves raw files as `text/plain` and browsers reject them as stylesheets. The snippets above are pinned to release `3.2.0` (git tag `v3.2.0`). To follow later compatible 3.x releases, replace `@3.2.0` with `@3`. An unpinned jsDelivr URL tracks the default branch and is not an install target.

### Option B — Tailwind CSS v4

```css
@import "tailwindcss";
@import "./membrane-tailwind.css";   /* from tokens/ */
```

Load `tokens/design-tokens.css` and `fonts/fonts.css` on the page too (the utilities reference the token custom properties, and `font-mp-*` needs the font faces). Tailwind's default palette is removed, so only on-brand utilities exist:

```html
<button class="bg-mp-primary hover:bg-mp-primary-hover text-mp-on-accent rounded-full px-6 py-2">Save selection</button>
<article class="bg-mp-surface-2 text-mp-fg border border-mp-border rounded-mp-lg shadow-mp-raised p-6">
  <h3 class="font-mp-display text-mp-h3">…</h3>
</article>
```

`bg-blue-500`, `text-white` or `rounded-md` simply don't compile, which keeps hand-written and agent-written utility code on-brand. Spacing (`p-4` = `--space-4`) and breakpoints already match.

### Using it from a framework

The library is CSS plus attributes, so it works unchanged in React, Vue, Svelte or Astro. Write the same classes and `data-*` options. For type safety, import the generated types:

```tsx
import type { MpAttrs } from "…/components/membrane.d.ts";

const save: MpAttrs<"button"> = { "data-variant": "secondary", "data-size": "sm" };
<button className="mp-button" {...save}>Save draft</button>
// { "data-variant": "primary" } fails to compile: the CSS has no such option.
```

Boolean options (`data-icon-only`, `data-full-width`…) are presence attributes: pass `true` to set them and leave them out to unset them.

Where you need literal values rather than CSS — a canvas, a charting library, a native bridge — import the token module. Only public tokens type-check, and the chart palette comes in assignment order:

```js
import { tokenValue, chartColors } from "https://cdn.jsdelivr.net/gh/idcesares/The-Membrane@3.2.0/tokens/tokens.mjs";

const scheme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
tokenValue("--color-text-primary", scheme); // "#2A2622" in light
chartColors(scheme);                         // six series colors, in order
```

### Option C — Copy the files

Copy `membrane.css` **and the `fonts/` folder next to it**: the stylesheet loads its fonts from `fonts/*.woff2`, and the folder's `OFL-*.txt` files are the font licenses, which must travel with the fonts. Add `components/membrane.js` if you use Tabs, Menu, Combobox or Toast. Regenerate with `npm run build:system` when you fork and modify the sources.

npm distribution isn't set up for now — the CDN link above is the supported integration path until that changes.

<br>

## What This Is

The toolkit includes a framework-free CSS library, self-hosted fonts, accessible interaction patterns and design tokens for web and native applications.

<details>
<summary>Source files and generated outputs</summary>


| File | Purpose |
|------|---------|
| [`membrane.css`](membrane.css) | **The one link.** Generated: fonts + tokens + base + all components. |
| [`components/`](components/) | **Component library.** One folder per component: `<name>.css` (source) + `README.md` (docs, examples, generated API). Bundled into `components/membrane-components.css`. |
| [`components/manifest.json`](components/manifest.json) | **Machine-readable API.** Every component's classes, allowed `data-*` values, states, knobs, tokens and HTML examples. Generated. |
| [`components/membrane.d.ts`](components/membrane.d.ts) | **TypeScript types.** Generated from the manifest: class names, each component's allowed options, public tokens and knobs. Types only, for React/Vue/Svelte/Astro. |
| [`components/membrane.js`](components/membrane.js) | **Behaviors** (~5 KB gzipped): needed by Tabs, Menu, Combobox and Toast; adds tooltip Escape-dismiss and dialog invoker fallbacks. |
| [`tokens/membrane.tokens.json`](tokens/membrane.tokens.json) | **Single source of truth for values.** DTCG-flavored JSON. Edit this; never edit the CSS. |
| [`tokens/design-tokens.css`](tokens/design-tokens.css) | **Generated.** Custom properties — Tier 1 primitives and Tier 2 semantic tokens (Tier 3 knobs live in the component CSS), OKLCH colors, `light-dark()`, `@layer tokens`. |
| [`tokens/base.css`](tokens/base.css) | **Generated.** Page defaults (canvas, text, font, `box-sizing`, all zero-specificity), `::selection`, focus ring, reduced motion, `.type-*` composites. |
| [`tokens/membrane-tailwind.css`](tokens/membrane-tailwind.css) | **Generated.** Tailwind v4 theme: only `mp-` utilities mapped to the tokens; default palette removed. |
| [`tokens/tokens.resolved.json`](tokens/tokens.resolved.json) | **Generated.** Every token's light and dark value as plain hex, for charting libraries, native apps and tools. |
| [`tokens/tokens.mjs`](tokens/tokens.mjs) | **Generated.** The same values as an ES module — `tokens`, `tokenValue(name, scheme)`, `chartColors(scheme)` — typed by [`tokens.d.mts`](tokens/tokens.d.mts) so only public tokens compile. |
| [`fonts/`](fonts/) | **Self-hosted fonts** (SIL OFL): Fraunces, Instrument Sans, JetBrains Mono as variable woff2, plus `fonts.css` (generated from `fonts.json`, already inside `membrane.css`). |
| [`brand/`](brand/) | **Brand marks** as outlined SVG: wordmark, compact, `dc` monogram, app icons. |
| [`PROFILE.md`](PROFILE.md) | **Factual authority.** Current role, academic wording, public identity and explicit non-inferences. |
| [`VOICE.md`](VOICE.md) | **Writing authority.** Observed voice, evidence classes and adaptive registers. |
| [`BRAND-VOICE.md`](BRAND-VOICE.md) | **Brand application.** How the voice is expressed publicly without inventing biography. |
| [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) | **Visual/UI specification.** Principles, color, type, spacing, components, dark mode, accessibility. |
| [`reference/`](reference/index.html) | **Generated component reference.** One page per component: live examples with their HTML, README guidance, classes, attributes, component tokens with light/dark values and the contrast pairs the build verified. |
| [`showcase/index.html`](showcase/index.html) | **Showcase.** [Writing](showcase/index.html#voice), [compositions](showcase/index.html#compositions), [installation](showcase/index.html#install), [components](showcase/index.html#components) and [tokens](showcase/index.html#reference) — [live](https://membrane-palette.dcesares.dev/). |
| [`examples/`](examples/) | **Pattern pages** to copy — [starter](examples/starter.html), [article](examples/article.html), [dashboard](examples/dashboard.html) — linted against the library. |
| [`docs/composition/`](docs/composition/README.md) | **Complete compositions.** Intent routes, fixed principles and creative freedom, a visual rubric, and rendered workshop, research explainer and presentation references. |
| [`docs/patterns/`](docs/patterns/README.md) | **Complete tasks.** Forms, states/recovery, component selection, adaptive layouts, data explanations, optional AI interactions and incremental adoption. Working references: [resource explorer](examples/resource-explorer.html) and [form journey](examples/form-journey.html), both English/pt-BR. |
| [`docs/visual-language/`](docs/visual-language/README.md) | **Visual expression.** Organic gestures and precise structures, icon/illustration/diagram arrangements, [six original SVG constructions](brand/visuals/catalog.json) in two themes, and a [working specimen](examples/visual-language.html). |
| [`docs/accessibility/`](docs/accessibility/README.md) | **Inspectable evidence.** Automated coverage and outstanding manual screen-reader/usability checks, recorded separately from API maturity. |
| [`tests/`](tests/) | **Tests** — in Chromium, Firefox and WebKit: axe-core in both themes, overflow, link integrity, keyboard and motion behavior; visual baselines of every component gallery example, recorded in the Playwright container; a TypeScript check of the generated types (`npm test`, after an html-validate pass). |
| [`llms.txt`](llms.txt) | **Agent index** ([llmstxt.org](https://llmstxt.org)) with the house rules. |

</details>

<br>

## Components

| Category | Components |
|---|---|
| Layout | [Layout](components/layout/README.md) — container, stack, cluster, grid, section, surface · [Text](components/text/README.md) · [Prose](components/prose/README.md) |
| Actions | [Button](components/button/README.md) · [Link](components/link/README.md) |
| Forms | [Field](components/field/README.md) · [Input](components/input/README.md) · [Combobox](components/combobox/README.md)<sup>β</sup> · [Choice](components/choice/README.md) · [Switch](components/switch/README.md) |
| Content | [Card](components/card/README.md) · [Tag](components/tag/README.md) · [Badge](components/badge/README.md) · [Avatar](components/avatar/README.md) · [Quote](components/quote/README.md) · [Figure](components/figure/README.md)<sup>β</sup> · [Code](components/code/README.md) · [Divider](components/divider/README.md) · [Table](components/table/README.md) · [Stat](components/stat/README.md) · [Chart](components/chart/README.md)<sup>β</sup> · [Icon](components/icon/README.md) |
| Feedback | [Alert](components/alert/README.md) · [Progress](components/progress/README.md) · [Skeleton](components/skeleton/README.md) · [Empty state](components/empty-state/README.md) · [Toast](components/toast/README.md)<sup>β</sup> · [Tooltip](components/tooltip/README.md) · [Dialog](components/dialog/README.md) |
| Navigation | [Navbar](components/navbar/README.md) · [Breadcrumb](components/breadcrumb/README.md) · [Tabs](components/tabs/README.md) · [Accordion](components/accordion/README.md) · [Pagination](components/pagination/README.md) · [Steps](components/steps/README.md) · [Menu](components/menu/README.md)<sup>β</sup> |

<sup>β</sup> Beta: newer components whose API may still grow. Removals and renames still follow the deprecation policy (status is in each README's frontmatter and in the manifest).

**The API in one paragraph.** A class names the component (`mp-button`), a BEM element names a part (`mp-card__title`), a `data-*` attribute picks an option from a closed set (`data-variant="secondary"`, `data-size="sm"`, `data-tone="human"`), and **native attributes and ARIA drive state** (`disabled`, `aria-invalid="true"`, `aria-current="page"`, `aria-busy="true"`) — so what you see and what a screen reader hears can't disagree.

```html
<form class="mp-stack" data-gap="5">
  <div class="mp-field">
    <label class="mp-field__label" for="email">Email</label>
    <input class="mp-input" id="email" type="email" aria-describedby="email-hint">
    <p class="mp-field__hint" id="email-hint">Where should we send the invitation?</p>
  </div>
  <label class="mp-choice"><input class="mp-switch" type="checkbox" role="switch"> Remind me a day before</label>
  <div class="mp-cluster">
    <button class="mp-button" type="submit">Request invitation</button>
    <button class="mp-button" type="button" data-variant="ghost">Maybe later</button>
  </div>
</form>
```

Every component lives in `@layer components`, so any CSS you write wins without `!important`. To restyle one instance, override its `--mp-<component>-*` knobs (listed in each README's API section).

<br>

## For AI Agents

For a new piece, start with the [agent brief](docs/README.md#brief-an-agent). For social, print or motion, pair [art direction](docs/composition/art-direction.md) with [Living Membrane](docs/composition/living.md). For software, use the contract and examples below.

| Read this | For |
|---|---|
| [`llms.txt`](llms.txt) | The index and the rules, in one short file. The live site also serves `llms-full.txt` (every component doc inlined). |
| [`components/manifest.json`](components/manifest.json) | The exact API: valid classes, the only allowed `data-*` values, styled states, component tokens, and copyable HTML per component. |
| [`components/membrane.d.ts`](components/membrane.d.ts) | The same API as TypeScript types, when generating framework code. |
| [`examples/starter.html`](examples/starter.html) | A complete, correct page to start from. |
| [`DESIGN-SYSTEM.md` §11.4](DESIGN-SYSTEM.md#114-ai-agent-configuration) | A copy-pasteable visual + UI + voice constraint block. |
| [`docs/composition/README.md`](docs/composition/README.md) | How to compose complete pages, decks and artwork; choose the register, reference and review criteria. |
| [`docs/patterns/README.md`](docs/patterns/README.md) | How whole tasks behave: entry, review, feedback, recovery and adaptive interaction; English/pt-BR references. |
| [`docs/visual-language/README.md`](docs/visual-language/README.md) | Original motifs, visual roles, arrangements, theme handling and source-generated SVG assets. |
| [`docs/accessibility/evidence.json`](docs/accessibility/evidence.json) | Automation scope and manual verification status. Covered test code and stable APIs do not establish manual accessibility or usability results. |
| [`PROFILE.md`](PROFILE.md) | Facts about Isaac: current role, academic status and approved biographical claims. |
| [`VOICE.md`](VOICE.md) | How Isaac naturally writes, including register adaptation and example evidence classes. |
| [`BRAND-VOICE.md`](BRAND-VOICE.md) | How that voice is applied in public brand material. |
| [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md) | Operating instructions for agents *changing this repo* (identical content). |

The component API and agent index are **generated from source**, and documented HTML is linted: the build fails if a README example uses a class, attribute value or token the CSS doesn't implement. Composition guidance is authored and reviewed against rendered references.

**The one rule that matters most when editing this repo:** `tokens/membrane.tokens.json` and `components/<name>/<name>.css` are library sources; bundled CSS, token/base/font CSS, the manifest, `llms.txt` and the marked regions of the READMEs, spec and showcase are build output. Local page styles such as `examples/composition.css` are authored sources. CI fails if generated artifacts don't match a fresh `npm run build:system`.

<br>

## Running Locally

The site build renders Voice, Brand voice and the composition guides as HTML under `dist/guides/`. Edit the Markdown sources. The same files remain available at their original URLs. Links in the source checkout open the Markdown directly.

```bash
git clone https://github.com/idcesares/The-Membrane.git
cd The-Membrane
npm install
npm run dev          # builds everything, then serves the showcase at localhost:3456
```

To run the checks (html-validate, the TypeScript check, then in three browser engines: axe-core in both themes, phone overflow, links, keyboard, motion under full/reduced/touch):

```bash
npx playwright install --with-deps chromium firefox webkit   # once
npm test                          # builds, serves dist/, runs tests/*.spec.mjs
npm run test:visual   # pixel baselines; canonical only in the Playwright container (CONTRIBUTING.md, step 7)
```

To modify tokens or components and rebuild:

```bash
# Edit tokens/membrane.tokens.json and/or components/<name>/*, then:
npm run build:tokens      # tokens CSS; aborts if any WCAG contrast pair fails
npm run build:components  # lints components + docs; writes bundles, manifest, llms.txt
npm run build:system      # both, in order
```

<br>

## Deployment

The showcase site is the only thing this repo deploys right now. Token distribution is the CDN link from [Quick Start](#quick-start) — there's no publish step to run.

```bash
npm run build     # regenerates everything, assembles dist/ (showcase, 404, _headers, assets/, tokens/, components/, examples/, fonts/, brand/, membrane.css, llms.txt, llms-full.txt, robots.txt, sitemap.xml and the Markdown docs)
npm run deploy    # builds, then `wrangler deploy` uploads dist/ as Workers static assets
```

`dist/` is gitignored — it's rebuilt fresh on every deploy and every CI run, never committed. Live at [membrane-palette.dcesares.dev](https://membrane-palette.dcesares.dev/). Cutting a version (tag, pinned CDN URLs, deploy, smoke test) follows [`docs/RELEASING.md`](docs/RELEASING.md).

A token rename or removal is still a breaking change regardless of distribution channel: bump the version per [`CHANGELOG.md`](CHANGELOG.md)'s semantic conventions and add a migration note (see the [2.0.0 migration guide](CHANGELOG.md#migration-guide-1) for the shape that should take).

<br>

## Token Architecture

A **three-tier architecture**. Values live in `tokens/membrane.tokens.json`; components live in `components/`; everything else is generated.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/figures/idcesares-figure-architecture-dark.png">
  <img src="docs/figures/idcesares-figure-architecture-light.png" alt="Tier 1 primitives (33 immutable values) feed Tier 2 semantic tokens (181 roles and scales, themed with light-dark and guarded by 162 contrast checks), which feed Tier 3 component knobs (84), which style 35 components. One value is traced from #B35530 or #D4724F through --color-terracotta, --color-action-primary and --mp-button-bg to a rendered button.">
</picture>

How a change travels from source to CDN, and which checks can stop it:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/figures/idcesares-figure-pipeline-dark.png">
  <img src="docs/figures/idcesares-figure-pipeline-light.png" alt="Six stages in two lanes: edit sources; build:tokens gate (OKLCH round-trip, 162 contrast checks); build:components gate (token, docs and coverage lints); generated and committed outputs; npm test gate (html-validate, TypeScript, axe, links, keyboard and motion in three engines, 130 visual baselines); CI and ship gate.">
</picture>

The full assessment behind v2.1, with findings and figures, is in [`docs/AUDIT-2026-10.md`](docs/AUDIT-2026-10.md).

Cascade layers are declared once, in order: `@layer tokens, base, components;` — unlayered consumer CSS beats all three.

### Tier 1 — Primitives (immutable)

Raw palette values. They never change between light and dark mode. Applications should avoid reaching into primitives directly.

```css
--color-terracotta:   oklch(55.96% 0.1327 41.1);   /* #B35530 */
--color-teal:         oklch(50.99% 0.0816 186.0);  /* #1B756D */
--color-cream:        oklch(97.40% 0.0114 84.6);   /* #FAF6EE */
--color-charcoal:     oklch(22.28% 0.0079 274.6);  /* #1A1B1F */
```

### Tier 2 — Semantics (theme-aware)

Intent-named tokens. **These are what applications consume.** Each carries its own `light-dark()` pair — primitives stay immutable.

```css
--color-action-primary:   light-dark(var(--color-terracotta), var(--color-terracotta-light));
--color-text-primary:     light-dark(var(--color-neutral-800), var(--color-neutral-100));
--color-bg-primary:       light-dark(var(--color-cream), var(--color-charcoal));
--color-focus:            light-dark(var(--color-teal), var(--color-teal-light));
```

Dark mode activates automatically via `color-scheme: light dark` on `:root`. Manual override:

```js
// Toggle
document.documentElement.setAttribute('data-theme', 'dark');   // force dark
document.documentElement.setAttribute('data-theme', 'light');  // force light
document.documentElement.removeAttribute('data-theme');         // follow OS
```

### Status & register color triads

Each status and each register comes as a fill, a text color and a wash. The text color is gate-checked at ≥4.5:1 on the page, on cards, **and on its own wash**, in both modes.

| Concept | Fill/icon | Text | Wash |
|---|---|---|---|
| Success | `--color-success` | `--color-success-text` | `--color-success-bg` |
| Warning | `--color-warning` | `--color-warning-text` | `--color-warning-bg` |
| Error | `--color-error` | `--color-error-text` | `--color-error-bg` |
| Info | `--color-info` | `--color-info-text` | `--color-info-bg` |
| Human register | `--color-action-primary` | `--color-human-text` | `--color-human-bg` |
| Digital register | `--color-action-secondary` | `--color-digital-text` | `--color-digital-bg` |

### Tier 3 — Component tokens

Each component declares `--mp-<component>-*` knobs that default to semantic tokens (`--mp-button-bg: var(--color-action-primary)`). Variants only reassign knobs, and you can too, per instance.

### Colors — 6 semantic families

```css
/* Primary registers */
--color-terracotta: oklch(…)   /* Human register — earth, hands, making */
--color-teal:       oklch(…)   /* Digital register — depth, ocean, code */

/* Canvas */
--color-cream:      oklch(…)   /* Light canvas. Never pure white. */
--color-charcoal:   oklch(…)   /* Dark canvas. Never pure black. */

/* Accents (spice — use sparingly) */
--color-amber:    oklch(…)     /* Making energy. Fill/badge use only. */
--color-burgundy: oklch(…)     /* Heritage depth. */
--color-sage:     oklch(…)     /* Growth. Fill/icon; use --color-success-text for text. */
```

Plus a 10-step warm-tinted neutral scale (`--color-neutral-50` → `--color-neutral-900`), derived tints (`color-mix()`, mode-aware), ambient glow stop-colors, gradients, and code-block syntax tokens.

### Typography — 3 registers

| Font | Register | Usage |
|------|----------|-------|
| **Fraunces** (variable serif) | Human | Headings, display text |
| **Instrument Sans** | Digital | Body text, UI |
| **JetBrains Mono** | Developer | Code blocks, technical content |

Fluid type scale from `--text-xs` (0.75rem) to `--text-display` (clamp up to 3.75rem). Typography composite classes (`.type-display`, `.type-h1`…`.type-code`) ship in `tokens/base.css`.

### Spacing, Shadows, Motion

- **4px base unit** — `--space-1` (0.25rem) through `--space-32` (8rem)
- **Warm-tinted shadows** — each stop uses `light-dark()` for automatic dark-mode adaptation
- **Motion** — enter (`--transition-enter`, ease-out), exit (`--transition-exit`, faster, ease-in) and state (`--transition-state`) composites. Under `prefers-reduced-motion` transitions drop to 0ms and loaders pulse in place instead of moving (`--duration-loop` is kept)
- **Controls** — `--size-control-sm/md/lg` (36/44/52px); compact controls grow to 44px on touch screens
- **States** — explicit `-hover` fills that mix toward `--color-text-primary` (darker in light mode, lighter in dark mode, so label contrast always rises), translucent `--color-bg-hover` / `--color-bg-active` washes, and `--state-disabled-opacity`

<br>

## Design Principles

1. **Translation** — Give the detail that matters a visible consequence.
2. **Warmth at the Foundation** — Default surfaces are warm, never clinical. Cream, not white. Charcoal, not black.
3. **Confident Restraint** — Authoritative without being loud. Generous whitespace, limited palette.
4. **The Maker's Mark** — Choices feel considered rather than generated. Optical adjustments, thoughtful type pairing.
5. **Brazilian Texture** — The warmth and materiality of Rio de Janeiro — earth tones, ocean tones, tropical green — globally legible but culturally grounded.

<br>

## Accessibility

The suite checks contrast and runs axe on documented examples. The [accessibility evidence](docs/accessibility/README.md) records test scope, dated results, and outstanding manual screen-reader and usability checks.

- **Automated contrast gate:** the build verifies every foreground/background pair the UI depends on, in both modes, before writing CSS — text on every surface, button labels on resting *and hover* fills, register and status text on their washes (over both page and card surfaces), form-control boundaries and focus rings (WCAG 1.4.11), chart series, and every code syntax color. The full list is generated into `DESIGN-SYSTEM.md` §13.1. A second gate measures what each component actually paints through its `--mp-*` knobs, for every tone, variant and state. A failing pair aborts the build.
- **Component lint:** components may only use semantic tokens; docs may only show classes and values the CSS implements. CI runs both builds on every push and PR and fails if any generated file is stale.
- **State via ARIA:** component states are styled from `aria-*` and native attributes, so every visual state is also announced.
- All primary/secondary color pairings meet **WCAG AA** contrast requirements; primary text pairs target **AAA**.
- Focus states use a visible `2px solid` ring from `--focus-ring`, with a dedicated `--color-focus` semantic token that remaps to a higher-contrast value in dark mode. Form inputs keep the ring — the border color change alone is not the indicator.
- `prefers-reduced-motion: reduce` removes movement without freezing state: transitions become instant and loaders pulse in place. Hover effects only apply on devices that can hover.
- Interactive targets respect the 44px minimum via `--size-touch-target`.
- `prefers-contrast: more` raises secondary text to primary, darkens tertiary text, strengthens borders and input borders, and thickens the focus ring.
- Print styles: light scheme, site chrome hidden, and external link targets printed in prose.
- `forced-colors: active` strips decorative glows, and custom-drawn controls (checkbox, radio, switch, select) fall back to native rendering so Windows High Contrast mode keeps their state visible.
- Native elements first: `<dialog>`, `<details>`, `<progress>` provide focus management and keyboard support without script.

<br>

## Dark Mode

Fully automatic via `color-scheme: light dark` and `light-dark()` on every semantic token:

```css
/* Automatic — follows OS */
:root { color-scheme: light dark; }

/* Manual — attribute */
[data-theme="dark"]  { color-scheme: dark; }
[data-theme="light"] { color-scheme: light; }
```

Accent colors are paired per-token (primitives stay immutable; only semantic tokens theme). Shadows, glow effects, gradient endpoints, and derived tints all adapt automatically.

Because each token resolves `light-dark()` where it's used, `data-theme` works on **any subtree** — add `.mp-surface` so the subtree paints its own background:

```html
<section class="mp-section mp-surface" data-theme="dark">…</section>
```

<br>

## File Structure

```
The-Membrane/
├── membrane.css               ← Generated — the one stylesheet (fonts + tokens + base + components)
├── llms.txt                   ← Generated — agent index
├── tokens/
│   ├── membrane.tokens.json   ← Source of truth for values (edit this)
│   ├── design-tokens.css      ← Generated
│   ├── base.css               ← Generated
│   ├── membrane-tailwind.css  ← Generated — Tailwind v4 theme
│   ├── tokens.resolved.json   ← Generated — light/dark values as hex
│   └── tokens.mjs / .d.mts    ← Generated — the same values as a typed ES module
├── components/
│   ├── <name>/<name>.css      ← Component source (edit this)
│   ├── <name>/README.md       ← Docs + examples (edit; the API section is generated)
│   ├── membrane.js            ← Optional behaviors (hand-written)
│   ├── membrane-components.css← Generated bundle
│   ├── manifest.json          ← Generated machine-readable API
│   └── membrane.d.ts          ← Generated TypeScript types
├── fonts/                     ← Self-hosted woff2 + OFL licenses; fonts.json (source) → fonts.css (generated)
├── brand/                     ← Outlined brand marks (SVG)
├── examples/                  ← Pattern pages (starter, article, dashboard), linted
├── reference/                 ← Generated — one reference page per component
├── tests/                     ← Playwright (3 engines) + axe, visual baselines, type check
├── scripts/
│   ├── build-tokens.mjs       ← Token compiler (OKLCH + contrast gate)
│   ├── build-components.mjs   ← Component linter + bundler + manifest/docs generator
│   ├── build-cloudflare-pages.mjs ← Assembles dist/ for the Cloudflare deploy
│   ├── render-social-image.mjs ← Renders the og:image and touch icon (manual)
│   ├── measure-fonts.py       ← Measures fallback-font overrides (manual)
│   ├── render-brand-marks.py  ← Outlines the brand marks (manual)
│   └── render-doc-figures.mjs ← Renders the report figures (manual)
├── showcase/                  ← Living reference (index.html; gallery, tables generated), 404.html, _headers, assets/
├── docs/AUDIT-2026-10.md      ← The v2.1 assessment report (figures in docs/figures/, built from the system)
├── docs/RELEASING.md          ← Release checklist
├── .github/workflows/ci.yml   ← Gate + lint + freshness check on every push/PR
├── DESIGN-SYSTEM.md           ← Specification
├── BRAND-VOICE.md             ← Verbal identity guidelines
├── CHANGELOG.md               ← Version history
├── CLAUDE.md / AGENTS.md      ← Instructions for agents editing this repo (kept in sync)
└── dist/                      ← Generated, gitignored — the deployed site (Workers static assets)
```

<br>

## Asset Naming Convention

All brand assets follow the pattern:

```
idcesares-{type}-{descriptor}-{variant}.{ext}
```

Examples: `idcesares-logo-wordmark-primary.svg`, `idcesares-photo-speaking-header.jpg`

<br>

## Contributing

1. **Tokens:** edit `tokens/membrane.tokens.json` — never the generated CSS. New color pairings get a `GATE` entry in `scripts/build-tokens.mjs`.
2. **Components:** edit `components/<name>/<name>.css` and its `README.md`. New components also go in `ORDER` in `scripts/build-components.mjs` (see [`DESIGN-SYSTEM.md` §6.5](DESIGN-SYSTEM.md#65-contributing-a-component)).
3. Run `npm run build:system` and commit the regenerated files alongside your change, then `npm test`. CI rejects PRs where generated files don't match a fresh build or a browser test fails. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the full checklist.
4. Retiring a token? Mark it `"$deprecated": "<reason>"` in the JSON instead of deleting it — the build emits an inline `/* @deprecated */` comment, a console summary, and refuses to let components use it (see [`DESIGN-SYSTEM.md` §15](DESIGN-SYSTEM.md#15-design-token-summary)).
5. Update [`DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) if the change affects the spec, and add an entry to [`CHANGELOG.md`](CHANGELOG.md) under `[Unreleased]` — lead with *why*, not just the diff.
6. Open a PR against `master`.

<br>

## License

[MIT](LICENSE) — Isaac D'Césares

<br>

---

<p align="center">
  <em>Built at the membrane between the human and the digital.</em><br>
  <em>Rio de Janeiro, 2026.</em>
</p>
