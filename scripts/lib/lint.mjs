/**
 * Shared Membrane lint rules. The component build and the generated-piece
 * checker use these same functions, so the two can never drift.
 * Every function is pure: it returns messages instead of failing.
 */

export const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
export const uniq = (arr) => [...new Set(arr)];

// CSS named colors are literals too; currentColor and transparent remain valid.
const namedColors = `aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet
deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon
lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy
oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen`.split(/\s+/);
export const namedColorPattern = new RegExp(`(?<![\\w-])(?:${namedColors.join("|")})(?![\\w-])`, "i");
export const rawColorPattern = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color|device-cmyk)\(/i;

/** Design-token registry (tier + deprecation) from the DTCG JSON source. */
export function tokenRegistry(tokenJson) {
  const tokens = new Map(); // cssName -> { path, tier, deprecated, description }
  (function walk(node, parts, prefix) {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$") || !child || typeof child !== "object") continue;
      const p = [...parts, key];
      if ("$value" in child) {
        if (node.$extensions?.cssComment) continue; // comment-only (breakpoints)
        const dotted = p.join(".");
        const tier = /^color\.(primitive|neutral|tint)\./.test(dotted) ? "primitive" : dotted.startsWith("color.semantic.") ? "semantic" : "scale";
        tokens.set(prefix + key, { path: dotted, tier, deprecated: child.$deprecated, description: child.$description });
      } else {
        walk(child, p, child.$extensions?.cssPrefix ?? prefix);
      }
    }
  })(tokenJson, [], null);
  return tokens;
}

/** Keep validation and generated API metadata on the same CSS syntax. */
export function scanCustomProperties(src) {
  const declarations = new Map();
  for (const match of src.matchAll(/(?:^|[{;])\s*(--[a-z0-9_-]+)\s*:\s*([^;{}]+)(?=[;}])/gi)) {
    if (!declarations.has(match[1])) declarations.set(match[1], match[2].replace(/\s+/g, " ").trim());
  }
  const references = uniq([...src.matchAll(/var\(\s*(--[a-z0-9_-]+)/gi)].map((match) => match[1]));
  return { declarations, references };
}

/** Shared color/token contract for library, composition and generated styles. */
export function lintTokenCss(css, where, { tokens, prefixes = ["--mp-"] }) {
  const errors = [];
  const fail = (msg) => errors.push(`${where}: ${msg}`);
  const src = stripComments(css);
  const { declarations, references: used } = scanCustomProperties(src);
  const declared = new Set(declarations.keys());
  const hex = src.match(/#[0-9a-f]{3,8}\b/gi);
  if (hex) fail(`raw hex color(s) ${uniq(hex).join(", ")} — use a semantic token`);
  const fn = src.match(/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color|device-cmyk)\(/gi);
  if (fn) fail(`raw color function(s) ${uniq(fn).join(", ")} — use a semantic token`);
  // Inspect declaration values, excluding quoted copy and custom-property names.
  const named = [...src.matchAll(/(?:^|[;{])\s*[\w-]+\s*:\s*([^;{}]+)(?=[;}])/g)]
    .map((match) => match[1].replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, ""))
    .find((value) => namedColorPattern.test(value));
  if (named) fail(`named color in "${named.trim()}" — use a semantic token`);
  const names = prefixes.map((prefix) => `${prefix}*`).join(" or ");
  for (const key of declared) {
    if (!prefixes.some((prefix) => key.startsWith(prefix))) {
      fail(`custom property ${key} must be named ${names} — design tokens are only defined in tokens/membrane.tokens.json`);
    }
  }
  for (const name of used) {
    if (declared.has(name)) continue;
    const token = tokens.get(name);
    if (!token) fail(`var(${name}) is neither a design token nor a ${names} knob declared in this file`);
    else if (token.tier === "primitive") fail(`var(${name}) is a Tier 1 primitive — consume a semantic token (--color-action-*, --color-*-text, --color-*-bg…)`);
    else if (token.deprecated) fail(`var(${name}) is deprecated: ${token.deprecated}`);
  }
  return errors;
}

/** Start tags, read quote-aware: a ">" inside a quoted value does not end the tag. */
export const tagPattern = () => /<([a-z][a-z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;

/** Attributes of one start tag: double-quoted, single-quoted, unquoted or bare. */
export function parseAttributes(attrStr) {
  return Object.fromEntries([...attrStr.matchAll(/([a-z][a-z0-9-:]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/gi)]
    .map((m) => [m[1].toLowerCase(), m[2] ?? m[3] ?? m[4] ?? ""]));
}

/**
 * Class and attribute registry for the markup lint.
 * components: [{ slug, classes: string[], dataAttrs: { name: Set(values) } }]
 */
export function markupRegistry(components) {
  return {
    allClasses: new Set(components.flatMap((c) => c.classes)),
    ownerOfClass: new Map(components.flatMap((c) => c.classes.map((k) => [k, c]))),
  };
}

/** Lint one HTML fragment or page against the component CSS. */
export function lintMarkup(html, ctx, ids, { registry, globalDataAttrs = new Set(["theme"]), idHint = "", onAttr } = {}) {
  const errors = [];
  const fail = (msg) => errors.push(`${ctx}: ${msg}`);
  const { allClasses, ownerOfClass } = registry;
  // Components present anywhere in the markup: the context for unclassed
  // elements such as <td data-align> inside an .mp-table.
  const tags = [...html.matchAll(tagPattern())].map(([, name, attrStr]) => [name, parseAttributes(attrStr)]);
  const present = uniq(tags.flatMap(([, attrs]) => (attrs.class || "").split(/\s+/)).map((k) => ownerOfClass.get(k)).filter(Boolean));
  for (const [name, attrs] of tags) {
    const cls = (attrs.class || "").split(/\s+/).filter(Boolean);

    for (const k of cls) if (k.startsWith("mp-") && !allClasses.has(k)) fail(`class "${k}" is not defined by any component`);

    const own = uniq(cls.map((k) => ownerOfClass.get(k)).filter(Boolean));
    const owners = own.length ? own : present;
    for (const [attr, value] of Object.entries(attrs)) {
      if (!attr.startsWith("data-")) continue;
      const key = attr.slice(5);
      if (globalDataAttrs.has(key) || key.startsWith("mp-")) continue; // data-mp-* = membrane.js behavior hooks
      if (owners.length === 0) { fail(`<${name} ${attr}> has no .mp-* root class that defines it`); continue; }
      const defs = owners.map((o) => o.dataAttrs[key]).filter(Boolean);
      if (defs.length === 0) { fail(`${attr} is not an attribute of ${owners.map((o) => o.slug).join(", ")}`); continue; }
      const allowed = new Set(defs.flatMap((s) => [...s]));
      if (allowed.size > 0 && !allowed.has(value)) fail(`${attr}="${value}" — allowed: ${[...allowed].join(", ")}`);
      if (onAttr) for (const o of owners) if (o.dataAttrs[key]) onAttr(o, key, value);
    }

    if ("data-icon-only" in attrs && !attrs["aria-label"]) fail("icon-only button needs aria-label");
    if (name === "img" && !("alt" in attrs)) fail("<img> needs alt");
    if (attrs.id) {
      if (ids.has(attrs.id)) fail(`id "${attrs.id}" already used in ${ids.get(attrs.id)}${idHint}`);
      else ids.set(attrs.id, ctx);
    }
  }
  return errors;
}
