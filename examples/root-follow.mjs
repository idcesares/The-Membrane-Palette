// Follow. One photograph coming up in a tray (what is appearing?) and seven questions about what a wait is.
import { answers, calm, clamp, ease, list, mix, motion, o, r, span, spring, universe } from "./root.mjs";

export const words = {
  parts: ["the window", "the street", "someone on the pavement", "the sign", "a cat"], and: "and",
  came: ["You can make out a window.", "Now there’s a street, and it has been raining.", "Someone is on the pavement.", "You can read the sign.", "There’s a cat nobody had seen."],
  lines: { blank: "Still blank.", parts: ["A window.", "A wet street.", "Someone passing.", "It’s open.", "And a cat."], done: "It’s all here.", night: "It’s night now.", stuck: "Stuck here." },
  can: ["Open the window", "Float a paper boat in the puddle", "Wave hello", "Turn the sign", "Call the cat"],
  try: ["It already opens.", "The puddle is ready for a paper boat.", "You can already wave.", "The sign already turns.", "The cat already answers. Sometimes."],
  did: ["The window opened.", "The boat went off.", "They waved back.", "The sign turned.", "The cat came down to the pavement."], undid: ["The window closed.", "The boat came back to your hand.", "The hand came down.", "The sign turned back.", "The cat went back to the window, as if it had never left."],
  open: "OPEN", closed: "CLOSED", hi: "hi",
  // Illustrative company.
  who: ["Ana", "Bento", "Caio"], saw: name => `${name} saw it first.`,
  blank: "A blank sheet. What might be on it?", begin: "The paper is still blank.",
  stopped: parts => `You stopped here: ${parts}. It’s a photograph too.`, stoppedBlank: "You stopped before anything came up.",
  done: "Ready, with everything it had to show.", late: "Ready. If nobody stops it, it will go too far.", dusk: "You stopped at dusk. It’s a photograph too.", night: "It went too far, and night fell. It’s a photograph too.",
  stuck: part => `Stuck. A bubble sits right over ${part}. The rest is ready.`, pop: "Burst the bubble", popped: "The bubble burst, and the photograph goes on.",
  here: "It starts coming up from here.",
  buttons: { reveal: "Develop", stop: "Stop here", go: "Keep going", more: "A little more", again: "Another sheet" },
  has: ["is the photograph itself", "says what you can already do", "starts where you touch", "shows the place of what is missing", "can go too far", "tells you when it is stuck", "has company"],
  reads: does => `This wait ${does}.`,
  root: "This is the root. It tells the truth about what is ready, and you can stop.", rootName: "The root",
  count: n => `Seven questions lead to 128 waits. ${n === 128 ? "You’ve opened all of them." : `${n} have grown here.`}`,
};

const PARTS = 5, SECONDS = 2.1, STUCK = 3, NIGHT = 7;
// The photograph is drawn on a sheet of 340 by 220 and laid in the tray.
const SCALE = 0.88, onTray = ([x, y]) => [30 + (x - 10) * SCALE, 92 + (y - 10) * SCALE], onSheet = (x, y) => [(x - 30) / SCALE + 10, (y - 92) / SCALE + 10];
const CENTER = [[97, 88], [150, 196], [228, 140], [292, 66], [122, 124]];
const CUE = [[150, 30], [92, 188], [208, 106], [336, 50], [140, 112]];
const TOUCH = [[97, 66], [108, 202], [228, 146], [292, 62], [122, 128]];

/* What comes up ------------------------------------------------------ */

