// Go. One request (where to now?) and seven questions about what a path is.
import { answers, calm, clamp, ease, mix, motion, o, r, span, spring, universe } from "./root.mjs";

const NAMES = ["home", "the bakery", "the square", "the school", "the sea"], AT = ["at home", "at the bakery", "in the square", "at the school", "by the sea"];
export const words = {
  places: ["home", "bakery", "square", "school", "sea"], and: "and",
  captions: ["Home, shoes in hand.", "The bakery. It smells of bread.", "The square. The usual bench.", "School, before the bell.", "The sea. The street ends here."],
  has: ["remembers you", "leaves crumbs", "gets lost and finds things", "folds the map", "moves the sun", "crosses someone else’s", "keeps every stop"],
  reads: does => `This path ${does}.`,
  root: "This is the root. You know where you are and how to come back.", rootName: "The root",
  count: n => `Seven questions lead to 128 paths. ${n === 128 ? "You’ve opened all of them." : `${n} have grown here.`}`,
  arrived: (from, to) => to ? `You went from ${NAMES[from]} to ${NAMES[to]}.` : `You went home from ${NAMES[from]}.`,
  already: i => `You’re already ${AT[i]}.`,
  returned: i => `Back ${AT[i]}, by the same path.`,
  again: "The path knows your step.", trail: "You’ve passed so often that it’s a trail now.",
  eaten: "The bird ate the older crumbs.",
  found: ["You found a cat that belongs to no one.", "You found an umbrella and no owner.", "You found a ball in the middle of the street.", "You found a flower in the broken pavement.", "You found a shoe. Just the one.", "You found a kite caught on a wire.", "You found a book left open on a bench."],
  met: "You arrived together.", crossed: "The two paths crossed.",
  apart: i => `The child with the kite went ${i ? `to ${NAMES[i]}` : "home"}.`,
  moments: ["The day is just beginning.", "It’s mid-morning.", "The sun is high.", "The shadows have changed sides.", "It’s getting dark.", "Night has come, and the windows are lit."],
};

const PLACES = [[62, 262], [88, 118], [186, 196], [278, 110], [296, 286]];
const STAND = [[27, 5], [29, 5], [36, 6], [32, 5], [-54, -14]]; // Someone who arrives waits beside the door, or on the sand.
const HOME = 0, N = 40, W = 360, SHEET = 332;
const at = i => [PLACES[i][0] + STAND[i][0], PLACES[i][1] + STAND[i][1]];
const between = ([x0, y0], [x1, y1], t) => [mix(x0, x1, t), mix(y0, y1, t)];
// Near the edge the way bends back softly.
const soft = (value, low, high) => { const c = (low + high) / 2, h = (high - low) / 2; return c + h * Math.tanh((value - c) / h * 1.05); };
const inside = ([x, y]) => [soft(x, 10, 350), soft(y, 44, 322)];

/* Paths -------------------------------------------------------------- */

