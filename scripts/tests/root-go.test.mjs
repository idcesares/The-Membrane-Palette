import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { answers, stamp } from "../../examples/root.mjs";
import { drawWalk, path, quiet } from "../../examples/root-go.mjs";

const trips = (...stops) => stops.slice(1).map((to, i) => ({ from: stops[i], to }));

test("the HTML ships the same first map the module draws", async () => {
  const page = (await readFile(new URL("../../examples/root-go.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n");
  assert.equal(page.match(/data-mp-part="scene"[^>]*>(.*?)<\/svg>/s)[1], drawWalk("go-first", quiet([], answers(1))));
});

test("all 128 paths draw at rest and halfway there", () => {
  const drawings = new Set();
  for (let mask = 0; mask < 128; mask++) {
    const is = answers(mask);
    for (const walks of [[], trips(0, 4), trips(0, 2, 3, 1), trips(0, 1, 0, 2, 4, 3, 0, 4)]) {
      const e = quiet(walks, is);
      for (const state of [e, { ...e, t: 0 }, { ...e, t: 0.41, is: is.map(value => value * 0.6) }]) {
        const svg = drawWalk("v", state);
        assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `path ${mask}`);
        assert.equal(svg.split("<g").length, svg.split("</g>").length, `path ${mask} closes every group`);
        assert.doesNotMatch(stamp(svg), /<text/);
      }
      if (walks.length === 3) drawings.add(drawWalk("v", e));
    }
  }
  assert.equal(drawings.size, 128, "every path looks different from the others");
});

test("a path leaves from one place, reaches the other and stays on the map, lost or not", () => {
  for (let from = 0; from < 5; from++) for (let to = 0; to < 5; to++) for (const lost of [0, 1]) for (let seed = 0; seed < 8; seed++) {
    if (from === to) continue;
    const there = path({ from, to }, seed, lost), back = path({ from: to, to: from }, seed, lost);
    assert.ok(Math.hypot(there[0][0] - back.at(-1)[0], there[0][1] - back.at(-1)[1]) < 12);
    for (const [x, y] of there) assert.ok(x > 0 && x < 360 && y > 30 && y < 332, `${from} to ${to}: ${x}, ${y}`);
  }
});

test("changing your mind keeps the way already made", () => {
  const before = path({ from: 0, to: 3 }, 0, 0), after = path({ from: 0, to: 4, turns: [{ at: 0.5, instead: 3 }] }, 0, 0);
  assert.deepEqual(after.slice(0, 20), before.slice(0, 20));
  assert.notDeepEqual(after.at(-1), before.at(-1));
});