const at = (x, y, inner, more = "") => `<g transform="translate(${r(x)} ${r(y)})${more}">${inner}</g>`;
const PART = [
  (did, dark) => {
    const open = ease(did), leaf = 22 * open;
    return `<path class="follow-line follow-body" d="M44 30H150V148H44Z"/><path class="${dark || open > 0.5 ? "follow-lit" : "follow-pane"}" d="M52 38H93V84H52ZM101 38H142V84H101ZM52 92H93V140H52ZM101 92H142V140H101Z"/>${open > 0.02 ? `<path class="follow-line follow-body" d="M44 30L${r(44 - leaf)} ${r(30 + leaf * 0.5)}V${r(148 + leaf * 0.5)}L44 148ZM150 30L${r(150 + leaf)} ${r(30 + leaf * 0.5)}V${r(148 + leaf * 0.5)}L150 148Z" opacity="${o(open * 2)}"/>` : ""}`;
  },
  did => {
    const boat = ease(did);
    return `<path class="follow-line" d="M24 172C96 168 170 176 336 170M24 212C120 208 220 218 336 210"/><path class="follow-puddle" d="M84 194c18-9 78-9 92 0s-20 15-48 14-60-5-44-14Z"/><path class="follow-ripple" d="M104 200q10-4 20 0M138 203q8-3 16 0"/>${boat > 0.02 ? at(mix(96, 132, boat), 200, '<path class="follow-line follow-body" d="M-15-5L15-5 9 4H-9ZM0-5L-8-5 0-18 8-5Z"/>', ` scale(${boat.toFixed(2)})`) : ""}`;
  },
  did => {
    const up = ease(did), a = mix(0.7, -1.05, up), hand = [234 + 24 * Math.cos(a), 136 + 24 * Math.sin(a)];
    return `<path class="follow-line follow-body" d="M212 176l5-42c2-10 19-10 21 0l5 42Z"/><path class="follow-warm" d="M214 158h27l2 18h-31Z"/><circle class="follow-line follow-body" cx="227" cy="113" r="11"/><path class="follow-line" d="M234 136L${r(hand[0])} ${r(hand[1])}"/>${up > 0.3 ? `<text class="follow-hi" x="266" y="116" opacity="${o((up - 0.3) * 2)}">${words.hi}</text>` : ""}`;
  },
  did => {
    const turn = Math.cos(Math.PI * ease(did)), wide = Math.max(0.04, Math.abs(turn));
    return `<path class="follow-line" d="M262 30V52M322 30V52M252 30H332"/><g transform="translate(292 68) scale(${wide.toFixed(3)} 1)"><path class="follow-line ${turn > 0 ? "follow-body" : "follow-shut"}" d="M-42-16H42V16H-42Z"/><text class="follow-sign" x="0" y="5">${turn > 0 ? words.open : words.closed}</text></g>`;
  },
  (did, dark) => {
    const down = ease(did);
    return at(62 * down, 72 * down - 34 * Math.sin(Math.PI * down), `<path class="${dark ? "follow-line follow-body" : "follow-cat"}" d="M108 140c-2-14 3-20 9-21l-2-11 6 5h6l6-5-1 12c6 5 8 12 6 20Z"/><path class="follow-tail" d="M137 138c9 0 9-9 5-13"/><path class="follow-eyes" d="M118.5 118h.1M127.5 118h.1"/>`);
  },
];
const GHOST = ["M44 30H150V148H44ZM97 30V148M44 88H150", "M24 172C96 168 170 176 336 170M24 212C120 208 220 218 336 210", "M212 176l5-42c2-10 19-10 21 0l5 42ZM216 113a11 11 0 1 0 22 0 11 11 0 1 0-22 0", "M250 52H334V84H250Z", "M108 140c-2-14 3-20 9-21l-2-11 6 5h6l6-5-1 12c6 5 8 12 6 20Z"];

// Each part brings its own piece of light: a wall, the pavement, a shadow, the shop.
const TONE = ["M10 10H196V171H10Z", "M10 171H350V230H10Z", "M196 178c10-8 52-8 62 0s-10 9-30 9-40-3-32-9Z", "M214 94H350V170H214ZM214 94L226 84H350V94Z", ""];
const REACH = [150, 236, 82, 104, 52];

// Ink arrives as a stain with an uneven edge.
function stain([x, y], size, p, seed) {
  const d = [];
  for (let j = 0; j < 36; j++) { const a = j / 36 * Math.PI * 2, w = size * (1 + 0.13 * Math.sin(3 * a + seed * 2 + p * 3) + 0.07 * Math.sin(5 * a - p * 5 + seed)); d.push(`${r(x + Math.cos(a) * w)} ${r(y + Math.sin(a) * w)}`); }
  return `M${d.join("L")}Z`;
}

const place = (e, part) => e.order.indexOf(part);
export const ready = e => e.order.filter((_, n) => e.k >= n + 0.85);

