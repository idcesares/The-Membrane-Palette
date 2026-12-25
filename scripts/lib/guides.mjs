import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { escapeHtml, markdown } from "./markdown.mjs";

// Keep source links usable in the checkout. The public site also offers HTML
// editions, while the Markdown originals remain available at the same URLs.
const guides = new Map([
  ["docs/README.md", "overview"],
  ["PROFILE.md", "profile"],
  ["VOICE.md", "voice"],
  ["BRAND-VOICE.md", "brand-voice"],
  ["DESIGN-SYSTEM.md", "design-system"],
  ["CONTRIBUTING.md", "contributing"],
  ["docs/VISION.md", "vision"],
  ["docs/composition/README.md", "composition"],
  ["docs/composition/creative-latitude.md", "creative-latitude"],
  ["docs/composition/living.md", "living"],
  ["docs/composition/art-direction.md", "art-direction"],
  ["docs/composition/rubric.md", "rubric"],
  ["docs/composition/generative.md", "generative"],
  ["docs/composition/roots.md", "roots"],
  ["docs/visual-language/README.md", "visual-language"],
  ["docs/patterns/README.md", "patterns"],
  ["docs/patterns/forms.md", "patterns-forms"],
  ["docs/patterns/states-and-recovery.md", "patterns-states-and-recovery"],
  ["docs/patterns/choosing-components.md", "patterns-choosing-components"],
  ["docs/patterns/adaptive-layouts.md", "patterns-adaptive-layouts"],
  ["docs/patterns/data-explanations.md", "patterns-data-explanations"],
  ["docs/patterns/ai-interactions.md", "patterns-ai-interactions"],
  ["docs/patterns/adoption.md", "patterns-adoption"],
  ["docs/accessibility/README.md", "accessibility"],
]);

// The guides are English documents that quote Portuguese (observed writing,
// bilingual examples, pt-BR bios). Mark each Portuguese paragraph, list item
// or table cell with lang="pt-BR" (WCAG 3.1.2) so screen readers switch
// pronunciation. Markdown escapes HTML, so the source cannot say it; a
// block counts as Portuguese when its function words clearly outnumber
// English ones.
const PT_WORDS = /(?<!\p{L})(?:não|é|são|uma|para|com|que|como|isso|essa|esse|também|mas|sobre|da|das|dos|na|em|pela|pelo|você|gente|ainda|muito|porque|quando|onde|foi|está|estão|ser|ter|seu|sua|nos|entre|depois|mais|lado|atua|trabalhando|pra|dá|bom|dia|aulas|alguém|ouvir|vale)(?!\p{L})/giu;
const EN_WORDS = /(?<!\p{L})(?:the|and|of|to|is|in|that|it|for|with|as|on|are|this|be|by|or|an)(?!\p{L})/giu;

export function isPortuguese(html) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\[redacted\]/g, " ");
  const pt = (text.match(PT_WORDS) || []).length;
  const en = (text.match(EN_WORDS) || []).length;
  return pt >= 2 && pt > en * 1.5;
}

const markPortuguese = (html) => html.replace(/<(p|li|td)>([\s\S]*?)<\/\1>/g, (block, tag, inner) =>
  isPortuguese(inner) ? `<${tag} lang="pt-BR">${inner}</${tag}>` : block);

function destination(file) {
  if (file === "showcase/index.html") return "index.html";
  return guides.has(file) ? `guides/${guides.get(file)}.html` : file;
}

function normalizeHash(hash) {
  if (!hash) return "";
  return /^#\d/.test(hash) ? `#section-${hash.slice(1)}` : hash;
}

export function linkGuides(html) {
  return html.replace(/href="(\.\.\/)?([^"#]+\.md)(#[^"]*)?"/g, (original, base, file, hash) =>
    guides.has(file) ? `href="${base || ""}${destination(file)}${normalizeHash(hash)}"` : original
  );
}

