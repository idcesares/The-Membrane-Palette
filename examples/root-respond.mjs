// Respond. One request (what would you keep from this street?) and seven questions about what an answer is.
import { answers, calm, clamp, ease, list, mix, motion, o, r, span, spring, universe } from "./root.mjs";

export const words = {
  names: ["the dog", "the child", "the kite", "the man"], and: "and",
  has: ["shows who it leaves out", "stretches to fit more", "lights what it touches", "asks you something back", "keeps the ones before it", "hears the class afterwards", "changes language"],
  reads: does => `This answer ${does}.`,
  root: "This is the root. The answer is yours, and you can change your mind.", rootName: "The root",
  count: n => `Seven questions lead to 128 answers. ${n === 128 ? "You’ve opened all of them." : `${n} have grown here.`}`,
  kept: names => names ? `You kept ${names}.` : "You kept the sky and the pavement.",
  left: (names, several) => `${names[0].toUpperCase()}${names.slice(1)} ${several ? "were" : "was"} left out.`,
  same: n => ["Nobody in the class kept this picture.", "One person in the class kept the same picture.", "Two people in the class kept the same picture.", "Three people in the class kept the same picture.", "Four people in the class kept the same picture.", "The whole class kept the same picture."][n],
  back: "Choose a print on the line to go back to it.",
};
// Each frame tells another story, and the two languages don’t always agree.
const CAPTIONS = {
  "": ["Nobody yet.", "Só céu e calçada."],
  0: ["The dog saw it first.", "Um cachorro esperando."],
  "0,1": ["What did they see?", "Os dois olham para cima."],
  1: ["Hold on tight.", "De olho no céu."],
  "0,1,2": ["Almost everyone.", "A tarde quase inteira."],
  "1,2": ["It might still get away.", "Uma tarde de pipa."],
  2: ["It got away.", "Ninguém segura a pipa."],
  "1,2,3": ["Two people, one string.", "De quem é a pipa?"],
  "2,3": ["He only just let go.", "Ele quase pegou."],
  3: ["Running from what?", "Um homem com pressa."],
};
const PEOPLE = [
  { x: 52, asks: ["So who barks?", "E quem late?"] },
  { x: 134, asks: ["Who’s holding the string?", "E quem segura a linha?"] },
  { x: 224, asks: ["What is everyone looking at?", "E para onde estão olhando?"] },
  { x: 306, asks: ["Who’s doing the running?", "E quem está correndo?"] },
];
// An illustrative class.
const CLASS = [["Ana", 222], ["Bento", 142], ["Caio", 212], ["Dora", 98], ["Elis", 262]];
const STREET = 110, GROUND = 187, TOP = 112, FOOT = 306;

const width = elastic => 150 + 46 * elastic;
const slack = elastic => 5 + 17 * elastic; // An elastic edge needs room to stretch.
export const reach = elastic => [width(elastic) / 2 + slack(elastic), 360 - slack(elastic) - width(elastic) / 2];
const sides = (at, elastic) => { const w = width(elastic), x = clamp(at, ...reach(elastic)); return [x - w / 2, x + w / 2]; };
export const inside = (at, elastic) => { const [a, b] = sides(at, elastic); return PEOPLE.map(({ x }, i) => x > a && x < b ? i : -1).filter(i => i >= 0); };
export const caption = kept => CAPTIONS[kept.join()] ?? CAPTIONS[""];
// Whoever is left out leans toward the frame: the sign is the side, the size is how much they want in.
function longing(at, elastic) {
  const [a, b] = sides(at, elastic), kept = inside(at, elastic);
  return PEOPLE.map(({ x }, i) => kept.includes(i) ? 0 : Math.sign((a + b) / 2 - x) * clamp(Math.min(Math.abs(x - a), Math.abs(x - b)) / 40 + 0.45, 0, 1));
}
export const still = (at, is, prints = []) => ({ at, speed: 0, is, lean: longing(at, is[1]), hop: [0, 0, 0, 0], wind: 0, sway: 0, since: 1, landing: 1, prints });