// Straight-ish by default. Getting lost bends the same path into a detour, so one can become the other.
function leg(from, to, seed, lost) {
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy) || 1, side = seed % 2 ? 1 : -1;
  const bend = side * (12 + (seed * 7) % 16), loop = 17 + (seed * 5) % 8;
  // The detour goes where there is nothing yet.
  const empty = far => { const [x, y] = inside([(from[0] + to[0]) / 2 - dy / length * far, (from[1] + to[1]) / 2 + dx / length * far]); return Math.min(...PLACES.map(p => Math.hypot(p[0] - x, p[1] - 22 - y))); };
  const wide = [1, -1].flatMap(way => [46, 64, 84].map(far => way * (far + (seed * 13) % 14))).sort((one, two) => empty(two) - empty(one))[0];
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, arch = Math.sin(Math.PI * t), wobble = 2.5 * Math.sin(t * 17 + seed * 2) * arch;
    const near = bend * arch + wobble, turn = t * Math.PI * 4 + seed;
    const far = wide * arch, curl = loop * arch * arch;
    const plain = [mix(from[0], to[0], t) - dy / length * near, mix(from[1], to[1], t) + dx / length * near];
    const stray = inside([mix(from[0], to[0], t) - dy / length * far + Math.cos(turn) * curl, mix(from[1], to[1], t) + dx / length * far + Math.sin(turn) * curl]);
    return between(plain, stray, lost);
  });
}
// A trip is where it starts, where it ends and any change of mind on the way.
export function path(trip, seed, lost, other = 0) {
  let points = leg(trip.start ?? at(trip.from), at(trip.turns?.[0]?.instead ?? trip.to), seed + other * 5, lost * (1 - other));
  for (const [i, turn] of (trip.turns ?? []).entries()) {
    const until = points.slice(0, Math.max(1, Math.round(turn.at * (points.length - 1))) + 1);
    points = [...until.slice(0, -1), ...leg(until.at(-1), at(trip.turns[i + 1]?.instead ?? trip.to), seed + i + 1, lost)];
  }
  return points;
}
const along = (points, t) => { const p = clamp(t, 0, 1) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(p)); return between(points[i], points[i + 1], p - i); };
const draw = points => points.map(([x, y], i) => `${i ? "L" : "M"}${r(x)} ${r(y)}`).join("");
const part = (points, t) => t >= 1 ? points : [...points.slice(0, Math.floor(clamp(t, 0, 1) * (points.length - 1)) + 1), along(points, t)];
function crossings(one, two) {
  const found = [];
  for (let i = 1; i < one.length; i++) for (let j = 1; j < two.length; j++) {
    const [a, b, c, d] = [one[i - 1], one[i], two[j - 1], two[j]], x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], k = x * v - y * u;
    if (Math.abs(k) < 1e-6) continue;
    const s = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / k, t = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / k;
    if (s >= 0 && s <= 1 && t >= 0 && t <= 1) found.push([a[0] + x * s, a[1] + y * s, (i - 1 + s) / (one.length - 1), (j - 1 + t) / (two.length - 1)]);
  }
  return found;
}

/* The other person has a walk of their own --------------------------- */

const THEIRS = [4, 3, 2, 0, 1, 2, 4, 1, 3, 0];
const theirs = n => THEIRS[n % THEIRS.length];

/* The map ------------------------------------------------------------ */

// Folding brings the two ends together: everything between them closes up.
function folding(e, trips) {
  const last = trips.at(-1), amount = e.is[3];
  if (amount < 0.005) return { warp: p => p, amount: 0 };
  const a = last ? at(last.from) : [60, 120], b = last ? at(last.to) : [300, 200], length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const close = amount * mix(0.09, 0.86, ease(span(e.t, 0, 0.32)) * (1 - ease(span(e.t, 0.62, 1)))), low = length * 0.2, high = length * 0.8, gone = (high - low) * close;
  const slide = s => s < low ? gone / 2 : s > high ? -gone / 2 : gone / 2 - (s - low) * close;
  const warp = ([x, y]) => { const d = slide((x - a[0]) * u[0] + (y - a[1]) * u[1]); return [x + u[0] * d, y + u[1] * d]; };
  const crease = s => { const c = [a[0] + u[0] * s, a[1] + u[1] * s]; return [warp([c[0] - u[1] * 600, c[1] + u[0] * 600]), warp([c[0] + u[1] * 600, c[1] - u[0] * 600])]; };
  return { warp, amount, close, creases: [low, (low + high) / 2, high].map(crease) };
}