// Drop source-only markup (HTML comments, horizontal rules, and the GitHub-only
// <picture> previews the composition guide already links from its table).
// Fenced code is left untouched: a comment or `---` there is part of the sample.
export function prepareGuideSource(source) {
  return source.replace(/\r\n/g, "\n")
    .split(/(^```[^\n]*\n[\s\S]*?^```[^\n]*$)/m)
    .map((part, i) => i % 2 ? part : part
      .replace(/^<!--[\s\S]*?-->$/gm, "")
      .replace(/^---$/gm, "")
      .replace(/^### [^\n]+\n\n<picture>[\s\S]*?<\/picture>/gm, ""))
    .join("");
}

function renderGuide(source, file) {
  const link = (href) => {
    if (/^https?:/.test(href)) return href;
    if (href.startsWith("#")) return normalizeHash(href);
    const [relative, hash] = href.split("#");
    const target = path.posix.join(path.posix.dirname(file), relative);
    const suffix = hash ? (guides.has(target) ? normalizeHash("#" + hash) : "#" + hash) : "";
    return "../" + destination(target) + suffix;
  };
  const text = prepareGuideSource(source);
  const title = escapeHtml(text.split("\n")[0].replace(/^# /, ""));
  const seenIds = new Map();
  const seenRegions = new Map();
  const body = markPortuguese(markdown(text, { link }))
    .replace(/id="(\d+)-(\d+)(?=-|")/g, 'id="$1$2')
    .replace(/id="(?=\d)/g, 'id="section-')
    .replace(/<(h[1-6]) id="([^"]+)">/g, (_, tag, id) => {
      const count = (seenIds.get(id) || 0) + 1;
      seenIds.set(id, count);
      const unique = count === 1 ? id : `${id}-${count}`;
      return `<${tag} id="${unique}">`;
    })
    .replace(/role="region" aria-label="([^"]+)"/g, (_, label) => {
      const count = (seenRegions.get(label) || 0) + 1;
      seenRegions.set(label, count);
      const unique = count === 1 ? label : `${label} (${count})`;
      return `role="region" aria-label="${unique}"`;
    });
  const contents = [...body.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)]
    .map(([, id, label]) => `<a class="mp-link" href="#${id}">${label}</a>`).join("\n        ");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} · Membrane</title>
  <link rel="icon" href="../brand/idcesares-icon-monogram-light.svg" type="image/svg+xml">
  <script src="../assets/theme-preference.js"></script>
  <link rel="stylesheet" href="../membrane.css">
  <link rel="stylesheet" href="../examples/living.css">
  <style>
    .guide { display: grid; gap: var(--space-8); align-items: start; }
    .guide article { min-width: 0; }
    .guide nav { min-width: 0; font-size: var(--text-small); }
    .guide nav a { display: flex; align-items: center; min-height: var(--size-touch-target); }
    .guide summary { font-weight: var(--weight-semibold); cursor: pointer; padding-block: var(--space-3); }
    .guide summary:focus-visible { outline: var(--focus-ring); }
    header.mp-container, footer.mp-container { padding-block: var(--space-6); }
    header.mp-container { border-bottom: var(--border-default); margin-block-end: var(--space-8); }
    .guide-header nav {
      gap: 0 var(--space-5);
      font-size: var(--text-small);
    }
    .guide-header nav a:not([aria-current]) { color: var(--color-text-primary); text-decoration: none; }
    .guide-header nav a:focus-visible { outline: var(--focus-ring); }
    @media (hover: hover) {
      .guide-header nav a:hover { text-decoration: underline; }
    }
    .guide nav details > div { border-inline-start: var(--border-default); padding-inline-start: var(--space-4); }
    .guide nav summary { color: var(--color-text-secondary); }
    .guide nav a { text-decoration: none; }
    @media (hover: hover) {
      .guide nav a:hover { text-decoration: underline; }
    }
    @media (width < 48rem) {
      header.guide-header { gap: 0; padding-block: var(--space-3); margin-block-end: var(--space-3); }
      .guide-header nav { gap: 0 var(--space-4); }
      .guide { gap: var(--space-4); }
      .guide nav summary { min-height: var(--size-touch-target); }
    }
    .guide .arc-sequence {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--space-2);
      margin-block: var(--space-6);
      margin-inline: 0;
    }
    .guide .arc-sequence img { width: 100%; height: auto; min-width: 0; margin: 0; border: var(--border-default); }
    .guide .arc-sequence figcaption { grid-column: 1 / -1; font-size: var(--text-small); color: var(--color-text-secondary); }
    .guide-header nav a[aria-current] { color: var(--color-human-text); font-weight: var(--weight-semibold); }
    .guide-header nav a { min-height: var(--size-touch-target); display: inline-flex; align-items: center; }
    .guide .mp-table-wrap { margin-block-end: var(--space-6); }
    .guide .mp-table { margin: 0; }
    .guide td { min-width: 10rem; vertical-align: top; }
    .guide article :target { scroll-margin-block-start: var(--space-6); }
    .guide td:first-child { min-width: 7rem; }
    @media (width >= 64rem) {
      .guide { grid-template-columns: minmax(0, 1fr) 3fr; }
      .guide nav { position: sticky; top: var(--space-6); max-height: 90vh; overflow: auto; padding: var(--space-2); }
    }
  </style>
