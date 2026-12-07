import { test, expect } from '@playwright/test';
import { copy, gifts, stations } from '../src/content.js';

const stateKey = 'aroti.chapter19';
const scene = (page, id) => page.locator(`.scene[data-scene="${id}"]`);
const action = (page, name) => page.locator(`[data-action="${name}"]`);
const byName = (page, name) => page.getByRole('button', { name, exact: true });

async function advance(page) { await action(page, 'next').click(); }

async function enter(page, code = '2580') {
  await page.locator('#password').fill(code);
  await page.locator('#password').press('Enter');
  await expect(scene(page, 2)).toBeVisible();
}

async function startAdventure(page) {
  await advance(page);
  await action(page, 'intro-map').click();
  await expect(page.locator('dialog')).toBeVisible();
  await byName(page, 'بداية دافية').click();
}

function browserErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  return errors;
}

async function capture(page, size, name) {
  await page.evaluate(() => document.fonts.ready);
  const images = page.locator('.reveal-photo img');
  if (await images.count()) await expect.poll(() => images.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
  await page.screenshot({ path: `test-results/screenshots/${size}/${name}.png`, fullPage: true, animations: 'disabled' });
}

test('full adventure, reload recovery, wish privacy, microphone fallback and replay', async ({ page }) => {
  const errors = browserErrors(page);
  let micRequests = 0;
  await page.exposeFunction('markMicRequest', () => { micRequests++; });
  await page.addInitScript(() => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', { value: async () => {
      await window.markMicRequest();
      throw new DOMException('Denied for this test', 'NotAllowedError');
    } });
  });
  await page.goto('/');
  await page.locator('#password').fill('9999');
  await page.locator('#password').press('Enter');
  await expect(page.getByRole('alert')).toHaveText(copy.gate.error);
  await enter(page, '٢٥٨٠');
  await expect(page.getByText('كل سنة وإنت قلبي', { exact: false })).toBeVisible();
  await expect(page.locator('.equalizer')).toBeHidden();
  await page.reload();
  await expect(scene(page, 2)).toBeVisible();

  await advance(page);
  await action(page, 'intro-map').click();
  await expect(page.locator('.map-counter')).toHaveText('0 / 6');
  await expect(page.locator('.btn-station:disabled')).toHaveCount(5);
  await expect(page.locator('dialog')).not.toContainText('شانيل');
  await byName(page, 'بداية دافية').click();
  await expect(scene(page, 4)).toBeVisible();
  await action(page, 'mute').click();
  await expect(action(page, 'mute')).toHaveAttribute('aria-pressed', 'true');
  await action(page, 'pause').click();
  await expect(action(page, 'pause')).toHaveAttribute('aria-pressed', 'true');
  await advance(page);

  for (const id of [5, 6, 7, 9]) {
    if (id === 9) { await expect(scene(page, 8)).toBeVisible(); await advance(page); }
    await expect(scene(page, id)).toBeVisible();
    await expect(page.getByRole('heading', { name: gifts[id].reveal })).toHaveCount(0);
    await expect(page.locator(`img[src$="${gifts[id].file}"]`)).toHaveCount(0);
    await action(page, 'found').click();
    if (id === 5) await page.reload();
    await action(page, 'unwrap').focus();
    await action(page, 'unwrap').press('Enter');
    await expect(page.getByRole('heading', { name: gifts[id].reveal })).toBeVisible();
    await expect(page.getByRole('img', { name: gifts[id].alt })).toBeVisible();
    await advance(page);
  }

  await expect(scene(page, 10)).toBeVisible();
  for (const [name, value] of copy.campaign.metrics) {
    const metric = page.locator('.metrics > div').filter({ hasText: name });
    await expect(metric.locator('.metric-value')).toHaveText(value);
  }
  await action(page, 'map').click();
  await expect(page.locator('.map-counter')).toHaveText('5 / 6');
  await expect(page.locator('.btn-station:disabled')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(action(page, 'map')).toBeFocused();
  await page.goBack();
  await expect(scene(page, 9)).toBeVisible();
  await expect(page.getByRole('heading', { name: gifts[9].reveal })).toBeVisible();
  await advance(page);
  await advance(page);

  const wishInput = page.locator('#wish-input');
  await byName(page, copy.wish.save).click();
  await expect(page.getByRole('alert')).toHaveText(copy.wish.error);
  const maliciousText = 'أمنيتي\n<script>throw new Error("wish executed")</script>';
  await wishInput.fill(maliciousText);
  await byName(page, copy.wish.save).click();
  await expect(page.getByText(copy.wish.saved)).toBeVisible();
  await expect(page.getByText(maliciousText)).toHaveCount(0);
  await page.reload();
  await action(page, 'edit-wish').click();
  await expect(wishInput).toHaveValue(maliciousText);
  await action(page, 'cancel-wish').click();
  await action(page, 'delete-wish').click();
  await action(page, 'confirm-delete').click();
  await expect(wishInput).toHaveValue('');
  await wishInput.fill('أمنية محفوظة');
  await byName(page, copy.wish.save).click();
  await advance(page);

  expect(micRequests).toBe(0);
  await action(page, 'mic').click();
  await expect(page.locator('#mic-status')).toContainText('ما قدرنا نستخدم الميكروفون');
  expect(micRequests).toBe(1);
  await action(page, 'touch').click();
  await expect(page.locator('[data-candle="0"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.candle.out')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('.candle.out')).toHaveCount(1);
  await action(page, 'all-candles').click();
  await expect(page.getByRole('heading', { name: copy.cake.celebrated })).toBeVisible();
  await action(page, 'map').click();
  await expect(page.locator('.map-counter')).toHaveText('6 / 6');
  await page.keyboard.press('Escape');
  await action(page, 'relight').click();
  await expect(page.locator('.candle:not(:disabled)')).toHaveCount(5);
  await action(page, 'all-candles').click();
  await advance(page);
  await action(page, 'open-letter').click();
  for (const paragraph of copy.letter.paragraphs) await expect(page.getByText(paragraph, { exact: true })).toBeVisible();
  await advance(page);
  await action(page, 'replay-dialog').click();
  await action(page, 'replay').click();
  await expect(scene(page, 1)).toBeVisible();
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), stateKey);
  expect(saved).toMatchObject({ scene: 1, unlocked: 1, authenticated: false, opened: [], completed: 0, candles: [], wish: 'أمنية محفوظة', muted: true, paused: true });
  expect(errors).toEqual([]);
});

