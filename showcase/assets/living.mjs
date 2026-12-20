import { stroke } from "./edition.mjs";
import { gesture } from "./settle.mjs";

const plate = document.querySelector("#impression");
const lines = [...plate.querySelectorAll("[data-source]")];
const controls = document.querySelector("#impression-controls");
const walk = [...document.querySelectorAll("[name=walk-keep]")];
const choices = [...controls.querySelectorAll("input[type=checkbox]")];
const phase = controls.querySelector("input[type=range]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

function draw(tide, landmarks) {
  for (const line of lines) line.setAttribute("d", stroke(+line.dataset.position, tide, landmarks));
}

let details = walk.map(item => +item.checked);
let previous = details;
const breath = gesture(plate, progress => {
  const ease = (1 - Math.cos(Math.PI * progress)) / 2;
  draw(phase.value / 100 + Math.sin(Math.PI * progress) ** 2 * .33,
    details.map((value, i) => previous[i] + (value - previous[i]) * ease));
}, 2400);

// A screen reader hears what the number does, not only the number.
function describe() {
  phase.setAttribute("aria-valuetext", `${phase.value} of 100 through one swell of the folds`);
}

function sync() {
  breath.finish();
  describe();
  previous = details;
  details = walk.map((item, i) => {
    choices[i].checked = item.checked;
    return +item.checked;
  });
  draw(phase.value / 100, details);
}
walk.forEach(item => item.addEventListener("change", sync));
choices.forEach((item, i) => item.addEventListener("change", () => {
  walk[i].checked = item.checked;
  walk[i].dispatchEvent(new Event("change", { bubbles: true }));
  draw(phase.value / 100, previous);
  breath.play();
}));
phase.addEventListener("input", sync);
window.addEventListener("pageshow", sync);
sync();

const play = controls.querySelector("#breathe");
function preference() { play.hidden = reduce.matches; }
preference();
reduce.addEventListener("change", preference);
play.addEventListener("click", () => {
  previous = details;
  breath.play();
});

// Resolve the active theme into standalone SVG paint, independent of the site's CSS.
controls.querySelector("#keep-print").addEventListener("click", () => {
  const copy = plate.cloneNode(true);
  copy.removeAttribute("id");
  copy.removeAttribute("aria-labelledby");
  // Some SVG editors still ignore light-dark() and OKLCH. Sample our opaque
  // paper and ink tokens as sRGB so a saved print opens with the same colors.
  const pixel = document.createElement("canvas");
  pixel.width = pixel.height = 1;
  const ctx = pixel.getContext("2d", { willReadFrequently: true });
  const paints = new Map([["none", "none"]]);
  function paint(value) {
    if (!paints.has(value)) {
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      paints.set(value, `rgb(${r}, ${g}, ${b})`);
    }
    return paints.get(value);
  }
  const colors = [...plate.querySelectorAll("rect, path")].map(el => getComputedStyle(el));
  copy.querySelectorAll("rect, path").forEach((node, i) => {
    node.setAttribute("fill", paint(colors[i].fill));
    node.setAttribute("stroke", paint(colors[i].stroke));
  });
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }));
  const link = document.createElement("a");
  link.download = "membrane-walk.svg";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
});
controls.hidden = false;

// Give the collection a single breath on arrival. A reader's first gesture takes priority.
const arrival = new IntersectionObserver(entries => {
  if (entries.some(entry => entry.isIntersecting)) {
    arrival.disconnect();
    previous = details;
    breath.play();
  }
}, { threshold: .5 });
arrival.observe(plate);
controls.addEventListener("focusin", () => arrival.disconnect(), { once: true });
