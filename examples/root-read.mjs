// Read. One paragraph (what do you read here?) and seven questions about what a text is.
import { answers, calm, clamp, ease, mix, motion, o, r, span, spring, universe } from "./root.mjs";

// Each word: the text, its partner in Portuguese (empty when it has none), what was written before and what it turns into.
const TEXT = [
  ["The", "a"], ["rain", "chuva", "", "rain", "It’s raining on the page."], ["stopped.", "parou", "ended", "umbrella", "The umbrella is dripping in the corner."],
  ["In", "na"], ["the", ""], ["window,", "janela", "", "window", "A window has opened."], ["the", "a"], ["street", "rua", "", "street", "A whole street is here."], ["went", "continuava", "kept"], ["on", ""], ["inside,", "dentro", "", "plant", "There’s a plant on the inside."],
  ["and", "e"], ["we", "a gente", "I", "people", "Two people have sat down."], ["stood", "ficou"], ["watching,", "olhando", "", "cat", "It’s the cat that watches."], ["in", ""], ["no", "sem"], ["hurry,", "pressa", "rush", "snail", "A snail went by."],
  ["until", "até"], ["the", "a"], ["light", "luz", "", "sun", "The sun is back."], ["changed.", "mudou", "faded", "moon", "And the moon came after it."],
];
export const words = {
  text: TEXT.map(word => word[0]), pairs: TEXT.map(word => word[1]), before: TEXT.map(word => word[2] ?? ""), shapes: TEXT.map(word => word[3] ?? ""), drew: TEXT.map(word => word[4] ?? ""),
  // Illustrative readers.
  readers: [["Ana", [1, 2, 20, 21]], ["Bento", [13, 14, 16, 17]], ["Caio", [5, 7, 10]]],
  hidden: [[6, 7, 13, 15, 16, 17], [0, 1, 2, 6, 7], [0, 1, 8, 9, 10], [4, 5, 13, 14], [12, 13, 18, 19, 20, 21], [3, 6, 7, 12, 21], [6, 7, 8, 9, 14]], and: "and",
  hint: "Press a word.",
  has: ["holds another sentence", "becomes what it says", "is stitched to another language", "counts its own letters", "shows what was crossed out", "keeps who read it before", "lights up where you read"],
  reads: does => `This text ${does}.`,
  root: "This is the root. The text is whole, whether or not anyone touches it.", rootName: "The root",
  count: n => `Seven questions lead to 128 readings. ${n === 128 ? "You’ve opened all of them." : `${n} have grown here.`}`,
  sentence: said => `“${said}”`, alone: word => `You stopped at “${word}”.`, returned: word => `“${word}” went back to the text.`, empty: "The text is whole, as it was.",
  plain: word => `“${word}” doesn’t become a drawing, but the sentence falls without it.`,
  pair: (word, other) => `In Portuguese, ${other}.`, noPair: word => `“${word}” has no partner in Portuguese. The thread is left over.`,
  letters: (n, top) => n === 1 ? "One letter so far." : `${n} letters so far, and the most common is ${top}.`,
  was: old => `It used to say “${old}”.`,
  too: who => `${who} stopped here too.`, first: "Nobody had stopped here before.",
};

const LEFT = 20, RIGHT = 330, SIZE = 20, LEADING = 46, FIRST = 134, GROUND = 398, FLOOR = 392;

/* Setting type ------------------------------------------------------- */

// Widths of Fraunces in thousandths of an em, so the drawing can set the text without asking the page.
const EM = Object.fromEntries("a538 b588 c504 d601 e517 f362 g555 h613 i298 j298 k591 l301 m926 n613 o580 p603 q588 r449 s464 t361 u603 v545 w805 x526 y550 z471 A709 B675 C694 D778 E643 F593 G754 H825 I379 J466 K755 L612 M895 N773 O792 P662 Q792 R711 S589 T672 U740 V697 W1026 X720 Y678 Z633 ,250 .240 ’207".split(" ").map(entry => [entry[0], +entry.slice(1) / 1000]));
const SPACE = 0.2225, plain = letter => letter.normalize("NFD")[0];
const wide = word => [...word].reduce((sum, letter) => sum + (EM[plain(letter)] ?? 0.55), 0);
const bare = word => word.replace(/[.,]/g, "").toLowerCase();