/* The street --------------------------------------------------------- */

const ROOFS = "M0 166H18V150L34 138 50 150V166H88V132H112V166H164L180 146 196 166V128H214V166H246V144H276V166H318L336 148 354 166H360";
const WINDOWS = [[30, 150], [95, 140], [175, 154], [201, 136], [255, 151], [331, 156]];
const STARS = [[40, -78, 1], [96, -38, 0.7], [150, -84, 0.8], [214, -52, 1], [338, -88, 0.7], [250, -92, 0.6]];

function person(i, lean, hop, wind, dark) {
  const pose = `translate(${r(lean * 5)} ${GROUND}) skewX(${r(-lean * 15)}) scale(${(1 - hop * 0.1).toFixed(3)} ${(1 + hop * 0.16).toFixed(3)}) translate(0 ${-GROUND})`;
  const eye = (x, y) => `<circle class="${dark ? "respond-eye" : "respond-ink"}" cx="${x}" cy="${y}" r="${dark ? 3.4 : 1.8}"/>`;
  const drawn = [
    () => `<path class="respond-line" d="M34 172c-7-2-9-9-6-15" transform="rotate(${r(wind * 26 + hop * 30)} 34 172)"/><path class="respond-line respond-body" d="M34 176c-2-14 6-20 18-20h16c4 0 6 3 6 8v12M44 176v-9M66 176v-9M70 157c0-9 4-13 11-13l7 5-3 7H76"/>${eye(79, 150)}`,
    () => `<path class="respond-line respond-body" d="M120 176l5-26c1-8 16-8 17 0l5 26Z"/><path class="respond-line" d="M127 176v10M140 176v10M142 150l14-16M124 151l-9 12"/><circle class="respond-line respond-body" cx="135" cy="128" r="12"/>${eye(141, 123)}`,
    null,
    () => `<path class="respond-line" d="M303 138l-14 22 8 24M303 160l16 8 4 18M303 138l-20-10-14-14M306 140l16 10 10-8"/><path class="respond-line respond-body" d="M296 162c-2-14 2-26 10-28s13 8 11 28Z"/><circle class="respond-line respond-body" cx="305" cy="118" r="11"/>${eye(299, 115)}`,
  ][i]();
  return `<g transform="${pose}">${drawn}</g>`;
}
function kite(lean, hop, wind, [hx, hy]) {
  const turn = lean * 24 + wind * 22, x = 224 + lean * 8 + wind * 10, y = 50 - hop * 12, a = turn * Math.PI / 180;
  const tx = x - Math.sin(a) * 31, ty = y + Math.cos(a) * 31;
  return `<path class="respond-thread" d="M${r(hx)} ${r(hy)}Q${r((hx + tx) / 2 + 8 - wind * 16)} ${r((hy + ty) / 2 + 12 + Math.abs(wind) * 10)} ${r(tx)} ${r(ty)}"/>`
    + `<g transform="translate(${r(x)} ${r(y)}) rotate(${r(turn)}) translate(-224 -50)"><path class="respond-kite" d="M224 22l20 25-20 34-20-34Z"/><path class="respond-line" d="M224 22v59M204 47h40M224 81c${r(8 + wind * 14)} 6-6 11 3 17s-4 10 2 16"/></g>`;
}
function street(e, { evening = 0, dark = false, people = [0, 1, 2, 3] } = {}) {
  const [a, b] = sides(e.at, e.is[1]), lit = x => evening * (1 - span(Math.max(a - x, x - b, 0), 4, 74)), sky = 1 - e.is[4];
  const lean = e.lean.map(value => value * e.is[0]), hand = [156 + lean[1] * 5 + Math.tan(lean[1] * 15 * Math.PI / 180) * 53, 134 - e.hop[1] * 6];
  let s = '<path class="respond-sky" d="M0-110H360V310H0Z"/>';
  // The sky rests when the clothesline arrives.
  if (sky > 0.01) s += dark
    ? `<g class="respond-moon" opacity="${o(sky)}"><path d="M.3-.95A1 1 0 1 0 .95.3 .78.78 0 0 1 .3-.95Z" transform="translate(292 -56) scale(17)"/>${STARS.map(([x, y, size]) => `<path d="M0-5 1.3-1.3 5 0 1.3 1.3 0 5-1.3 1.3-5 0-1.3-1.3Z" transform="translate(${x} ${y}) scale(${size})"/>`).join("")}</g>`
    : `<path class="respond-thread" opacity="${o(sky)}" d="M${r(250 + e.wind * 14)}-46c-12 0-14-16-2-18 0-16 24-18 28-5 10-7 22 0 19 10 12 2 10 13 0 13ZM${r(58 - e.wind * 10)}-72q7-8 12 0q5-8 12 0M${r(98 - e.wind * 6)}-56q5-6 9 0q4-6 9 0"/>`;
  s += `<path class="respond-far" d="${ROOFS}"/>` + WINDOWS.map(([x, y]) => {
    const pane = `M${x - 4} ${y - 5}h8v9h-8Z`;
    return `<path class="respond-far" d="${pane}"/>${lit(x) > 0.02 ? `<path class="respond-lit" d="${pane}" opacity="${o(lit(x))}"/>` : ""}`;
  }).join("");
  s += '<path class="respond-ground" d="M0 187C70 184 130 189 190 186S310 188 360 186V310H0Z"/><path class="respond-line" d="M0 187C70 184 130 189 190 186S310 188 360 186"/>';
  if (people.includes(2)) s += kite(lean[2], e.hop[2], e.wind, hand);
  return s + [0, 1, 3].filter(i => people.includes(i)).map(i => person(i, lean[i], e.hop[i], e.wind, dark)).join("");
}
// Elastic gives way to the movement and to whoever pulls from outside.
function frame(e) {
  const elastic = e.is[1], [a, b] = sides(e.at, elastic), x = (a + b) / 2, y = (TOP + FOOT) / 2, drag = clamp(e.speed * 0.055, -34, 34) * elastic;
  const pull = side => elastic * e.is[0] * 13 * Math.max(0, ...e.lean.map((value, i) => side * (PEOPLE[i].x - x) > 0 ? Math.abs(value) : 0));
  const left = elastic * 9 + pull(-1) + drag, right = elastic * 9 + pull(1) - drag, high = elastic * 8 - Math.abs(drag) * 0.7;
  return `M${r(a)} ${TOP}Q${r(x)} ${r(TOP - high)} ${r(b)} ${TOP}Q${r(b + right * 1.7)} ${y} ${r(b)} ${FOOT}Q${r(x)} ${r(FOOT + high)} ${r(a)} ${FOOT}Q${r(a - left * 1.7)} ${y} ${r(a)} ${TOP}Z`;
}