function sheet(e, id, dark) {
  const [ink] = e.is;
  let s = "";
  for (const part of [0, 1, 3, 4, 2]) {
    const p = span(e.k, place(e, part), place(e, part) + 1);
    if (p <= 0) continue;
    const drawn = `${TONE[part] ? `<path class="follow-tone-${part}" d="${TONE[part]}"/>` : ""}${PART[part](e.did[part], dark)}`, clear = mix(ease(span(p, 0.86, 1)), 1, ink);
    if (clear < 0.01) continue;
    // A stain that covers the sheet no longer needs an edge.
    const from = e.from[part] ?? CENTER[part], size = (REACH[part] + Math.hypot(from[0] - CENTER[part][0], from[1] - CENTER[part][1])) * p ** 0.8, edge = p < 1 && ink > 0.01 ? stain(from, mix(400, size, ink), p, part) : "";
    s += edge ? `<clipPath id="${id}-${part}"><path d="${edge}"/></clipPath><g clip-path="url(#${id}-${part})" opacity="${o(clear)}"><path class="follow-wet" d="M10 10H350V230H10Z" opacity="${o((1 - p) * 1.4)}"/>${drawn}</g><path class="follow-edge" d="${edge}" opacity="${o(ink * Math.min(1, (1 - p) * 2.5))}"/>` : clear < 1 ? `<g opacity="${o(clear)}">${drawn}</g>` : drawn;
  }
  return s;
}

/* The tray ----------------------------------------------------------- */

