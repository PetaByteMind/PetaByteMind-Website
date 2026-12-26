import { expect, test, type Locator, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';

const LANGS = [
  { lang: 'en', other: 'ar', dir: 'ltr', current: 'English', next: 'عربي', commands: 'Commands', vault: 'Engineering projects', otherVault: 'المشاريع الهندسية' },
  { lang: 'ar', other: 'en', dir: 'rtl', current: 'عربي', next: 'English', commands: 'الأوامر', vault: 'المشاريع الهندسية', otherVault: 'Engineering projects' },
] as const;
const PAGES = ['', '/about'] as const;
const WIDTHS = [360, 390, 560, 640, 761, 768, 1024, 1440];

const ORANGE = 'rgb(255, 122, 41)';
const YELLOW = 'rgb(255, 210, 63)';

/** WCAG contrast between an element's text and its own background. */
function contrast(link: Locator) {
  return link.evaluate((el) => {
    const luminance = (color: string) => {
      const [r, g, b] = color.match(/\d+/g)!.slice(0, 3).map((v) => {
        const c = Number(v) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const style = getComputedStyle(el);
    const [a, b] = [luminance(style.color), luminance(style.backgroundColor)].sort((x, y) => y - x);
    return (a + 0.05) / (b + 0.05);
  });
}

/** The look of the bar, its emblem and its language switcher, as the browser computed it. */
function look(page: Page) {
  return page.getByTestId('navbar').evaluate((header) => {
    const pick = (el: Element) => {
      const c = getComputedStyle(el);
      return [c.backgroundColor, c.color, c.boxShadow, c.border, c.padding, c.gap, c.fontFamily, c.fontSize, `${el.getBoundingClientRect().height}px`];
    };
    const bar = header.firstElementChild!;
    // The name is only compared where every page has room for it.
    const [emblem, name] = bar.firstElementChild!.children;
    return [bar, emblem, ...(innerWidth > 860 ? [name.firstElementChild!] : []), bar.lastElementChild!, ...bar.lastElementChild!.children].map(pick);
  });
}

for (const { lang, other, dir, current, next, commands, vault, otherVault } of LANGS) {
  test(`/${lang}: the homepage and the dossier share one navbar look`, async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${lang}`);
      const hub = await look(page);
      await page.goto(`/${lang}/about`);
      expect(await look(page)).toEqual(hub);
    }
  });

  for (const path of PAGES) {
    test.describe(`/${lang}${path} navbar`, () => {
      test('the language switcher is bright orange, readable and presses in', async ({ page }) => {
        await page.goto(`/${lang}${path}`);
        const toggle = page.getByTestId('lang-toggle');
        const link = toggle.getByRole('link', { name: next });
        await expect(toggle).toHaveCount(1);
        await expect(toggle).toHaveCSS('border-top-width', '2px');
        await expect(toggle).toHaveCSS('border-top-color', ORANGE);
        await expect(toggle).toHaveCSS('box-shadow', /4px 4px 0px 2px/);
        await expect(link).toHaveCSS('background-color', ORANGE);
        await expect(toggle.getByRole('link', { name: current })).toHaveAttribute('aria-current', 'true');
        for (const half of await toggle.getByRole('link').all()) expect(await contrast(half)).toBeGreaterThanOrEqual(4.5);

        await link.focus();
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await expect(link).toHaveCSS('outline-color', YELLOW);

        await link.hover();
        await page.mouse.down();
        await expect(toggle).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 1, 1)');
      });

      test('عربي is Changa Bold with no letter-spacing', async ({ page }) => {
        await page.goto(`/${lang}${path}`);
        await page.evaluate(() => document.fonts.ready);
        const selector = '[data-testid="lang-toggle"] a[lang="ar"]';
        expect(await renderedFonts(page, selector)).toEqual(['Changa']);
        await expect(page.locator(selector)).toHaveCSS('font-weight', '700');
        await expect(page.locator(selector)).toHaveCSS('letter-spacing', /^(0px|normal)$/);
        expect(await spacedArabic(page)).toEqual([]);
      });

      for (const width of WIDTHS) {
        test(`fits at ${width}px, mirrored, with 44px targets`, async ({ page }) => {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(`/${lang}${path}`);
          await page.evaluate(() => document.fonts.ready);
          const result = await page.getByTestId('navbar').evaluate((header) => {
            const bar = header.firstElementChild!;
            const box = (el: Element) => el.getBoundingClientRect();
            const outer = box(bar);
            const parts = [...bar.children].map(box).filter((r) => r.width).sort((a, b) => a.left - b.left);
            const targets = [...bar.querySelectorAll('a, button')].map(box).filter((r) => r.width);
            return {
              page: document.documentElement.scrollWidth - innerWidth,
              onScreen: outer.left >= 0 && outer.right <= innerWidth,
              inside: parts.every((p) => p.left >= outer.left && p.right <= outer.right && p.top >= outer.top && p.bottom <= outer.bottom),
              overlaps: parts.some((p, i) => i > 0 && parts[i - 1].right > p.left),
              clipped: [...bar.querySelectorAll('a, button')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
              small: targets.filter((r) => r.height < 44 || r.width < 40).length,
              switcherAtEnd: box(bar.lastElementChild!).left === parts[parts.length - 1].left,
              emblemAtStart: box(bar.firstElementChild!).left === parts[0].left,
            };
          });
          const ltr = dir === 'ltr';
          expect(result).toEqual({ page: 0, onScreen: true, inside: true, overlaps: false, clipped: [], small: 0, switcherAtEnd: ltr, emblemAtStart: ltr });
        });
      }
    });
  }

  test(`/${lang}: the floating menu has the same orange switcher`, async ({ page }) => {
    await page.goto(`/${lang}#ask`);
    await page.getByTestId('brain-hud').getByRole('button').first().click();
    const toggle = page.getByTestId('lang-toggle-menu');
    await expect(toggle).toHaveCSS('border-top-color', ORANGE);
    await expect(toggle).toHaveCSS('box-shadow', /4px 4px 0px 2px/);
    await expect(toggle.getByRole('link', { name: next })).toHaveCSS('background-color', ORANGE);
    expect(await renderedFonts(page, '[data-testid="lang-toggle-menu"] a[lang="ar"]')).toEqual(['Changa']);
  });

  test(`/${lang}/about: switching language keeps the open tab, there and back`, async ({ page }) => {
    await page.goto(`/${lang}/about`);
    await page.getByTestId('nav-vault').click();
    const toggle = page.getByTestId('lang-toggle');
    // The current language does nothing.
    await toggle.getByRole('link', { name: current }).click();
    await expect(page.getByRole('heading', { level: 1, name: vault })).toBeVisible();

    await page.evaluate(() => Object.assign(window, { sameDocument: true }));
    await toggle.getByRole('link', { name: next }).click();
    await expect(page).toHaveURL(new RegExp(`/${other}/about$`));
    await expect(page.locator('html')).toHaveAttribute('lang', other);
    await expect(page.getByRole('heading', { level: 1, name: otherVault })).toBeVisible();
    await expect(toggle.getByRole('link', { name: next })).toHaveAttribute('aria-current', 'true');

    await toggle.getByRole('link', { name: current }).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/about$`));
    await expect(page.getByRole('heading', { level: 1, name: vault })).toBeVisible();
    await expect(page.getByTestId('nav-vault')).toHaveAttribute('aria-current', 'page');
    expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
  });

  test(`/${lang}/about: the old bar and the buried switcher are gone`, async ({ page }) => {
    const github: string[] = [];
    page.on('request', (r) => r.url().includes('/api/github') && github.push(r.url()));
    await page.goto(`/${lang}/about`, { waitUntil: 'load' });
    const bar = page.getByTestId('navbar');
    await expect(bar.getByTestId('open-palette')).toHaveText(`${commands}⌘K`);
    await expect(bar).not.toContainText(/BUILD|EDGE|UNKNOWN|~\//);

    const side = page.locator('aside');
    await expect(side.getByRole('button')).toHaveCount(4);
    await expect(side.getByRole('link')).toHaveCount(0);
    await expect(side.getByTestId('presence-status')).toBeVisible();
    expect(github).toEqual([]);
  });
}

test('the switcher still works as plain links without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/en/about');
  await page.getByTestId('lang-toggle').getByRole('link', { name: 'عربي' }).click();
  await expect(page).toHaveURL(/\/ar\/about$/);
  await ctx.close();
});
