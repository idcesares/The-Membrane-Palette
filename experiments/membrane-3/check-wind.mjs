// node experiments/membrane-3/check-wind.mjs
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { layout, serve } from './study-fixtures.mjs';

const browser = await chromium.launch();
const base = 'https://studies.test/experiments/membrane-3/';
const errors = [];

async function inspect(width, reducedMotion, colorScheme) {
  const page = await browser.newPage({
    viewport: { width, height: 850 }, hasTouch: width === 360, reducedMotion, colorScheme,
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  await serve(page);
  const el = selector => page.locator(selector);
  const activate = selector => width === 360 ? el(selector).tap() : el(selector).press('Enter');
  const sample = (id = 'field') => el('#' + id).evaluate(async canvas => {
    const ctx = canvas.getContext('2d');
    const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', rgba))].join('.');
  });

  await page.goto(base + 'wind.html');
  await page.evaluate(() => document.fonts.ready);
  await layout(page);
  const initial = await sample();
  if (reducedMotion === 'reduce') {
    await expect(el('#motion')).toBeDisabled();
    assert.equal(initial, await sample('held'));
  } else {
    await expect.poll(() => sample()).not.toBe(initial);
    await activate('#motion');
  }
  const paused = await sample();
  await page.waitForTimeout(120);
  assert.equal(await sample(), paused);
  await el('#field').press('ArrowRight');
  assert.notEqual(await sample(), paused);
  const right = await sample();
  // A shorter page can clamp scrollY after the keyboard focused a tall canvas.
  const position = () => el('#hold').evaluate(button => {
    const rect = button.getBoundingClientRect();
    return [rect.x, rect.y + scrollY, rect.width, rect.height];
  });
  const controls = await position();
  await activate('#hold');
  await expect(el('#held')).toBeVisible();
  assert.equal(await sample('held'), right);
  assert.deepEqual(await position(), controls);
  await expect(el('#hold')).toBeInViewport();
  if (width !== 360) await expect(el('#hold')).toBeFocused();
  await el('#field').press('ArrowLeft');
  assert.notEqual(await sample(), right);
  assert.equal(await sample('held'), right);
  await layout(page);
  await activate('[data-mp-view="single"]');
  await expect(el('#held')).toBeHidden();
  await el('#field').press('Home');
  const calm = await sample();
  const r = await el('#field').boundingBox();
  const y = r.y + r.height / 2;
  await page.mouse.move(r.x + r.width * .55, y);
  await page.mouse.down();
  await page.mouse.move(r.x + r.width * .85, y, { steps: 5 });
  await page.mouse.up();
  assert.notEqual(await sample(), calm);
  await activate('#calm');
  assert.equal(await sample(), calm);
  await activate('[data-mp-view="pair"]');
  assert.equal(await sample('held'), right, 'hiding the reference discarded it');
  await activate('summary');
  await el('#reach').press('Home');
  const narrow = await sample();
  await el('#reach').press('End');
  assert.notEqual(await sample(), narrow);
  await el('#reach').press('Home');
  await activate('#repeat');
  assert.equal(await sample(), narrow, 'replaying a still stroke changed the composition');
  assert.equal(await sample('held'), right);
  await layout(page);
  if (width === 1440) {
    const [download] = await Promise.all([page.waitForEvent('download'), activate('#save')]);
    const chunks = [];
    for await (const part of await download.createReadStream()) chunks.push(part);
    const png = Buffer.concat(chunks);
    assert.equal(download.suggestedFilename(), 'wind-pair.png');
    assert.equal(png.readUInt32BE(16), 2912);
    assert.equal(png.readUInt32BE(20), 720);
    await download.delete();
  }
  if (reducedMotion !== 'reduce') {
    await activate('#motion');
    await expect.poll(() => sample()).not.toBe(narrow);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(el('#motion')).toBeDisabled();
    const stopped = await sample();
    await page.waitForTimeout(120);
    assert.equal(await sample(), stopped);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect.poll(() => sample()).not.toBe(stopped);
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    const hidden = await sample();
    await page.waitForTimeout(120);
    assert.equal(await sample(), hidden);
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await expect.poll(() => sample()).not.toBe(hidden);
    assert.equal(await sample('held'), right);
  }
  // The same token and native pressed state have to work on all three pages.
  for (const name of ['reading', 'register']) {
    await page.goto(base + name + '.html');
    await page.evaluate(() => document.fonts.ready);
    await expect(el('.mp-comparison__choices [aria-pressed="true"]')).toHaveCount(1);
    assert(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--size-control-md').trim() === '44px'));
    if (name === 'reading') {
      await el('#anchors button').first().press('Enter');
      if (reducedMotion !== 'reduce') await expect(el('svg use')).toHaveCount(2);
      await expect(el('svg use')).toHaveCount(0);
    }
    await layout(page);
  }
  await page.close();
  console.log(width, reducedMotion, colorScheme, 'passed');
}

try {
  for (const [width, motion, theme] of [[360, 'reduce', 'light'], [768, 'no-preference', 'dark'], [1440, 'no-preference', 'light']]) {
    await inspect(width, motion, theme);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
