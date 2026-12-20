/**
 * Component reference pages.
 *
 * Reads components/manifest.json (written by build-components.mjs), each
 * component README and tokens/tokens.resolved.json, and writes:
 *   reference/index.html        every component, by category
 *   reference/<slug>.html       one page per component: live examples with
 *                               their HTML, the README guidance, classes,
 *                               attributes, states, component tokens with
 *                               resolved light/dark values, the contrast
 *                               pairs the build verified, and source links
 *
 * GENERATED, committed, never hand-edited. Run via `npm run build:components`.
 * The pages link one level up (../membrane.css) so they work from the repo;
 * the site build copies them to dist/reference/ unchanged.
 */

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { escapeHtml, inline, markdown } from "./lib/markdown.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (...p) => path.join(root, ...p);
const OUT = rel("reference");
const REPO = "https://github.com/idcesares/The-Membrane-Palette";
const DOCS_BASE = `${REPO}/blob/master/`;

const manifest = JSON.parse(await readFile(rel("components", "manifest.json"), "utf8"));
const resolved = JSON.parse(await readFile(rel("tokens", "tokens.resolved.json"), "utf8")).modes;
const components = manifest.components;
const bySlug = new Map(components.map((c) => [c.slug, c]));
const categories = [...new Set(components.map((c) => c.category))];

const code = (s) => `<code>${escapeHtml(s)}</code>`;

// The reference shares the showcase header: the same inlined dc monogram,
// Isaac's name as the way home and the same dark mode switch. The mark is
// read from the showcase so the two can't drift apart.
const showcase = await readFile(rel("showcase", "index.html"), "utf8");
const monogram = showcase.match(/<a [^>]*class="mp-navbar__brand"[^>]*>\s*(<svg[\s\S]*?<\/svg>)/)?.[1];
if (!monogram) throw new Error("build-reference: the showcase navbar no longer holds an inlined <svg> monogram");

