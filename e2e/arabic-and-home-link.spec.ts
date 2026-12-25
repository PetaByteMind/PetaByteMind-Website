import { expect, test, type Locator, type Page } from '@playwright/test';
// Next's own copy of fontkit, already installed, so reading font files needs no extra dependency.
// @ts-expect-error -- it ships without types
import fontkit from 'next/dist/compiled/@next/font/dist/fontkit/index.js';
import { spacedArabic } from './fonts';

const MENU = { en: 'PetaByteMind menu', ar: 'قائمة PetaByteMind' } as const;

interface FontFile {
  familyName: string;
  hasGlyphForCodePoint(codePoint: number): boolean;
  GSUB?: { scriptList: Array<{ tag: string }> };
}
const openFont: (file: Buffer) => FontFile = fontkit.default;

for (const path of ['/ar', '/ar/about', '/en']) {
  // Chrome joins Arabic even when a font's joining rules leave the Arabic script out. Safari does not, so check the files.
  test(`${path}: every font that draws Arabic can join it in Safari`, async ({ page }) => {
    const files: Array<Promise<Buffer>> = [];
    page.on('response', (r) => {
      if (r.url().includes('.woff2')) files.push(r.body());
    });
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const arabic = (await Promise.all(files)).map((file) => openFont(file)).filter((font) => font.hasGlyphForCodePoint(0x62d));
    expect(arabic.length).toBeGreaterThan(0);
    for (const font of arabic) {
      expect(font.GSUB?.scriptList.map((script) => script.tag), font.familyName).toContain('arab');
    }
  });

  test(`${path}: no letter-spacing on Arabic text`, async ({ page }) => {
    await page.goto(path);
    expect(await spacedArabic(page)).toEqual([]);
  });
}

/** Clicks a home link and proves the document was really reloaded, at a clean URL, from the top. */
async function expectFreshHome(page: Page, link: Locator, lang: string) {
  await expect(link).toHaveAttribute('href', `/${lang}`);
  expect(await link.evaluate((el) => el.tagName)).toBe('A');
  await page.evaluate(() => Object.assign(window, { oldDocument: true }));
  await link.click();
  await page.waitForFunction(() => !('oldDocument' in window) && document.readyState === 'complete');
  expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(`/${lang}`);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
}

for (const { lang, home } of [
  { lang: 'en', home: 'PetaByteMind home' },
  { lang: 'ar', home: 'PetaByteMind: الصفحة الرئيسية' },
] as const) {
  test(`/${lang}: Home in the menu and the footer emblem reload the homepage from the top`, async ({ page }) => {
    await page.goto(`/${lang}#ask`);
    await expectFreshHome(page, page.locator('footer').getByRole('link', { name: home }), lang);

    await page.goto(`/${lang}/m11f20`);
    await expectFreshHome(page, page.locator('footer').getByRole('link', { name: home }), lang);

    for (const path of ['', '#ask', '/about', '/m11f20']) {
      await page.goto(`/${lang}${path}`);
      // Opened at a section, the page starts with the floating emblem.
      const area = page.getByTestId(path === '#ask' ? 'brain-hud' : 'navbar');
      await area.getByRole('button', { name: MENU[lang] }).click();
      const first = page.locator('#brain-menu a').first();
      await expect(first).toHaveAccessibleName(home);
      await expectFreshHome(page, first, lang);
    }
  });

  test(`/${lang}: reloading starts at the top, but a #hash still goes to its section`, async ({ page }) => {
    await page.goto(`/${lang}`);
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
    await expect(page.getByTestId('brain-hud')).toBeVisible();
    await page.reload();
    await expect(page.getByTestId('navbar')).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await page.goto(`/${lang}#ask`);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  });
}