/* What the questions bring ------------------------------------------- */

const SLOT = 66, HELD = 5;
export const slot = i => 48 + SLOT * i;
const line = x => 16 + 14 * Math.sin(Math.PI * x / 360);
const developed = new Map();
function print(at, elastic) {
  const key = `${r(at)} ${elastic}`;
  if (!developed.has(key)) {
    const [a, b] = sides(at, elastic), e = still(at, [0, elastic, 0, 0, 0, 0, 0]);
    developed.set(key, `<rect class="respond-print" x="-24" y="4" width="48" height="58" rx="2"/><svg x="-20" y="8" width="40" height="46" viewBox="${r(a)} 10 ${r(b - a)} 190" preserveAspectRatio="xMidYMid slice">${street(e, { people: inside(at, elastic) })}</svg><path class="respond-peg" d="M-3-3h6v12h-6Z"/>`);
  }
  return developed.get(key);
}
// Every answer becomes a print and stays on the line. The oldest makes room.
function clothesline(e) {
  const prints = e.prints.slice(-HELD), shift = e.prints.length > HELD ? 1 - ease(e.landing) : 0, [a, b] = sides(e.at, e.is[1]);
  const hung = prints.map(([at, elastic], i) => {
    const x = slot(i) + SLOT * shift, y = line(x), p = i === prints.length - 1 ? ease(e.landing) : 1;
    return p < 1
      ? `<g transform="translate(${r(mix((a + b) / 2, x, p))} ${r(mix(TOP, y, p) - 26 * Math.sin(Math.PI * p))}) scale(${mix(2.6, 1, p).toFixed(2)}) rotate(${r(-14 * Math.sin(Math.PI * p))})" opacity="${o(p * 4)}">${print(at, elastic)}</g>`
      : `<g transform="translate(${r(x)} ${r(y)}) rotate(${r(e.sway * (i % 2 ? 0.8 : 1.1) + (i % 3 - 1) * 1.6)})">${print(at, elastic)}</g>`;
  });
  return `<g data-theme="light" opacity="${o(e.is[4])}"><path class="respond-thread" d="M0 16Q180 ${r(44 + Math.abs(e.sway) * 2)} 360 16"/>${hung.join("")}</g>`;
}
// The class shows its answers only after yours.
function classmates(e) {
  return `<g opacity="${o(e.is[5])}">${CLASS.map(([name, at], i) => {
    const p = ease(span(e.since, i * 0.12, 0.5 + i * 0.12));
    if (p < 0.02) return "";
    const w = (136 + (i * 23) % 40) * p, x = clamp(at - w / 2, 4, 356 - w), y = 122 + i * 17;
    const label = p > 0.7 ? `<g opacity="${o(span(p, 0.7, 1))}"><rect class="respond-sky" x="${r(x)}" y="${y - 8}" width="${name.length * 8 + 9}" height="16" rx="3"/><text class="respond-name-start" x="${r(x + 5)}" y="${y + 4}">${name}</text></g>` : "";
    return `<path class="respond-other" d="M${r(x)} ${y}h${r(w)}v${178 - i * 13}h${r(-w)}Z" opacity="${o(p)}"/>${label}`;
  }).join("")}</g>`;
}
// Whoever is closest outside asks about what the picture lost.
function reply(e) {
  const [a, b] = sides(e.at, e.is[1]), kept = inside(e.at, e.is[1]), p = ease(span(e.since, 0.25, 0.8)) * e.is[3];
  const near = PEOPLE.filter((_, i) => !kept.includes(i)).sort((one, two) => Math.max(a - one.x, one.x - b) - Math.max(a - two.x, two.x - b))[0];
  if (!near || p < 0.02) return "";
  const text = near.asks[+(e.is[6] > 0.5)], w = r(text.length * 7.9 + 26), x = r(clamp(near.x - w / 2, 8, 352 - w)), y = 324;
  return `<g opacity="${o(p * 2)}" transform="translate(${near.x} ${y - 12}) scale(${mix(0.3, 1, p).toFixed(3)}) translate(${-near.x} ${12 - y})"><path class="respond-balloon" d="M${r(x + 10)} ${y}H${near.x - 7}L${near.x} ${y - 13} ${near.x + 7} ${y}H${r(x + w - 10)}a10 10 0 0 1 10 10v10a10 10 0 0 1-10 10H${r(x + 10)}a10 10 0 0 1-10-10v-10a10 10 0 0 1 10-10Z"/><text class="respond-asks" x="${r(x + w / 2)}" y="${y + 20}">${text}</text></g>`;
}