const FACE = [[70, 0], [152, 1], [234, 2]];
export function drawWait(id, e) {
  const [ink, cues, finger, ghosts, , , company] = e.is, over = span(e.k, PARTS, NIGHT), tilt = Math.sin(e.now * 2.6) * e.rock, done = ready(e);
  let s = `<path class="follow-table" d="M0 0H360V420H0Z"/>`;
  // The red lamp is on only while something is happening.
  const lit = Math.min(1, e.rock);
  s += `<path class="follow-line" d="M326 0V14"/><path class="follow-line follow-body" d="M308 30C308 10 344 10 344 30Z"/><circle class="follow-line follow-body" cx="326" cy="33" r="6"/>${lit > 0.02 ? `<circle class="follow-warm" cx="326" cy="33" r="5" opacity="${o(lit)}"/>` : ""}`;
  // Whoever waits with you leans over the edge and looks where the last thing came up.
  if (company > 0.01) {
    const look = done.length ? onTray(CENTER[done.at(-1)]) : [180, 200];
    s += `<g opacity="${o(company)}">${FACE.map(([x, who]) => {
      const mine = done.length && (done.length - 1) % 3 === who, hop = mine ? 9 * Math.sin(Math.PI * span(e.since, 0, 0.5)) : 0, y = 45 + 40 * (1 - company) - hop, dx = clamp((look[0] - x) / 40, -4, 4), wide = mine ? 1 : 0;
      return `<path class="follow-line follow-shirt-${who}" d="M${x - 26} 80C${x - 26} ${r(y + 16)} ${x + 26} ${r(y + 16)} ${x + 26} 80Z"/><circle class="follow-line follow-body" cx="${x}" cy="${r(y)}" r="17"/><circle class="follow-ink" cx="${r(x - 5 + dx)}" cy="${r(y + 3)}" r="${1.7 + wide * 0.6}"/><circle class="follow-ink" cx="${r(x + 5 + dx)}" cy="${r(y + 3)}" r="${1.7 + wide * 0.6}"/>${wide ? `<circle class="follow-line" cx="${r(x + dx)}" cy="${r(y + 10)}" r="2.2"/>` : `<path class="follow-line" d="M${r(x - 4 + dx)} ${r(y + 9)}q4 3 8 0"/>`}`;
    }).join("")}</g>`;
  }
  s += `<g transform="rotate(${tilt.toFixed(2)} 180 190)"><path class="follow-line follow-tray" d="M26 70H334Q350 70 349 86L342 300Q341 314 327 314H33Q19 314 18 300L11 86Q10 70 26 70Z"/><path class="follow-bath" d="M30 80H330Q339 80 339 90L332 294Q332 303 323 303H37Q28 303 28 294L21 90Q21 80 30 80Z"/>`;
  for (const [y, side] of [[86, 1], [297, -1]]) s += `<path class="follow-ripple" d="M40 ${y}${Array.from({ length: 10 }, (_, i) => `q14 ${r(side * Math.sin(e.now * 5 + i) * e.rock * 3 - 2)} 28 0`).join("")}"/>`;
  // The photograph keeps its own light, whatever the theme of the room.
  s += `<clipPath id="${id}-paper"><path d="M10 10H350V230H10Z"/></clipPath><g transform="translate(${r(21.2 + tilt * 1.5)} 83.2) scale(${SCALE})" data-theme="light"><path class="follow-paper" d="M10 10H350V230H10Z"/><g clip-path="url(#${id}-paper)">`;
  if (ghosts > 0.01) s += `<g opacity="${o(ghosts)}">${GHOST.map((d, part) => { const p = span(e.k, place(e, part), place(e, part) + 1); return p < 1 ? `<path class="follow-ghost" d="${d}" opacity="${o(1 - p)}"/>` : ""; }).join("")}</g>`;
  if (over < 1) s += sheet(e, `${id}-day`, false);
  // Left in the bath too long, the paper darkens from its edges and the street has its night.
  if (over > 0.005) s += `${over < 1 ? `<clipPath id="${id}-dusk"><path clip-rule="evenodd" d="M0 0H360V240H0Z${stain([180, 128], 236 * (1 - over) ** 0.8, over, 2)}"/></clipPath>` : ""}<g data-theme="dark"${over < 1 ? ` clip-path="url(#${id}-dusk)"` : ""}><path class="follow-paper" d="M10 10H350V230H10Z"/><path class="follow-star" d="M186 34h.1M214 62h.1M172 78h.1M232 26h.1M196 104h.1M336 118h.1M270 112h.1M30 24h.1"/>${sheet(e, `${id}-night`, true)}</g>`;
  s += "</g>";
  // The mark of a finger stays where the photograph was asked to begin.
  if (finger > 0.01) { const [x, y] = e.finger; s += `<g opacity="${o(finger)}" transform="translate(${r(x)} ${r(y)})"><path class="follow-finger" d="M-3 9C-5 3-4-4 0-4S5 3 3 9M-8 8C-11-1-8-10 0-10S11-1 8 8M-13 5C-15-7-9-16 0-16S15-7 13 5M0 1V10"/></g>`; }
  if (cues > 0.01) s += done.map(part => { const [x, y] = CUE[part], d = part === 4 ? [62 * ease(e.did[4]), 72 * ease(e.did[4])] : [0, 0]; return `<g opacity="${o(cues)}"><circle class="follow-cue" cx="${r(x + d[0])}" cy="${r(y + d[1])}" r="9"/><circle class="follow-dot" cx="${r(x + d[0])}" cy="${r(y + d[1])}" r="${r(5 * (1 - e.did[part]))}"/></g>`; }).join("");
  if (e.bubble > 0.01) { const [x, y] = CENTER[e.order[STUCK]], size = 34 * Math.min(1.25, e.bubble); s += `<circle class="follow-bubble" cx="${x}" cy="${y}" r="${r(size)}" opacity="${o(e.bubble > 1 ? (1.25 - e.bubble) * 4 : 1)}"/><path class="follow-shine" d="M${r(x - size * 0.6)} ${r(y - size * 0.2)}Q${r(x - size * 0.5)} ${r(y - size * 0.6)} ${r(x - size * 0.1)} ${r(y - size * 0.68)}" opacity="${o(e.bubble > 1 ? (1.25 - e.bubble) * 4 : 1)}"/>`; }
  s += "</g></g>";
  // The plainest wait: a bar that never runs ahead of what is ready.
  if (ink < 0.99) s += `<g opacity="${o(1 - ink)}"><path class="follow-track" d="M40 338H320"/>${e.k > 0.02 ? `<path class="follow-bar" d="M40 338H${r(40 + 280 * Math.min(1, e.k / PARTS))}"/>` : ""}</g>`;
  return `${s}<text class="follow-caption" x="180" y="${r(mix(382, 366, ink))}">${e.line}</text>`;
}
export const quiet = (k, is, more = {}) => {
  const e = { k, is, order: [0, 1, 2, 3, 4], from: [], finger: [306, 196], did: Array(PARTS).fill(0), now: 0, rock: 0, since: 9, bubble: is[5] && k > STUCK && k < STUCK + 0.5 ? 1 : 0, ...more };
  return { ...e, line: e.line ?? line(e) };
};
const line = e => { const done = ready(e); return e.k >= PARTS + 1 ? words.lines.night : e.k >= PARTS ? words.lines.done : done.length ? words.lines.parts[done.at(-1)] : words.lines.blank; };