// Where every word of the paragraph sits.
export function set(text) {
  let x = LEFT, line = 0;
  return text.map(word => {
    const width = wide(word) * SIZE;
    if (x > LEFT && x + width > RIGHT) { x = LEFT; line++; }
    const place = { x, y: FIRST + line * LEADING, width, line };
    x += width + SPACE * SIZE;
    return place;
  });
}
// The words someone lifted, set again as a sentence of their own.
export function sentence(text, lifted) {
  const words = [...lifted].sort((a, b) => a - b).map(i => [i, bare(text[i])]);
  if (words.length) { words[0][1] = words[0][1][0].toUpperCase() + words[0][1].slice(1); words.at(-1)[1] += "."; }
  return words;
}
function wrap(words, size, room) {
  const lines = [[]];
  let x = 0;
  for (const [i, word] of words) {
    const width = wide(word) * size;
    if (x && x + width > room) { lines.push([]); x = 0; }
    lines.at(-1).push([i, x, width]);
    x += width + SPACE * size;
  }
  return lines;
}
function lay(words) {
  for (const [size, most] of [[28, 2], [22, 2], [18, 3], [14, 4]]) {
    let lines = wrap(words, size, 316);
    if (lines.length > most && size > 14) continue;
    // Even lines, so no word is left alone under the others.
    for (let room = 308, next; (next = wrap(words, size, room)).length === lines.length && room > 60; room -= 8) lines = next;
    const top = 66 - (lines.length - 1) * size * 0.62;
    return new Map(lines.flatMap((line, n) => { const last = line.at(-1), start = 180 - (last ? (last[1] + last[2]) / 2 : 0); return line.map(([i, left]) => [i, [start + left, top + n * size * 1.24, size]]); }));
  }
}

/* What a word turns into -------------------------------------------- */

// Every line is drawn from its first point to its last, so the reader sees how it was made.
const stroke = (d, p, name = "read-line") => p > 0.02 ? `<path class="${name}" d="${d}"${p < 1 ? ` pathLength="1" stroke-dasharray="${o(p)} 2"` : ""}/>` : "";
const fill = (d, p, name) => p > 0.02 ? `<path class="${name}" d="${d}" opacity="${o(p)}"/>` : "";
const DROPS = [[24, 318], [52, 344], [80, 304], [106, 350], [140, 312], [168, 340], [198, 306], [226, 352], [258, 318], [286, 344], [312, 308], [338, 336], [68, 372], [186, 372], [300, 372]];
const DRAW = {
  street: p => fill("M104 390V350L122 334 140 350V390ZM140 390V326H168V390ZM168 390V346L188 328 208 346V390ZM208 390V338H232V390ZM232 390V352L244 340 256 352V390Z", p, "read-far") + stroke("M100 390H104V350L122 334 140 350V390M140 326H168V390M168 346L188 328 208 346V390M208 338H232V390M232 352L244 340 256 352V390H260", p) + fill("M148 336h5v6h-5ZM157 336h5v6h-5ZM148 350h5v6h-5ZM118 356h8v8h-8ZM184 352h8v8h-8ZM216 348h8v8h-8Z", span(p, 0.6, 1), "read-lit"),
  sun: p => fill("M236 312A11 11 0 1 1 214 312 11 11 0 1 1 236 312Z", p, "read-sun") + stroke("M225 294V290M225 330V334M207 312H203M243 312H247M212 299L209 296M238 299L241 296M212 325L209 328M238 325L241 328", p),
  moon: p => fill("M128 298A13 13 0 1 0 140 316 10.5 10.5 0 0 1 128 298Z", p, "read-moon"),
  rain: (p, t) => DROPS.map(([x, y], i) => { const k = span(p * 1.8 - i * 0.05, 0, 1), fall = (t * 90 * (1 + i % 3 * 0.2)) % 34; return k > 0.02 ? `<path class="read-drop" d="M${r(x - fall * 0.28)} ${r(y - 40 * (1 - k) + fall)}l-3.5 12" opacity="${o(k)}"/>` : ""; }).join(""),
  window: p => stroke("M96 392V288H264V392ZM180 288V392M96 338H264M88 392H272", p, "read-line read-frame"),
  plant: p => fill("M302 398L299 380H325L322 398Z", p, "read-warm") + stroke("M302 398L299 380H325L322 398ZM312 380V340M312 368C300 366 294 356 295 346 306 347 312 356 312 368M312 358C324 356 330 346 329 336 318 337 312 346 312 358M312 346C304 342 302 334 305 326 312 330 315 338 312 346", p),
  umbrella: p => fill("M38 326L50 380 62 326Q56 331 50 326 44 331 38 326Z", p, "read-warm") + stroke("M50 314V326M38 326L50 380 62 326Q56 331 50 326 44 331 38 326ZM50 380V390C50 398 60 398 60 390", p) + stroke("M30 398H72", span(p, 0.5, 1), "read-drop"),
  people: p => fill("M140 398C140 376 148 368 158 368 168 368 176 376 176 398ZM178 398C178 380 185 373 194 373 203 373 210 380 210 398Z", p, "read-body") + fill("M140 398C140 376 148 368 158 368 168 368 176 376 176 398Z", p, "read-warm") + stroke("M140 398C140 376 148 368 158 368 168 368 176 376 176 398M178 398C178 380 185 373 194 373 203 373 210 380 210 398", p) + `<circle class="read-line read-body" cx="158" cy="357" r="9.5" opacity="${o(p)}"/><circle class="read-line read-body" cx="193" cy="363" r="8.5" opacity="${o(p)}"/>`,
  cat: p => fill("M228 398C226 378 232 370 236 366L235 354 241 359H247L253 354 252 366C258 372 262 382 260 398Z", p, "read-body") + stroke("M260 396C276 396 274 380 266 380M228 398C226 378 232 370 236 366L235 354 241 359H247L253 354 252 366C258 372 262 382 260 398Z", p),
  snail: p => fill("M96 388A9 9 0 1 1 114 388 9 9 0 1 1 96 388Z", p, "read-warm") + stroke("M118 398H86C80 398 78 392 80 386L78 378M80 386L85 379M88 398C94 398 97 394 96 388A9 9 0 1 1 114 388 6 6 0 1 1 102 388 3 3 0 1 1 108 388", p),
};
const ORDER = ["street", "moon", "sun", "rain", "window", "umbrella", "plant", "people", "cat", "snail"];

