// node experiments/membrane-3/check-passage.mjs
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { layout, serve } from './study-fixtures.mjs';

const browser = await chromium.launch();
const base = 'https://studies.test/experiments/membrane-3/';
const errors = [];
async function open(width, offline = false) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1440 ? 960 : 800 }, hasTouch: true,
  });
  page.setDefaultTimeout(8000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => errors.push(r.url()));
  if (!offline) await serve(page);
  await page.goto(offline ? new URL('wind.html', import.meta.url).href : base + 'wind.html');
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function print(page) {
  return page.evaluate(async () => {
    const held = document.querySelector('#held');
    const pixels = held.getContext('2d').getImageData(0, 0, held.width, held.height);
    const hash = await crypto.subtle.digest('SHA-256', pixels.data);
    return {
      pixels: Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join(''),
      caption: document.querySelector('#reference').textContent,
      arrangement: document.querySelector('[data-mp-view][aria-pressed="true"]').dataset.mpView,
    };
  });
}

async function download(page, control, filename) {
  const [file] = await Promise.all([page.waitForEvent('download'), control.click()]);
  assert.equal(file.suggestedFilename(), filename);
  assert.equal(await file.failure(), null);
  await file.delete();
}

async function roundTrip(width) {
  const page = await open(width);
  const wind = id => page.locator('#' + id);
  const pass = wind('pass');
  await page.locator('[data-mp-view="pair"]').tap();
  await expect(pass).toBeHidden();
  await wind('field').press('ArrowRight');
  await wind('hold').press('Enter');
  const first = await print(page);
  await wind('left').tap();
  await layout(page);
  await pass.press('Enter');
  await expect(wind('bells')).toBeVisible();
  const sea = page.frames()[1];
  const bell = id => sea.locator('#' + id);
  const arrived = async () => {
    await expect(sea.locator('h1')).toBeFocused();
    await expect(bell('sound')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('main')).toBeHidden();
    await expect(bell('wind')).toHaveAccessibleName('Back to your print');
    assert.equal(page.frames().length, 2);
  };
  const score = () => sea.evaluate(() => [notes.map(n => [n.index, n.time]), reversed]);
  const returned = async expected => {
    await expect(pass).toBeFocused();
    await expect(pass).toBeInViewport();
    await expect(wind('bells')).toBeHidden();
    assert.deepEqual(await print(page), expected);
    await expect.poll(() => sea.evaluate(() => [present, playing, sound, active.size, epoch]))
      .toEqual([false, false, false, 0, null]);
    const frozen = () => sea.evaluate(() => [clock(), tide, notes.length, audio.now()]);
    const before = await frozen();
    await sea.evaluate(() => {
      for (const key of ['4', ' ']) document.body.dispatchEvent(new KeyboardEvent('keydown',
        { key, code: key === ' ' ? 'Space' : 'Digit4', bubbles: true }));
    });
    await page.waitForTimeout(140);
    assert.deepEqual(await frozen(), before);
  };

  await arrived();
  await expect(bell('count')).toHaveText('0 notes');
  await expect(bell('motion')).toHaveText('Motion on');
  const stopped = await page.evaluate(() => [time, bias]);
  await wind('field').dispatchEvent('keydown', { key: 'ArrowLeft' });
  await layout(sea);
  await layout(page);
  await page.keyboard.press('2');
  await bell('sound').tap();
  await expect(bell('sound')).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(bell('motion')).toBeDisabled();
  await expect(bell('cursor')).toBeHidden();
  await sea.locator('#voices button').nth(4).tap();
  await page.keyboard.press('3');
  await bell('undo').tap();
  await bell('reverse').tap();
  await expect(bell('count')).toHaveText('2 notes');
  const edited = await score();
  assert.equal(await sea.evaluate(() => active.size), 2);
  assert.deepEqual(await page.evaluate(() => [time, bias]), stopped);
  await bell('wind').press('Enter');
  await returned(first);
  await expect(wind('motion')).toBeDisabled();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(wind('motion')).toHaveText('Motion on');
  await page.goForward();
  await arrived();
  assert.deepEqual(await score(), edited);
  await expect(bell('play')).toHaveAccessibleName('Play loop');
  await expect(bell('reverse')).toHaveAttribute('aria-pressed', 'true');
  await bell('motion').tap();
  await bell('play').press('Enter');
  await expect(bell('play')).toHaveAccessibleName('Pause loop');
  if (width === 1440) await download(page, bell('save'), 'a-sea-of-bells.wav');
  await page.goBack();
  await returned(first);
  await expect(wind('motion')).toHaveText('Motion off');
  await wind('field').press('Home');
  await wind('hold').tap();
  const second = await print(page);
  assert.notEqual(second.pixels, first.pixels);
  assert.match(second.caption, /^Held 2 /);
  await pass.tap();
  await arrived();
  await expect(bell('motion')).toHaveText('Motion off');
  assert.deepEqual(await score(), edited);
  await bell('clear').tap();
  await page.goBack();
  await returned(second);
  await page.goForward();
  await arrived();
  await expect(bell('count')).toHaveText('0 notes');
  await bell('wind').tap();
  await returned(second);
  if (width === 1440) await download(page, wind('save'), 'wind-pair.png');
  await page.locator('[data-mp-view="single"]').tap();
  await pass.tap();
  await arrived();
  await bell('guide').tap();
  await page.goBack();
  await returned({ ...second, arrangement: 'single' });
  await expect(wind('held')).toBeHidden();
  await page.locator('[data-mp-view="pair"]').tap();
  assert.deepEqual(await print(page), second);
  await layout(page);
  await page.close();
  console.log(width, 'px · both returns × two hashes, edits, Clear, focus, motion, touch, keyboard and axe passed');
}

async function offline() {
  const page = await open(360, true);
  await page.locator('#hold').click();
  const original = await print(page);
  await page.locator('#pass').click();
  await expect(page.frameLocator('iframe').locator('h1')).toBeFocused();
  await page.keyboard.press('1');
  await expect(page.frameLocator('iframe').locator('#count')).toHaveText('1 note');
  await page.goBack();
  await expect(page.locator('#pass')).toBeFocused();
  assert.deepEqual(await print(page), original);
  await page.goForward();
  await page.reload();
  await expect(page.locator('#wind')).toHaveAccessibleName('Visit Wind');
  await expect(page.locator('#count')).toHaveText('0 notes');
  await page.locator('#wind').click();
  await expect(page.locator('#pass')).toBeHidden();
  await page.goto(new URL('bells.html', import.meta.url).href);
  await expect(page.locator('#wind')).toHaveAccessibleName('Visit Wind');
  await page.locator('#wind').click();
  await page.locator('#hold').click();
  await page.locator('#pass').click();
  await expect(page.frameLocator('iframe').locator('h1')).toBeFocused();
  await page.goBack();
  await page.reload();
  await page.goForward();
  await expect(page.locator('#wind')).toHaveAccessibleName('Visit Wind');
  await page.close();
  console.log('Offline files, reload and standalone links passed');
}

try {
  for (const width of [360, 768, 1440]) await roundTrip(width);
  await offline();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
