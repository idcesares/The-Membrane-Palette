// node experiments/membrane-3/check-bells.mjs
import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';
import { serve, layout } from './study-fixtures.mjs';

const browser = await chromium.launch();
const errors = [];
const url = 'https://studies.test/experiments/membrane-3/bells.html';
async function visit(width, reducedMotion) {
  const page = await browser.newPage({
    viewport: { width, height: width === 1440 ? 960 : 790 },
    reducedMotion, hasTouch: width === 360,
  });
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('requestfailed', r => errors.push(r.url()));
  await serve(page);
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function exercise(width, motion) {
  const page = await visit(width, motion);
  const el = selector => page.locator(selector);
  const buttons = el('#voices button');
  await expect(buttons).toHaveCount(5);
  await layout(page);
  await expect(el('#sound')).toHaveAttribute('aria-pressed', 'false');
  const centers = () => buttons.evaluateAll(items => items.map(button => {
    const r = button.getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height / 2];
  }));
  const resting = await centers();
  if (motion === 'reduce') {
    await expect(el('#motion')).toBeDisabled();
    await page.waitForTimeout(125);
    assert.deepEqual(await centers(), resting);
  } else {
    await expect.poll(centers).not.toEqual(resting);
    await el('#motion').press('Enter');
  }
  const targets = await centers();
  for (const [i, [x, y]] of targets.entries()) {
    assert.equal(await page.evaluate(([a, b]) =>
      document.elementFromPoint(a, b).closest('button')?.getAttribute('aria-keyshortcuts'), [x, y]), String(i+1));
  }
  if (width === 360) {
    await page.touchscreen.tap(...targets[0]);
    await page.touchscreen.tap(...targets[1]);
  } else {
    await page.mouse.move(...targets[0]);
    await page.mouse.down();
    await page.mouse.move(...targets[1], { steps: 8 });
    await page.mouse.up();
  }
  await expect(el('#count')).toHaveText('2 notes');
  await buttons.nth(2).press('Enter');
  await page.keyboard.press('5');
  await el('#play').click();
  await expect(el('#count')).toHaveText('4 notes');
  await expect(el('#play')).toHaveAccessibleName('Play loop');
  const score = () => el('#dots i').evaluateAll(nodes => nodes.map(n => parseFloat(n.style.left)));
  const first = await score();
  assert.equal(first[0], 0);
  await el('#reverse').click();
  const backwards = await score();
  assert(first.every((t, i) => Math.abs(((100 - t) % 100) - backwards[i]) < .001));
  await el('#reverse').click();
  assert.deepEqual(await score(), first);
  await page.keyboard.press('1');
  await page.keyboard.press('4');
  const chord = await score();
  assert.equal(chord[4], chord[5]);
  await el('#guide').click();
  await expect(el('dialog')).toBeVisible();
  await page.keyboard.press('2');
  await expect(el('#notation li')).toHaveCount(6);
  await layout(page);
  await page.keyboard.press('Escape');
  await expect(el('#guide')).toBeFocused();
  await el('#undo').click();
  await expect(el('#count')).toHaveText('5 notes');
  await el('#clear').click();
  await expect(el('#count')).toHaveText('0 notes');
  await expect(el('#save')).toBeDisabled();
  await expect(buttons.first()).toBeFocused();
  assert.deepEqual(await centers(), targets);
  await page.close();
  console.log(width, motion, 'layout, controls, score and reversal passed');
}

async function audioAndLight() {
  const page = await visit(1440, 'no-preference');
  // Observe the actual live Web Audio sources separately from WAV rendering.
  await page.evaluate(() => {
    window.voices = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(at, ...args) {
      if (this.context instanceof AudioContext) {
        window.voices.push({ at, loop: this.loop, duration: this.buffer.duration });
        if (!window.monitor) {
          window.monitor = this.context.createAnalyser();
          this.connect(window.monitor);
        }
      }
      return start.call(this, at, ...args);
    };
  });
  await page.click('#play');
  await expect(page.locator('#count')).toHaveText('12 notes');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cursor')).toBeVisible();
  await layout(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#save')]);
  const chunks = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  const wav = Buffer.concat(chunks);
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt32LE(24), 44100);
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.length, 44 + 44100 * 8 * 4);
  let peak = 0, stereo = 0;
  for (let i = 44; i < wav.length; i += 4) {
    const l = wav.readInt16LE(i), r = wav.readInt16LE(i + 2);
    peak = Math.max(peak, Math.abs(l), Math.abs(r));
    stereo += Math.abs(l - r);
  }
  assert(peak > 1000 && peak < 32767 && stereo > 10000);
  for (const ch of [0, 2]) {
    assert(Math.abs(wav.readInt16LE(44 + ch) - wav.readInt16LE(wav.length - 4 + ch)) < 250);
  }
  await download.delete();
  const voices = await page.evaluate(() => window.voices);
  assert.equal(voices.length, 12);
  assert(voices.every(voice => voice.loop && voice.duration === 8));
  assert(Math.abs(voices[1].at - voices[0].at - .667) < .001);
  // Wait through an actual wrap. Check the first source's signal and the
  // corresponding pulse without assuming anything about browser frame rate.
  await page.waitForFunction(() => {
    const samples = new Float32Array(window.monitor.fftSize);
    window.monitor.getFloatTimeDomainData(samples);
    return clock() >= 8000 && performance.now() - bells[0].hit < 600 && samples.some(v => Math.abs(v) > .01);
  }, null, { timeout: 18000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('#cursor')).toBeHidden();
  await expect(page.locator('#motion')).toBeDisabled();
  const still = await page.locator('canvas').screenshot();
  await page.waitForTimeout(200);
  assert(still.equals(await page.locator('canvas').screenshot()));
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  const frozen = await page.evaluate(() => [clock(), active.size]);
  assert.equal(frozen[1], 0);
  await page.waitForTimeout(700);
  assert.deepEqual(await page.evaluate(() => [clock(), active.size]), frozen);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => page.evaluate(() => active.size)).toBe(12);
  await page.click('#sound');
  await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
  await page.close();
  console.log('8 s audio and pulse replay, stereo WAV, loop seam, live motion preference and simulated visibility passed');
}

try {
  for (const width of [360, 768, 1440]) await exercise(width, width === 360 ? 'reduce' : 'no-preference');
  await audioAndLight();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
