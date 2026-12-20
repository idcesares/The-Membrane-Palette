import { routes } from "./artwork-paths.mjs";

// The opening and the hand-controlled study use the very same paths as the SVGs.
const drawings = {
  passage: {
    paths: [routes.passage[0] + routes.passage[1].replace(/^M420 302/, "")],
    marks: [[0.694, 420, 302, 12]],
    reading: "At the seam, the freehand curve becomes a stepped route. Try following it back.",
  },
  confluence: {
    paths: routes.confluence,
    marks: [[0.7, 397, 300, 45]],
    reading: "The three paths are different lengths. All three reach the ring together.",
  },
  "field-notes": {
    paths: routes.fieldNotes,
    marks: [[0.48, 358, 305, 10], [0.79, 507, 315, 10]],
    reading: "Two fine lines point to different places on the same curve. Each answers in turn.",
  },
  "learning-loop": {
    paths: routes.learningLoop,
    marks: [],
    reading: "The curve turns back toward its starting point. A small gap leaves the loop open.",
  },
};

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const hover = matchMedia("(hover: hover)");

function element(tag, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

function trace(canvas, slider) {
  const button = canvas.querySelector("button");
  const svg = element("svg", { viewBox: "0 0 800 600", "aria-hidden": "true" });
  canvas.prepend(svg);
  const title = button.textContent;
  let frame, drawing, lines, rings;
  let held = false;
  const duration = parseFloat(getComputedStyle(canvas).getPropertyValue("--duration-loop"));

  function reset() {
    cancelAnimationFrame(frame);
    frame = null;
    held = false;
    svg.style.opacity = 0;
    if (slider) {
      slider.value = 0;
      slider.setAttribute("aria-valuetext", "Not traced yet");
    }
    button.textContent = reduce.matches ? "Show the trace" : title;
  }

  function select(name) {
    reset();
    drawing = drawings[name];
    svg.replaceChildren();
    lines = drawing.paths.map(d => {
      const line = element("path", { d, stroke: "currentColor", "stroke-width": 18, opacity: 0.24 });
      const dot = element("circle", { r: 12, fill: "currentColor", stroke: "var(--color-bg-primary)", "stroke-width": 5 });
      svg.append(line, dot);
      const length = line.getTotalLength();
      line.setAttribute("stroke-dasharray", "42 " + (length + 42));
      return { line, length, dot };
    });
    rings = drawing.marks.map(([, cx, cy]) => {
      const ring = element("circle", { cx, cy, stroke: "var(--color-passage-end)", "stroke-width": 4 });
      svg.append(ring);
      return ring;
    });
  }

  // Scrubbing in either direction gives the same result at the same position.
  function paint(position, opacity = 1) {
    const gathering = drawing === drawings.confluence;
    const progress = gathering ? Math.min(1, position / 0.7) : position;
    const crossed = drawing === drawings.passage && position >= drawing.marks[0][0];
    svg.style.color = crossed ? "var(--color-passage-end)" : "var(--color-passage-start)";
    svg.style.opacity = opacity;
    // A screen reader hears how much of the line is drawn, not only the number.
    slider?.setAttribute("aria-valuetext", `${Math.round(position * 100)}% of the line traced`);
    for (const { line, length, dot } of lines) {
      const distance = progress * length;
      const point = line.getPointAtLength(distance);
      line.setAttribute("stroke-dashoffset", 42 - distance);
      dot.setAttribute("cx", point.x);
      dot.setAttribute("cy", point.y);
    }
    rings.forEach((ring, i) => {
      const [arrival, , , radius] = drawing.marks[i];
      const age = (position - arrival) / (gathering ? 0.3 : 0.2);
      ring.setAttribute("r", radius + 32 * Math.max(0, age));
      ring.style.opacity = Math.max(0, Math.min(1, 1 + 12 * age, 1 - age));
    });
  }

  function play() {
    if (frame != null || reduce.matches) return;
    held = false;
    const start = performance.now();
    function step(time) {
      const t = Math.max(0, Math.min(1, (time - start) / duration));
      // A gentle lead-in and release leave more time to see the endpoints.
      const position = t * t * (3 - 2 * t);
      if (slider) slider.value = Math.round(position * 100);
      paint(position, Math.min(1, t * 10, (1 - t) * 8));
      frame = t < 1 ? requestAnimationFrame(step) : null;
    }
    frame = requestAnimationFrame(step);
  }

  button.addEventListener("pointerenter", event => {
    if (hover.matches && event.pointerType !== "touch" && !held) play();
  });
  button.addEventListener("focus", () => {
    if (!slider && button.matches(":focus-visible")) play();
  });
  button.addEventListener("click", () => {
    if (!reduce.matches) return play();
    if (svg.style.opacity === "1") return reset();
    const position = drawing.marks[0]?.[0] ?? 1;
    if (slider) slider.value = Math.round(position * 100);
    paint(position);
    button.textContent = "Clear the trace";
  });
  slider?.addEventListener("input", () => {
    cancelAnimationFrame(frame);
    frame = null;
    held = true;
    paint(slider.valueAsNumber / 100);
    if (reduce.matches) button.textContent = "Clear the trace";
  });
  reduce.addEventListener("change", reset);
  button.hidden = false;
  return { select, play };
}

trace(document.querySelector(".opening__art")).select("passage");
const study = document.querySelector("#liveness");
const canvas = study.querySelector(".trace-canvas");
const slider = study.querySelector("input[type=range]");
const reading = study.querySelector("#trace-reading");
const control = trace(canvas, slider);

function choose() {
  const name = study.querySelector("input:checked").value;
  for (const image of canvas.querySelectorAll("img")) {
    const mode = image.classList.contains("composition-thumbnail__dark") ? "dark" : "light";
    image.src = new URL(name + "-" + mode + ".svg", image.src);
  }
  reading.textContent = drawings[name].reading;
  control.select(name);
}

study.hidden = false;
choose();
study.querySelector("fieldset").addEventListener("change", () => {
  choose();
  control.play();
});
