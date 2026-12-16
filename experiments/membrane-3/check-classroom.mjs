// From the repo root: node experiments/membrane-3/check-classroom.mjs [capture-directory]
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';

const capture = process.argv[2];
if (capture) await mkdir(capture, { recursive: true });
const browser = await chromium.launch();
const errors = [];
const local = name => new URL(name + '.html', import.meta.url).href;

async function open(page, name) {
  await page.goto(local(name));
  await page.evaluate(() => document.fonts.ready);
}
async function save(page, name) {
  if (!capture) return;
  // Let the browser's native tap highlight fade before recording the state.
  if (page.viewportSize().width === 360) await page.waitForTimeout(350);
  await page.screenshot({ path: join(capture, name + '.png'), fullPage: true });
}
async function layout(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
  if (!await page.evaluate(() => !!window.axe)) {
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  }
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(v =>
    [v.id, v.nodes.map(n => n.target)]));
  assert.deepEqual(issues, []);
}
async function study(width, reducedMotion) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1440 ? 960 : 800 },
    hasTouch: width === 360, reducedMotion,
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  const el = selector => page.locator(selector);
  const activate = selector => width === 360 ? el(selector).tap() : el(selector).press('Enter');
  const paths = () => el('svg path').evaluateAll(nodes => nodes.map(n => n.getAttribute('d')));
  // Compare the numbers, geometry and encoding. Chromium can antialias the
  // same SVG differently after incremental and full paints.
  const plate = () => el('.plate').evaluate(root =>
    [...root.querySelectorAll('h2, h3, button, p, path')].map(node => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return [node.textContent, node.getAttribute('d'), getComputedStyle(node).opacity,
        x, y + scrollY, width, height];
    }));
  const label = width + '-' + reducedMotion;
  // Serve only the test fixtures from disk. A same-origin URL lets axe read
  // stylesheets, which Chromium disallows for file:// XMLHttpRequests.
  await page.route('**/*', route => {
    const { pathname } = new URL(route.request().url());
    if (!/^\/(experiments\/membrane-3|fonts)\/[\w.-]+\.(html|js|css|woff2)$/.test(pathname)) {
      return route.abort();
    }
    return route.fulfill({ path: fileURLToPath(new URL('../..' + pathname, import.meta.url)) });
  });
  await page.goto('https://classroom.test/experiments/membrane-3/reading.html');
  await page.evaluate(() => document.fonts.ready);
  await layout(page);
  await expect(el('#anchors strong')).toHaveText(['78%', '51%']);
  await expect(el('#breakdown strong')).toHaveText(['80', '20', '20', '80']);
  const start = await paths();
  assert.deepEqual(start.map(d => d.split('M').length - 1), [16, 4, 4, 16]);
  const anchor = await el('#anchors').boundingBox();
  await save(page, 'method-' + label);
  await activate('#level');
  if (reducedMotion === 'reduce') {
    await expect(el('#motion')).toBeDisabled();
    assert.notDeepEqual(await paths(), start);
  } else {
    await expect.poll(paths).not.toEqual(start);
    await page.waitForTimeout(650);
  }
  const finish = await paths();
  assert.deepEqual(finish.map((d, i) => d === start[i]), [true, false, false, true]);
  assert.deepEqual(await el('#anchors').boundingBox(), anchor);
  await expect(el('#breakdown p')).toHaveText(['A 72 / 80 90%', 'B 19 / 20 95%', 'A 6 / 20 30%', 'B 32 / 80 40%']);
  await layout(page);
  await save(page, 'level-' + label);
  const grouped = await plate();
  await activate('#anchors [data-method="B"]');
  await activate('#method');
  await expect(el('#anchors [data-method="B"]')).toHaveAttribute('aria-pressed', 'true');
  await activate('#anchors [data-method="B"]');
  if (reducedMotion !== 'reduce') {
    await activate('#motion');
    await expect(el('#motion')).toHaveAttribute('aria-pressed', 'false');
  }
  assert.deepEqual(await paths(), start);
  await activate('#level');
  assert.deepEqual(await paths(), finish);
  assert.deepEqual(await plate(), grouped, 'settled and still plates differ');
  await el('.exit').click();
  await expect(el('#advanced')).toHaveAttribute('aria-pressed', 'true');
  await expect(el('#rows-all td')).toHaveText(['100', '78', '22', '78%', '100', '51', '49', '51%']);
  await expect(el('#scope')).toHaveText('Advanced · 100 tasks');
  await expect(el('#rows-introductory')).toBeHidden();
  await expect(el('#rows-advanced td')).toHaveText(['20', '6', '14', '30%', '80', '32', '48', '40%']);
  await expect(el('#comparison')).toContainText('B leads by 10 percentage points');
  await layout(page);
  await save(page, 'advanced-' + label);
  const positions = () => el('#rows-all td').evaluateAll(cells => cells.map(c => {
    const { x, y, width } = c.getBoundingClientRect();
    return [x + width, y + scrollY];
  }));
  const fixed = await positions();
  await activate('#clear');
  assert.equal(new URL(page.url()).searchParams.has('level'), false);
  await expect(el('#all')).toBeFocused();
  await expect(el('tbody:visible')).toHaveCount(3);
  await expect(el('#scope')).toHaveText('All levels · 200 tasks');
  assert.deepEqual(await positions(), fixed);
  await layout(page);
  await save(page, 'all-' + label);
  await activate('#introductory');
  assert.equal(new URL(page.url()).searchParams.get('level'), 'introductory');
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  await expect(el('#introductory')).toHaveAttribute('aria-pressed', 'true');
  await expect(el('#rows-introductory td')).toHaveText(['80', '72', '8', '90%', '20', '19', '1', '95%']);
  await expect(el('#comparison')).toContainText('B leads by 5 percentage points');
  assert.deepEqual(await positions(), fixed);
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  // Exercise the copy action without overwriting anyone's clipboard.
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async note => { window.copied = note; } }, configurable: true,
  }));
  await activate('#copy');
  assert.match(await page.evaluate(() => window.copied), /Simulated classroom · Introductory · 100 tasks\nIn A, 72 of 80/);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await activate('#copy');
  assert.match(await page.evaluate(() => getSelection().toString()), /19 of 20 passed/);
  await el('.exit').click();
  assert.deepEqual(await paths(), finish);
  await page.close();
  console.log(label, 'passed');
}

