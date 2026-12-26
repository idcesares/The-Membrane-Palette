import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { answers, stamp } from "../../examples/root.mjs";
import { caption, drawAnswer, inside, reach, still } from "../../examples/root-respond.mjs";

test("the HTML ships the same first frame the module draws", async () => {
  const page = (await readFile(new URL("../../examples/root-respond.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n");
  assert.equal(page.match(/data-mp-part="scene"[^>]*>(.*?)<\/svg>/s)[1], drawAnswer("respond-first", still(182, answers(3))));
});

test("all 128 answers draw anywhere on the street, at rest and in motion", () => {
  const drawings = new Set();
  for (let mask = 0; mask < 128; mask++) {
    const is = answers(mask);
    for (const at of [80, 130, 182, 240, 280]) {
      const e = still(at, is, [[95, 0], [240, 1]]);
      for (const state of [e, { ...e, is: is.map(value => value * 0.4), speed: -600, wind: -0.8, sway: 9, since: 0.4, landing: 0.3, hop: [1, 0, -0.5, 0.2] }]) {
        const svg = drawAnswer("v", state);
        assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `answer ${mask} at ${at}`);
        assert.equal(svg.split("<g").length, svg.split("</g>").length, `answer ${mask} closes every group`);
        assert.doesNotMatch(stamp(svg), /<text/);
      }
      if (at === 182) drawings.add(drawAnswer("v", e));
    }
  }
  assert.equal(drawings.size, 128, "every answer looks different from the others");
});

test("every frame leaves someone out and has its own caption", () => {
  const said = new Map();
  for (const elastic of [0, 1]) {
    const [first, last] = reach(elastic);
    for (let at = first; at <= last; at++) {
      const kept = inside(at, elastic);
      assert.ok(kept.length < 4);
      said.set(kept.join(), caption(kept)[0]);
    }
  }
  assert.equal(new Set(said.values()).size, said.size);
  assert.ok(!said.has(""), "the frame never lands on an empty street");
});
