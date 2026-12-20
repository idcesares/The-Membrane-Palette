import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isPortuguese, prepareGuideSource } from "../lib/guides.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fixture;
before(async () => {
  fixture = await mkdtemp(path.join(tmpdir(), "membrane-verbal-"));
  for (const file of ["scripts", "tokens", "components", "showcase", "examples", "docs", "PROFILE.md", "VOICE.md", "BRAND-VOICE.md", "DESIGN-SYSTEM.md", "AGENTS.md", "CLAUDE.md", "llms.txt"]) {
    await cp(path.join(root, file), path.join(fixture, file), { recursive: true });
  }
});
after(async () => { if (fixture) await rm(fixture, { recursive: true, force: true }); });

const guard = () => spawnSync(process.execPath, ["scripts/check-verbal-system.mjs"], { cwd: fixture, encoding: "utf8" });

test("verbal guard passes on the repository as it stands", () => {
  const result = guard();
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

const cases = [
  ["Isaac's name beside a course", "examples/starter.html", `<p>with Isaac D'Césares · 6 weeks</p>`, /Isaac's name sits beside/],
  ["a reported training metric in a README", "components/stat/README.md", `<p class="mp-stat__label">Educators trained</p>`, /people trained or reached/],
  ["a large audience count in the showcase", "showcase/index.html", `<p>Visible to all 3,214 educators.</p>`, /people trained or reached/],
  ["Isaac's name beside a Portuguese course", "examples/social-kit.html", `<p>com Isaac D'Césares · 6 semanas</p>`, /Isaac's name sits beside/],
  ["a Portuguese audience count with a dot separator", "components/dialog/README.md", `<p>Visível para 3.214 educadores.</p>`, /people trained or reached/],
  ["a count without a separator", "components/chart/README.md", `<p>Shares of 3214 learners.</p>`, /people trained or reached/],
  ["a course offering in a component sample", "components/button/README.md", `<h3 class="mp-card__title">AI Literacy I</h3>`, /component sample describes a course offering/],
  ["a Portuguese course offering in a component sample", "components/steps/README.md", `<p class="mp-steps__label">Ementa da turma</p>`, /component sample describes a course offering/],
];

for (const [name, file, snippet, diagnostic] of cases) {
  test(`verbal guard rejects ${name}`, async () => {
    const target = path.join(fixture, file);
    const original = await readFile(target, "utf8");
    await writeFile(target, `${original}\n${snippet}\n`);
    try {
      const result = guard();
      assert.notEqual(result.status, 0, "sample content with a factual-looking claim must fail the guard");
      assert.match(result.stdout + result.stderr, diagnostic);
    } finally {
      await writeFile(target, original);
    }
  });
}

test("verbal guard requires the single membrane definition", async () => {
  const target = path.join(fixture, "CLAUDE.md");
  const original = await readFile(target, "utf8");
  await writeFile(target, original.replace(/passage between what Isaac notices/g, "translation zone between"));
  try {
    const result = guard();
    assert.notEqual(result.status, 0);
    assert.match(result.stdout + result.stderr, /CLAUDE\.md: missing required text: passage between/);
  } finally {
    await writeFile(target, original);
  }
});

test("guide pages mark Portuguese blocks and leave English ones alone", () => {
  assert.equal(isPortuguese("“A ideia é como podemos apoiar [redacted] e mitigar essa questão operacional.”"), true);
  assert.equal(isPortuguese("Bom dia, [redacted]. Aulas lançadas. Att. Isaac"), true);
  assert.equal(isPortuguese("The street went on inside the glass, and the room stayed behind it."), false);
  assert.equal(isPortuguese("The apostrophe in D’Césares is a critical brand element."), false);
});

test("guide pages drop source comments and rules but keep them inside code samples", () => {
  const source = [
    "# Guide",
    "<!-- GENERATED:API -->",
    "---",
    "```html",
    "<!-- Needed for Tabs, Menu, Combobox and Toast -->",
    "---",
    "```",
    "<!-- trailing note -->",
  ].join("\r\n");
  const text = prepareGuideSource(source);
  assert.doesNotMatch(text, /GENERATED:API|trailing note/);
  assert.match(text, /```html\n<!-- Needed for Tabs, Menu, Combobox and Toast -->\n---\n```/);
  assert.equal(text.match(/^---$/gm).length, 1);
});