const HOUSE = "M-20 0V-26L0-42 20-26V0Z", SHOP = "M-22 0V-32H22V0Z", TREE = "M-3 0V-14C-20-12-24-30-13-36-12-50 12-50 13-36 24-30 20-12 3-14V0Z", SCHOOL = "M-25 0V-26H-7V-46H7V-26H25V0Z", BOAT = "M-20-6H20L12 6H-12Z";
const SHAPE = [HOUSE, SHOP, TREE, SCHOOL, BOAT];
const DETAIL = [
  lit => `<path class="go-line go-body" d="${HOUSE}"/><path class="go-line" d="M-5 0V-14H5V0"/><path class="${lit}" d="M-15-21h8v8h-8ZM7-21h8v8H7Z"/>`,
  lit => `<path class="go-line go-body" d="${SHOP}"/><path class="go-warm go-line" d="M-26-32H26L22-21C18-16 14-16 11-21 8-16 3-16 0-21-3-16-8-16-11-21-14-16-18-16-22-21Z"/><path class="${lit}" d="M-16-12h18v8h-18Z"/><path class="go-line" d="M8 0V-13H16V0"/>`,
  () => `<path class="go-line go-leaf" d="${TREE}"/><path class="go-line" d="M12-1V-8M30-1V-8M9-8H33M9-13H33"/>`,
  lit => `<path class="go-line go-body" d="${SCHOOL}"/><path class="go-line" d="M-4 0V-12H4V0M0-46V-58L11-54 0-50"/><circle class="go-line" cx="0" cy="-34" r="5"/><path class="${lit}" d="M-20-18h8v8h-8ZM12-18h8v8h-8Z"/>`,
  () => `<path class="go-wave" d="M-44 10q7-6 14 0t14 0 14 0 14 0M-20 19q7-6 14 0t14 0 14 0"/><path class="go-line go-body" d="${BOAT}"/><path class="go-line go-warm" d="M0-8V-40L16-12Z"/><path class="go-line" d="M0-6V-40"/>`,
];
const FOUND = [
  '<path class="go-line go-body" d="M-9 0C-11-9-6-13 0-13L1-20 5-16 9-20 11-13C12-9 9-7 6-7V0Z"/><path class="go-line" d="M-9-2c-7 0-7-9-3-10"/><circle class="go-ink" cx="6" cy="-13" r="1.2"/>',
  '<path class="go-line go-warm" d="M-13-10C-11-23 11-23 13-10 9-13 5-13 4-10 2-13-2-13-4-10-6-13-10-13-13-10Z"/><path class="go-line" d="M0-12V-2c0 4 6 4 6 0"/>',
  '<circle class="go-line go-body" cx="0" cy="-8" r="8"/><path class="go-line" d="M-8-9Q0-5 8-9M0-16Q-4-8 0 0"/>',
  '<path class="go-line" d="M0 0V-14M0-5l6-5"/><path class="go-warm go-line" d="M0-13C-8-10-10-18-4-20-5-27 5-27 4-20 10-18 8-10 0-13Z"/>',
  '<path class="go-line go-body" d="M-12 0V-12H-4C-3-6 5-6 12-4V0Z"/><path class="go-line" d="M-2-7l3-3M2-5l3-3"/>',
  '<path class="go-line go-warm" d="M0-26L9-14 0-1-9-14Z"/><path class="go-line" d="M0-1c6 3-4 5 1 9"/>',
  '<path class="go-line go-body" d="M-14-3C-14-13-3-14-1-5 2-12 13-13 14-3L14 0C5-3 2-3-1 0-4-3-8-3-14 0Z"/>',
];
const MOON = "M.3-.95A1 1 0 1 0 .95.3 .78.78 0 0 1 .3-.95Z";

// The day has six moments. Walking is what moves it.
function clock(e) {
  const steps = Math.max(0, e.trips.length - 1 + e.t) * (e.trips.length > 0), h = steps % 6, dawn = span(h, 5, 6);
  return { h: h > 5 ? 0 : h / 5, night: h > 5 ? 1 - ease(dawn) : ease(span(h, 3.2, 5)), rise: h > 5 ? dawn : 1, moment: Math.min(5, Math.round(h % 6)) % 6 };
}
const moment = e => clock(e).moment;

function person(kind, [x, y], step, dark, shade) {
  const lift = Math.abs(Math.sin(step * Math.PI * 7)) * 5 * +(step > 0 && step < 1), swing = Math.sin(step * Math.PI * 14) * 5 * +(step > 0 && step < 1);
  const body = kind === "you"
    ? `<path class="go-line" d="M-3-8L${r(-3 - swing)} 0M3-8L${r(3 + swing)} 0"/><path class="go-you go-line" d="M-6-7L-4-19H4L6-7Z"/><circle class="go-line go-body" cy="-25" r="5.5"/>`
    : `<path class="go-line" d="M-2-7L${r(-2 - swing)} 0M2-7L${r(2 + swing)} 0"/><path class="go-they go-line" d="M-6-6L-3-16H3L6-6Z"/><circle class="go-line go-body" cy="-21" r="5"/><path class="go-thread" d="M4-14Q${r(14 - swing)}-22 ${r(17 - swing)}-34"/><path class="go-warm go-line" transform="translate(${r(17 - swing)} -40) rotate(${r(12 - swing * 3)})" d="M0-8L6 0 0 9-6 0Z"/>`;
  return `<g transform="translate(${r(x)} ${r(y - lift)})">${shade}${body}</g>`;
}

