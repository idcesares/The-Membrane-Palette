import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { answers, stamp } from "../../examples/root.mjs";
import { drawText, piles, quiet, sentence, set, words } from "../../examples/root-read.mjs";

const every = [...words.text.keys()];

test("the HTML ships the same first page the module draws, and the whole text", async () => {
  const page = (await readFile(new URL("../../examples/root-read.html", import.meta.url), "utf8")).replace(/\r\n/g, "\n");
  assert.equal(page.match(/data-mp-part="scene"[^>]*>(.*?)<\/svg>/s)[1], drawText("read-first", quiet(words.hidden[0], answers(1))));
  assert.ok(page.includes(`<p class="mp-visually-hidden">${words.text.join(" ")}</p>`));
});

test("all 128 readings draw, and none of them changes the text", () => {
  const drawings = new Set();
  for (let mask = 0; mask < 128; mask++) for (const touched of [[], words.hidden[1], every]) {
    const e = quiet(touched, answers(mask));
    for (const state of [e, { ...e, k: e.k.map((k, i) => k * (0.2 + (i % 4) / 5)), is: e.is.map(value => value * 0.6), pack: 0.4, slots: piles(words.text, [3, ...touched]).slots }]) {
      const svg = drawText("v", state);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, `reading ${mask}`);
      assert.equal(svg.split("<g").length, svg.split("</g>").length, `reading ${mask} closes every group`);
      const text = [...svg.matchAll(/class="read-word-start"[^>]*>([^<]*)</g)].slice(0, every.length).map(match => match[1]);
      assert.deepEqual(text, words.text, `reading ${mask} keeps the paragraph`);
      assert.doesNotMatch(stamp(svg), /<text/);
    }
    if (touched === words.hidden[1]) drawings.add(drawText("v", e));
  }
  assert.equal(drawings.size, 128, "every reading looks different from the others");
});

test("the paragraph stays inside its margins and words never touch", () => {
  const places = set(words.text);
  places.forEach((place, i) => {
    assert.ok(place.x >= 20 && place.x + place.width <= 330, words.text[i]);
    if (i && places[i - 1].line === place.line) assert.ok(place.x > places[i - 1].x + places[i - 1].width);
  });
});

test("a sentence keeps the order of the text, whichever word came first", () => {
  const said = touched => sentence(words.text, touched).map(([, word]) => word).join(" ");
  assert.equal(said([7, 2, 0, 6, 1]), "The rain stopped the street.");
  assert.equal(said([]), "");
  assert.equal(new Set(words.hidden.map(said)).size, words.hidden.length);
});

test("the pile of letters counts what it shows", () => {
  const { slots, total, top } = piles(words.text, every), letters = words.text.join("").toLowerCase().replace(/[^a-z]/g, "");
  assert.equal(total, letters.length);
  assert.equal(slots.length, letters.length);
  const count = letter => letters.split(letter).length;
  assert.ok([...letters].every(letter => count(letter) <= count(top)));
});
