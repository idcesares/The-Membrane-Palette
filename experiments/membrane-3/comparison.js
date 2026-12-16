// Experiment only. Local checkout and repository HTTP previews use the real
// token and font sources. An isolated folder can still use the CSS fallbacks.
if (location.protocol === 'file:' || location.pathname.includes('/experiments/membrane-3/')) {
  for (const href of ['../../tokens/design-tokens.css', '../../fonts/fonts.css']) {
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = href;
    document.head.append(sheet);
  }
}

// Keep the reference in the document. Change the view in place, preserving
// its controls and focus. Only the composition knows what the comparison means.
function comparison(root, initial, render) {
  const choices = [...root.querySelectorAll('[data-mp-view]')];
  const reset = root.querySelector('[data-mp-reset]');
  const reference = root.querySelector('.mp-comparison__reference');
  const view = root.querySelector('.mp-comparison__view');
  function select(key) {
    const active = choices.find(button => button.dataset.mpView === key) || choices[0];
    for (const button of choices) button.setAttribute('aria-pressed', button === active);
    if (reset) reset.disabled = active === choices[0];
    render(active.dataset.mpView, view, reference);
  }
  for (const button of choices) button.onclick = () => select(button.dataset.mpView);
  if (reset) reset.onclick = () => {
    select(choices[0].dataset.mpView);
    choices[0].focus();
  };
  select(initial);
  return select;
}

// The page decides whether stopping means finishing a transition or
// freezing a frame. A static comparison needs no motion controller.
function studyMotion(button, change, onChoice) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let requested = true, present = true;
  function sync() {
    const enabled = requested && !reduced.matches;
    button.disabled = reduced.matches;
    button.setAttribute('aria-pressed', enabled);
    button.textContent = reduced.matches ? 'Reduced motion' : enabled ? 'Motion on' : 'Motion off';
    change(present && enabled && !document.hidden);
  }
  button.onclick = () => {
    requested = !requested;
    sync();
    onChoice?.(requested);
  };
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
  return {
    get requested() { return requested; },
    show(visible, preference = requested) {
      present = visible;
      requested = preference;
      sync();
    },
  };
}