/* The letters -------------------------------------------------------- */

const letters = word => [...bare(word)].map(plain);
// Each letter falls onto the column of its own kind. The chart is made of what it counts.
export function piles(text, touched) {
  const kinds = [...new Set(text.flatMap(letters))].sort(), height = new Map(), slots = [];
  for (const i of touched) letters(text[i]).forEach((letter, n) => { const h = height.get(letter) ?? 0; height.set(letter, h + 1); slots.push({ i, n, letter, column: kinds.indexOf(letter), h }); });
  const tall = Math.max(1, ...height.values()), step = Math.min(12, 92 / tall), gap = 312 / (kinds.length - 1);
  return { slots: slots.map(slot => ({ ...slot, x: 24 + gap * slot.column, y: FLOOR - slot.h * step })), size: Math.min(15, step + 4), top: [...height].sort((a, b) => b[1] - a[1])[0]?.[0], total: slots.length };
}

/* The page as a drawing --------------------------------------------- */

const wave = (x, y, width) => { const n = Math.max(2, Math.round(width / 8)), s = width / n; return `M${r(x)} ${y}` + Array.from({ length: n }, () => `q${r(s / 4)}-3 ${r(s / 2)} 0t${r(s / 2)} 0`).join(""); };

function sheet(e, places) {
  const [keeps, turns, sewn, counts, struck, others] = e.is, said = sentence(words.text, e.touched), target = lay(said);
  let s = `<path class="read-paper" d="M0 0H360V420H0Z"/><path class="read-table" d="M0 ${GROUND}H360V420H0Z"/>`;
  // If the rain is touched and then the word that stops it, the rain stops.
  const drawn = i => ease(span(e.k[i] ?? 0, 0.1, 1)), stopped = drawn(words.shapes.indexOf("umbrella"));
  if (turns > 0.01) s += `<g opacity="${o(turns)}">${ORDER.map(shape => { const i = words.shapes.indexOf(shape), p = drawn(i); return p > 0.02 ? DRAW[shape](shape === "rain" ? p * (1 - stopped) : p, e.now) : ""; }).join("")}${fill("M118 407a17 3 0 1 0 34 0 17 3 0 1 0-34 0ZM214 411a26 3.5 0 1 0 52 0 26 3.5 0 1 0-52 0Z", stopped * drawn(words.shapes.indexOf("rain")), "read-far")}</g>`;
  // Whoever read it before left marks, each in their own way.
  if (others > 0.01) {
    const taken = new Map();
    words.readers.forEach(([name, read], who) => {
      const lines = new Map();
      for (const i of read) { const { x, y, width, line } = places[i], run = lines.get(line)?.at(-1); if (run && run.last === i - 1) Object.assign(run, { width: x + width - run.x, last: i }); else lines.set(line, [...(lines.get(line) ?? []), { x, y, width, last: i }]); }
      for (const run of [...lines.values()].flat()) s += `<path class="read-mark-${who}" d="${who === 1 ? wave(run.x, run.y + 6, run.width * others) : `M${r(run.x)} ${run.y + 6}h${r(run.width * others)}`}"/>`;
      const line = places[read[0]].line, n = taken.get(line) ?? 0;
      taken.set(line, n + 1);
      s += `<g opacity="${o(others)}"><circle class="read-face-${who}" cx="345" cy="${places[read[0]].y - 7 + n * 21}" r="9.5"/><text class="read-initial" x="345" y="${places[read[0]].y - 3 + n * 21}">${name[0]}</text></g>`;
    });
  }
  // The thread runs through the words in the order they were touched. A word with no partner leaves a loose end.
  if (sewn > 0.01) {
    const run = [];
    for (const [n, i] of e.touched.entries()) {
      const { x, y, width } = places[i], k = ease(clamp(e.k[i], 0, 1)), here = [x + width / 2, y + 7];
      if (n) { const j = e.touched[n - 1], from = [places[j].x + places[j].width / 2, places[j].y + 7], sag = 10 + Math.abs(here[0] - from[0]) * 0.08; run.push(stroke(`M${r(from[0])} ${from[1]}C${r(mix(from[0], here[0], 0.3))} ${r(from[1] + sag)} ${r(mix(from[0], here[0], 0.7))} ${r(here[1] + sag)} ${r(here[0])} ${here[1]}`, k, "read-sewn")); }
      if (!words.pairs[i]) run.push(stroke(`M${r(here[0])} ${here[1]}c6 8-10 10-5 16s14-3 8-9-16 2-9 9`, k, "read-sewn"));
    }
    s += `<g opacity="${o(sewn)}">${run.join("")}</g>`;
  }
  // Translations make room for one another.
  const pairs = new Map(), end = [];
  for (const i of [...e.touched].sort((a, b) => a - b)) if (words.pairs[i]) {
    const { x, width, line } = places[i], half = wide(words.pairs[i]) * 6.5, at = Math.max(x + width / 2, half + 8, (end[line] ?? 0) + half + 6);
    end[line] = at + half;
    pairs.set(i, at);
  }
  // The paragraph never changes. A touched word keeps its place marked.
  words.text.forEach((word, i) => {
    const { x, y, width } = places[i], k = clamp(e.k[i], 0, 1);
    if (k > 0.01) s += `<path class="read-kept" d="M${r(x - 3)} ${y - 16}h${r(wide(word.replace(/[.,]/g, "")) * SIZE + 6)}v22h${r(-wide(word.replace(/[.,]/g, "")) * SIZE - 6)}Z" opacity="${o(k)}"/>`;
    s += `<text class="read-word-start" x="${r(x)}" y="${y}" textLength="${r(width)}">${word}</text>`;
    const under = ease(k) * sewn, old = words.before[i];
    if (under > 0.02 && pairs.has(i)) s += `<text class="read-pair" x="${r(pairs.get(i))}" y="${y + 17}" opacity="${o(under)}">${words.pairs[i]}</text>`;
    if (struck > 0.01 && old) { const half = wide(old) * 6.5 + 2; s += `<text class="read-old" x="${r(x + width / 2)}" y="${y - 19}" opacity="${o(struck * 2)}">${old}</text>${stroke(`M${r(x + width / 2 - half)} ${y - 21}l${r(half)}-3 ${r(half)} 1`, struck, "read-cut")}`; }
  });
  if (counts > 0.01) {
    const { slots, size } = piles(words.text, e.touched), order = new Map(e.slots?.map(slot => [`${slot.i}.${slot.n}`, slot]));
    s += `<g opacity="${o(counts)}">`;
    for (const slot of slots) {
      const from = places[slot.i], left = from.x + wide(words.text[slot.i].slice(0, slot.n)) * SIZE + 5, t = span(e.k[slot.i], 0.04 * slot.n, 0.04 * slot.n + 0.62);
      if (t <= 0) continue;
      const was = order.get(`${slot.i}.${slot.n}`), rest = was ? [mix(was.x, slot.x, ease(e.pack)), mix(was.y, slot.y, ease(e.pack))] : [slot.x, slot.y];
      // It falls, bounces once and stays.
      const drop = t < 0.72 ? (t / 0.72) ** 2 : 1 - 0.1 * Math.sin(Math.PI * (t - 0.72) / 0.28);
      s += `<text class="read-letter" x="${r(mix(left, rest[0], ease(t)))}" y="${r(mix(from.y, rest[1], drop))}" font-size="${r(mix(SIZE, size, t))}">${slot.letter}</text>`;
    }
    s += "</g>";
  }
  // The words rise out of the paragraph and make another sentence.
  if (keeps > 0.01) for (const [i, word] of said) {
    const k = ease(clamp(e.k[i], 0, 1)), [x, y, size] = e.at?.[i] ?? target.get(i), arc = -14 * Math.sin(Math.PI * k);
    s += `<text class="read-risen-start" x="${r(mix(places[i].x, x, k) + arc)}" y="${r(mix(places[i].y, y, k))}" font-size="${r(mix(SIZE, size, k))}" opacity="${o(keeps * span(k, 0, 0.15))}">${word}</text>`;
  }
  // With nothing asked, the last word touched is read alone.
  const last = e.touched.at(-1);
  if (keeps < 0.99 && last !== undefined) {
    const k = ease(clamp(e.k[last], 0, 1)), word = bare(words.text[last]), from = places[last];
    s += `<text class="read-alone" x="${r(mix(from.x + from.width / 2, 180, k))}" y="${r(mix(from.y, 80, k))}" font-size="${r(mix(SIZE, 54, k))}" opacity="${o((1 - keeps) * span(k, 0, 0.15))}">${word}</text>`;
  }
  if (!e.touched.length) s += `<text class="read-hint" x="180" y="72">${words.hint}</text>`;
  return s;
}

