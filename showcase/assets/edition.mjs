// Positions are keyed by source, independent of the size or order of the collection.
export function position(file) {
  let hash = 2166136261;
  for (const letter of file) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  return (hash >>> 0) / 2 ** 32;
}

// One long copperplate stroke. Each landmark changes a different stretch of it.
// Keep the endpoints fixed as the folds rise, pause on a shelf and separate.
export function stroke(u, tide, [water, seat, shade]) {
  const t = u * 2 - 1;
  const lift = Math.sin(Math.PI * u);
  const wave = Math.sin(tide * Math.PI * 2 + t * 1.3);
  const y = 209 + 49 * t;
  const shoulder = 200 + 74 * t + 54 * wave - 58 * water;
  const level = 212 + 72 * t - 28 * wave;
  const ledge = 198 + 96 * t;
  const crown = 166 + 68 * t + 44 * wave - 78 * shade * lift;
  return [
    "M-20 289",
    "C", 140, y + 135, 246 + 160 * t, shoulder - 104, 375, shoulder,
    "S", 525 + 120 * t, 380 - shoulder * .42 + 70 * water, 649, level,
    "C", 742, level - 93 + 93 * seat, 782, ledge - 130 + 130 * seat, 846, ledge,
    "S", 1020 - 48 * t, 444 - 165 * u - 65 * seat, 1124, 199 - 53 * t,
    "S", 1298 + 134 * t, crown - 108, 1406, crown,
    "Q", 1480, crown + 59, 1604, 147,
  ].map(n => typeof n === "number" ? Math.round(n * 10) / 10 : n).join(" ");
}