/* The page ----------------------------------------------------------- */

function follow(root) {
  const part = name => root.querySelector(`[data-mp-part="${name}"]`), [stage, scene, touch, main] = ["stage", "scene", "touch", "main"].map(part);
  let mask = 1, running = false, popped = false, told = 1;
  const e = quiet(1.6, answers(mask)), speed = { is: Array(7).fill(0), did: Array(PARTS).fill(0), rock: [0], bubble: [0] }, want = Array(PARTS).fill(0);
  const on = n => (mask >> n) & 1, end = () => on(4) ? NIGHT : PARTS, stuck = () => on(5) && !popped && e.k >= STUCK + 0.3 && e.k < STUCK + 0.85;
  touch.innerHTML = words.can.map((label, i) => `<button type="button" hidden><span class="mp-visually-hidden">${label}</span></button>`).join("") + `<button type="button" hidden><span class="mp-visually-hidden">${words.pop}</span></button>`;
  const buttons = [...touch.querySelectorAll("button")], bubble = buttons.pop();

  function step(dt) {
    answers(mask).forEach((value, i) => { spring(e.is, speed.is, i, value, 90, 17, dt); e.is[i] = clamp(e.is[i], 0, 1); });
    want.forEach((value, i) => { spring(e.did, speed.did, i, value, 60, 12, dt); e.did[i] = clamp(e.did[i], 0, 1); });
    if (running && !stuck()) e.k = Math.min(end(), e.k + dt / SECONDS);
    const rock = [e.rock]; spring(rock, speed.rock, 0, running && !stuck() ? 1.1 : 0, 30, 8, dt); e.rock = Math.max(0, rock[0]);
    if (running || e.rock > 0.02) e.now += dt;
    e.since += dt;
    if (popped && e.bubble > 0) { e.bubble += dt * 2.5; if (e.bubble >= 1.25) e.bubble = 0; }
    else if (stuck()) e.bubble = Math.min(1, e.bubble + dt * 3); else if (!popped) e.bubble = Math.max(0, e.bubble - dt * 4);
    news();
  }
  // Says each thing once, when it is ready and not before.
  function news() {
    const done = ready(e);
    if (done.length > told) { told = done.length; e.since = 0; const last = done.at(-1), said = [words.came[last]]; if (on(1)) said.push(words.try[last]); if (on(6)) said.push(words.saw(words.who[(done.length - 1) % 3])); if (e.k < PARTS) grown.say(said.join(" ")); show(); }
    if (stuck() && !e.said) { e.said = true; grown.say(words.stuck(words.parts[e.order[STUCK]])); show(); }
    if (running && e.k >= end()) { running = false; grown.say(e.k >= NIGHT ? words.night : [words.done, ...(on(1) ? [words.try[e.order[4]]] : [])].join(" ")); show(); }
    else if (running && on(4) && e.k >= PARTS && !e.late) { e.late = true; grown.say(words.late); show(); }
    e.line = stuck() ? words.lines.stuck : line(e);
  }
  const still = () => !(running && !stuck()) && e.rock < 0.02 && Math.abs(speed.rock[0]) < 0.05 && e.since > 0.5 && (e.bubble === 0 || e.bubble === 1) && [["is", i => (mask >> i) & 1], ["did", i => want[i]]].every(([name, goal]) => e[name].every((value, i) => Math.abs(value - goal(i)) < 0.004 && Math.abs(speed[name][i]) < 0.03));
  function rest() { e.is = answers(mask); e.did = [...want]; e.rock = 0; e.since = 9; if (popped) e.bubble = 0; else e.bubble = stuck() ? 1 : 0; for (const name of ["is", "did", "rock"]) speed[name].fill(0); e.line = stuck() ? words.lines.stuck : line(e); }
  const paint = () => { scene.innerHTML = drawWait("follow-now", e); };
  const loop = motion({ step, still, rest, paint, after: () => grown.grow() });
  const grown = universe(root, {
    words, here: mask, parents: [[0, null], [1, 0], [2, 0], [64, 0]],
    thumb: version => drawWait(`follow-${version}`, quiet(version & 16 ? 5.9 : version & 32 ? 3.3 : clamp(e.k, 2.6, PARTS), answers(version), { order: e.order, did: [...want], from: e.from, finger: e.finger })),
    change(version) { const before = mask; mask = version; if (e.k > end()) e.k = end(); if (!(before & 32) && on(5) && e.k > STUCK + 0.3) popped = true; show(); loop.wake(); },
  });
  // What can be pressed is only what is ready.
  function show() {
    const done = ready(e), full = e.k >= end();
    buttons.forEach((button, i) => {
      const [x, y] = onTray(i === 4 && want[4] ? [TOUCH[4][0] + 62, TOUCH[4][1] + 72] : TOUCH[i]);
      button.hidden = !(on(1) && done.includes(i));
      button.style.cssText = `left:${r(x / 3.6)}%;top:${r(y / 4.2)}%`;
      button.setAttribute("aria-pressed", String(!!want[i]));
    });
    bubble.hidden = !stuck();
    if (stuck()) { const [x, y] = onTray(CENTER[e.order[STUCK]]); bubble.style.cssText = `left:${r(x / 3.6)}%;top:${r(y / 4.2)}%`; }
    main.textContent = full ? words.buttons.again : running ? words.buttons.stop : calm() && e.k ? words.buttons.more : e.k ? words.buttons.go : words.buttons.reveal;
    main.disabled = stuck();
  }
  const sum = () => { const done = ready(e); return e.k > PARTS ? words.dusk : done.length ? words.stopped(list(done.map(i => words.parts[i]), words.and)) : words.stoppedBlank; };
  function again() {
    // Every sheet comes up in an order of its own.
    e.order = e.order.map(i => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
    Object.assign(e, { k: 0, from: [], said: false, late: false, bubble: 0 }); want.fill(0); told = 0; popped = false; running = false;
    grown.say(words.blank);
  }
  function start() {
    if (calm()) {
      // Without motion, each press brings the next thing at once.
      const next = Math.floor(e.k + 0.001) + 1;
      e.k = on(5) && !popped && next === STUCK + 1 ? STUCK + 0.3 : Math.min(end(), next);
      news(); if (e.k >= end()) grown.say(e.k >= NIGHT ? words.night : words.done); else if (on(4) && e.k >= PARTS) grown.say(words.late);
    } else { running = true; if (!ready(e).length) grown.say(words.begin); }
  }
  main.addEventListener("click", () => {
    if (e.k >= end()) again(); else if (running) { running = false; grown.say(sum()); } else start();
    show(); loop.wake();
  });
  buttons.forEach((button, i) => button.addEventListener("click", event => { event.stopPropagation(); want[i] = 1 - want[i]; grown.say((want[i] ? words.did : words.undid)[i]); show(); loop.wake(); }));
  bubble.addEventListener("click", event => {
    event.stopPropagation(); popped = true; e.bubble = 1; grown.say(words.popped);
    if (calm()) { e.k = STUCK + 1; news(); } else running = true;
    show(); main.focus({ preventScroll: true }); loop.wake();
  });
  stage.addEventListener("click", event => {
    if (!on(2) || stuck()) return;
    const box = stage.getBoundingClientRect(), [x, y] = onSheet((event.clientX - box.left) / box.width * 360, (event.clientY - box.top) / box.height * 420);
    if (x < 10 || x > 350 || y < 10 || y > 230) return;
    if (e.k >= end()) again();
    // Whatever has not begun yet now begins from the finger, the nearest first.
    const begun = Math.ceil(e.k), near = part => Math.hypot(CENTER[part][0] - x, CENTER[part][1] - y), rest = e.order.slice(begun).sort((a, b) => near(a) - near(b));
    e.order = [...e.order.slice(0, begun), ...rest];
    e.finger = [clamp(x, 26, 334), clamp(y, 28, 214)];
    rest.forEach(part => { e.from[part] = [clamp(x, 10, 350), clamp(y, 10, 230)]; });
    if (!running) start(); if (!calm() && rest.length) grown.say(words.here);
    show(); loop.wake();
  });
  root.querySelectorAll("[hidden]").forEach(node => { if (!touch.contains(node)) node.hidden = false; });
  show(); paint(); grown.grow();
}

const root = globalThis.document?.querySelector("#follow");
if (root) follow(root);