function map(e, dark) {
  const [keep, crumbs, lost, , sun, both] = e.is, trips = e.trips, n = trips.length, fold = folding(e, trips), { warp } = fold, day = clock(e);
  const walked = mix(ease(e.t), ease(span(e.t, 0.3, 0.64)), e.is[3]);
  const paths = trips.map((trip, i) => path(trip, i, lost)), done = i => i === n - 1 ? walked : 1;
  const here = n ? along(paths[n - 1], walked) : at(HOME), lean = mix(-1.5, 1.5, day.h), long = 0.35 + 0.75 * Math.abs(day.h - 0.5) * 2;
  const shade = shape => sun > 0.01 && day.night < 0.98 ? `<path class="go-shade" d="${shape}" transform="matrix(1 0 ${lean.toFixed(2)} ${(-long).toFixed(2)} 0 0)" opacity="${o(sun * 0.24 * (1 - day.night) * day.rise)}"/>` : "";
  const edge = 9 * fold.amount, rim = [];
  for (const [from, to] of [[[edge, edge], [W - edge, edge]], [[W - edge, edge], [W - edge, SHEET - edge]], [[W - edge, SHEET - edge], [edge, SHEET - edge]], [[edge, SHEET - edge], [edge, edge]]]) for (let i = 0; i < 16; i++) rim.push(warp(between(from, to, i / 16)));
  const sheet = `${draw(fold.amount ? rim : [[0, 0], [W, 0], [W, SHEET], [0, SHEET]])}Z`;
  let s = `<path class="go-table" d="M0 0H${W}V420H0Z"/><path class="go-sheet" d="${sheet}"/>`;
  const shore = [[206, 332], [214, 300], [232, 276], [258, 262], [284, 250], [312, 236], [336, 232], [360, 224]].map(warp), corner = fold.amount ? [warp([W - edge, SHEET - edge])] : [[W, SHEET]];
  s += `<clipPath id="${e.id}-sheet${dark ? "-dark" : ""}"><path d="${sheet}"/></clipPath><g clip-path="url(#${e.id}-sheet${dark ? "-dark" : ""})"><path class="go-water" d="${draw([...shore, ...corner])}Z"/>`;
  // Old streets, so the first path already has a town around it.
  s += [[[0, 150], [70, 156], [150, 146], [240, 152], [360, 140]], [[130, 0], [138, 90], [128, 200], [140, 332]], [[236, 0], [230, 100], [238, 190], [228, 280]], [[0, 292], [70, 296], [150, 288], [210, 294]]].map(street => `<path class="go-street" d="${draw(street.flatMap((p, i, all) => i ? [between(all[i - 1], p, 0.5), p] : [p]).map(warp))}"/>`).join("");
  if (fold.amount) {
    const [a, m, b] = fold.creases;
    s += `<path class="go-fold" d="${draw([...a, ...[...m].reverse()])}Z" opacity="${o(0.5 * fold.close + 0.05 * fold.amount)}"/><path class="go-fold" d="${draw([...m, ...[...b].reverse()])}Z" opacity="${o(0.22 * fold.close + 0.02 * fold.amount)}"/>` + [a, m, b].map(c => `<path class="go-crease" d="${draw(c)}" opacity="${o(fold.amount)}"/>`).join("");
  }
  s += "</g>";

  // What stays of each walk.
  const pair = trip => [trip.from, trip.to].sort().join(), uses = trip => trips.filter(other => pair(other) === pair(trip)).length;
  paths.forEach((points, i) => {
    const last = i === n - 1, opacity = last ? Math.max(keep, 1 - crumbs) : keep;
    if (opacity > 0.01) s += `<path class="go-path" d="${draw(part(points, done(i)).map(warp))}" opacity="${o(opacity * (last ? 1 : 0.72))}" stroke-width="${r(3 + keep * Math.min(3, uses(trips[i]) - 1) * 1.4)}"/>`;
  });
  if (crumbs > 0.01) {
    let dots = "";
    const bird = Math.max(0, n - 3);
    for (let i = Math.max(0, n - 3); i < n; i++) {
      const eaten = i === n - 3 ? walked : 0, points = paths[i], length = points.reduce((sum, p, j) => j ? sum + Math.hypot(p[0] - points[j - 1][0], p[1] - points[j - 1][1]) : 0, 0), count = Math.max(3, Math.round(length / 15));
      for (let j = 0; j <= count; j++) { const t = j / count; if (t > done(i) || t < eaten || (eaten >= 1)) continue; const [x, y] = warp(along(points, t)); dots += `<ellipse class="go-crumb" cx="${r(x + (j * 7) % 5 - 2)}" cy="${r(y + (j * 5) % 5 - 2)}" rx="${r(2.6 * crumbs + (j % 3) * 0.5)}" ry="${r(2 * crumbs)}"/>`; }
    }
    const spot = warp(n >= 3 ? along(paths[bird], walked) : [at(HOME)[0] - 48, at(HOME)[1] + 6]), pecks = n >= 3 && e.t < 1 ? Math.sin(e.t * 60) * 14 : 0;
    s += `<g opacity="${o(crumbs)}">${dots}<g transform="translate(${r(spot[0])} ${r(spot[1])}) rotate(${r(pecks)})"><path class="go-line go-body" d="M-9-5C-7-13 3-13 5-8L11-7 5-4C3 1-5 1-9-5L-15-8M-2 0V5M2 0V5"/><circle class="go-ink" cx="2.5" cy="-8" r="1.2"/></g></g>`;
  }
  // Getting lost finds something, and it stays where it was found.
  if (lost > 0.01) paths.slice(-FOUND.length).forEach((points, k, all) => {
    const i = n - all.length + k, where = 0.36 + (i * 5 % 4) * 0.09, spot = warp(along(points, where)), p = ease(span(done(i), where, where + 0.16)) * lost;
    if (p > 0.02) s += `<g transform="translate(${r(spot[0])} ${r(spot[1] + 3)}) scale(${(p * (1 + 0.25 * Math.sin(Math.PI * p))).toFixed(3)})">${FOUND[i % FOUND.length]}</g>`;
  });
  // Someone else is walking too.
  let them = at(theirs(0));
  if (both > 0.01) {
    const walks = trips.map((_, i) => path({ from: theirs(i), to: theirs(i + 1) }, i, 0, 1));
    walks.forEach((points, i) => { const last = i === n - 1, opacity = both * (last ? 0.9 : 0.35 * keep); if (opacity > 0.01) s += `<path class="go-theirs" d="${draw(part(points, done(i)).map(warp))}" opacity="${o(opacity)}"/>`; });
    if (n) {
      them = along(walks[n - 1], walked);
      for (const [x, y, one, two] of crossings(paths[n - 1], walks[n - 1])) if (Math.max(one, two) <= walked && one < 0.94) { const [px, py] = warp([x, y]); s += `<path class="go-knot" d="M0-7 1.8-1.8 7 0 1.8 1.8 0 7-1.8 1.8-7 0-1.8-1.8Z" transform="translate(${r(px)} ${r(py)}) scale(1.3)" opacity="${o(both)}"/>`; }
    }
  }
  const lit = dark ? "go-lit" : "go-glass";
  s += PLACES.map((p, i) => { const [x, y] = warp(p); return `<g transform="translate(${r(x)} ${r(y)})">${i < 4 ? shade(SHAPE[i]) : ""}${DETAIL[i](lit)}<text class="go-name" x="0" y="${i === 4 ? 34 : 17}">${words.places[i]}</text></g>`; }).join("");
  if (sun > 0.01) {
    const x = mix(26, 334, day.h), y = 34 - 16 * Math.sin(Math.PI * day.h) + 40 * (1 - day.rise);
    s += `<circle class="go-sun" cx="${r(x)}" cy="${r(y)}" r="11" opacity="${o(sun * (1 - day.night) * day.rise)}"/><path class="go-moon" d="${MOON}" transform="translate(40 28) scale(10)" opacity="${o(sun * day.night)}"/>`;
  }
  const meet = n && theirs(n) === trips[n - 1].to ? ease(span(walked, 0.75, 1)) * both : 0, sway = shape => shade(shape);
  const you = warp(here), they = warp(them);
  if (both > 0.01) s += `<g opacity="${o(both)}">${person("they", [they[0] + 9 * meet, they[1] + 2], n ? walked : 0, dark, sway("M-6 0L-3-16-5-22 0-27 5-22 3-16 6 0Z"))}</g>`;
  s += person("you", [you[0] - 9 * meet, you[1]], n ? walked : 0, dark, sway("M-6 0L-4-19-6-26 0-31 6-26 4-19 6 0Z"));
  if (meet > 0.5) s += `<path class="go-knot" d="M0-9 2.3-2.3 9 0 2.3 2.3 0 9-2.3 2.3-9 0-2.3-2.3Z" transform="translate(${r((you[0] + they[0]) / 2)} ${r(you[1] - 44)}) scale(${r(meet)})"/>`;
  return s;
}

