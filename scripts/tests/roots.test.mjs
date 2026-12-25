import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { answers, drawButton, drawStreet } from "../../showcase/assets/roots.mjs";

const showcase = (await readFile(new URL("../../showcase/index.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n");
const scene = id => showcase.split(`id="${id}"`)[1].match(/data-part="scene"[^>]*>(.*?)<\/svg>/s)[1];

test("the HTML ships the same first frame the module draws", () => {
  assert.equal(scene("one-root"), drawButton("one-root-first", answers(34), 0, 0));
  assert.equal(scene("puddle"), drawStreet());
});

test("all 128 versions draw by day, by night and on the way between them", () => {
  const drawings = new Set();
  for (let mask = 0; mask < 128; mask++) {
    for (const night of [0, 0.4, 1]) {
      const svg = drawButton("v", answers(mask), night, 3, undefined, { t: night, stir: 0.5, phase: 4 });
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `version ${mask} at ${night}`);
      assert.equal(svg.split("<g").length, svg.split("</g>").length, `version ${mask} closes every group`);
      if (!night) drawings.add(svg);
    }
  }
  assert.equal(drawings.size, 128, "every version looks different from the others");
});

test("an answer is an amount, so one version reaches another without a cut", () => {
  const at = share => drawButton("v", answers(1).map(value => value * share), 0, 0);
  assert.notEqual(at(0.5), at(0));
  assert.notEqual(at(0.5), at(1));
});
