import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkGenerated, loadRules } from "../lib/generated.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rules = await loadRules(root);

const CSS = "https://cdn.jsdelivr.net/gh/idcesares/The-Membrane-Palette@3.0.0/membrane.css";
const piece = ({ lang = ' lang="en"', idea = '<meta name="membrane-idea" content="A route drawn twice keeps different details.">', head = "", body = "" } = {}) => `<!DOCTYPE html>
<html${lang}>
<head>
  <meta charset="UTF-8">
  ${idea}
  <title>Two routes</title>
  <link rel="stylesheet" href="${CSS}">
  ${head}
</head>
<body>
  <main class="mp-container">
    <button class="mp-button" data-variant="secondary" type="button">Compare</button>
    <svg viewBox="0 0 10 10" role="img" aria-label="Route"><path d="M0 0L10 10" fill="none" stroke="var(--color-digital-text)"/></svg>
    ${body}
  </main>
</body>
</html>`;
const check = (html) => checkGenerated(html, "piece.html", rules);
const fails = (html, pattern) => {
  const errors = check(html);
  assert.ok(errors.some((e) => pattern.test(e)), `expected ${pattern}, got:\n${errors.join("\n") || "(no errors)"}`);
};

test("a minimal generated piece passes", () => {
  assert.deepEqual(check(piece()), []);
});

test("raw colors in SVG paint attributes fail", () => {
  fails(piece({ body: '<svg viewBox="0 0 4 4" aria-hidden="true"><rect width="4" height="4" fill="#fff"/></svg>' }), /fill/);
  fails(piece({ body: '<svg viewBox="0 0 4 4" aria-hidden="true"><rect width="4" height="4" stroke="red"/></svg>' }), /stroke/);
});

test("every style attribute and style block follows the token contract", () => {
  fails(piece({ body: '<p style="color: #1a1b1f">Text</p>' }), /style/);
  fails(piece({ head: "<style>.a { --brand: var(--color-text-primary); }</style><style>.b { color: red; }</style>" }), /style/);
  assert.deepEqual(check(piece({ head: "<style>.a { --piece-ink: var(--color-text-primary); color: var(--piece-ink); }</style>" })), []);
});

test("only Membrane may be loaded over the network", () => {
  fails(piece({ head: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">' }), /network/);
  fails(piece({ head: '<script src="https://cdn.jsdelivr.net/gh/someone/else@1.0.0/x.js"></script>' }), /network/);
  fails(piece({ head: "<style>.a { background-image: url(https://example.com/a.png); }</style>" }), /network/);
  assert.deepEqual(check(piece({ head: '<script src="https://cdn.jsdelivr.net/gh/idcesares/The-Membrane-Palette@2.2.0/components/membrane.js" defer></script>' })), []);
});

test("a generated piece transmits nothing", () => {
  for (const call of ['fetch("/save")', "new XMLHttpRequest()", 'new WebSocket("wss://x")', 'import("https://x/y.js")', 'navigator.sendBeacon("/x")']) {
    fails(piece({ body: `<script>${call};</script>` }), /transmit/);
  }
});

test("the idea and the language are declared", () => {
  fails(piece({ idea: "" }), /membrane-idea/);
  fails(piece({ idea: '<meta name="membrane-idea" content=" ">' }), /membrane-idea/);
  fails(piece({ lang: "" }), /lang/);
});

test("markup uses only what the components implement", () => {
  fails(piece({ body: '<div class="mp-nope"></div>' }), /mp-nope/);
  fails(piece({ body: '<button class="mp-button" data-variant="loud" type="button">Go</button>' }), /loud/);
  fails(piece({ body: '<img src="data:image/png;base64,AA==">' }), /alt/);
  fails(piece({ body: '<p id="a"></p><p id="a"></p>' }), /already used/);
});

test("sample content keeps Isaac's name away from offerings", () => {
  fails(piece({ body: "<p>Isaac runs a workshop for teachers.</p>" }), /offering/);
});

test("the starter and the specimen pass", async () => {
  for (const file of ["examples/generative-starter.html", "examples/generated-specimen.html"]) {
    assert.deepEqual(checkGenerated(await readFile(path.join(root, file), "utf8"), file, rules), []);
  }
});

test("the command line reports failures and exits non-zero", () => {
  const ok = spawnSync(process.execPath, ["scripts/check-generated.mjs", "examples/generative-starter.html"], { cwd: root, encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  const none = spawnSync(process.execPath, ["scripts/check-generated.mjs"], { cwd: root, encoding: "utf8" });
  assert.notEqual(none.status, 0);
});