export function drawAnswer(id, e) {
  const [, elastic, light, asks, kept, others, language] = e.is, shape = frame(e), [a, b] = sides(e.at, elastic), place = `transform="translate(0 ${STREET})"`;
  let s = `<g data-theme="light"><g ${place}>${street(e)}</g>`;
  if (light < 1) s += `<path class="respond-veil" fill-rule="evenodd" d="M0 0H360V420H0Z${shape}" opacity="${o(0.72 * (1 - light))}"/>`;
  s += "</g>";
  if (light) {
    s += `<g data-theme="dark" opacity="${o(light)}"><g ${place}>${street(e, { evening: 1, dark: true })}</g></g><path class="respond-halo" d="${shape}" opacity="${o(light * 0.35)}"/>`;
    s += `<clipPath id="${id}-light"><path d="${shape}"/></clipPath><g data-theme="light" clip-path="url(#${id}-light)" opacity="${o(light)}"><g ${place}>${street(e, { evening: 1 })}</g><path class="respond-warm" d="${shape}"/></g>`;
  }
  if (kept > 0.01) s += clothesline(e);
  s += `<g data-theme="${light > 0.5 ? "dark" : "light"}">`;
  if (others > 0.01) s += classmates(e);
  s += `<path class="respond-edge" d="${shape}"/>`;
  if (elastic < 0.99) s += `<path class="respond-corners" d="M${r(a)} ${TOP + 24}V${TOP}h24M${r(b - 24)} ${TOP}h24v24M${r(b)} ${FOOT - 24}v24h-24M${r(a + 24)} ${FOOT}h-24v-24" opacity="${o(1 - elastic)}"/>`;
  if (elastic > 0.01) s += `<path class="respond-elastic" d="${shape}" opacity="${o(elastic)}"/>`;
  if (asks > 0.01) s += reply(e);
  const [one, two] = caption(inside(e.at, elastic));
  s += `<text class="respond-caption" x="180" y="${r(mix(390, 380, language))}">${one}</text>`;
  if (language > 0.01) s += `<text class="respond-caption respond-translation" x="180" y="${r(mix(412, 405, language))}" opacity="${o(language)}">${two}</text>`;
  return `${s}</g>`;
}