/** README links: sibling components → their reference page; other repo files → GitHub. */
function linkFor(slug) {
  return (href) => {
    if (/^(https?:|mailto:)/.test(href)) return href;
    if (href.startsWith("#")) return null; // README-internal anchors don't survive the split
    const sibling = href.match(/^\.\.\/([a-z-]+)\/README\.md(#.*)?$/);
    if (sibling && bySlug.has(sibling[1])) return `${sibling[1]}.html`;
    return DOCS_BASE + path.posix.normalize(`components/${slug}/${href}`);
  };
}

/** Follow a knob's default through other knobs to a design token, if it is a single var(). */
function resolveKnob(c, value, seen = new Set()) {
  const ref = value.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/);
  if (!ref || seen.has(ref[1])) return null;
  seen.add(ref[1]);
  if (ref[1].startsWith("--mp-")) {
    const next = c.componentTokens[ref[1]];
    return next === undefined ? null : resolveKnob(c, next, seen);
  }
  const light = resolved.light[ref[1]];
  const dark = resolved.dark[ref[1]];
  return light === undefined ? null : { token: ref[1], light, dark };
}

/** README prose: the intro and every ## section except Examples and API. */
function guidance(c, md) {
  const body = md.replace(/^---\n[\s\S]*?\n---\n/, "").replace(/^# .*\n/m, "");
  const parts = body.split(/^(?=## )/m);
  const kept = parts.filter((part) => !/^## (Examples|API)\b/.test(part));
  return markdown(kept.join("\n"), { link: linkFor(c.slug), headingOffset: 1, idPrefix: "guide-" });
}

function table(caption, head, rows) {
  const id = `table-${caption.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return `<div class="mp-table-wrap" tabindex="0" role="region" aria-labelledby="${id}">
  <table class="mp-table">
    <caption id="${id}">${escapeHtml(caption)}</caption>
    <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
    <tbody>
${rows.map((r) => `      <tr>${r.map((cell, i) => (i === 0 ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`)).join("")}</tr>`).join("\n")}
    </tbody>
  </table>
</div>`;
}

function page({ title, description, breadcrumb, body }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#FAF6EE" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#1A1B1F" media="(prefers-color-scheme: dark)">
  <link rel="icon" href="../brand/idcesares-icon-monogram-light.svg" type="image/svg+xml">
  <script src="../showcase/assets/theme-preference.js"></script>
  <link rel="stylesheet" href="../membrane.css">
  <script src="../components/membrane.js" defer></script>
  <script src="../showcase/assets/theme-toggle.js" defer></script>
  <style>
    .reference-brand__name { font-family: var(--font-sans); font-size: var(--text-small); font-weight: var(--weight-semibold); letter-spacing: 0; }
    .theme-toggle__dot { inline-size: 0.72rem; block-size: 0.72rem; border-radius: var(--radius-full); background: var(--gradient-membrane); box-shadow: var(--shadow-glow-warm); }
  </style>
</head>
<!-- GENERATED by scripts/build-reference.mjs from components/manifest.json and the component READMEs. Do not edit. -->
<body>
  <a class="mp-skip-link" href="#main">Skip to content</a>

  <header class="mp-navbar">
    <div class="mp-navbar__inner">
      <a class="mp-navbar__brand" href="../showcase/index.html">
        ${monogram.trim()}
        <span class="reference-brand__name">Isaac D’Césares</span><span class="mp-visually-hidden"> · Membrane home</span>
      </a>
      <nav class="mp-navbar__nav" aria-label="Site">
        <ul class="mp-navbar__links">
          <li><a class="mp-navbar__link" href="../showcase/index.html#components">Gallery</a></li>
          <li><a class="mp-navbar__link" href="index.html"${breadcrumb.length === 1 ? ' aria-current="page"' : ""}>Components</a></li>
          <li><a class="mp-navbar__link" href="../showcase/index.html#install">Install</a></li>
          <li><a class="mp-navbar__link" href="../llms.txt">llms.txt</a></li>
        </ul>
      </nav>
      <div class="mp-navbar__actions">
        <button class="mp-button theme-toggle" type="button" data-variant="ghost" data-size="sm" aria-pressed="false">
          <span class="theme-toggle__dot" aria-hidden="true"></span>
          Dark mode
        </button>
      </div>
    </div>
  </header>

  <main id="main">
    <div class="mp-section" data-size="sm">
      <div class="mp-container" data-size="lg">
        <div class="mp-stack" data-gap="8" id="components">
          <nav class="mp-breadcrumb" aria-label="Reference breadcrumb">
            <ol class="mp-breadcrumb__list">
${breadcrumb.map(([label, href], i) => `              <li class="mp-breadcrumb__item"><a class="mp-breadcrumb__link" href="${href}"${i === breadcrumb.length - 1 ? ' aria-current="page"' : ""}>${escapeHtml(label)}</a></li>`).join("\n")}
            </ol>
          </nav>
${body}
        </div>
      </div>
    </div>
  </main>
</body>
</html>
`;
}

function componentPage(c, md, prev, next) {
  const statusTone = { stable: "success", beta: "info", deprecated: "warning" }[c.status];
  const examples = c.examples
    .map(
      (ex, i) => `<div class="mp-stack" data-gap="3">
  <h3 class="type-h4" id="example-${i + 1}">${escapeHtml(ex.title)}</h3>
  <div class="mp-card" data-variant="flat">
${ex.html}
  </div>
  <details>
    <summary class="mp-text" data-tone="muted">HTML for “${escapeHtml(ex.title)}”</summary>
    <figure class="mp-code-block" data-theme="dark">
      <pre tabindex="0"><code>${escapeHtml(ex.html)}</code></pre>
    </figure>
  </details>
</div>`
    )
    .join("\n");

  const classRows = [
    ...c.classes.roots.map((k) => [code("." + k), "root"]),
    ...c.classes.parts.map((k) => [code("." + k), `part of ${code("." + k.split("__")[0])}`]),
  ];
  const attrRows = Object.entries(c.attributes).map(([name, values]) => [
    code(name),
    Array.isArray(values) ? values.map(code).join(" · ") : "boolean — presence enables it",
  ]);
  const knobRows = Object.entries(c.componentTokens).map(([name, value]) => {
    const r = resolveKnob(c, value);
    return [code(name), code(value), r ? `${code(r.light)}${r.dark !== r.light ? ` · ${code(r.dark)}` : ""}` : "—"];
  });
  const contrastRows = c.contrast.map((p) => [
    escapeHtml(p.use),
    `${code(p.foreground)} on ${code(p.background)}`,
    `${p.light.ratio.toFixed(2)}`,
    `${p.dark.ratio.toFixed(2)}`,
    `${p.minimum.toFixed(1)}`,
  ]);

  const sections = [
    `<section class="mp-stack" data-gap="6" aria-labelledby="examples">
  <h2 class="type-h2" id="examples">Examples</h2>
${examples}
</section>`,
    `<section class="mp-stack" data-gap="4" aria-labelledby="guidance">
  <h2 class="type-h2" id="guidance">Guidance</h2>
  <div class="mp-prose">
${guidance(c, md)}
  </div>
</section>`,
    `<section class="mp-stack" data-gap="6" aria-labelledby="api">
  <h2 class="type-h2" id="api">API</h2>
  ${table(`${c.name} classes`, ["Class", "Kind"], classRows)}
  ${attrRows.length ? table(`${c.name} attributes`, ["Attribute", "Values"], attrRows) : ""}
  ${c.states.length ? `<p class="mp-text"><strong>States styled:</strong> ${c.states.map(code).join(" ")}. Set the native attribute or ARIA state; there are no state classes.</p>` : ""}
  ${knobRows.length ? table(`${c.name} component tokens`, ["Token", "Default", "Light · dark"], knobRows) : `<p class="mp-text" data-tone="muted">No component tokens: ${escapeHtml(c.name)} reads the semantic tokens directly.</p>`}
  <p class="mp-text"><strong>Design tokens consumed:</strong> ${c.tokensUsed.map(code).join(" ")}</p>
</section>`,
    contrastRows.length
      ? `<section class="mp-stack" data-gap="4" aria-labelledby="contrast">
  <h2 class="type-h2" id="contrast">Verified contrast</h2>
  <p class="mp-text" data-measure>The build measures each pair for the defaults and for every tone, variant and state that reassigns a token, over page and card surfaces. The ratios below are the worst case in each mode; a pair below its minimum stops the build.</p>
  ${table(`${c.name} contrast pairs`, ["Use", "Pair", "Light", "Dark", "Minimum"], contrastRows)}
</section>`
      : "",
    `<section class="mp-stack" data-gap="4" aria-labelledby="source">
  <h2 class="type-h2" id="source">Source</h2>
  <div class="mp-cluster" data-gap="4">
    <a class="mp-link" data-variant="standalone" href="${DOCS_BASE}${c.docs}">README on GitHub</a>
    <a class="mp-link" data-variant="standalone" href="${DOCS_BASE}${c.css}">CSS on GitHub</a>
    <a class="mp-link" data-variant="standalone" href="../components/manifest.json">Manifest (JSON)</a>
  </div>
</section>`,
    `<nav class="mp-pagination" aria-label="Component pages">
  <ul class="mp-pagination__list">
    ${prev ? `<li class="mp-pagination__item"><a class="mp-pagination__link" href="${prev.slug}.html" rel="prev">← ${escapeHtml(prev.name)}</a></li>` : ""}
    ${next ? `<li class="mp-pagination__item"><a class="mp-pagination__link" href="${next.slug}.html" rel="next">${escapeHtml(next.name)} →</a></li>` : ""}
  </ul>
</nav>`,
  ];

  return page({
    title: `${c.name} · Component reference · The Membrane Palette`,
    description: c.summary,
    breadcrumb: [["Components", "index.html"], [c.name, `${c.slug}.html`]],
    body: `<header class="mp-stack" data-gap="3">
  <div class="mp-cluster" data-gap="2"><span class="mp-badge">${escapeHtml(c.category)}</span><span class="mp-badge" data-tone="${statusTone}">${escapeHtml(c.status)}</span></div>
  <h1 class="type-h1">${escapeHtml(c.name)}</h1>
  <p class="mp-text type-body-lg" data-tone="muted" data-measure>${inline(c.summary)}</p>
  <nav class="mp-cluster" data-gap="4" aria-label="On this page">
    <a class="mp-link" href="#examples">Examples</a>
    <a class="mp-link" href="#guidance">Guidance</a>
    <a class="mp-link" href="#api">API</a>
    ${contrastRows.length ? '<a class="mp-link" href="#contrast">Verified contrast</a>' : ""}
  </nav>
</header>
${sections.filter(Boolean).join("\n")}`,
  });
}

function indexPage() {
  const groups = categories
    .map((cat) => {
      const items = components.filter((c) => c.category === cat);
      return `<section class="mp-stack" data-gap="4" aria-labelledby="cat-${cat.toLowerCase()}">
  <h2 class="type-h2" id="cat-${cat.toLowerCase()}">${escapeHtml(cat)}</h2>
  <div class="mp-grid" data-min="sm">
${items
  .map(
    (c) => `    <article class="mp-card">
      ${c.status !== "stable" ? `<p class="mp-card__overline">${escapeHtml(c.status)}</p>` : ""}
      <h3 class="mp-card__title"><a class="mp-card__link" href="../reference/${c.slug}.html">${escapeHtml(c.name)}</a></h3>
      <p class="mp-card__body">${inline(c.summary)}</p>
    </article>`
  )
  .join("\n")}
  </div>
</section>`;
    })
    .join("\n");
  return page({
    title: "Component reference · The Membrane Palette",
    description: `All ${components.length} Membrane Palette components: live examples, guidance, API, component tokens and verified contrast.`,
    breadcrumb: [["Components", "index.html"]],
    body: `<header class="mp-stack" data-gap="3">
  <h1 class="type-h1">Component reference</h1>
  <p class="mp-text type-body-lg" data-tone="muted" data-measure>Choose one of ${components.length} components to try it, copy its HTML and check its API, theme values and contrast.</p>
  <nav class="mp-cluster" aria-label="Component categories">
    ${categories.map((cat) => `<a class="mp-link" href="#cat-${cat.toLowerCase()}">${escapeHtml(cat)}</a>`).join("\n    ")}
  </nav>
  <div class="mp-cluster">
    <a class="mp-link" href="../showcase/index.html#install">Install the library</a>
    <a class="mp-link" href="../docs/README.md">System overview</a>
    <a class="mp-link" href="../docs/composition/README.md">Composition guide</a>
    <a class="mp-link" href="../components/manifest.json">Component manifest</a>
  </div>
</header>
${groups}`,
  });
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await writeFile(path.join(OUT, "index.html"), indexPage());
for (const [i, c] of components.entries()) {
  const md = (await readFile(rel(c.docs), "utf8")).replace(/\r\n/g, "\n");
  await writeFile(path.join(OUT, `${c.slug}.html`), componentPage(c, md, components[i - 1], components[i + 1]));
}
const written = (await readdir(OUT)).length;
// Example ids reuse the showcase's #components placeholder target; the page
// wrapper carries that id. Trailing whitespace from empty template slots goes,
// except inside <pre>, where example HTML must stay verbatim.
for (const file of await readdir(OUT)) {
  const target = path.join(OUT, file);
  const html = await readFile(target, "utf8");
  await writeFile(target, html.split(/(<pre[\s\S]*?<\/pre>)/).map((part, i) => (i % 2 ? part : part.replace(/[ \t]+$/gm, ""))).join(""));
}
console.log(`✓ Wrote reference/ (${written} pages: index + ${components.length} components)`);
