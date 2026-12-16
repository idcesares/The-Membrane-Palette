// The observed cells from Thought. One task per student, no projected results.
const classroom = (() => {
  const methods = ['A', 'B'];
  const levels = {
    introductory: { label: 'Introductory', A: [72, 80], B: [19, 20] },
    advanced: { label: 'Advanced', A: [6, 20], B: [32, 80] },
  };
  function result(method, level) {
    const cells = level ? [levels[level]] : Object.values(levels);
    const passed = cells.reduce((n, row) => n + row[method][0], 0);
    const tasks = cells.reduce((n, row) => n + row[method][1], 0);
    return { tasks, passed, rate: 100 * passed / tasks };
  }
  return { methods, levels, result };
})();

// Also support a bare HTTP server rooted at this folder, without missing font requests.
if (location.protocol === 'file:' || location.pathname.includes('/experiments/membrane-3/')) {
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = '../../fonts/fonts.css';
  document.head.append(fonts);
}
