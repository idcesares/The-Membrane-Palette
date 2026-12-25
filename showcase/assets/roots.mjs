// One root, many versions. The drawings are pure functions, so the first frame ships as HTML
// and every later frame is a finite gesture. The controls stay ordinary buttons.
import { gesture } from "./settle.mjs";

const mix = (a, b, t) => a + (b - a) * t;
const span = (t, from, to) => Math.max(0, Math.min(1, (t - from) / (to - from)));
const ease = t => t * t * (3 - 2 * t);
const settle = t => 1 - (1 - t) ** 3;
const r = value => +value.toFixed(1);
const o = value => +value.toFixed(2);

// A closed curve through every point.
function curve(points) {
  const at = i => points[(i + points.length) % points.length];
  return `${points.reduce((d, _, i) => {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `${d}C${r(b[0] + (c[0] - a[0]) / 6)} ${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (e[0] - b[0]) / 6)} ${r(c[1] - (e[1] - b[1]) / 6)} ${r(c[0])} ${r(c[1])}`;
  }, `M${points[0].map(r).join(" ")}`)}Z`;
}
const soft = value => Math.sign(value) * Math.abs(value) ** 0.8;
const around = (count, place) => curve(Array.from({ length: count }, (_, i) => place((i / count) * Math.PI * 2, i)));

/* The button --------------------------------------------------------- */

export const button = {
  night: "Bring night", day: "Bring day", ask: "Someone asked you to", end: "more slowly.",
  root: "This is the root. It says what it does, shows you where to press and answers.", rootName: "The root",
  has: ["casts a shadow", "is made of water", "echoes", "lives in a sentence", "holds what comes next", "has the other side inside", "remembers each night"],
  reads: list => `This button ${list}.`, and: "and",
  fell: "Night fell.", rose: "It’s day again.",
  stars: n => n === 1 ? "Night fell and left its first star." : `Night fell. ${n} stars now, one for each night.`,
  count: n => `Seven questions lead to 128 buttons. ${n === 128 ? "You’ve opened all of them." : `${n} have grown here.`}`,
};

