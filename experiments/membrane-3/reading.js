const { methods, levels, result } = classroom;
const $ = id => document.getElementById(id);
const svg = document.querySelector('svg');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let motion = true;
let grouped = false;
let progress = 0;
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
    for (const bundle of svg.children) {
      bundle.style.opacity = trace && trace !== bundle.dataset.method ? 0.16 : 1;
    }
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
      const ridge = 180 + ((y + z) / 2 - 180) * .74 + (m === l ? (m ? 5 : -5) : 0);
      const x = 400 + (ridge - 180) * .72;
      ink += `M0 ${y} C165 ${y} ${x - 145} ${ridge + 90} ${x} ${ridge} S635 ${z} 800 ${z}`;
    }
    path.setAttribute('d', ink);
  }
}

function move() {
  cancelAnimationFrame(frame);
  const from = progress;
  const to = Number(grouped);
  if (!motion || preference.matches || document.hidden || from === to) return draw(to);
  const begin = performance.now();
  function step(now) {
    const t = Math.min(1, Math.max(0, now - begin) / 580);
    draw(from + (to - from) * t * t * (3 - 2 * t));
    if (t < 1) frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}

function updateMotion() {
  const on = motion && !preference.matches;
  $('motion').disabled = preference.matches;
  $('motion').setAttribute('aria-pressed', on);
  $('motion').textContent = preference.matches ? 'Reduced motion' : on ? 'Motion on' : 'Motion off';
  if (!on) move();
}
$('motion').onclick = () => { motion = !motion; updateMotion(); };
preference.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', () => { if (document.hidden) move(); });

function show(byLevel) {
  grouped = byLevel;
  $('method').setAttribute('aria-pressed', !grouped);
  $('level').setAttribute('aria-pressed', grouped);
  $('measure').textContent = grouped ? 'Passed / assigned' : 'Tasks assigned';
  const keys = Object.keys(levels);
  $('breakdown').innerHTML = methods.map((method, i) => {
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
$('method').onclick = () => show(false);
$('level').onclick = () => show(true);
// A teacher arriving from the register can read the comparison immediately.
grouped = new URLSearchParams(location.search).get('by') === 'difficulty';
progress = Number(grouped);
updateMotion();
show(grouped);
