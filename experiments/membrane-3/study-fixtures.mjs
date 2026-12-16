import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

export async function layout(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
  if (!await page.evaluate(() => !!window.axe)) {
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  }
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(v =>
    [v.id, v.nodes.map(n => n.target)]));
  assert.deepEqual(issues, []);
}

export async function serve(page) {
  // Serve only the test fixtures from disk. A same-origin URL lets axe read
  // stylesheets, which Chromium disallows for file:// XMLHttpRequests.
  await page.route('**/*', route => {
    const { pathname } = new URL(route.request().url());
    if (!/^\/(experiments\/membrane-3|fonts|tokens)\/[\w.-]+\.(html|js|css|woff2)$/.test(pathname)) {
      return route.abort();
    }
    return route.fulfill({ path: fileURLToPath(new URL('../..' + pathname, import.meta.url)) });
  });
}
