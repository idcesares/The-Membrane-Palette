import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { answers, stamp } from "../../examples/root.mjs";
import { drawWait, quiet, ready, words } from "../../examples/root-follow.mjs";

const captions = [words.lines.blank, ...words.lines.parts, words.lines.done, words.lines.night];

test("the HTML ships the same first photograph the module draws", async () => {
  const page = (await readFile(new URL("../../examples/root-follow.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n");
  assert.equal(page.match(/data-mp-part="scene"[^>]*>(.*?)<\/svg>/s)[1], drawWait("follow-first", quiet(1.6, answers(1))));
});

test("all 128 waits draw, at every moment of the wait", () => {
  const drawings = new Set();
  for (let mask = 0; mask < 128; mask++) {
    const moments = [0, 0.4, 1.6, 3.3, 5, 5.7, 7].filter(k => k <= (mask & 16 ? 7 : 5)).map(k => {
      const e = quiet(k, answers(mask));
      for (const state of [e, { ...e, is: e.is.map(value => value * 0.6), did: [0.2, 0.5, 0.8, 0.4, 1], from: [[300, 200], [20, 20]], now: 1.3, rock: 1, since: 0.2, bubble: 1.1 }]) {
        const svg = drawWait("v", state);
        assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `wait ${mask} at ${k}`);
        assert.equal(svg.split("<g").length, svg.split("</g>").length, `wait ${mask} closes every group`);
        const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
        assert.equal(new Set(ids).size, ids.length, `wait ${mask} repeats no id`);
        assert.ok(captions.includes(svg.match(/class="follow-caption"[^>]*>([^<]*)</)[1]));
        assert.doesNotMatch(stamp(svg), /<text/);
      }
      return drawWait("v", e);
    });
    drawings.add(moments.join(""));
  }
  assert.equal(drawings.size, 128, "every wait looks different from the others");
});

test("nothing is called ready before it has come up", () => {
  const order = [4, 1, 0, 3, 2];
  assert.deepEqual(ready(quiet(0.8, answers(0))), []);
  assert.deepEqual(ready(quiet(2.5, answers(0), { order })), [4, 1]);
  for (let k = 0; k <= 5; k += 0.05) {
    const e = quiet(k, answers(127)), done = ready(e);
    assert.ok(done.length <= Math.ceil(k), `${k}`);
    // A cue marks each thing that can be done, and only those.
    assert.equal(drawWait("v", e).split('class="follow-cue"').length - 1, done.length, `${k}`);
  }
});

test("the bar never runs ahead of the photograph", () => {
  const bar = k => Number(drawWait("v", quiet(k, answers(0))).match(/follow-bar" d="M40 338H([\d.]+)/)?.[1] ?? 40);
  assert.equal(bar(0), 40);
  assert.equal(bar(2.5), 180);
  assert.equal(bar(5), 320);
});