/* The page ----------------------------------------------------------- */

export function keepStreet(root) {
  const [stage, scene, slider] = ["stage", "scene", "slider"].map(part => root.querySelector(`[data-mp-part="${part}"]`));
  let mask = 3, target = +slider.value, held = null, touched = null, asked = false, told;
  const e = still(target, answers(mask), [[target, 1]]);
  const speed = { is: Array(7).fill(0), lean: Array(4).fill(0), hop: Array(4).fill(0), wind: 0, sway: 0 };
  const elastic = () => (mask >> 1) & 1, place = x => clamp(x, ...reach(elastic())), picture = () => inside(target, elastic()).join();

  function step(dt) {
    const is = answers(mask), before = inside(e.at, e.is[1]), was = e.speed;
    // In the hand the frame follows the finger. Let go, it arrives alone. Elastic arrives and still sways.
    const [stiffness, damping] = held ? [900, 52] : [190, mix(26, 11, is[1])];
    e.speed += (stiffness * (place(target) - e.at) - damping * e.speed) * dt;
    e.at += e.speed * dt;
    is.forEach((value, i) => { spring(e.is, speed.is, i, value, 110, 20, dt); e.is[i] = clamp(e.is[i], 0, 1); });
    const now = inside(e.at, e.is[1]), want = longing(e.at, e.is[1]);
    PEOPLE.forEach((_, i) => {
      if (before.includes(i) !== now.includes(i)) speed.hop[i] += now.includes(i) ? 13 : -8;
      spring(e.lean, speed.lean, i, want[i], 95, 8.5, dt);
      spring(e.hop, speed.hop, i, 0, 260, 11, dt);
    });
    spring(e, speed, "wind", clamp(e.speed / 420, -1, 1), 70, 6, dt);
    speed.sway += clamp((e.speed - was) / dt * 0.0009, -3, 3) * dt * 60;
    spring(e, speed, "sway", 0, 60, 3.6, dt);
    e.sway = clamp(e.sway, -16, 16);
    e.landing = Math.min(1, e.landing + dt / 0.85);
    if (held) e.since = Math.max(0, e.since - dt * 6);
  }
  const near = (value, goal, by) => Math.abs(value - goal) < by;
  function settled(time) {
    const arrived = !held && near(e.at, place(target), 0.3) && near(e.speed, 0, 2);
    if (arrived) { answer(); e.since = Math.min(1, e.since + time / 1.1); }
    return arrived && e.since === 1 && e.landing === 1 && near(speed.wind, 0, 0.03) && near(e.wind, 0, 0.01) && near(e.sway, 0, 0.15) && near(speed.sway, 0, 0.6)
      && [...speed.is, ...speed.lean, ...speed.hop].every(value => near(value, 0, 0.03)) && e.is.every((value, i) => near(value, (mask >> i) & 1, 0.004));
  }
  function rest() {
    if (!held) answer();
    Object.assign(e, still(place(target), answers(mask), e.prints));
    for (const values of [speed.is, speed.lean, speed.hop]) values.fill(0);
    speed.wind = speed.sway = 0;
  }
  const paint = () => { scene.innerHTML = drawAnswer("respond-now", e); };
  // An answer counts once the frame rests: it becomes a print, and the class shows theirs.
  function answer() {
    if (!asked) return;
    asked = false;
    if (told === picture()) return;
    told = picture();
    e.prints = [...e.prints, [place(target), elastic()]];
    e.landing = 0;
    const kept = inside(target, elastic()), left = words.names.filter((_, i) => !kept.includes(i));
    const said = [words.kept(list(kept.map(i => words.names[i]), words.and)), words.left(list(left, words.and), left.length > 1)];
    if (mask & 32) said.push(words.same(CLASS.filter(([, at]) => inside(at, 0).join() === told).length));
    if (mask & 16) said.push(words.back);
    grown.say(said.join(" "));
  }
  const loop = motion({ step, still: settled, rest, paint, after: () => { if (!held) grown.grow(); } });
  const grown = universe(root, {
    words, here: mask, parents: [[0, null], [1, 0], [2, 0], [3, 1]],
    thumb: version => drawAnswer(`respond-${version}`, still(target, answers(version), e.prints.length > 2 ? e.prints.slice(-3) : [[95, 0], [240, 0], [179, 0]])),
    change(version) { mask = version; told = picture(); aim(target, false); },
  });
  function aim(x, counts = true) {
    target = place(x);
    asked ||= counts;
    e.since = held ? e.since : 0;
    slider.value = target;
    slider.setAttribute("aria-valuetext", caption(inside(target, elastic()))[0]);
    loop.wake();
  }

  // Drag to carry the frame, press the street to call it, press a print to go back to it. The slider does the same by keyboard.
  const point = event => { const box = stage.getBoundingClientRect(); return [(event.clientX - box.left) / box.width * 360, (event.clientY - box.top) / box.height * 420]; };
  stage.addEventListener("pointerdown", event => {
    if (event.button) return;
    const [x, y] = point(event), [a, b] = sides(e.at, e.is[1]);
    touched = { x, y, offset: x > a && x < b ? x - e.at : 0, id: event.pointerId };
    stage.setPointerCapture?.(event.pointerId); // From the first touch, so a quick hand that leaves the street keeps its frame.
  });
  stage.addEventListener("pointermove", event => {
    if (touched?.id !== event.pointerId) return;
    const [x] = point(event);
    if (!held && Math.abs(x - touched.x) > 4) held = touched;
    if (held) aim(x - held.offset);
  });
  function release(event) {
    if (touched?.id !== event.pointerId) return;
    const { x, y } = touched, dragged = held;
    touched = held = null;
    if (dragged) return aim(target);
    if (event.type !== "pointerup") return;
    if (!(mask & 16) || y > 92) return aim(x);
    const print = e.prints.slice(-HELD).find((_, i) => Math.abs(slot(i) - x) < SLOT / 2);
    if (print) aim(print[0]);
  }
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  slider.addEventListener("input", () => aim(+slider.value));

  told = picture();
  root.querySelectorAll("[hidden]").forEach(node => { node.hidden = false; });
  paint();
  grown.grow();
}

const page = globalThis.document?.querySelector("#respond");
if (page) keepStreet(page);