// In the tree a version is the size of a thumbnail, so its words become lines.
const small = drawing => drawing.replace(/<text class="([^"]*)" x="([^"]*)" y="([^"]*)" opacity="([^"]*)">([^<]*)<\/text>/g,
  (_, c, x, y, opacity, text) => `<rect class="${c}" x="${r(x - text.length * 4.2)}" y="${r(y - 10)}" width="${r(text.length * 8.4)}" height="7" rx="3.5" opacity="${opacity}"/>`);

// Seven answers between 0 and 1. Any version can become any other without a cut.
export const answers = mask => Array.from({ length: 7 }, (_, i) => (mask >> i) & 1);
const box = ([, water, , sentence, next, other]) => ({
  x: 180, y: mix(272, 312, water), h: mix(56, 50, sentence),
  w: mix(196, 156, sentence) + 28 * next + 20 * other + 16 * sentence * (next + other),
});

function outline({ x, y, w, h }, water, stir, phase) {
  const end = h / 2, flat = w - h, arc = Math.PI * end, lap = 2 * (flat + arc);
  return around(44, (a, i) => {
    let s = ((i / 44) * lap + arc / 2) % lap, px, py;
    if (s < arc) { const t = s / end - Math.PI / 2; px = flat / 2 + end * Math.cos(t); py = end * Math.sin(t); }
    else if ((s -= arc) < flat) { px = flat / 2 - s; py = end; }
    else if ((s -= flat) < arc) { const t = s / end + Math.PI / 2; px = -flat / 2 + end * Math.cos(t); py = end * Math.sin(t); }
    else { px = -flat / 2 + s - arc; py = -end; }
    const wave = 0.95 + 0.05 * Math.sin(2 * a + 0.9) + 0.035 * Math.sin(3 * a + 2.2) + stir * 0.08 * Math.sin(7 * a - phase);
    return [x + mix(px, soft(Math.cos(a)) * (w / 2 + 9) * wave, water), y + mix(py, soft(Math.sin(a)) * (end + 8) * wave, water)];
  });
}

const MOON = "M.3-.95A1 1 0 1 0 .95.3 .78.78 0 0 1 .3-.95Z";
const STAR = "M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z";
const seen = value => value > 0.01;
const disc = (c, x, y, size, opacity) => seen(opacity) ? `<circle class="${c}" cx="${r(x)}" cy="${r(y)}" r="${r(size)}" opacity="${o(opacity)}"/>` : "";
const moon = (c, x, y, size, opacity) => seen(opacity) ? `<path class="${c}" d="${MOON}" transform="translate(${r(x)} ${r(y)}) scale(${r(size)})" opacity="${o(opacity)}"/>` : "";

// n: 0 is day, 1 is night. t: progress of the last press, for ripples. stars: nights so far.
export function drawButton(id, is, n, stars, words = button, { t = 1, stir = 0, phase = 0, landing = 1 } = {}) {
  const [shadow, water, echo, sentence, next, other, memory] = is;
  const at = box(is), { x, y, w, h } = at, body = outline(at, water, stir, phase);
  const label = x + 13 * next - 13 * other, home = x - w / 2 + 30, hole = x + w / 2 - 30, ink = sentence > 0.5 ? "root-ink-human" : "root-ink-on";

  function side(dark) {
    const name = dark ? words.day : words.night;
    let s = '<path class="root-sky" d="M0 0H360V420H0Z"/>';
    if (memory) for (let i = 0; i < Math.min(stars, 40); i++) {
      const p = i === stars - 1 ? landing : 1;
      s += `<path class="${dark ? "root-star" : "root-star-day"}" d="${STAR}" transform="translate(${r(mix(x, 24 + ((i * 0.7549 + 0.36) % 1) * 312, p))} ${r(mix(y, 24 + ((i * 0.5698 + 0.12) % 1) * 160, p))}) scale(${r(1 + (i % 3) * 0.3)})" opacity="${o(memory * (dark ? 1 : 0.45) * Math.min(1, p * 4))}"/>`;
    }
    const set = ease(span(n, 0, 0.7));
    s += disc("root-sun", mix(272, 332, set), mix(84, 340, set), 24, 1 - next) + moon("root-moon", 88, mix(340, 86, ease(span(n, 0.3, 1))), 22, 1 - next);
    s += '<path class="root-ground" d="M0 300H360V420H0Z"/><path class="root-line" d="M0 300C60 298 120 302 180 300S300 298 360 300"/>';
    s += `<path class="root-line root-house" d="M312 300V272L331 256 350 272V300"/><path class="root-window" d="M325 276h12v12h-12Z" opacity="${o(n)}"/><path class="root-line" d="M325 276h12v12h-12Z"/>`;
    if (shadow) {
      const early = n < 0.5, p = early ? n * 2 : n * 2 - 1, foot = y + h / 2 + 4 * water - 1;
      const lean = early ? mix(-0.6, -1.9, p) : mix(1.9, 1.1, p), long = (early ? mix(0.7, 1.3, p) : mix(1.3, 0.95, p)) * (1 - 0.55 * water);
      s += `<path class="root-shade" d="${body}" transform="matrix(1 0 ${(-lean).toFixed(3)} ${(-long).toFixed(3)} ${r(lean * foot)} ${r(foot + long * foot)})" opacity="${o(shadow * 0.34 * (early ? 1 - p * p : p))}"/>`;
    }
    if (water && t < 1) for (let j = 0; j < 3; j++) {
      const p = span(t, j * 0.13, 0.62 + j * 0.13);
      if (p > 0 && p < 1) s += `<ellipse class="root-ring" cx="${x}" cy="${r(y)}" rx="${r(w / 2 + 14 + p * 130)}" ry="${r(h / 2 + 8 + p * 52)}" opacity="${o(water * (1 - p))}"/>`;
    }
    if (echo) for (let j = 3; j >= 0; j--) {
      const gap = 2 * (j + 1) * (mix(11, 4, n) + stir * (9 - 5 * sentence));
      s += `<path class="root-ring" d="${outline({ x, y, w: w + gap, h: h + gap }, water, stir, phase - j)}" opacity="${o(echo * (0.75 - j * 0.17) * mix(1, 0.35, n))}"/>`;
    }
    s += `<path class="root-paper" d="${body}"/>`;
    if (sentence < 1) s += `<path class="root-body" d="${body}" opacity="${o(1 - sentence)}"/>`;
    if (sentence) s += `<path class="root-word" d="${body}" opacity="${o(sentence)}"/>`;
    if (water) {
      const glint = mix(x + 56, x - 56, n);
      const lines = [[17, 28], [23, 15]].map(([dy, size], j) => `M${r(glint - size / 2 + stir * 9 * Math.sin(phase / 2 + j * 2))} ${r(y + dy)}h${size}`);
      s += `<path class="${ink}-line" d="${lines.join("")}" opacity="${o(water * 0.6)}"/>`;
    }
    if (next) {
      const p = ease(span(n, 0.15, 1)), q = ease(span(n, 0, 0.85)), lift = v => -46 * Math.sin(Math.PI * v);
      const sx = mix(272, home, p), sy = mix(84, y, p) + lift(p) * 0.4, mx = mix(home, 88, q), my = mix(y, 86, q) + lift(q), size = mix(10, 22, q);
      const arrived = span(p, 0.86, 1), away = span(q, 0, 0.12);
      s += disc("root-sun", sx, sy, mix(24, 9, p), next * (1 - arrived)) + disc(ink, sx, sy, 6, next * arrived) + disc(`${ink}-rays`, sx, sy, 10.5, next * arrived);
      s += moon(ink, mx, my, size, next * (1 - away)) + moon("root-moon", mx, my, size, next * away);
    }
    if (sentence < 1) s += `<text class="root-label root-ink-on" x="${r(label)}" y="${r(y + 6)}" opacity="${o(1 - sentence)}">${name}</text>`;
    if (sentence) {
      const lines = [
        [label, y + 7, name.toLowerCase(), "root-ink-human"],
        [180, y - h / 2 - 20 - 40 * echo, words.ask, "root-text"],
        [180, Math.min(402, y + h / 2 + 38 + 34 * echo + 8 * water), words.end, "root-text"],
      ];
      s += lines.map(([tx, ty, text, c]) => `<text class="root-phrase ${c}" x="${r(tx)}" y="${r(ty)}" opacity="${o(sentence)}">${text}</text>`).join("");
    }
    return s;
  }

  const night = clip => `<g data-theme="dark"${clip}>${side(true)}</g>`;
  let s = n < 1 ? `<g data-theme="light">${side(false)}</g>` : night("");
  if (n > 0 && n < 1) {
    let edge;
    if (other > 0.5) {
      // Night comes out of the opening in the button.
      const size = 13 + 520 * n ** 1.5;
      edge = around(28, a => {
        const reach = size * (1 + 0.07 * Math.sin(3 * a + n * 5) + 0.04 * Math.sin(5 * a - n * 7));
        return [hole + Math.cos(a) * reach, y + Math.sin(a) * reach];
      });
    } else {
      // Night falls from the top like a sheet of dark water.
      const fall = -30 + 490 * n, swell = 26 * Math.sin(Math.PI * n);
      edge = `M0 0H360V${r(fall + swell * Math.sin(n * 6 + 2.6))}C280 ${r(fall + swell * Math.sin(n * 7 + 1))} 230 ${r(fall - swell)} 160 ${r(fall + swell * 0.6)}S50 ${r(fall - swell * Math.cos(n * 6))} 0 ${r(fall + swell * Math.sin(n * 5))}Z`;
    }
    s += `<clipPath id="${id}-night"><path d="${edge}"/></clipPath>${night(` clip-path="url(#${id}-night)"`)}`;
  }
  if (other) {
    const peek = (theme, opacity, inside) => seen(opacity) ? `<g data-theme="${theme}" opacity="${o(opacity)}" transform="translate(${r(hole)} ${r(y)}) scale(${o(other)})"><circle class="root-sky" r="13"/>${inside}</g>` : "";
    s += peek("dark", 1 - span(n, 0, 0.12), `<path class="root-moon" d="${MOON}" transform="scale(6.5)"/>`) + peek("light", span(n, 0.86, 1), '<circle class="root-sun" r="6"/>');
  }
  return s;
}

const list = (items, and) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;

export function growButton(root, words = button) {
  const [scene, press, name, status, questions, tree, count, surprise] = ["scene", "press", "name", "status", "questions", "tree", "count", "surprise"]
    .map(part => root.querySelector(`[data-part="${part}"]`));
  const asks = [...questions.querySelectorAll("button")];
  const parent = new Map([[0, null], [1, 0], [2, 0], [4, 0], [34, 2]]);
  let here = 34, is = answers(here), n = 0, dark = false, stars = 0, landing = 1, t = 1, stir = 0, phase = 0;

  function paint() {
    scene.innerHTML = drawButton(`${root.id}-now`, is, n, stars, words, { t, stir, phase, landing });
    const { x, y, w, h } = box(is);
    press.style.cssText = `left:${r(x / 3.6)}%;top:${r(y / 4.2)}%;width:${r(w / 3.6)}%;height:${r(h / 4.2)}%`;
  }
  const describe = mask => mask ? words.reads(list(words.has.filter((_, i) => (mask >> i) & 1), words.and)) : words.root;

  function grow() {
    const place = new Map(), children = mask => [...parent].filter(([, from]) => from === mask).map(([child]) => child);
    let leaves = 0, depth = 0;
    const walk = (mask, level) => {
      depth = Math.max(depth, level);
      const xs = children(mask).map(child => walk(child, level + 1)), x = xs.length ? (xs[0] + xs.at(-1)) / 2 : leaves++;
      place.set(mask, [x, level]);
      return x;
    };
    walk(0, 0);
    const height = (depth + 1) * 88, left = x => r(((x + 0.5) / leaves) * 100), top = level => height - 44 - level * 88, line = new Set();
    for (let mask = here; mask !== null; mask = parent.get(mask)) line.add(mask);
    tree.style.cssText = `height:${height}px;min-width:${leaves * 68}px`;
    const branches = [...place].filter(([mask]) => mask).map(([mask, [x, level]]) => {
      const [px, below] = place.get(parent.get(mask)), from = top(below), to = top(level), half = (from + to) / 2;
      return `<path class="root-branch"${line.has(mask) ? " data-lineage" : ""} d="M${left(px)} ${from}C${left(px)} ${half} ${left(x)} ${half} ${left(x)} ${to}"/>`;
    });
    const versions = [...place].sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0]).map(([mask, [x, level]]) => `<li style="left:${left(x)}%;top:${top(level)}px"><button type="button" class="root-version" value="${mask}"${mask === here ? ' aria-current="true"' : ""} aria-label="${mask ? describe(mask) : words.rootName}"><svg viewBox="30 110 300 300" aria-hidden="true">${small(drawButton(`${root.id}-${mask}`, answers(mask), dark ? 1 : 0, Math.max(stars, 7), words))}</svg></button></li>`);
    tree.innerHTML = `<svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${branches.join("")}</svg><ul>${versions.join("")}</ul>`;
    count.textContent = words.count(parent.size);
  }

  // Each gesture starts from what is on screen, so a second press turns back instead of jumping.
  let from = n, stirred = 0, turned = 0, before = is, after = is;
  const sky = gesture(scene, p => {
    t = p; n = mix(from, dark ? 1 : 0, ease(p)); phase = turned + p * 26;
    stir = p < 1 ? Math.max(Math.min(1, p * 8) * (1 - p) ** 1.5, stirred * (1 - p) ** 6) : 0;
    if (landing < 1) landing = p < 1 ? settle(span(n, 0.35, 1)) : +dark;
    paint();
    if (p === 1) grow();
  }, 1700);
  const change = gesture(scene, p => { is = before.map((value, i) => mix(value, after[i], ease(p))); paint(); }, 650);

  function go(mask) {
    if (!parent.has(mask)) parent.set(mask, here);
    const now = is;
    change.finish();
    before = now; after = answers(here = mask);
    asks.forEach((ask, i) => ask.setAttribute("aria-pressed", String(!!after[i])));
    status.textContent = describe(mask);
    grow();
    change.play();
  }
  const show = () => scene.scrollIntoView?.({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

  press.addEventListener("click", () => {
    const seenNow = [n, stir, phase, landing], turningBack = n > 0 && n < 1;
    sky.finish();
    [from, stirred, turned, landing] = seenNow;
    dark = !dark;
    // A night that never finished falling keeps the star it was already carrying.
    if (dark && !turningBack && landing === 1) { stars++; landing = 0; }
    name.textContent = dark ? words.day : words.night;
    status.textContent = !dark ? words.rose : after[6] ? words.stars(stars) : words.fell;
    sky.play();
  });
  asks.forEach((ask, i) => ask.addEventListener("click", () => go(here ^ (1 << i))));
  tree.addEventListener("click", event => {
    const version = event.target.closest("button");
    if (!version) return;
    go(+version.value);
    tree.querySelector("[aria-current]").focus({ preventScroll: true });
    show();
  });
  surprise.addEventListener("click", () => {
    const unseen = Array.from({ length: 128 }, (_, mask) => mask).filter(mask => !parent.has(mask));
    if (!unseen.length) return;
    go(unseen[Math.floor(Math.random() * unseen.length)]);
    show();
  });
  asks.forEach((ask, i) => ask.setAttribute("aria-pressed", String(!!is[i])));
  status.textContent = describe(here);
  root.querySelectorAll("[hidden]").forEach(node => { node.hidden = false; });
  paint();
  grow();
  return () => ({ here, n, stars, landing });
}

/* The word ----------------------------------------------------------- */

const TURN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/></svg>';

// The sentence is complete in the HTML. The word becomes a button, and the rest does what it says.
export function turnWord(sentence) {
  const word = sentence.querySelector(".turn__word"), rest = sentence.querySelector(".turn__rest"), other = sentence.dataset;
  const states = [[word.textContent, rest.firstElementChild.textContent], [other.word, other.rest]];
  const press = document.createElement("button");
  press.type = "button";
  press.className = "mp-button turn__word";
  press.innerHTML = `<span></span>${TURN}<span class="mp-visually-hidden">, ${other.hint}</span>`;
  word.replaceWith(press);
  rest.firstElementChild.setAttribute("aria-live", "polite");
  let turned = 0;
  function say() {
    press.firstElementChild.textContent = states[turned][0];
    const [said, ...copies] = rest.children;
    said.textContent = states[turned][1];
    for (const copy of copies) copy.dataset.text = states[turned][1];
    sentence.toggleAttribute("data-turned", !!turned);
  }
  press.addEventListener("click", () => { turned = 1 - turned; say(); });
  say();
}

/* The puddle --------------------------------------------------------- */

export const puddle = {
  steps: ["The water is still.", "The water left on your shoe.", "Two steps. The puddle is already smaller.", "Three. The water goes where you go.", "Four. Nearly there.", "Home, with a wet sock."],
  home: "You’re already home. Only rain can bring the puddle back.",
  rain: ["It rained. The puddle was already full.", "It rained. The puddle is back and the footprints are gone."],
};
const FEET = [[222, 180, 62, 0.95], [241, 159, 44, 0.84], [262, 150, 30, 0.74], [263, 131, 8, 0.64], [275, 117, 4, 0.55]];
const POOL = [112, 187];

export function drawStreet({ size = 1, force = 0, phase = 0, feet = [0, 0, 0, 0, 0], lit = false, rain = 0, wave = () => 0 } = {}) {
  const [x, y] = POOL, wide = 100 * size, high = 46 * size;
  const ground = [116, 138, 164, 194, 228].map(at => {
    let d = "";
    for (let gx = 8 + ((at * 7) % 23); gx <= 312 - ((at * 5) % 29); gx += 10) d += `${d ? "L" : "M"}${gx} ${r(at + 2.2 * Math.sin(gx * 0.021 + at) + 1.1 * Math.sin(gx * 0.057 + at * 2) + wave(gx, at))}`;
    return d;
  }).join("");
  const pool = around(28, a => {
    const k = 0.93 + 0.045 * Math.sin(2 * a + 0.9) + 0.03 * Math.sin(3 * a + 2.2) + force * Math.sin(7 * a - phase);
    return [x + soft(Math.cos(a)) * wide * k, y + soft(Math.sin(a)) * high * k];
  });
  const bend = at => r(x - 74 * size + force * 90 * Math.sin(at * 0.22 - phase));
  let post = `M${bend(-16)} ${r(y - 16 * size)}`;
  for (let at = -11; at <= 14; at += 5) post += `L${bend(at)} ${r(y + at * size)}`;
  let drops = "";
  if (rain) for (let i = 0; i < 26; i++) {
    const fall = (rain * 2.1 + ((i * 37) % 26) / 26) % 1;
    if (rain < 0.8 || fall > 0.3) drops += `M${r(((i * 73) % 316) + 6 - fall * 14)} ${r(fall * 250 - 14)}l-1 11`;
  }
  return `<path class="street-ground" d="${ground}"/>`
    + `<g transform="translate(0 ${r(wave(42, 98))})"><path class="street-line" d="M42 98V26C42 16 62 14 64 26M34 98H50"/><circle class="street-light" cx="64" cy="34" r="7"/></g>`
    + `<g transform="translate(0 ${r(wave(258, 98))})"><path class="street-line" d="M220 98V48L258 20 296 48V98M208 98H308M262 98V62H282V98"/><path class="${lit ? "street-light" : "street-window"}" d="M231 58h18v18h-18Z"/></g>`
    + FEET.map(([fx, fy, turn, scale], i) => seen(feet[i]) ? `<path class="street-foot" d="M-5 2C-8-9-5-17 0-17 6-17 7-8 5 2ZM-4 6H4C5 12 3 15 0 15S-5 12-4 6Z" transform="translate(${fx} ${fy}) rotate(${turn}) scale(${scale})" opacity="${o(feet[i])}"/>` : "").join("")
    + `<path class="street-pool" d="${pool}"/><path class="street-glint" d="${post}q4 9 13 5"/>`
    + (drops ? `<path class="street-rain" d="${drops}"/>` : "");
}

export function fillPuddle(root, words = puddle) {
  const [scene, step, rainfall, status] = ["scene", "step", "rain", "status"].map(part => root.querySelector(`[data-part="${part}"]`));
  const full = count => 1 - count * 0.05;
  let steps = 0, size = 1, feet = [0, 0, 0, 0, 0], before = { size, feet }, raining = false, source = POOL;

  const street = gesture(scene, p => {
    const home = steps === FEET.length;
    let frame = { lit: home };
    if (p < 1 && raining) frame = { force: 0.022 * (1 - p), phase: p * 30, rain: p, lit: before.feet[4] > 0.9 && p < 0.3 };
    else if (p < 1) {
      const reach = 20 + 330 * settle(p), lift = -15 * (1 - p) ** 1.4, [ox, oy] = source;
      frame = {
        force: 0.075 * (1 - p) ** 2, phase: p * 26, lit: home && (p > 0.85 || before.feet[4] === 1),
        wave: (x, y) => {
          const d = Math.hypot(x - ox, (y - oy) * 1.7) - reach;
          return lift * (Math.exp((-d * d) / 700) + 0.45 * Math.exp(-((d + 58) ** 2) / 500));
        },
      };
    }
    size = mix(before.size, full(steps), ease(span(p, 0.15, raining ? 0.95 : 0.7)));
    feet = FEET.map((_, i) => mix(before.feet[i], +(i < steps), raining ? span(p, 0.15 + i * 0.1, 0.4 + i * 0.1) : settle(span(p, 0.45, 0.8))));
    scene.innerHTML = drawStreet({ size, feet, ...frame });
    step.style.cssText = `width:${r(62 * size)}%;height:${r(35 * size)}%`;
  }, 1500);

  function move(next, wet) {
    const now = { size, feet };
    street.finish();
    before = now; raining = wet; steps = next;
    street.play();
  }
  step.addEventListener("click", event => {
    const place = scene.getBoundingClientRect();
    source = event.detail && place.width ? [((event.clientX - place.left) / place.width) * 320, ((event.clientY - place.top) / place.height) * 260] : POOL;
    status.textContent = steps === FEET.length ? words.home : words.steps[steps + 1];
    move(Math.min(FEET.length, steps + 1), false);
  });
  rainfall.addEventListener("click", () => {
    status.textContent = words.rain[+(steps > 0)];
    move(0, true);
  });
  status.textContent = words.steps[0];
  root.querySelectorAll("[hidden]").forEach(node => { node.hidden = false; });
  scene.innerHTML = drawStreet();
}

if (globalThis.document && document.documentElement.dataset.roots !== "manual") {
  document.querySelectorAll(".one-root").forEach(root => growButton(root));
  document.querySelectorAll(".turn").forEach(turnWord);
  document.querySelectorAll(".street").forEach(root => fillPuddle(root));
}