export function drawText(id, e) {
  const places = set(words.text), night = e.is[6];
  let s = night < 0.99 ? `<g data-theme="light">${sheet(e, places)}</g>` : "";
  if (night > 0.005) {
    // At night the whole text can still be read. The lamp is where the reader is.
    const [x, y] = e.lamp, R = mix(420, 78, ease(night));
    s = `<g data-theme="dark">${sheet(e, places)}</g><clipPath id="${id}-lamp"><circle cx="${r(x)}" cy="${r(y)}" r="${r(R)}"/></clipPath><circle class="read-halo" cx="${r(x)}" cy="${r(y)}" r="${r(R + 9)}" opacity="${o(night * 0.3)}"/><g data-theme="light" clip-path="url(#${id}-lamp)">${sheet(e, places)}<path class="read-glow" d="M0 0H360V420H0Z" opacity="${o(night)}"/></g>`;
  }
  return s;
}
const lampAt = touched => { const place = set(words.text)[touched.at(-1) ?? 12]; return [place.x + place.width / 2, place.y - 6]; };
export const quiet = (touched, is) => ({ touched, is, k: words.text.map((_, i) => +touched.includes(i)), lamp: lampAt(touched), pack: 1, now: 0.2 });

/* The page ----------------------------------------------------------- */