/* The contact strip -------------------------------------------------- */

const HELD = 5, SLOT = 69;
const frameAt = i => 42 + SLOT * i;
function strip(e) {
  const stops = [HOME, ...e.trips.map(trip => trip.to)], shown = stops.slice(-HELD), first = stops.length - shown.length, slide = stops.length > HELD ? 1 - ease(e.t) : 0, y = 364;
  let s = `<g data-theme="dark" opacity="${o(e.is[6])}" transform="translate(0 ${r(60 * (1 - e.is[6]))})"><path class="go-film" d="M0 ${y}H360V416H0Z"/><path class="go-holes" d="M${r(6 + slide * SLOT % 12)} ${y + 5}H360M${r(6 + slide * SLOT % 12)} 411H360"/>`;
  s += shown.map((place, i) => {
    const x = frameAt(i) + SLOT * slide, now = i === shown.length - 1, p = now ? ease(e.t) : 1;
    return `<g transform="translate(${r(x)} ${y + 26})"><g data-theme="light" opacity="${o(p)}"><path class="go-frame" d="M-29-16H29V16H-29Z"/><g transform="translate(${place === 4 ? 0 : -2} 14) scale(.52)">${DETAIL[place]("go-glass")}</g></g><path class="${now ? "go-now" : "go-then"}" d="M-29-16H29V16H-29Z"/><text class="go-number" x="24" y="13">${first + i + 1}</text></g>`;
  }).join("");
  return `${s}</g>`;
}

