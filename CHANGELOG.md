# Changelog

All notable changes to The Membrane (formerly The Membrane Palette) follow [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format.
Versioning follows semantic conventions: breaking token renames or removals increment the major version.

---

## [Unreleased]

### Added

- **Follow has a page of its own.** [Follow](examples/root-follow.html) lets a photograph come up in a tray, and you can stop it whenever you like. Seven questions change what a wait is. It can be the photograph itself, say what you can already do, start where you touch, show the place of what is missing, go too far, tell you when it is stuck or have company. They combine into 128 waits, and it only ever says what is ready. The Progress, Skeleton, Alert, Toast, Empty state and Steps guides now tell their root and ask questions of their own.
- **Read has a page of its own.** [Read](examples/root-read.html) keeps one paragraph whole and lets its words do more. Press a few and another sentence rises out of it. Seven questions change what a text is. It can hold another sentence, become what it says, meet Portuguese word by word, count its own letters, show what was crossed out, keep who read it before or light up where you read. They combine into 128 readings. The twelve guides that share this root now tell it and ask questions of their own.
- **Go has a page of its own.** [Go](examples/root-go.html) asks where to now, and pressing a place on a small map walks you there. Seven questions change what a path is. It can remember you, leave crumbs, get lost and find things, fold the map, move the sun, cross someone else’s or keep every stop. They combine into 128 paths, and the way back is always there. The Link, Navbar, Breadcrumb and Pagination guides now tell their root and ask questions of their own.
- **Respond has a page of its own.** The button was the only root anyone could play with. [Respond](examples/root-respond.html) starts from one request, what would you keep from this street, and asks seven questions about what an answer is. It can show who it leaves out, stretch, light the evening, ask something back, keep the earlier ones on a clothesline, wait for the class or change language. They combine into 128 answers. The Choice, Field, Input, Combobox and Switch guides now tell their root and ask questions of their own.
- **Seven roots.** The premise had one worked example, the button, so an agent asked for a field or a menu had nowhere to start. [Seven roots](docs/composition/roots.md) sorts the components by what a person does and gives each one what it keeps and a couple of questions. The guides now also say what space means: the gap inside a group is smaller than the gap around it.
- **Components can grow.** The guides invited original drawings and pages but told agents never to redraw a button, so a piece whose whole idea was one action still got the standard answer. [Why Membrane exists](docs/VISION.md#one-root-many-universes) now says that each component grows from a root, something a person does, and that everything past the root is a question. [Let a component grow](docs/composition/generative.md#let-a-component-grow) follows one button through seven *what ifs*, and `AGENTS.md`, `CLAUDE.md` and `llms.txt` tell an agent how to start. The library and its classes are unchanged.
- **Buttons for a choice that belongs to the reader.** The rule asked for at most one terracotta button and never said when to use none, so one side of an open question tended to get the color. The Button README, the component guide and the specification now ask for two answers of equal weight, with an example.
- **Figure** (beta, the 36th component). Seven places on Isaac’s sites ask a question, change a drawing and say what changed, and each one rebuilt the frame, the spacing and the link between the choice and the sentence. `.mp-figure` keeps those parts together and leaves the drawing to you. It works with [radio pills](components/choice/README.md#pills-tabs-or-tags) and no JavaScript, and a choice never moves the page.
- **Radio pills.** Picking one short option to change what is already on screen was rebuilt by hand in seven groups across Isaac’s sites, each with its own colors. Wrap `.mp-choice` radios in `.mp-choice-group` and they share one row. They stay native radios, so the keyboard, forms and validation keep working, and the chosen pill uses the teal that already marks a checked control. The [Choice guide](components/choice/README.md#pills-tabs-or-tags) says when to reach for pills, tabs or tags.
- **Three things in the showcase answer the reader.** The page explained the system and showed it, but most of what it showed held still. Now a [button](showcase/index.html#one-root) brings night, and seven questions grow 128 versions of it from the same root. [Change one word](showcase/index.html#voice) and the rest of the sentence follows it. [Step in the puddle](showcase/index.html#puddle) the map left out and the street carries the water home. All three work with a keyboard, give the same result with reduced motion and show a complete drawing without JavaScript. The code lives in `showcase/assets/roots.mjs` and `roots.css`, outside the library.

### Changed

- **The showcase gave up two specimens to make room.** The motion study and its breathing preview stay in the [visual language page](examples/visual-language.html#motion-study), where they started. The progress specimen went, since the gallery already shows each of its parts.

## [3.2.0] — 2026-12-23

The system is now called The Membrane, and it lives at `idcesares/The-Membrane`. It grew from a color palette into a system for writing, images and software, so the name drops "Palette". Classes, tokens, hooks and the JavaScript API are unchanged, and the old repository and CDN addresses keep working, so existing 3.x integrations need no markup changes.

### Changed

- **The name is The Membrane.** Titles, docs, generated file headers, `llms.txt`, the manifest and token `name` fields, the showcase and the reference pages say The Membrane. The showcase JSON-LD keeps "The Membrane Palette" as an alternate name.
- **The repository is `idcesares/The-Membrane`, and the package is `@idcesares/the-membrane`.** Every CDN snippet in the README, docs, examples, `llms.txt`, the manifest and the reference pages loads from `cdn.jsdelivr.net/gh/idcesares/The-Membrane@3.2.0/membrane.css` and its sibling files. GitHub redirects the old repository address, and jsDelivr serves identical files under both names, so pages pinned to `The-Membrane-Palette@3.x` keep working. The package was never published to npm. A git dependency can keep its old key until it moves to this release; from `v3.2.0` on, `package.json` names the package `@idcesares/the-membrane`.
- **The generated-piece checker accepts both CDN prefixes**, so pieces written before the rename still pass, and `npm run test:build` fails if a doc teaches the old address.
- **Unchanged on purpose:** `membrane-palette.dcesares.dev`, the `mp-*` classes, the `--mp-*` knobs, `data-mp-*` hooks and `window.MembranePalette.toast()`.
- The social card source reads "The Membrane"; `showcase/assets/idcesares-social-design-system-og.png` still shows the old name until `npm run render:social` is run and the PNG committed.

## [3.1.2] — 2026-12-20

Component samples now come from the same walk as the rest of Membrane, the reference pages share the showcase header, and two sliders say what their value means. Existing 3.1 integrations need no markup changes.

### Changed

- **Component samples follow the walk, not the classroom.** Since 3.0 the Tag, Card and Text examples used walks, drawings, photographs and collections, but 22 other component READMEs still sampled courses, cohorts and syllabi. Those READMEs feed the gallery, the reference pages and `llms.txt`, so agents copied the classroom back into new pieces. They now share one sample world, and `npm run check:verbal` fails when a component sample describes a course offering. The workshop, research and dashboard compositions keep their own subjects. Markup and classes are unchanged; only sample text and example ids moved (`#combo-start`, `#menu-collection`, `#dialog-notes`, `#progress-route`).
- **The reference pages share the showcase header.** They now carry the dc monogram, Isaac's name as the way home and the dark mode switch, so a reader who arrives from the showcase recognizes where they are and can go back.
- [Accessibility evidence](docs/accessibility/README.md) lists the 3.1 additions (the print after the walk, the tracing study and the art direction studies) with their automated coverage and their manual scenarios, still `not-tested`.
- Showcase prose uses fewer em dashes, following `VOICE.md`.

### Fixed

- **The two sliders say what their value means.** "Shape the folds" and "Trace by hand" announced only a number. They now set `aria-valuetext` ("25 of 100 through one swell of the folds", "64% of the line traced").
- **The phone overflow check ignored the vertical scrollbar.** It compared the page width with `window.innerWidth`, which includes a classic scrollbar, so a page could scroll sideways by the scrollbar's width and still pass. It now compares with the document's client width.
- **3.0.0 entry.** The CDN line said the snippets pinned to 2.2.0, and the entry had two Fixed sections. Both are corrected below.

## [3.1.1] — 2026-12-20

### Changed

- The [generation guide](docs/composition/generative.md#choose-the-form) uses one courtyard to show when a sentence, a comparison or an interactive drawing helps the reader. The same guidance now reaches agents through `llms.txt`.
- The [review rubric](docs/composition/rubric.md) asks what a control adds, how the layout defaults handle real content and whether choices and focus survive a delayed result. Existing 3.1.0 integrations need no markup changes.

## [3.1.0] — 2026-12-19

**Living Membrane.** Explore one idea across a film, an interface and a print. Existing 3.0 integrations can update their version pins without changing component markup.

### Changed

- [Membrane at a glance](docs/README.md) connects the showcase, guides, examples, agent brief and component reference. The revised README and social preview introduce the system across media.

### Added

- [Living Membrane](docs/composition/living.md) gives agents a way to choose timing across media. The showcase connects a walk to an evolving, downloadable print. Two captioned films, editable sources and timing choices in the brief extend the art direction studies.

- [Art direction for social and print](docs/composition/art-direction.md) connects the agent brief to [Portuguese studies](examples/art-direction.html), a local brief composer, downloadable artwork and a two-sided card proof. The showcase lets visitors change the purpose of a photo post.

- To let visitors discover how a drawing works at their own pace, the showcase now lets them trace Passage, Confluence, Field Notes and Learning Loop forward or backward. The [generation guide](docs/composition/generative.md#liveness-through-interaction) draws on the Portfolio examples to explain how a gesture can reveal a relationship. Reduced motion keeps the study usable with static markers.

## [3.0.0] — 2026-12-17

A major release. The CDN pins and `package.json` move to 3.0.0 together in this release.

### Why

Membrane 3 redefines what the system is for. The membrane is no longer a translation zone between a human and a digital side. **It is the passage between what Isaac notices and what someone else can experience for themselves.** [`docs/VISION.md`](docs/VISION.md) states the principle: let a person change one assumption, inspect the consequence and keep their own judgment. This release puts that definition in every authority, gives the crossing its own register, and makes the showcase opening something a reader can do, not only read about.

### Removed (breaking)

- **`--text-sm`, `--text-base`, `--text-md`, `--text-lg`, `--text-xl`.** Deprecated since 2.1. Using one now fails the component and example CSS lint as an unknown token.
- **The `.theme-dark` class.** Deprecated since 2.1. Use `data-theme="dark"` (it also accepts `"light"` and works on any subtree).

**Migration.** Search your CSS and HTML and replace:

| Removed | Use |
|---|---|
| `var(--text-sm)` | `var(--text-small)` |
| `var(--text-base)` | `var(--text-body)` |
| `var(--text-md)` | `var(--text-h4)` |
| `var(--text-lg)` | `var(--text-h3)` |
| `var(--text-xl)` | `var(--text-h2)` |
| `class="theme-dark"` | `data-theme="dark"` |

Pages pinned to `@2.2.0` or `@2` keep working unchanged.

### Added

- **Passage register.** `data-tone="passage"` on Tag, Card, Text and Quote marks the place where one reading becomes another: the detail a map leaves out, a line beside its translation, the change between two versions. It adds no hue. A boundary, stripe or underline runs from `--color-passage-start` (terracotta) to `--color-passage-end` (teal), and the text stays neutral. Both tokens are contrast-gated (≥4.5:1 as text, ≥3:1 as a boundary) and exported to Tailwind as `--color-mp-passage-start` / `--color-mp-passage-end` (utilities such as `border-mp-passage-start`). In forced-colors mode the gradients give way to system-colored borders and underlines. Status components do not accept it: a crossing is not a status.
- **The showcase opening is interactive.** "From a drawing to a map" now has three details along the walk (the puddle, a bench, a tree's shadow) and a "Keep on the map" choice for each. A kept detail appears on the map as a passage marker at the nearest grid point, and a polite live region says what stays only in the drawing. The drawing itself never changes. Without JavaScript the static sequence and its sentence remain.
- **Verbal guard covers every public sample surface.** `npm run check:verbal` now reads the showcase, every component README, every example page and the report figures. It fails when Isaac's name sits beside a course, audience or metric, or when sample content reports people trained or reached as a record. It also requires the single membrane definition in BRAND-VOICE, DESIGN-SYSTEM, AGENTS, CLAUDE and `llms.txt`, and a link to the vision from the agent entry points. `scripts/tests/verbal-guards.test.mjs` proves each rule fails when broken.
- **Behavior-hook lint.** `build:components` fails when `membrane.js` reads a `data-mp-*` attribute that no component README documents. The CSS coverage lint could not see attributes only the script reads.
- **Portuguese marked in the HTML guides.** Paragraphs, list items and table cells written in Portuguese (observed writing, bilingual examples, the pt-BR bio) render with `lang="pt-BR"`, so screen readers switch pronunciation (WCAG 3.1.2).
- **Generating on demand.** A contract for pieces an agent makes in the moment, such as a widget streamed into a chat sandbox (CopilotKit's Open Generative UI, a Claude artifact) or an answer drawn as a diagram. [`docs/composition/generative.md`](docs/composition/generative.md) starts from the idea (what was noticed, who receives it, what crosses over), maps ideas to forms, and sets the sandbox contract: the idea declared in `<meta name="membrane-idea">`, Membrane as the only thing loaded, nothing transmitted, tokens in SVG paint too. `npm run check:generated -- <file>` checks a piece against the repository's own lint rules and that contract, reading the committed manifest and token source, so it runs without a build. [`examples/generative-starter.html`](examples/generative-starter.html) is the skeleton; [`examples/generated-specimen.html`](examples/generated-specimen.html) is a complete piece that passes. The build and the verbal guard now share their rules through `scripts/lib/lint.mjs` and `scripts/lib/verbal.mjs`, so the checker cannot drift from them.
- **Language follows the audience.** Membrane is language-ready, not translated. The authorities stay in English, one source for every agent; each piece takes its language from its audience; observed writing and bios keep the language they were written in. The rule is in `AGENTS.md`, `CLAUDE.md`, `BRAND-VOICE.md` and `DESIGN-SYSTEM.md` §16.2, and `check:verbal` requires it. [`examples/language-ready.html`](examples/language-ready.html) renders the text-bearing components in pt-BR; `tests/language-ready.spec.mjs` checks the generated labels, `Intl` number and date formats and phone-width overflow.
- **Documented label hooks.** Combobox result counts follow the nearest `lang` (Portuguese or English) and accept `data-mp-empty`, `data-mp-one` and `data-mp-many`. Toast dismiss buttons follow the page or trigger language and accept `closeLabel` / `data-mp-toast-close-label`. Any `pt` tag counts as Portuguese (`pt`, `pt-BR`, `pt_BR`), and every `{n}` in a custom count is filled.
- Passage artwork presets for website openings, slides and portrait cards. The visual specimen previews English and Brazilian Portuguese titles and offers themed SVG downloads. A keyboard-operated motion study shows a drawn gesture and a stepped route through the same four points.

- **Component-token contrast gate:** `npm run build:components` now measures the pairs each component paints through its `--mp-*` knobs (`COMPONENT_GATE`, 274 checks across 14 components), for the defaults and for every tone, variant or state rule that reassigns a knob, in both modes and over page and card surfaces. The token gate only measured semantic pairs, so a variant could pair two individually valid tokens below the minimum without failing. The WCAG math moved to `scripts/lib/contrast.mjs`, shared by both gates. The showcase lists every gated pair in a generated Component Contrast table under the token matrix (worst case per mode, linked to each reference page).
- **Component reference pages:** `reference/` holds one generated page per component (and an index): live examples with their HTML, the README guidance, classes, attributes and states, component tokens with resolved light and dark values, and the contrast pairs the build verified. The showcase gallery links each component to its page; the pages ship on the site and are covered by html-validate, axe in both themes, the link and self-containment checks. The manifest gains `contrast` per component (worst ratio per pair and mode, with the rule it came from).
- **Token values module:** `tokens/tokens.mjs` (+ `tokens.d.mts`, exported as `./tokens.mjs`) gives every public token's CSS reference and light/dark color values, with `tokenValue(name, scheme)` and `chartColors(scheme)`, for canvas, chart libraries and native code. Names are exactly `MpToken`: primitives and deprecated aliases don't compile.
- **CDN surface test:** `npm run test:build` now checks the repository as jsDelivr serves it: every CDN link is pinned to the package version and names a git-tracked file, every `url()` in the shipped stylesheets resolves to a tracked file, and every package export and llms.txt link is tracked. A file that exists locally but was never committed would pass every browser test and still 404 for consumers.
- **Breakpoint lint:** every `@media` width in component CSS, `examples/*.css`, example pages and the showcase must be a step of the breakpoint scale (§4.4). Container queries stay component-owned.
- **More component tokens:** `--mp-tabs-*`, `--mp-navbar-*`, `--mp-menu-*`, color knobs for `--mp-dialog-*` and `--mp-choice-*` (checkbox and radio), and `--mp-alert-icon` — 56 → 84 knobs. All default to the semantic tokens the components used before, so default rendering is unchanged; a host can now re-skin these components per instance or subtree, and the gate checks their pairs.
- **Original visual language:** organic gestures and precise frames now have six reusable constructions, twelve standalone SVGs, an inspectable asset catalog and a working website/presentation/teaching specimen. Role and arrangement guidance turns the illustration direction into usable material; semantic-token generation keeps artwork aligned with themes.
- **Experience patterns:** forms/review, loading and recovery, component/message choices, adaptive layouts, data explanation, optional AI interaction guidance and incremental adoption, adapted from official established-system guidance.
- **Two bilingual working references:** a resource explorer with search/filter, adaptive detail, cancellation, partial/empty/failure recovery, and a local form journey with linked validation errors, preserved answers, review/edit and controlled failure/retry. Both run on local illustrative content with no transmission or persistence.
- **Accessibility evidence:** a machine-readable coverage inventory and manual testing protocol distinguish API maturity, automated assertions and unperformed screen-reader/usability checks. Contribution proposals now record the user need, existing alternatives, evidence, ownership and limitations.
- **Composition discovery and enforcement:** a showcase gallery with theme-aware thumbnails, intended uses, live previews and source links; shared token/color lint now covers `examples/*.css`, with build-regression checks in `npm run test:build` and the full test command.
- **Composition guidance:** intent routes, meaningful human/digital registers, reusable layout moves, format/density guidance and a short rubric for inspecting finished work. Fixed brand, accessibility and factuality principles are distinguished from adaptable composition defaults.
- **Three complete references:** an illustrative workshop page, research explainer and six-canvas presentation with responsive reading and landscape print layouts. Local semantic-token CSS arranges the compositions without expanding the component API. `npm run render:composition` regenerates desktop, phone and per-slide previews in both themes.
- **Delivery and coverage:** the showcase, README, specification and generated agent index link to composition guidance; the site build ships and inlines it. Accessibility, phone-overflow and link suites discover every example page, with additional deck navigation, enlarged-text and print checks.

### Changed

- **One definition of the membrane.** README, DESIGN-SYSTEM §2.1 and §2.5, AGENTS, CLAUDE, `llms.txt` and the membrane figure now use the definition from BRAND-VOICE. The "translation zone" wording and the "pedagogical" human register are gone; the register table gains the passage row. The README and `llms.txt` link to [`docs/VISION.md`](docs/VISION.md), which was built into the site but linked from nowhere.
- **Sample content follows the new direction.** Tag, Card and Text examples use photographs, walks, drawings and collections instead of pedagogy and AI-literacy courses. The showcase type specimen's code line and its composed specimen no longer describe a course.

- Skeletons breathe in place over a 3.2-second opacity cycle. Reduced motion narrows the change in opacity.

- Browser CI uses Ubuntu 24.04, which is supported by the pinned Playwright release; the moving `ubuntu-latest` label now selects an unsupported Ubuntu 26.04 host.
- Action labels now prioritize a concise, clear verb phrase over a universal three-word limit; translation and enlarged-text readability determine when additional words are necessary.
- Presentation printing uses a named landscape page and deck-scoped navigation rules. Workshop and research pages keep the reader's paper settings and their header/footer.
- The 30-word slide limit is now an editorial starting point. Evidence canvases can retain necessary method, source and limitation text when hierarchy and readable type are preserved.
- Public CDN install snippets pin to the release tag instead of the default branch (`@3.0.0` from this release). `@3` remains the optional compatible range. See [`docs/RELEASING.md`](docs/RELEASING.md).
- Published OBSERVED examples in `VOICE.md` keep their sentence shape and replace names, internal systems, and non-public operational detail with `[redacted]`.

### Fixed

- **Fictional claims attached to Isaac's name.** The showcase specimen presented "AI Literacy for Educators · with Isaac D'Césares · 6 weeks" beside "Educators trained 3,214". The Stat, Chart and Dialog examples repeated the 3,214 figure, and the article example carried Isaac's byline on an illustrative essay. `PROFILE.md` forbids illustrative metrics and offerings presented as his record. The samples now use a sample host, a sample author and a sample collection, and the extended verbal guard keeps it that way.

- **Success-tone progress bar** measured 2.91:1 against its track in light mode (WCAG 1.4.11 needs 3:1 for the value of a progress bar). It now uses `--color-success-text` (4.49:1); dark mode is unchanged.
- **Warning alert icon** used `--color-warning` (2.1:1 on the light wash), which the spec already forbids on light surfaces. The icon now uses `--color-warning-text` through the new `--mp-alert-icon` knob; the amber accent stripe stays, as decoration that repeats the title and icon.
- **Linked code in prose** put link color on the inline-code wash at 4.0:1 in light mode (axe found it on the new Icon reference page). `.mp-prose a > code` now keeps the mono face on the page surface (5.1:1); the prose pairs joined the component gate.
- **Off-scale breakpoints** in the showcase (1200px, 760px) and two example stylesheets (55.999rem, 56rem, 38rem) now use scale steps in range syntax: `width < 80rem`, `48rem`, `64rem` and `40rem`. Each new step is at or above the old threshold, so no layout collapses later than before; the showcase hero and the two examples switch to one column slightly earlier.

### Security

- Development audit: `axe-core` 4.14.0, `html-validate` 11.17.0, and npm overrides for `brace-expansion` 1.1.21, `compression` 1.8.2, and `fast-uri` 3.1.9. The showcase brand link's accessible name now includes the visible `dc` letters, which axe-core 4.14 flags when they are missing (`label-content-name-mismatch`).

---

## [2.2.0] — 2026-10-19

### Why

The visual and component system had matured faster than the verbal layer. Brand voice, mutable biography and interface guidance lived together, so outdated or illustrative copy could be interpreted by agents as factual identity. v2.2 separates those responsibilities and makes the boundary machine-checkable without changing the public component or token API.

### Added

- **Verbal System v2 authorities:** `PROFILE.md` for factual identity, `VOICE.md` for observed communication behavior and adaptive registers, and a reduced `BRAND-VOICE.md` for public-brand application.
- **Writing-evidence classes:** `OBSERVED`, `APPROVED` and `ILLUSTRATIVE`, with an explicit rule that writing examples never become biographical evidence by inference.
- **Automated verbal guard:** `npm run check:verbal` and CI enforcement for authority discovery, current role/academic wording, obsolete Builder semantics, unsupported biographical claims and misleading sample content.

### Changed

- **Public identity:** `Researcher · Educator · Developer` / `Pesquisador · Educador · Desenvolvedor`. `Builder` is no longer a personal identity label; technical/aesthetic uses are described as making, technical craft, code or development according to context.
- **Stable voice, adaptive register:** institutional, academic, teaching, developer, social and informal writing now share one voice while adapting density, formality and vocabulary to the audience.
- **Agent contract:** `llms.txt`, `AGENTS.md`, `CLAUDE.md`, the README and `DESIGN-SYSTEM.md` distinguish factual, verbal, brand and UI authority and explicitly prohibit inferring biography from examples.
- **Interface copy:** buttons default to concrete action labels; `Let's co-create` / `Vamos cocriar?` remains optional campaign language rather than a universal CTA.
- **Sample safety:** portfolio-like demo copy is explicitly fictional/neutral where no verified case exists; generated manifest/showcase content follows the source examples.
- **Design semantics:** Amber's description is now `Making energy`; the code register is described as technical craft rather than Builder identity. No token name, component class or attribute changed.
- **Brand marks in interfaces:** the navbar brand on Isaac's own sites uses the `dc` monogram; the compact wordmark signs the footer and co-branded headers. `DESIGN-SYSTEM.md` §10.6 documents theming, accessible naming and minimum sizes.

### Fixed

- Removed the remaining `Builder` identity wording from `DESIGN-SYSTEM.md` §3 and the README font table (`Developer` / technical-craft register). No token, class or attribute changed.
- Removed unsupported/outdated brand-copy claims that could imply a director-level Sesc title, a completed UFRJ master's degree, invented durations of AI specialization or fabricated first-person memories.
- Corrected the coupling that allowed brand examples to act as de facto biography for AI agents.

---

## [2.1.0] — 2026-10-11

### Why

An assessment of v2.0 (written up in [`docs/AUDIT-2026-10.md`](docs/AUDIT-2026-10.md)) found that the system stopped at tokens: components existed only as prose recipes in `DESIGN-SYSTEM.md` §6 and as showcase-local CSS that had already drifted from them, so every consumer re-implemented every component. It also found contrast failures the v2.0 gate didn't cover (form-control borders, tag text on tints, code comments) and nothing an agent could consume beyond prose. This release adds a real component library and makes the docs machine-readable and build-verified. No token was renamed or removed.

### Added — component library

- **35 framework-free CSS components** in `components/<name>/`. The first 25: Layout (container, stack, cluster, grid, section, surface, visually-hidden), Prose, Button, Link (+ skip link), Field (+ fieldset), Input (input/textarea/select), Choice (checkbox/radio), Switch, Card, Tag, Badge, Avatar, Quote, Code (+ kbd, code block, Prism/highlight.js mappings), Divider, Table, Stat, Alert, Progress (+ spinner), Tooltip, Dialog, Navbar, Breadcrumb, Tabs, Accordion.
- **One API convention:** `mp-` root class, BEM parts, options as `data-*` attributes with closed value sets, and **state from native attributes/ARIA** (`aria-invalid`, `aria-current`, `aria-selected`, `aria-pressed`, `aria-busy`, `disabled`, `[open]`) so visuals and assistive tech can't disagree. All components live in `@layer components`.
- **Tier 3 component tokens:** each component exposes `--mp-<name>-*` knobs that default to semantic tokens; variants only reassign knobs.
- `membrane.css` — one generated stylesheet with tokens + base + components. `components/membrane-components.css` — components only.
- `components/membrane.js` — behaviors (~5 KB gzipped): WAI-ARIA tabs (click, arrows, Home/End, RTL), menu keys and positioning, combobox filtering and keys, the toast API, tooltip Escape-dismiss (WCAG 1.4.13), and fallbacks for dialog invoker commands and `closedby="any"`. Tabs, Menu, Combobox and Toast need it; everything else works without it.
- `scripts/build-components.mjs` (`npm run build:components`) — **lints** every component (no raw colors, no unknown/deprecated tokens, no Tier 1 primitives, knobs must be `--mp-*`) and every README example (no classes, attributes or values the CSS doesn't implement; unique ids; labelled icon-only buttons; `alt` on images), then writes the bundles, the manifest, `llms.txt`, each README's API section and the showcase gallery.
- **Coverage lint:** every class and `data-*` value a component implements must be demonstrated in its README examples, so the showcase is guaranteed to render all of them (token scales and runtime state can opt out via an `exempt:` frontmatter line).
- `npm run build:system` runs both builds in order.
- **And ten more:** Combobox (WAI-ARIA list autocomplete, accent-insensitive filtering, live result count), Text (tone + reading measure, so pages need no inline styles), Chart (figure, legend, single/stacked bar list), Icon (Lucide-style line icons sized by `--size-icon-*`), Skeleton, Empty state, Toast (`MembranePalette.toast()` + `data-mp-toast`), Pagination, Steps (course progress) and Menu (native `popover`, anchor-positioned, WAI-ARIA menu keys).
- **Page patterns:** `examples/article.html` and `examples/dashboard.html` next to the starter; all `examples/*.html` are linted by the component build like README examples.

### Added — data visualization

- `--color-chart-1` … `--color-chart-6` (terracotta, teal, amber, burgundy, steel blue, green): a categorical palette **searched and validated** per mode — lightness band, chroma floor, adjacent color-blind separation (worst ΔE 11.5, OKLab ×100), normal-vision separation (≥ 16) and ≥ 3:1 on page and cards. Gate-checked on every build. Scatter-type charts are capped at 2 series (slots 1 and 3 collapse for deuteranopes when adjacent) — documented, not hidden.
- `DESIGN-SYSTEM.md` §7.4 rewritten as rules: fixed order, color follows the entity, one-hue magnitude, terracotta↔teal polarity, status kept separate, thin marks, one y-axis.

### Added — platforms & testing

- `tokens/membrane-tailwind.css` — a Tailwind v4 theme generated from the tokens. Tailwind namespaces that collide with the system's own names (`--radius-md`, `--text-sm`, `--shadow-sm`, `--ease-in`…) are reset so load order can never override the system; the system is exposed as `mp-` utilities and the default palette is removed, so off-brand classes don't compile. Verified against Tailwind 4.1.
- `tokens/tokens.resolved.json` — every token's resolved light/dark value (hex for colors) for charting libraries, native apps and tools.
- `npm test` — Playwright + axe-core: every page in both themes, phone-width overflow, and keyboard/focus/ARIA behavior of tabs, dialog, tooltip, menu, combobox, toast, skip link and forms. Runs as a second CI job. It found two real bugs on its first run (an unfocusable scrolling code block, two regions with the same name) — both fixed.
- `CONTRIBUTING.md` — sources vs generated files, the build loop, adding a token or component.
- `DESIGN-SYSTEM.md` §16 — interface writing rules, pt-BR localization (expansion, `Intl` formatting, `lang` on mixed-language phrases, RTL), and the page-pattern index.

### Added — for agents

- `components/manifest.json` — every component's classes, allowed attribute values, styled states, knobs, consumed tokens and HTML examples. Generated.
- `llms.txt` (repo root and site) and `llms-full.txt` (site) per [llmstxt.org](https://llmstxt.org), including the house rules for generating UI.
- `examples/starter.html` — a complete page built only from the library.
- `DESIGN-SYSTEM.md` §11.4 constraint block gained UI rules.

### Added — tokens

- Surfaces: `--color-bg-elevated` (lighter in dark mode), `--color-bg-inverse` / `--color-text-inverse`, `--color-bg-hover` / `--color-bg-active` (translucent state washes).
- `--color-border-input` — ≥3:1 boundary for form controls (WCAG 1.4.11).
- Hover fills: `--color-action-primary-hover`, `--color-action-secondary-hover`, `--color-error-hover` — oklab mixes toward `--color-text-primary`, so label contrast rises on hover in both modes.
- Register pairs: `--color-human-text` / `--color-human-bg`, `--color-digital-text` / `--color-digital-bg`.
- Status washes: `--color-success-bg`, `--color-warning-bg`, `--color-error-bg`, `--color-info-bg`, plus `--color-info-text`.
- `--size-control-sm/md/lg` (36/44/52px), `--measure` (65ch), `--ease-in-out` (§8.1 rule 3 had no token).
- Token types `mix` (oklab color-mix of two tokens, resolved exactly by the gate) and `tint` on semantic tokens.
- Descriptions on every semantic token (they feed the manifest and the spec table).

### Added — fonts, brand marks and types

- **Self-hosted fonts.** Fraunces, Instrument Sans and JetBrains Mono ship in `fonts/` as variable woff2 files (SIL OFL), latin and latin-ext subsets, declared with `unicode-range` and `font-display: swap`. `membrane.css` includes them, so pages drop the Google Fonts link and make no third-party requests (a test enforces it). `fonts/fonts.css` serves the split-file setup.
- **Metric-matched fallbacks:** `"Fraunces Fallback"`, `"Instrument Sans Fallback"` and `"JetBrains Mono Fallback"` are local Times New Roman, Arial and Courier New with `size-adjust` and ascent/descent overrides measured by `scripts/measure-fonts.py`, so the swap barely moves the layout. The `--font-*` stacks include them.
- **Brand marks** in `brand/`: the wordmark, compact wordmark and `dc` monogram (primary and reversed), plus light and dark app icons. They're set in Fraunces 700 with WONK=1, kerned with HarfBuzz and outlined to SVG paths (`scripts/render-brand-marks.py`). The showcase favicon and apple-touch icon use them, and a new Brand marks section offers each file for download. Spec §10.3 lists the files.
- **TypeScript types** in `components/membrane.d.ts`, generated from the manifest:
  - `MpAttrs<"button">` (each component's allowed options);
  - `MpClass`, `MpToken` (public tokens only), `MpKnob` and `MpStyle`;
  - `window.MembranePalette`.

  Boolean options are typed as presence-only, so a framework can't render `data-x="false"`. `npm run lint:types` proves invalid values fail to compile.

### Added — motion & user preferences

- `--transition-enter` (normal + ease-out), `--transition-exit` (fast + ease-in), `--transition-state` (fast + ease-in-out). Dialog, backdrop, menu, tooltip and toast now enter slowly and leave quickly, as §8.1 always specified. Toasts animate out: `membrane.js` sets a runtime `data-leaving` attribute and removes the element after the exit.
- `--duration-loop` (1600ms) for indefinite loaders, kept under reduced motion.
- **Reduced motion reduces instead of removing.** Spinner, indeterminate progress and skeleton pulse in place instead of freezing on a frame. Card lift, standalone-link nudge and button press offset are removed.
- Hover-only effects are gated on `@media (hover: hover)`, so a tap no longer leaves a button filled or a card lifted on touch screens.
- `prefers-contrast: more` also strengthens input borders and thickens the focus ring.
- Print: light scheme, no page background, navbar/skip link/toast region hidden, exact component colors, and `mp-prose` prints external link targets.
- Pages with a navbar get `scroll-padding-top`, so anchored headings aren't hidden under it.
- Showcase theme switch crossfades with a view transition (`--duration-slower`), skipped under reduced motion.
- `DESIGN-SYSTEM.md` §8 rewritten: composites, the enter/exit pattern, a per-component recipe table, loading thresholds, reduced-motion behavior, a page-transition recipe and other user preferences.
- `tests/motion.spec.mjs` covers full motion, reduced motion and touch emulation.

### Added — publishing

- A 1200×630 social preview rendered from the live tokens (`npm run render:social`), with `og:image` and a `summary_large_image` Twitter card.
- A 404 page, built only from library components; Cloudflare serves it for missing paths.
- `_headers`:
  - `nosniff`, referrer and permissions policies, and frame protection;
  - CORS on `llms.txt`, the manifest, the tokens and `membrane.css`, so agents and tools can fetch them cross-origin;
  - short cache lifetimes on unversioned files.
- **Cross-browser:** the Playwright suite runs in Chromium, Firefox and WebKit. **Visual regression:** every gallery example is compared, in both themes, with committed Chromium baselines.
- `npm run lint:html` (html-validate) on every built page, plus link-integrity tests: every same-origin URL and `#fragment` on the site resolves, and every relative link in the Markdown points at a file. Both are part of `npm test`.
- The sitemap lists the example pages.
- [`docs/RELEASING.md`](docs/RELEASING.md) — the release checklist: tag, pinned `@2` CDN URLs, jsDelivr purge, deploy and smoke test.

### Changed

- **Contrast gate: 20 → 81 pairs (162 checks).** Now covers hover fills, every `-text` on its `-bg` wash (composited over both the page and card surfaces), elevated/inverse surfaces, form-control boundaries and focus rings on every surface, and all code syntax colors. Translucent backgrounds are composited over the page before measuring.
- `DESIGN-SYSTEM.md` §6 replaced: the prose recipes are superseded by the library; §6 now documents conventions, catalog, brand rules and how to contribute a component. §2.3 (semantic colors) and §13.1 (contrast) tables are **generated** from the token source, so they can no longer drift. Added §13.4 (component accessibility); corrected the touch-target citation (2.5.5 is AAA; 2.5.8 AA is 24px).
- Showcase structure: foundations first (Palette → Typography → Rhythm), then Components, then Reference. The component gallery has a sticky index that tracks the current component, an "API at a glance" row generated from each component's CSS, and a "View HTML" disclosure with a copy button on every example. The type specimen shows the full scale with its tokens. The hero register map no longer breaks token names mid-word, and the hero stacks below 1200px.
- Showcase rebuilt on the library (navbar, buttons, inputs, tables, code blocks), with a generated component gallery, a composed specimen, and dark-mode previews that use real `data-theme` subtrees instead of hard-coded hex. Theme is applied before first paint and follows the OS until toggled. Skip link added; mobile horizontal overflow fixed.
- `@layer tokens, base, components;` order is declared at the top of every generated stylesheet.
- `tokens/base.css` now sets page defaults — `box-sizing: border-box`, `body` canvas/text/font/margin, text-size-adjust — all wrapped in `:where()` (zero specificity), so a page linking `membrane.css` needs no CSS of its own and any rule you write still wins. If you relied on the browser's 8px body margin with `base.css` loaded, set it back explicitly.
- The digital register no longer lists colors that don't exist: "Slate" was never a token (Charcoal is the dark anchor) and Steel Blue now exists only as data color `--color-chart-5`.
- CI runs both builds and fails if **any** generated file is stale (previously only the two token CSS files were checked).
- `package.json` `exports` now maps `.` to `membrane.css` and adds `./components`, `./components.js`, `./manifest.json`, `./tailwind`, `./tokens.resolved.json`, `./fonts.css` and `./types` (npm is still not a supported channel; no published consumers).
- `package.json` name changed from `@idcesares/design-system` (a scope/name that was never published and didn't match the repository) to `@idcesares/the-membrane-palette`. `package-lock.json` regenerated to match.
- Removed npm as a documented delivery path for now — the jsDelivr CDN link is the only supported integration path until npm distribution is set up.

### Fixed

- Field, Fieldset, Stat, Tabs and Alert content are grids; when a parent grid stretched them, the extra height was distributed across their rows (an input drifted away from its label in a two-column form). They now pin rows to the top (`align-content: start`).
- Narrow Navbar: the horizontally scrolling link row now fades at its trailing edge, so a clipped row reads as scrollable.
- Showcase section overlines rendered at lede size because `.section-heading p` also matched them.
- `--color-warning-text` `#8A6420` → `#7A571B`, `--color-error-text` `#B23A3A` → `#A53434` (dark `#E86060` → `#F07C78`), and dark-mode `--color-human-text` `#E08A6A`: found by running axe-core against the new showcase — on card surfaces the status/register washes composite darker (light) or lighter (dark) than on the page, which the gate didn't measure. The gate now checks every wash over cards too.
- Secondary buttons paint `--color-bg-primary` instead of `transparent`, so their teal label keeps its gated contrast on tinted surfaces such as alerts.
- `--code-comment` `#7D776E` → `#958F84`: was 3.7:1 on `--code-bg`, failing WCAG AA for text; now 5.2:1.
- Form inputs had only `--color-border-default` as their boundary (≈1.3:1 on cream, failing 1.4.11) — `.mp-input` and the choice controls use `--color-border-input`.
- The showcase input removed its focus outline and relied on a 15%-alpha glow; every component now keeps the 2px focus ring.
- Spec §6.5 tag recipe (`--color-action-primary` text on `--color-terracotta-10`) was never contrast-checked; tags now use gate-checked register pairs.
- The jsDelivr CDN URL in `README.md` dropped its `@2` version pin (no matching release tag exists).
- Spec §15 referenced `--color-tint-*` tokens that never existed.
- The former spec §8.5 claimed reduced motion disabled transform animations; nothing did. The base.css reduced-motion safety net now skips library classes (which handle reduced motion themselves) instead of freezing their loaders.
- The showcase's register map and neutral rail had `aria-label` on role-less `<div>`s, which screen readers ignore; they are now labelled groups.
- The starter page's "Writing" nav link pointed at a section that didn't exist.

### Deprecated

- `--text-sm`, `--text-base`, `--text-md`, `--text-lg`, `--text-xl` — compatibility aliases. Use `--text-small`, `--text-body`, `--text-h4`, `--text-h3`, `--text-h2`. They still work and will not be removed before v3.0.0.
- `.theme-dark` — the legacy dark-mode class. Use `data-theme="dark"` (which also offers `"light"` and works on any subtree). Still works; removal no earlier than v3.0.0.

### Migration guide

Nothing breaks. To adopt:

- Replace hand-built buttons/cards/inputs with the library: link `membrane.css` and follow each component's README. Pages that already link `tokens/design-tokens.css` + `tokens/base.css` can add `components/membrane-components.css`.
- If you styled form controls yourself, switch their border to `--color-border-input`.
- If you used `--color-terracotta-10` / `--color-teal-10` behind text, switch to `--color-human-bg` / `--color-digital-bg` with `--color-human-text` / `--color-digital-text`.
- Replace any `filter: brightness(…)` hover with the `-hover` tokens.

---

## [2.0.0] — 2026-07-05

### Architecture overhaul

**Single source of truth.** All token values now live exclusively in `tokens/membrane.tokens.json` (DTCG-flavored JSON). `tokens/design-tokens.css` and `tokens/base.css` are **generated files** — the build (`npm run build:tokens`) writes them. Never edit the CSS directly.

**Three-tier token architecture.**
- Tier 1 primitives (`--color-terracotta`, `--color-neutral-*`, etc.) are now immutable; they never change between light and dark mode.
- Tier 2 semantic tokens (`--color-action-primary`, `--color-text-tertiary`, etc.) carry their own `light-dark()` pairs and are what applications should consume.
- Tier 3 component recipes are documented in `DESIGN-SYSTEM.md §6`; not emitted as tokens.

**CSS modernization.**
- All colors emitted as **OKLCH** (round-trip-verified against sRGB source values). Hex values appear as inline comments for reference.
- Dark mode collapsed from ~70 lines of duplicated overrides to `light-dark()` on each semantic token. Manual toggle is now `[data-theme="dark"] { color-scheme: dark }` — three lines instead of a copied block.
- `:root { color-scheme: light dark }` declaration added — native controls, scrollbars, and `::selection` now respect the active mode.
- `@layer tokens` wraps all custom properties; `@layer base` wraps element rules in `base.css`. Any unlayered consumer CSS wins automatically.
- `prefers-contrast: more` and `forced-colors: active` media queries added.
- Side-effect rules (reduced motion, `::selection`, focus ring, typography composites) moved from `design-tokens.css` to the optional `tokens/base.css`.

**Derived tints.** The seven alpha-wash tokens (`--color-terracotta-10/20`, `--color-teal-08/10/12/20`, etc.) are now computed via `color-mix()` from the palette — mode-aware, no hand-tuned rgba literals.

**Automated contrast gate.** The build verifies 40 foreground/background pairs (both modes) against their WCAG minima before writing output. A failing pair aborts the build.

### Added

- `tokens/membrane.tokens.json` — DTCG-flavored source of truth.
- `tokens/base.css` — optional layer (reduced motion, selection, focus, typography composites).
- `scripts/build-tokens.mjs` — token compiler with OKLCH round-trip verification and contrast gate.
- `npm run build:tokens` script.
- `package.json` `exports` map and `files` list for npm distribution.
- New semantic tokens: `--color-action-primary`, `--color-action-secondary`, `--color-focus`, `--color-success-text`, `--color-warning-text`, `--color-error-text`, `--color-selection`.
- New size tokens: `--size-icon-sm/md/lg/xl`, `--size-touch-target`, `--size-nav`, `--size-nav-mobile`.
- New border-width tokens: `--border-width-thin/medium/thick` (previously literal px values in specs).
- New semantic elevation aliases: `--elevation-raised`, `--elevation-overlay`, `--elevation-modal`.
- New state token: `--state-disabled-opacity`, wired to a real disabled-button demo in the showcase (hover/active feedback in this system stays brightness()-filter-based per §6.1, so no separate hover/pressed opacity tokens were introduced).
- New blur token: `--blur-backdrop` (previously 12px in spec, 18px in showcase — now unified at 12px).
- New glow token: `--shadow-glow-teal` dark-mode variant (previously unmapped).
- New photo token: `--photo-dim-dark` (the `brightness(0.92)` factor from spec §12.2 rule 6).
- New accent color tints: `--color-amber-10`, `--color-burgundy-10`, `--color-sage-10`.
- Showcase: status semantics specimen (success/warning/error text + fill tokens side by side).
- `.github/workflows/ci.yml` — runs `npm run build:tokens` (OKLCH round-trip + 40-pair contrast gate) and `npm run build` on every push/PR, and fails if the committed generated CSS doesn't match a fresh build. Full pixel-diff visual regression was considered and intentionally scoped out: this project has no existing test framework, and screenshot-baseline maintenance is disproportionate for a token/CSS-only system without a component tree to snapshot.
- Token lifecycle & deprecation policy (`DESIGN-SYSTEM.md` §15) with a real mechanism behind it: mark a token `"$deprecated": "<reason>"` in `tokens/membrane.tokens.json` and the build emits an inline `/* @deprecated */` comment above its CSS declaration plus a console summary on every `npm run build:tokens` run (surfaced in CI logs too).
- Showcase "05 / Reference" section: a Do/Don't specimen (six concrete good/bad comparisons — semantic vs. primitive tokens, contrast-safe vs. unsafe status text, tokenized vs. literal touch targets); a full, searchable, generated token table (186 rows, vanilla-JS filter, live `var()` color swatches); and a generated contrast matrix (all 40 gated pairs with pass/fail badges). The table and matrix are rendered by `scripts/build-tokens.mjs` from the exact same registry and gate computation used to build the CSS — there is no hand-maintained copy to fall out of sync.

### Fixed

**Contrast failures (were silent bugs, now gate-checked on every build):**
- `--color-text-tertiary` was `#A39D93` (2.5:1 on cream) — now `#6E685F` light / `#938D83` dark (5.1:1 / 5.2:1).
- `--color-warning` amber (`#D49A3A`) was used as text color on cream (2.3:1) — introduce `--color-warning-text` (`#8A6420`, 5.0:1) for text; raw `--color-warning` is fills/badges only.
- `--color-success` sage was 3.7:1 on cream for normal text — introduce `--color-success-text` (`#3E6B52`, 5.7:1).
- `--color-error-text` added (`#B23A3A`, 5.5:1) — distinct from `--color-error` fill.
- Dark mode focus ring `--color-focus` now maps to `teal-light` (was raw `teal`, which is 3.1:1 on charcoal).
- Dark mode `--color-text-on-accent` on the lightened terracotta button was 3.3:1 — now maps to charcoal in dark mode (8.3:1).

**Spec ↔ showcase drift:**
- Nav height harmonized: `--size-nav` = 64px (spec was 64, showcase was 68).
- Backdrop blur harmonized: `--blur-backdrop` = 12px (spec was 12, showcase was 18).
- Shell margin now uses `--site-margin` instead of a hard-coded `calc(100% - 3rem)`.
- Button hover state uses `--color-bg-primary` instead of the literal inverse (secondary button dark-mode fix).
- `border-left` on featured cards uses `--border-width-thick` (3px) via token.
- All interactive references to `--color-terracotta` / `--color-teal` inside the showcase replaced with `--color-action-primary` / `--color-action-secondary`.
- `--gradient-membrane` endpoints now lighten in dark mode (spec §12.2 rule 3 was documented but not implemented).
- `--shadow-*` tokens now carry their own dark-mode values via `light-dark()` (were not overridden in dark mode).
- `--gradient-warmth` stop-color is now mode-aware via `light-dark()`.
- `DESIGN-SYSTEM.md` §6 component recipes (buttons, cards, nav, inputs, tags, blockquotes, code blocks) referenced Tier 1 primitives directly instead of the new Tier 2 semantic tokens — the exact defect the semantic tier exists to prevent. Rewritten to use `--color-action-primary/secondary`, `--color-focus`, `--elevation-*`, and `--border-width-*` throughout.
- `DESIGN-SYSTEM.md` §12.1's dark-mode mapping table and §5.3/§13.2 token tables still showed pre-fix literal values (old tertiary-text hex, old `--border-accent`/`--focus-ring` values) after the token layer had already moved on.
- §12.2 rule 2 described a "cards get a border instead of a shadow" dark-mode behavior that was never implemented and was redundant with the always-on card border in §6.2 — corrected to describe what's actually true.
- The showcase reimplemented `.type-display`/`.type-heading`/`.type-body`/`.type-code` locally instead of consuming the real `.type-display`/`.type-h2`/`.type-body`/`.type-code` composite classes shipped in `tokens/base.css` — removed the duplicate, wired the showcase to the real classes.
- The showcase's card/toggle/swatch shadows referenced raw `--shadow-sm`/`--shadow-md` directly instead of the semantic `--elevation-raised`/`--elevation-overlay` aliases introduced alongside them; wired where the component is genuinely card/overlay-shaped (large decorative panels and the code-block panel intentionally kept raw `--shadow-lg`, since "modal" doesn't describe them).
- `CLAUDE.md` and `AGENTS.md` (identical content) claimed "no build step" and named `design-tokens.css` as the single source of truth — both false as of this release. Updated to describe the actual build commands and the JSON-source/generated-CSS split; also fixed a transposed terracotta hex (`#BF5B33` → `#B35530`) that predated this release.

**Primitive mutation removed.** `[data-theme="dark"]` no longer redefines `--color-terracotta` or other primitives. Primitives are invariant; dark-mode behavior is entirely in semantic tokens.

**README CDN link fixed.** The Quick Start `<link>` example now uses jsDelivr instead of `raw.githubusercontent.com` (which serves `text/plain` and is rejected by browsers).

**Repository URL mismatch fixed.** `package.json`'s `repository.url`, the README's jsDelivr CDN link, git clone command, and file-structure diagram all pointed to `github.com/idcesares/idcesares-design-system` — a repository that does not exist. The actual remote is `github.com/idcesares/The-Membrane-Palette`; every reference now matches it. Caught by running `npm publish --dry-run` while verifying publish-readiness for this release.

### Changed (non-breaking)

- `package.json` name changed from `idcesares-design-system` to `@idcesares/design-system`.
- Type-scale description updated in spec: the scale is a variable ratio (≈1.20 at small steps, ≈1.375 at display), not a fixed Major Third.
- `README.md` restructured for two audiences: added a "For AI Agents" section (pointers to `CLAUDE.md`/`AGENTS.md`, `DESIGN-SYSTEM.md` §0/§11.4, `BRAND-VOICE.md`), a "Deployment & Publishing" section documenting the previously-undocumented Cloudflare Pages (`npm run deploy`) and `npm publish` paths, a "Contributing" section, and an anchor-linked nav row under the title.
- `CLAUDE.md` / `AGENTS.md` Commands section now lists `npm run preview` and `npm run deploy` (previously omitted) and documents the `files`/`exports` publish surface in `package.json`.
- `CHANGELOG.md` gained a standing `[Unreleased]` section per Keep a Changelog convention, so PRs have a documented place to add entries.

### Removed

- `DESIGN.md` — the hand-synced YAML mirror of the tokens. Since v2.0 had not shipped yet, it was removed outright rather than carried forward as a deprecated stub. The canonical machine-readable source is now `tokens/membrane.tokens.json`.
- References to `isaac-dcesares-brand-essence-ultimate.md` in `DESIGN-SYSTEM.md` and `BRAND-VOICE.md` — this file does not exist anywhere in the repository. Rather than guess at its location or leave an unverifiable pointer, the references were removed.
- `--state-hover-opacity` and `--state-pressed-opacity` — declared but never consumed anywhere; this system's hover/active feedback is brightness()-filter-based (§6.1), not opacity-overlay-based, so the tokens described an interaction model the system doesn't actually use. Only `--state-disabled-opacity` (which is wired to a real component) remains.

### Migration guide

**For consumers reading the CSS directly:** all tokens continue to work with the same `--` names. The only behavioral change is that `--color-text-tertiary`, `--shadow-*`, `--gradient-membrane`, and `--color-text-on-accent` now respond to dark mode automatically without a separate override block. If you had your own `[data-theme="dark"]` block that reassigned these, review for conflicts.

**For consumers using status colors as text:** replace `color: var(--color-warning)` / `color: var(--color-success)` with `--color-warning-text` / `--color-success-text` on normal-size body text.

**For anyone importing `design-tokens.css` and relying on the `* { transition-property: … !important }` reduced-motion rule:** that rule has moved to `tokens/base.css`. Import `base.css` to keep that behavior, or write your own.

---

## [1.1.0] — March 2026

- Added opacity scale tokens (`--opacity-subtle` through `--opacity-heavy`).
- Added ambient glow stop-colors (`--bg-glow-*`).
- Added overlay token (`--color-overlay-bg`).
- Fixed terracotta dark-mode contrast: `[data-theme="dark"]` now maps `--color-terracotta` to `--color-terracotta-light`.
- Improved dark mode: added `--shadow-glow-warm` dark variant.
- Added Cloudflare Pages deploy configuration.
- Added SEO meta tags and structured data to showcase.

## [1.0.0] — January 2026

Initial release. Token categories: color (palette, neutral, semantic, gradients, code), typography (font stacks, fluid scale, line-height, tracking, weight), spacing (4px base), layout (containers, site margin), border (radius, composites), shadow (warm-tinted), motion (durations, easing, transitions), z-index, focus, imagery.