async function transition() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await open(page, 'reading');
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  const press = id => page.locator(id).dispatchEvent('click');
  const sample = () => page.locator('svg path').nth(1).getAttribute('d');
  const start = await sample();
  await press('#level');
  await page.clock.runFor(288);
  const middle = await sample();
  await save(page, 'crossing');
  await page.clock.runFor(320);
  const finish = await sample();
  assert.equal(new Set([start, middle, finish]).size, 3);
  await press('#method');
  await page.clock.runFor(160);
  const partial = await sample();
  await press('#level');
  assert.equal(await sample(), partial, 'reversal jumped');
  await page.clock.runFor(640);
  assert.equal(await sample(), finish);
  await press('#method');
  await page.clock.runFor(128);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#motion')).toBeDisabled();
  assert.equal(await sample(), start);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('#motion')).toBeEnabled();
  await press('#level');
  await page.clock.runFor(96);
  assert.notEqual(await sample(), finish);
  // Synthetic visibility event, including return before the original transition would end.
  for (const hidden of [true, false]) {
    await page.evaluate(value => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
    await page.clock.runFor(32);
    assert.equal(await sample(), finish);
  }
  await page.locator('.exit').click();
  await expect(page.locator('#advanced')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#clear').press('Enter');
  await expect(page.locator('#scope')).toHaveText('All levels · 200 tasks');
  await page.close();
  console.log('Reversal, preference change and simulated visibility passed');
}

try {
  console.log('Chromium', browser.version());
  for (const width of [360, 768, 1440]) {
    for (const preference of ['no-preference', 'reduce']) await study(width, preference);
  }
  await transition();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