function read(root) {
  const part = name => root.querySelector(`[data-mp-part="${name}"]`), [scene, text, find, free] = ["scene", "text", "find", "free"].map(part);
  let mask = 1, found = 0;
  const e = quiet([...words.hidden[0]], answers(mask)), speed = { is: Array(7).fill(0), lamp: [0, 0], k: e.k.map(() => 0) }, places = set(words.text);
  text.innerHTML = `<ul>${words.text.map((word, i) => { const { x, y, width } = places[i], pad = SPACE * SIZE / 2; return `<li><button type="button" style="left:${r((x - pad) / 3.6)}%;top:${r((y - 27) / 4.2)}%;width:${r((width + 2 * pad) / 3.6)}%;height:${r(LEADING / 4.2)}%"><span class="mp-visually-hidden">${bare(word)}</span></button></li>`; }).join("")}</ul>`;
  const buttons = [...text.querySelectorAll("button")];
  const seat = () => { const target = lay(sentence(words.text, e.touched)); return words.text.map((_, i) => target.get(i)); };
  e.at = seat();

  function step(dt) {
    answers(mask).forEach((value, i) => { spring(e.is, speed.is, i, value, 90, 17, dt); e.is[i] = clamp(e.is[i], 0, 1); });
    e.k = e.k.map((k, i) => e.touched.includes(i) ? Math.min(1, k + dt / 1.15) : 0);
    const seats = seat(), near = 1 - Math.exp(-9 * dt);
    e.at = seats.map((to, i) => !to ? undefined : !e.at[i] || e.k[i] < 0.05 ? to : to.map((value, n) => mix(e.at[i][n], value, near)));
    lampAt(e.touched).forEach((value, i) => spring(e.lamp, speed.lamp, i, value, 60, 13, dt));
    e.pack = Math.min(1, e.pack + dt / 0.5);
    if (e.touched.includes(1) && mask & 2 && e.k.some((k, i) => k < 1 && e.touched.includes(i))) e.now += dt;
  }
  const still = () => e.pack === 1 && e.touched.every(i => e.k[i] === 1) && seat().every((to, i) => !to || Math.abs(to[0] - e.at[i][0]) + Math.abs(to[1] - e.at[i][1]) < 0.3) && lampAt(e.touched).every((to, i) => Math.abs(to - e.lamp[i]) < 0.4 && Math.abs(speed.lamp[i]) < 3) && e.is.every((value, i) => Math.abs(value - ((mask >> i) & 1)) < 0.004);
  function rest() { Object.assign(e, quiet(e.touched, answers(mask)), { at: seat(), now: e.now, slots: undefined }); speed.is.fill(0); speed.lamp.fill(0); }
  const paint = () => { scene.innerHTML = drawText("read-now", e); };
  const loop = motion({ step, still, rest, paint, after: () => grown.grow() });
  const grown = universe(root, {
    words, here: mask, parents: [[0, null], [1, 0], [2, 0], [8, 0]],
    thumb: version => drawText(`read-${version}`, quiet(e.touched.length ? e.touched : words.hidden[0], answers(version))),
    change(version) { mask = version; loop.wake(); },
  });
  function mark() {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(e.touched.includes(i))));
    free.disabled = !e.touched.length;
  }
  function tell(i) {
    const said = [], on = n => (mask >> n) & 1, word = bare(words.text[i]);
    said.push(on(0) ? words.sentence(sentence(words.text, e.touched).map(([, w]) => w).join(" ")) : words.alone(word));
    if (on(1)) said.push(words.drew[i] || words.plain(word));
    if (on(2)) said.push(words.pairs[i] ? words.pair(word, words.pairs[i]) : words.noPair(word));
    if (on(4) && words.before[i]) said.push(words.was(words.before[i]));
    if (on(5)) { const who = words.readers.filter(([, marks]) => marks.includes(i)).map(([name]) => name); said.push(who.length ? words.too(who[0]) : words.first); }
    if (on(3)) { const { total, top } = piles(words.text, e.touched); said.push(words.letters(total, top)); }
    grown.say(said.slice(0, 4).join(" "));
  }
  function change(touched) {
    const before = piles(words.text, e.touched).slots;
    Object.assign(e, { touched, slots: before, pack: 0 });
    mark(); loop.wake();
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => {
    const off = e.touched.includes(i);
    change(off ? e.touched.filter(j => j !== i) : [...e.touched, i]);
    if (off) grown.say(e.touched.length ? words.returned(bare(words.text[i])) : words.empty); else tell(i);
  }));
  find.addEventListener("click", () => { found = (found + 1) % words.hidden.length; change([...words.hidden[found]]); tell(e.touched.at(-1)); });
  free.addEventListener("click", () => { change([]); grown.say(words.empty); });
  root.querySelectorAll("[hidden]").forEach(node => { node.hidden = false; });
  mark(); paint(); grown.grow();
}

const page = globalThis.document?.querySelector("#read");
if (page) read(page);
