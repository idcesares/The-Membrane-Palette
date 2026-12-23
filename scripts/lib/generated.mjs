/**
 * Checks a generated Membrane piece: one self-contained HTML document an
 * agent produced on demand (docs/composition/generative.md). The rules are
 * the repository's own (scripts/lib/lint.mjs, scripts/lib/verbal.mjs), read
 * from the committed manifest and token source, plus the sandbox contract:
 * the idea and language are declared, only Membrane is loaded, nothing is
 * transmitted.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { lintMarkup, lintTokenCss, markupRegistry, parseAttributes, tagPattern, tokenRegistry } from "./lint.mjs";
import { sampleSafety } from "./verbal.mjs";

const GUIDE = "docs/composition/generative.md";
const PREFIXES = ["--mp-", "--piece-"];
const PAINT = new Set(["fill", "stroke", "stop-color", "flood-color", "lighting-color", "color"]);
const PAINT_KEYWORDS = /^(?:none|currentcolor|transparent|inherit|context-fill|context-stroke|url\(\s*["']?#[^)]*\))$/i;
const LOADERS = new Set(["link", "script", "img", "source", "iframe", "video", "audio", "track", "embed", "object", "image", "use", "feimage", "input"]);
const JS_TYPES = /^(?:|text\/javascript|application\/javascript|module)$/i;
// Static module specifiers and workers load code just like <script src>.
const SCRIPT_LOADS = [
  /(?:^|[;\s{}])import\s*(?:[\w$*{}\s,]+\s*from\s*)?["'`]([^"'`]+)["'`]/g,
  /(?:^|[;\s{}])export\s*[\w$*{}\s,]*\s*from\s*["'`]([^"'`]+)["'`]/g,
  /\bnew\s+(?:Shared)?Worker\s*\(\s*["'`]([^"'`]+)["'`]/g,
  /\bimportScripts\s*\(\s*["'`]([^"'`]+)["'`]/g,
];
const TRANSMIT = /\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b|\bEventSource\b|\bsendBeacon\b|\bimport\s*\(|\bwindow\.open\s*\(|\bpostMessage\s*\(/;

/** Rules from the committed manifest and token source; no build needed. */
export async function loadRules(root) {
  const manifest = JSON.parse(await readFile(path.join(root, "components", "manifest.json"), "utf8"));
  const tokens = tokenRegistry(JSON.parse(await readFile(path.join(root, "tokens", "membrane.tokens.json"), "utf8")));
  const components = manifest.components.map((c) => ({
    slug: c.slug,
    classes: [...c.classes.roots, ...c.classes.parts],
    dataAttrs: Object.fromEntries(Object.entries(c.attributes).map(([name, values]) => [name.replace(/^data-/, ""), new Set(Array.isArray(values) ? values : [])])),
  }));
  const { version } = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
  // Pieces are checked against this manifest, so they must load this version.
  // The repository was renamed from The-Membrane-Palette; jsDelivr serves the
  // same files under both names, so pieces written before the rename still pass.
  const cdn = [
    `https://cdn.jsdelivr.net/gh/idcesares/The-Membrane@${version}/`,
    `https://cdn.jsdelivr.net/gh/idcesares/The-Membrane-Palette@${version}/`,
  ];
  return { tokens, registry: markupRegistry(components), cdn };
}

/** A URL a piece may load: Membrane at this version on the CDN, a local file, data: or a fragment. */
const loadable = (url, cdn) => {
  const u = url.trim();
  if (u === "" || u.startsWith("#") || /^data:/i.test(u)) return true;
  if ([].concat(cdn).some((prefix) => u.startsWith(prefix))) return true;
  return !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//");
};
const srcsetUrls = (value) => value.split(",").map((candidate) => candidate.trim().split(/\s+/)[0]).filter(Boolean);

const cssUrls = (css) => [
  ...[...css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)].map((m) => m[1] ?? m[2] ?? m[3] ?? ""),
  ...[...css.matchAll(/@import\s+(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]),
];

