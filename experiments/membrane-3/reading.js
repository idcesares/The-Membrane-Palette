const { methods, levels, result } = classroom;
const $ = id => document.getElementById(id);
const svg = document.querySelector('svg');
let motion = false;
let grouped = new URLSearchParams(location.search).get('by') === 'difficulty';
let progress = Number(grouped);
let frame;

for (const method of methods) {
  const { passed, tasks, rate } = result(method);
  $('anchors').insertAdjacentHTML('beforeend', `
    <button data-method="${method}" aria-pressed="false">
      <span>Method ${method}</span><strong>${rate}%</strong>
      <small>${passed} / ${tasks} passed</small>
    </button>`);
}

const anchors = [...$('anchors').children];
for (const button of anchors) {
  button.onclick = () => {
    const trace = button.matches('[aria-pressed=false]') ? button.dataset.method : null;
    for (const other of anchors) other.setAttribute('aria-pressed', other.dataset.method === trace);
    clearLight();
    for (const bundle of svg.querySelectorAll('path')) {
      bundle.style.opacity = trace && trace !== bundle.dataset.method ? 0.16 : 1;
    }
    if (trace && motion) illuminate(trace);
  };
}

// The two smaller bundles trade places. Each stroke represents five tasks
// and stays attached to its method at the left. All four counts divide by 5.
const bundles = methods.flatMap((method, m) => {
  let offset = 0;
  return Object.keys(levels).map((level, l) => {
    const count = result(method, level).tasks;
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.dataset.method = method;
    path.id = 'ink-' + method + '-' + level;
    svg.append(path);
    const start = 90 + m * 180 + (offset + count / 2 - 50) * 1.14;
    offset += count;
    return { path, count, start, m, l };
  });
});

function draw(t) {
  progress = t;
  for (const { path, count, start, m, l } of bundles) {
    if (m === l && path.hasAttribute('d')) continue;
    const end = 60 + m * 180 + l * 60 + (l - m) * 120 * t;
    let ink = '';
    for (let i = 0; i < count; i += 5) {
      const d = i + 2.5 - count / 2;
      const y = start + d * 1.14;
      const z = end + d;
      const ripple = m === l || t === 1 ? 0 : Math.sin(Math.PI * t) * (l - m) * (22 + d * 1.4);
      const ridge = 180 + ((y + z) / 2 - 180) * .74 + (m === l ? (m ? 5 : -5) : 0) + ripple;
      const x = 400 + (ridge - 180) * .72;
      ink += `M0 ${y} C165 ${y} ${x - 145} ${ridge + 90} ${x} ${ridge} S635 ${z} 800 ${z}`;
    }
    path.setAttribute('d', ink);
  }
}

// A single glint follows the chosen strands. SVG use keeps it attached
// when the reader changes grouping before the light reaches the end.
function clearLight() {
  svg.querySelector('#sweep rect').getAnimations().forEach(animation => animation.cancel());
  svg.querySelectorAll('use').forEach(node => node.remove());
}
function duration() {
  return parseFloat(getComputedStyle(svg).getPropertyValue('--duration-slower')) || 600;
}
function illuminate(method) {
  for (const path of svg.querySelectorAll('path[data-method="' + method + '"]')) {
    const glint = document.createElementNS(svg.namespaceURI, 'use');
    glint.setAttribute('href', '#' + path.id);
    glint.setAttribute('mask', 'url(#sweep)');
    svg.append(glint);
  }
  const rect = svg.querySelector('#sweep rect');
  const sweep = rect.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(1010px)' }],
    { duration: duration(), easing: 'ease-in-out' });
  sweep.onfinish = clearLight;
}

function move() {
  cancelAnimationFrame(frame);
  const from = progress;
  const to = Number(grouped);
  if (!motion || from === to) return draw(to);
  const length = duration();
  const begin = performance.now();
  function step(now) {
    const t = Math.min(1, Math.max(0, now - begin) / length);
    draw(from + (to - from) * t * t * (3 - 2 * t));
    if (t < 1) frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}

studyMotion($('motion'), enabled => {
  motion = enabled;
  if (!enabled) {
    clearLight();
    move();
  }
});

function show(key, view) {
  grouped = key === 'level';
  view.querySelector('#measure').textContent = grouped ? 'Passed / assigned' : 'Tasks assigned';
  const keys = Object.keys(levels);
  view.querySelector('#breakdown').innerHTML = methods.map((method, i) => {
    const heading = grouped ? levels[keys[i]].label : 'Method ' + method;
    const rows = keys.map((key, j) => {
      const id = grouped ? methods[j] : method;
      const { passed, tasks, rate } = result(id, grouped ? keys[i] : key);
      return grouped
        ? `<p data-method="${id}"><b>${id}</b> <small>${passed} / ${tasks}</small> <strong>${rate}%</strong></p>`
        : `<p data-method="${id}"><strong>${tasks}</strong> ${levels[key].label}</p>`;
    });
    return `<section><h3>${heading}</h3>${rows.join('')}</section>`;
  }).join('');
  const notes = grouped ? [
    ['Observation', 'B has the higher pass rate at both levels. A still leads overall by 27 percentage points.'],
    ['Interpretation', 'In A, the easier task accounts for 80 of 100 results. In B, the harder task carries that much weight. Each overall rate mostly reflects a different task.'],
    ['Uncertainty', 'Who chose the tasks, and what did students know going in? These counts alone can’t tell us which method helped them learn more.'],
  ] : [
    ['Observation', 'A leads by 27 percentage points. That’s a comparison of two whole classes.'],
    ['A closer look', 'Follow the smaller group in each class. Which task did those 20 students get?'],
    ['Try it', 'Choose “By difficulty” to put students who faced the same level side by side. Does A still lead?'],
  ];
  $('notes').innerHTML = notes.map(([title, text]) =>
    `<section><h2>${title}</h2><p>${text}</p></section>`).join('');
  move();
}
comparison(document.querySelector('.mp-comparison'), grouped ? 'level' : 'method', show);