</head>
<body>
  <a class="mp-skip-link" href="#main">Skip to content</a>
  <header class="mp-container mp-cluster guide-header" data-size="lg" data-justify="between">
    <a class="mp-navbar__brand" href="../index.html">Membrane</a>
    <nav class="mp-cluster" aria-label="Guides and tools">
      <a class="mp-link" href="overview.html"${file === "docs/README.md" ? ' aria-current="page"' : ""}>Overview</a>
      <a class="mp-link" href="voice.html"${file === "VOICE.md" ? ' aria-current="page"' : ""}>Voice</a>
      <a class="mp-link" href="composition.html"${file === "docs/composition/README.md" ? ' aria-current="page"' : ""}>Composition</a>
      <a class="mp-link" href="art-direction.html"${file === "docs/composition/art-direction.md" ? ' aria-current="page"' : ""}>Art direction</a>
      <a class="mp-link" href="living.html"${file === "docs/composition/living.md" ? ' aria-current="page"' : ""}>Motion</a>
      <a class="mp-link" href="../reference/index.html">Components</a>
      <a class="mp-link" href="../index.html#install">Install</a>
    </nav>
  </header>
  <main class="guide mp-container" data-size="lg">
    ${contents ? `<nav aria-label="On this page">
      <details open>
        <summary>On this page</summary>
        <div class="mp-stack" data-gap="1">
        ${contents}
        </div>
      </details>
      <script>if (matchMedia("(width < 64rem)").matches) document.querySelector("details").open = false;</script>
    </nav>` : '<a class="mp-link" href="overview.html">Browse the guides</a>'}
    <article id="main" class="mp-prose" tabindex="-1">
${file === "docs/README.md" ? body.replace("</p>", `</p>
<figure class="arc-sequence">
  <img width="1080" height="1350" src="../brand/art-direction/begin.png" alt="An open arc above a question in Portuguese. What do you see?">
  <img width="1080" height="1350" src="../brand/art-direction/sun.png" alt="The arc becomes a setting sun over teal waves.">
  <img width="1080" height="1350" src="../brand/art-direction/rain.png" alt="In the rain, the same arc becomes an umbrella.">
  <figcaption>One line, two forecasts. Compare the <a href="../examples/art-direction.html#carrossel" hreflang="pt-BR">carousel</a> with the <a href="../index.html#films">14-second film</a>.</figcaption>
</figure>`) : body}
    </article>
  </main>
  <footer class="mp-container mp-cluster" data-size="lg" data-justify="between">
    <a class="mp-link" href="../index.html">Back to Membrane</a>
    <a class="mp-link" href="../${file}">Read the Markdown source</a>
    <a class="mp-link" href="#main">Back to the text</a>
  </footer>
</body>
</html>
`;
}

export async function buildGuides(root, dist) {
  await mkdir(path.join(dist, "guides"), { recursive: true });
  const pages = [];
  for (const file of guides.keys()) {
    const source = await readFile(path.join(root, file), "utf8");
    const page = destination(file);
    await writeFile(path.join(dist, page), renderGuide(source, file));
    pages.push(page);
  }
  return pages;
}