for (const [width, height] of [[390, 844], [1440, 900]]) {
  test(`all major scene screenshots ${width}×${height}`, async ({ page }, info) => {
    if (!['chrome', 'chromium'].includes(info.project.name)) test.skip();
    const size = `${width}x${height}`;
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const errors = browserErrors(page);
    await capture(page, size, '01-secret');
    await enter(page);
    await capture(page, size, '02-birthday');
    await advance(page);
    await capture(page, size, '03-adventure');
    await action(page, 'intro-map').click();
    await capture(page, size, '03-map');
    await byName(page, stations[0][0]).click();
    await capture(page, size, '04-winter');
    await advance(page);
    for (const id of [5, 6, 7, 9]) {
      if (id === 9) { await expect(action(page, 'next')).toBeVisible(); await capture(page, size, '08-suspense'); await advance(page); }
      await capture(page, size, `0${id}-clue`);
      await action(page, 'found').click();
      await capture(page, size, `0${id}-wrapped`);
      await action(page, 'unwrap').click();
      await expect(page.getByRole('heading', { name: gifts[id].reveal })).toBeVisible();
      await capture(page, size, `0${id}-reveal`);
      await advance(page);
    }
    await capture(page, size, '10-campaign');
    await advance(page);
    await capture(page, size, '11-wish');
    await page.locator('#wish-input').fill('أمنية حلوة لعامي الجديد.');
    await byName(page, copy.wish.save).click();
    await expect(page.getByText(copy.wish.saved)).toBeVisible();
    await capture(page, size, '11-sealed');
    await advance(page);
    await capture(page, size, '12-cake');
    await action(page, 'all-candles').click();
    await expect(page.getByText(copy.cake.celebrated)).toBeVisible();
    await capture(page, size, '12-celebration');
    await advance(page);
    await capture(page, size, '13-envelope');
    await action(page, 'open-letter').click();
    await expect(page.getByRole('heading', { name: copy.letter.openedTitle })).toBeVisible();
    await capture(page, size, '13-letter');
    await advance(page);
    await capture(page, size, '14-ending');
    expect(errors).toEqual([]);
  });
}

test('all 10 viewport widths keep all scenes inside the horizontal viewport', async ({ page }) => {
  const testWidths = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440];
  const check = async () => {
    for (const width of testWidths) {
      await page.setViewportSize({ width, height: width < 760 ? 844 : 900 });
      const result = await page.evaluate(() => {
        const content = document.querySelector('.scene-stage');
        const overflows = [...content.querySelectorAll('h1,h2,p,button,input,textarea')].filter((item) => {
          const bounds = item.getBoundingClientRect();
          return bounds.width > 0 && (bounds.right > innerWidth + 1 || bounds.left < -1 || item.scrollWidth > item.clientWidth + 1);
        });
        return { body: document.documentElement.scrollWidth, text: overflows.map((item) => item.textContent) };
      });
      expect(result.body, `${width}px viewport`).toBeLessThanOrEqual(width);
      expect(result.text, `${width}px text and controls`).toEqual([]);
    }
  };
  await page.goto('/');
  await check();
  await enter(page);
  await check();
  await startAdventure(page);
  await check();
  await advance(page);
  for (const id of [5, 6, 7, 9]) {
    if (id === 9) { await check(); await advance(page); }
    await check();
    await action(page, 'found').click();
    await action(page, 'unwrap').click();
    await expect(page.getByRole('heading', { name: gifts[id].reveal })).toBeVisible();
    await check();
    await advance(page);
  }
  await check(); await advance(page);
  await check();
  await page.locator('#wish-input').fill('أمنية طويلة '.repeat(75));
  await byName(page, copy.wish.save).click();
  await advance(page);
  await check();
  await action(page, 'all-candles').click();
  await advance(page);
  await check();
  await action(page, 'open-letter').click();
  await expect(page.getByRole('heading', { name: copy.letter.openedTitle })).toBeVisible();
  await check(); await advance(page); await check();
});

test('corrupted state and rapid clicks cannot skip scenes with motion active', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript((key) => localStorage.setItem(key, '{broken'), stateKey);
  const errors = browserErrors(page);
  await page.goto('/');
  await page.locator('#password').fill('2580');
  await page.locator('#gate-form').evaluate((form) => { form.requestSubmit(); form.requestSubmit(); });
  await expect(scene(page, 2)).toBeVisible();
  await startAdventure(page);
  await advance(page);
  await action(page, 'found').click();
  await action(page, 'unwrap').evaluate((target) => { target.click(); target.click(); });
  await expect(page.getByRole('heading', { name: gifts[5].reveal })).toBeVisible();
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), stateKey);
  expect(saved).toMatchObject({ unlocked: 5, opened: [5], completed: 1 });
  expect(errors).toEqual([]);
});
