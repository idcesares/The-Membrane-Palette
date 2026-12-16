const { methods, levels, result } = classroom;
const $ = id => document.getElementById(id);
const keys = Object.keys(levels);
const filters = ['all', ...keys];

for (const key of filters) {
  const level = key === 'all' ? null : key;
  const label = level ? levels[level].label : 'Overall';
  const rows = methods.map(method => {
    const { tasks, passed, rate } = result(method, level);
    return `<tr>
      ${method === 'A' ? `<th scope="rowgroup" rowspan="2">${label}<small>${result('A', level).tasks + result('B', level).tasks} tasks</small></th>` : ''}
      <th scope="row" data-method="${method}">${method}</th>
      <td>${tasks}</td><td>${passed}</td><td>${tasks - passed}</td>
      <td data-method="${method}"><meter min="0" max="100" value="${rate}" aria-hidden="true"></meter>${rate}%</td>
    </tr>`;
  });
  document.querySelector('table').insertAdjacentHTML('beforeend',
    `<tbody id="rows-${key}">${rows.join('')}</tbody>`);
  $(key).onclick = () => select(key);
}

function select(key) {
  for (const filter of filters) {
    $(filter).setAttribute('aria-pressed', key === filter);
    $('rows-' + filter).hidden = filter !== 'all' && key !== 'all' && filter !== key;
  }
  $('clear').disabled = key === 'all';
  $('feedback').textContent = '';
  const level = key === 'all' ? null : key;
  const url = new URL(location.href);
  if (level) url.searchParams.set('level', level);
  else url.searchParams.delete('level');
  if (url.href !== location.href) history.replaceState(null, '', url);
  const a = result('A', level);
  const b = result('B', level);
  $('scope').textContent = `${level ? levels[level].label : 'All levels'} · ${a.tasks + b.tasks} tasks`;
  $('comparison').textContent = `In A, ${a.passed} of ${a.tasks} passed (${a.rate}%). In B, ${b.passed} of ${b.tasks} passed (${b.rate}%). ` +
    `${a.rate > b.rate ? 'A' : 'B'} leads by ${Math.abs(a.rate - b.rate)} percentage points.`;
}

$('clear').onclick = () => {
  select('all');
  $('all').focus();
};

$('copy').onclick = async () => {
  const scope = $('scope').textContent;
  const note = `Simulated classroom · ${scope}\n${$('comparison').textContent}`;
  try {
    await navigator.clipboard.writeText(note);
    if ($('scope').textContent === scope) $('feedback').textContent = 'Comparison copied.';
  } catch {
    if ($('scope').textContent !== scope) return;
    $('feedback').textContent = note;
    const range = new Range();
    range.selectNodeContents($('feedback'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
};
const initial = new URLSearchParams(location.search).get('level');
select(keys.includes(initial) ? initial : 'all');