/** Every problem in one generated piece, as "file: message" lines. */
export function checkGenerated(html, file, { tokens, registry, cdn }) {
  const errors = [];
  const fail = (msg) => errors.push(`${file}: ${msg}`);
  const source = html.replace(/\r\n/g, "\n");
  // Only JavaScript bodies run; a JSON or template block is data.
  const scripts = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((m) => JS_TYPES.test((parseAttributes(m[1]).type ?? "").trim())).map((m) => m[2]);
  const styles = [...source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]);
  // Markup is read with script and style bodies and comments removed.
  const markup = source
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, "$1$2")
    .replace(/(<style\b[^>]*>)[\s\S]*?(<\/style>)/gi, "$1$2");

  // The idea comes first, and the page says which language it speaks.
  const tags = [...markup.matchAll(tagPattern())].map(([, name, attrStr]) => [name.toLowerCase(), parseAttributes(attrStr)]);
  if (!tags.some(([tag, attrs]) => tag === "html" && attrs.lang?.trim())) fail(`<html> needs a lang attribute (${GUIDE})`);
  const idea = tags.find(([tag, attrs]) => tag === "meta" && attrs.name === "membrane-idea")?.[1];
  if (!idea || !idea.content?.trim()) fail(`declare the idea in <meta name="membrane-idea" content="…"> before anything else (${GUIDE})`);

  errors.push(...lintMarkup(markup, file, new Map(), { registry }));

  styles.forEach((css, i) => {
    errors.push(...lintTokenCss(css, `${file} <style> #${i + 1}`, { tokens, prefixes: PREFIXES }));
    for (const url of cssUrls(css)) if (!loadable(url, cdn)) fail(`network: <style> #${i + 1} loads ${url} — a generated piece loads only Membrane (${GUIDE})`);
  });

  for (const [tag, attrs] of tags) {
    if (tag === "base") fail(`<base> redirects every relative URL — a generated piece does not use it (${GUIDE})`);
    if (tag === "meta" && /refresh/i.test(attrs["http-equiv"] ?? "")) fail(`<meta http-equiv="refresh"> navigates away — a generated piece does not use it (${GUIDE})`);
    if ("style" in attrs) {
      errors.push(...lintTokenCss(`x{${attrs.style}}`, `${file} style="" on <${tag}>`, { tokens, prefixes: PREFIXES }));
      for (const url of cssUrls(attrs.style)) if (!loadable(url, cdn)) fail(`network: style="" on <${tag}> loads ${url} — a generated piece loads only Membrane (${GUIDE})`);
    }
    for (const [attr, value] of Object.entries(attrs)) {
      if (PAINT.has(attr) && !PAINT_KEYWORDS.test(value.trim())) {
        // The same contract as CSS: semantic tokens or --piece-* knobs, never a literal.
        errors.push(...lintTokenCss(`x{${attr}:${value}}`, `${file} ${attr}="${value}" on <${tag}> (paint with var(--color-…) or currentColor)`, { tokens, prefixes: PREFIXES }));
      }
      if (/^\s*javascript:/i.test(value) && /href|src|action/.test(attr)) fail(`${attr}="${value}" on <${tag}> — javascript: URLs are not allowed (${GUIDE})`);
      if ((attr === "ping" || attr === "formaction") && value.trim() && !value.trim().startsWith("#")) fail(`transmit: ${attr} on <${tag}> sends data — a generated piece transmits nothing (${GUIDE})`);
      if (/^on/.test(attr) && TRANSMIT.test(value)) fail(`transmit: ${attr} on <${tag}> sends data — a generated piece transmits nothing (${GUIDE})`);
    }
    if (LOADERS.has(tag)) {
      for (const attr of ["src", "href", "xlink:href", "data", "poster"]) {
        if (attr in attrs && !loadable(attrs[attr], cdn)) fail(`network: <${tag} ${attr}="${attrs[attr]}"> — a generated piece loads only Membrane (${GUIDE})`);
      }
    }
    for (const attr of ["srcset", "imagesrcset"]) {
      for (const url of srcsetUrls(attrs[attr] ?? "")) if (!loadable(url, cdn)) fail(`network: <${tag} ${attr}> loads ${url} — a generated piece loads only Membrane (${GUIDE})`);
    }
    if (tag === "form" && attrs.action && !attrs.action.startsWith("#")) fail(`transmit: <form action="${attrs.action}"> — a generated piece transmits nothing (${GUIDE})`);
  }

  scripts.forEach((js, i) => {
    for (const pattern of SCRIPT_LOADS) {
      for (const [, url] of js.matchAll(pattern)) if (!loadable(url, cdn)) fail(`network: inline <script> #${i + 1} loads ${url} — a generated piece loads only Membrane (${GUIDE})`);
    }
    if (TRANSMIT.test(js)) fail(`transmit: inline <script> #${i + 1} calls ${js.match(TRANSMIT)[0]} — a generated piece transmits nothing (${GUIDE})`);
  });

  errors.push(...sampleSafety(source, file));
  return errors;
}
