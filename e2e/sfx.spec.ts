import { expect, test, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';

const LANGS = [
  { lang: 'en', off: 'Arcade sound effects: Off', on: 'Arcade sound effects: On', row: 'SFX', menu: 'PetaByteMind menu' },
  { lang: 'ar', off: 'المؤثرات الصوتية: إيقاف', on: 'المؤثرات الصوتية: تشغيل', row: 'المؤثرات', menu: 'قائمة PetaByteMind' },
] as const;

/** Records every audio context and note, so silence and sound can both be checked. */
async function spy(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // The dossier's live connections have no backend here; only its script errors matter.
  page.on('console', (m) => m.type() === 'error' && !/Failed to load resource|WebSocket/.test(m.text()) && errors.push(m.text()));
  await page.addInitScript(() => {
    const w = window as unknown as { contexts: number; notes: number[]; peak: number };
    w.contexts = 0;
    w.notes = [];
    w.peak = 0;
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      constructor() {
        super();
        w.contexts++;
      }
    };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      w.notes.push(Math.round(this.frequency.value));
      return start.call(this, when);
    };
    const ramp = AudioParam.prototype.linearRampToValueAtTime;
    AudioParam.prototype.linearRampToValueAtTime = function (value, end) {
      w.peak = Math.max(w.peak, value);
      return ramp.call(this, value, end);
    };
  });
  return errors;
}
const audio = (page: Page) =>
  page.evaluate(() => {
    const { contexts, notes, peak } = window as unknown as { contexts: number; notes: number[]; peak: number };
    return { contexts, notes: notes.length, peak };
  });

for (const { lang, off, on, row, menu } of LANGS) {
  for (const path of ['', '/about']) {
    test(`/${lang}${path}: sound is off until switched on, and the choice is kept`, async ({ page }) => {
      const errors = await spy(page);
      await page.goto(`/${lang}${path}`);
      const toggle = page.getByTestId('sfx-toggle');
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await expect(toggle).toHaveAccessibleName(off);
      await page.mouse.click(5, 400);
      await page.keyboard.press('Shift');
      expect(await audio(page)).toEqual({ contexts: 0, notes: 0, peak: 0 });

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(toggle).toHaveAccessibleName(on);
      await expect(toggle.locator('path').nth(1)).toHaveCSS('fill', 'rgb(255, 210, 63)');
      await expect.poll(async () => (await audio(page)).notes).toBe(2);
      expect((await audio(page)).peak).toBeLessThanOrEqual(0.12);

      // Kept on the other page, where audio still waits for the first tap or key press.
      await page.goto(`/${lang}${path ? '' : '/about'}`);
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      expect((await audio(page)).contexts).toBe(0);
      await page.keyboard.press('Shift');
      await expect.poll(async () => (await audio(page)).contexts).toBe(1);

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await page.reload();
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      expect(errors).toEqual([]);
    });

    for (const width of [360, 390, 1440]) {
      test(`/${lang}${path}: the speaker button fits at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${lang}${path}`);
        await page.evaluate(() => document.fonts.ready);
        const bar = (await page.getByTestId('navbar').locator('> div').boundingBox())!;
        const box = (await page.getByTestId('sfx-toggle').boundingBox())!;
        expect([box.width, box.height]).toEqual([44, 44]);
        expect(box.x).toBeGreaterThanOrEqual(bar.x);
        expect(box.x + box.width).toBeLessThanOrEqual(bar.x + bar.width);
        // No two controls in the bar may touch or wrap.
        const overlaps = await page.getByTestId('navbar').evaluate((el) => {
          const items = [...el.querySelectorAll('a, button')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
          return items.flatMap((a, i) => items.slice(i + 1).filter((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5)).length;
        });
        expect(overlaps).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      });
    }
  }

  test(`/${lang}: the floating menu has a labelled sound row that matches the navbar`, async ({ page }) => {
    const errors = await spy(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}#ask`);
    await page.getByTestId('brain-hud').getByRole('button', { name: menu }).click();
    const toggle = page.getByTestId('sfx-toggle-menu');
    await expect(toggle).toHaveText(row);
    await expect(toggle).toHaveAccessibleName(off);
    expect(await renderedFonts(page, '[data-testid="sfx-toggle-menu"]')).toEqual([lang === 'ar' ? 'Changa' : 'Silkscreen']);
    expect(await spacedArabic(page)).toEqual([]);
    await toggle.click();
    await expect(toggle).toHaveAccessibleName(on);
    await expect(page.locator('#brain-menu')).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(page.getByTestId('sfx-toggle')).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });
}

test('checkpoints, the coin, the phone and the rewind each make their sound', async ({ page }) => {
  const errors = await spy(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en');
  await page.getByTestId('sfx-toggle').click();
  const heard = () => page.evaluate(() => (window as unknown as { notes: number[] }).notes.length);
  await expect.poll(heard).toBe(2);
  // Checkpoint (2 notes) and coin (2).
  await page.evaluate(() => document.getElementById('content')!.scrollIntoView({ behavior: 'instant' }));
  await expect.poll(heard).toBe(6);
  await page.waitForTimeout(150);
  // Checkpoint (2), coin (2) and the phone's double chirp (4).
  await page.evaluate(() => document.getElementById('ask')!.scrollIntoView({ behavior: 'instant' }));
  await expect.poll(heard).toBe(14);
  await page.goto('/en/about');
  await page.getByTestId('rewind-to-hub').click();
  await expect.poll(heard).toBeGreaterThanOrEqual(6);
  expect(errors).toEqual([]);
});

test('no Web Audio and no storage: the button still works and nothing throws', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.AudioContext = class {
      constructor() {
        throw new Error('blocked');
      }
    } as unknown as typeof AudioContext;
    const refuse = () => {
      throw new Error('blocked');
    };
    Storage.prototype.getItem = refuse;
    Storage.prototype.setItem = refuse;
  });
  await page.goto('/en');
  const toggle = page.getByTestId('sfx-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(errors).toEqual([]);
});