export function drawWalk(id, state) {
  const e = { ...state, id }, night = e.is[4] * clock(e).night, strips = e.is[6], place = e.trips.length ? e.trips.at(-1).to : HOME;
  const said = `<text class="go-caption" x="180" y="${r(mix(382, 353, strips))}">${words.captions[place]}</text>`;
  let s = night < 0.995 ? `<g data-theme="light">${map(e, false)}${said}</g>` : "";
  // Night crosses the map with an edge of its own, so at dusk half the town already has its lights on.
  if (night > 0.005) {
    const x = mix(-90, 470, night), sway = 14 * Math.sin(night * 9);
    s += night < 0.995 ? `<clipPath id="${id}-night"><path d="M-10-10H${r(x + 60)}C${r(x + 30 + sway)} 120 ${r(x - 10 - sway)} 220 ${r(x - 60)} 430H-10Z"/></clipPath><g data-theme="dark" clip-path="url(#${id}-night)">${map(e, true)}${said}</g>` : `<g data-theme="dark">${map(e, true)}${said}</g>`;
  }
  return strips > 0.01 ? s + strip(e) : s;
}
export const quiet = (trips, is) => ({ trips, is, t: 1 });

/* The page ----------------------------------------------------------- */

function walk(root) {
  const [stage, scene, links, back] = ["stage", "scene", "places", "back"].map(name => root.querySelector(`[data-mp-part="${name}"]`));
  const places = [...links.querySelectorAll("a")];
  let mask = 1, returning = null;
  const e = quiet([], answers(mask)), speed = { is: Array(7).fill(0) };
  const here = () => e.trips.length ? e.trips.at(-1).to : HOME;
  const time = () => mix(1.5, 2.3, Math.max(e.is[2], e.is[3]));

  function step(dt) {
    answers(mask).forEach((value, i) => { spring(e.is, speed.is, i, value, 90, 17, dt); e.is[i] = clamp(e.is[i], 0, 1); });
    if (returning) e.t = Math.max(0, e.t - dt / 1.1); else e.t = Math.min(1, e.t + dt / time());
    if (returning && e.t === 0) arriveBack();
  }
  const still = () => !returning && e.t === 1 && speed.is.every(value => Math.abs(value) < 0.03) && e.is.every((value, i) => Math.abs(value - ((mask >> i) & 1)) < 0.004);
  function rest() { if (returning) arriveBack(); e.t = 1; e.is = answers(mask); speed.is.fill(0); }
  function arriveBack() { e.trips = e.trips.slice(0, -1); e.t = 1; returning = null; }
  const paint = () => { scene.innerHTML = drawWalk("go-now", e); };
  const sample = [{ from: 0, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 1 }];
  const loop = motion({ step, still, rest, paint, after: () => grown.grow() });
  const grown = universe(root, {
    words, here: mask, parents: [[0, null], [1, 0], [4, 0], [8, 0]],
    thumb: version => drawWalk(`go-${version}`, quiet(e.trips.length > 2 ? e.trips.slice(-4) : sample, answers(version))),
    change(version) { mask = version; loop.wake(); },
  });
  function mark() {
    places.forEach((link, i) => { if (i === here()) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current"); });
    back.disabled = !e.trips.length || (!!returning && e.trips.length < 2);
  }
  function tell() {
    const n = e.trips.length, place = here(), said = [], last = e.trips.at(-1);
    said.push(words.arrived(last.from, place));
    const same = e.trips.filter(trip => [trip.from, trip.to].sort().join() === [last.from, last.to].sort().join()).length;
    if (mask & 1 && same > 1) said.push(same > 3 ? words.trail : words.again);
    if (mask & 2 && n >= 3) said.push(words.eaten);
    if (mask & 4) said.push(words.found[(n - 1) % FOUND.length]);
    if (mask & 32) said.push(theirs(n) === place ? words.met : crossings(path(last, n - 1, (mask >> 2) & 1), path({ from: theirs(n - 1), to: theirs(n) }, n - 1, 0, 1)).some(c => c[2] < 0.94) ? words.crossed : words.apart(theirs(n)));
    if (mask & 16) said.push(words.moments[moment({ trips: e.trips, t: 1 })]);
    grown.say(said.slice(0, 3).join(" "));
  }
  function go(place) {
    if (returning) arriveBack();
    if (place === here()) { if (e.t === 1) grown.say(words.already(place)); return; }
    if (e.t < 1 && e.trips.length && !calm()) {
      // Changing your mind on the way keeps the way you already made.
      const last = e.trips.at(-1), walked = mix(ease(e.t), ease(span(e.t, 0.3, 0.64)), e.is[3]);
      if (place === last.from) { e.trips = [...e.trips.slice(0, -1), last]; return goBack(); }
      const whole = path(last, 0, 0).length - 1, turned = { ...last, turns: [...(last.turns ?? []), { at: walked, instead: last.to }], to: place }, next = path(turned, 0, 0).length - 1;
      e.trips = [...e.trips.slice(0, -1), turned];
      const goal = Math.round(walked * whole) / next;
      let low = 0, high = 1;
      for (let i = 0; i < 24; i++) { const middle = (low + high) / 2; if (mix(ease(middle), ease(span(middle, 0.3, 0.64)), e.is[3]) < goal) low = middle; else high = middle; }
      e.t = low;
    } else { e.trips = [...e.trips, { from: here(), to: place }]; e.t = 0; }
    mark(); tell(); loop.wake();
  }
  function goBack() {
    if (returning) arriveBack();
    if (!e.trips.length) return;
    returning = e.trips.at(-1);
    grown.say(words.returned(returning.from));
    if (calm()) arriveBack();
    mark();
    places.forEach((link, i) => { if (returning ? i === returning.from : i === here()) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current"); });
    loop.wake();
  }
  // They are real links: another tab opens the map already on its way there.
  places.forEach((link, i) => link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    go(i);
  }));
  back.addEventListener("click", goBack);
  stage.addEventListener("click", event => {
    if (event.target.closest("a") || !(mask & 64)) return;
    const box = stage.getBoundingClientRect(), x = (event.clientX - box.left) / box.width * 360, y = (event.clientY - box.top) / box.height * 420;
    if (y < 362) return;
    const stops = [HOME, ...e.trips.map(trip => trip.to)].slice(-HELD), i = stops.findIndex((_, k) => Math.abs(frameAt(k) - x) < SLOT / 2);
    if (i >= 0) go(stops[i]);
  });
  root.querySelectorAll("[hidden]").forEach(node => { node.hidden = false; });
  mark(); paint(); grown.grow();
  const asked = places.findIndex(link => link.hash === location.hash);
  if (asked > HOME) go(asked);
}

const page = globalThis.document?.querySelector("#go");
if (page) walk(page);
