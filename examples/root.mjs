// What the root pages share: the questions, the tree they grow and a motion that always comes to rest.
// Each root brings its own scene. The drawings are pure functions, so a version is a number and a state.

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const span = (t, from, to) => clamp((t - from) / (to - from), 0, 1);
export const ease = t => t * t * (3 - 2 * t);
export const r = value => +value.toFixed(1);
export const o = value => +clamp(value, 0, 1).toFixed(2);
export const answers = mask => Array.from({ length: 7 }, (_, i) => (mask >> i) & 1);
export const list = (items, and) => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${and} ${items.at(-1)}`;
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// In the tree a version is the size of a stamp, so its words become lines.
export const stamp = drawing => drawing.replace(/<text class="([^"]*)" x="([^"]*)" y="([^"]*)"([^>]*)>([^<]*)<\/text>/g, (_, name, x, y, rest, text) => {
  const start = name.includes("-start"), width = text.length * (start ? 6 : 8);
  return `<rect class="${name}" x="${r(start ? +x : x - width / 2)}" y="${y - 9}" width="${width}" height="8" rx="4"${rest}/>`;
});

// A spring pulls one value toward another. `speed` keeps its velocity under the same key.
export function spring(value, speed, key, target, stiffness, damping, dt) {
  speed[key] += (stiffness * (target - value[key]) - damping * speed[key]) * dt;
  value[key] += speed[key] * dt;
}

// Runs while something still moves, then sets the exact rest state and stops.
export function motion({ step, still, rest, paint, after }) {
  let frame = 0, last = 0;
  function finish() {
    cancelAnimationFrame(frame);
    frame = 0;
    rest(); paint(); after();
  }
  function tick(now) {
    const time = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    for (let left = time; left > 0; left -= 1 / 180) step(Math.min(left, 1 / 180));
    if (still(time)) return finish();
    paint();
    frame = requestAnimationFrame(tick);
  }
  return {
    wake() {
      if (calm()) return finish();
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    },
    get moving() { return !!frame; },
  };
}

export function universe(root, { words, here, parents, thumb, change }) {
  const [questions, status, tree, count, surprise] = ["questions", "status", "tree", "count", "surprise"].map(part => root.querySelector(`[data-mp-part="${part}"]`));
  const asks = [...questions.querySelectorAll("button")], parent = new Map(parents), all = 2 ** asks.length;
  const describe = mask => mask ? words.reads(list(words.has.filter((_, i) => (mask >> i) & 1), words.and)) : words.root;
  const press = () => asks.forEach((ask, i) => ask.setAttribute("aria-pressed", String(!!((here >> i) & 1))));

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
    const height = (depth + 1) * 104, left = x => r(((x + 0.5) / leaves) * 100), top = level => height - 52 - level * 104, line = new Set();
    for (let mask = here; mask !== null; mask = parent.get(mask)) line.add(mask);
    const focused = document.activeElement?.closest?.(".root-version")?.value;
    tree.style.cssText = `height:${height}px;min-width:${leaves * 76}px`;
    const branches = [...place].filter(([mask]) => mask).map(([mask, [x, level]]) => {
      const [px, below] = place.get(parent.get(mask)), from = top(below), to = top(level), half = (from + to) / 2;
      return `<path class="root-branch"${line.has(mask) ? " data-lineage" : ""} d="M${left(px)} ${from}C${left(px)} ${half} ${left(x)} ${half} ${left(x)} ${to}"/>`;
    });
    const versions = [...place].sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0]).map(([mask, [x, level]]) =>
      `<li style="left:${left(x)}%;top:${top(level)}px"><button type="button" class="root-version" value="${mask}"${mask === here ? ' aria-current="true"' : ""} aria-label="${mask ? describe(mask) : words.rootName}"><svg viewBox="0 0 360 420" aria-hidden="true">${stamp(thumb(mask))}</svg></button></li>`);
    tree.innerHTML = `<svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${branches.join("")}</svg><ul>${versions.join("")}</ul>`;
    if (focused !== undefined) tree.querySelector(`[value="${focused}"]`)?.focus({ preventScroll: true });
    count.textContent = words.count(parent.size);
  }
  function go(mask) {
    if (!parent.has(mask)) parent.set(mask, here);
    here = mask;
    press();
    status.textContent = describe(mask);
    change(mask);
    grow();
  }
  const show = () => root.querySelector('[data-mp-part="stage"]').scrollIntoView?.({ block: "nearest", behavior: calm() ? "auto" : "smooth" });

  asks.forEach((ask, i) => ask.addEventListener("click", () => go(here ^ (1 << i))));
  tree.addEventListener("click", event => {
    const version = event.target.closest("button");
    if (!version) return;
    go(+version.value);
    tree.querySelector("[aria-current]").focus({ preventScroll: true });
    show();
  });
  surprise.addEventListener("click", () => {
    const unseen = Array.from({ length: all }, (_, mask) => mask).filter(mask => !parent.has(mask));
    if (!unseen.length) return;
    go(unseen[Math.floor(Math.random() * unseen.length)]);
    show();
  });
  press();
  status.textContent = describe(here);
  return { grow, say: text => { status.textContent = text; }, get here() { return here; } };
}
