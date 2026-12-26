import { expect, test, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';

const LANGS = [
  { lang: 'en', other: 'ar', button: 'Hub', action: 'Rewind to Hub', status: 'Rewinding to Hub', font: 'Press Start 2P' },
  { lang: 'ar', other: 'en', button: 'الرئيسية', action: 'الرجوع إلى الرئيسية', status: 'جاري الرجوع للرئيسية', font: 'Changa' },
] as const;

/** Opens the dossier with its timers stopped, so only `page.clock.runFor` can finish a rewind. */
async function openFrozen(page: Page, lang: string) {
  await page.clock.install();
  await page.goto(`/${lang}/about`);
  await page.clock.pauseAt(new Date(Date.now() + 60_000));
}

async function expectHub(page: Page, lang: string) {
  await page.waitForURL((url) => url.pathname === `/${lang}`);
  await page.waitForLoadState();
  expect(new URL(page.url()).hash).toBe('');
  expect(await page.evaluate(() => [window.scrollY, history.scrollRestoration])).toEqual([0, 'manual']);
  await expect(page.getByTestId('navbar')).toBeVisible();
}

for (const { lang, other, button, action, status, font } of LANGS) {
  test.describe(`/${lang}/about: Rewind to Hub`, () => {
    test('the button plays the rewind, then lands at the top of the homepage', async ({ page }) => {
      await openFrozen(page, lang);
      const rewind = page.getByTestId('rewind-to-hub');
      const overlay = page.getByTestId('rewind-overlay');
      await expect(rewind).toHaveAccessibleName(action);
      await expect(rewind).toHaveText(button);
      await expect(overlay).toHaveCount(0);

      await rewind.click();
      await expect(page.getByRole('status').filter({ hasText: status })).toBeVisible();
      await expect(page.getByTestId('rewind-status')).toHaveCSS('pointer-events', 'none');
      expect(await renderedFonts(page, '[data-testid="rewind-overlay"] p')).toEqual([font]);
      expect(await spacedArabic(page)).toEqual([]);

      await page.clock.runFor(279);
      expect(new URL(page.url()).pathname).toBe(`/${lang}/about`);
      await page.clock.runFor(71);
      await expectHub(page, lang);
    });

    test('works in real time from another tab', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${lang}/about`);
      await page.getByTestId('nav-network').click();
      await page.getByTestId('rewind-to-hub').click();
      await expectHub(page, lang);
    });

    test('the command palette starts the same rewind', async ({ page }) => {
      await openFrozen(page, lang);
      await page.keyboard.press('Control+k');
      const palette = page.getByTestId('command-palette');
      await palette.getByRole('combobox').fill(action);
      await expect(palette.getByRole('option')).toHaveCount(1);
      await page.keyboard.press('Enter');
      await expect(palette).toHaveCount(0);
      await expect(page.getByTestId('rewind-overlay')).toContainText(status);
      await page.clock.runFor(350);
      await expectHub(page, lang);
    });

    test('Alt+H rewinds, but not while typing', async ({ page }) => {
      await openFrozen(page, lang);
      const overlay = page.getByTestId('rewind-overlay');
      await page.getByTestId('nav-network').click();
      for (const id of ['intake-inquiry', 'intake-handle']) {
        await page.locator(`#${id}`).focus();
        await page.keyboard.press('Alt+h');
        await expect(overlay).toHaveCount(0);
      }
      for (const [tag, editable] of [['textarea', false], ['div', true]] as const) {
        await page.evaluate(([name, edit]) => {
          const el = document.createElement(name as string);
          if (edit) el.contentEditable = 'true';
          document.body.appendChild(el);
          el.focus();
        }, [tag, editable]);
        await page.keyboard.press('Alt+h');
        await expect(overlay).toHaveCount(0);
      }
      await page.keyboard.press('Control+k');
      await expect(page.getByRole('combobox', { name: /./ }).last()).toBeFocused();
      await page.keyboard.press('Alt+h');
      await expect(overlay).toHaveCount(0);
      await page.keyboard.press('Escape');

      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.keyboard.press('h');
      await expect(overlay).toHaveCount(0);
      // An Arabic keyboard, and Option on a Mac, report another character for the same key.
      await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ا', code: 'KeyH', altKey: true })));
      await expect(overlay).toBeVisible();
      await page.clock.runFor(350);
      await expectHub(page, lang);

      await page.goto(`/${lang}/about`);
      await page.keyboard.press('Alt+h');
      await expect(overlay).toBeVisible();
      await page.clock.runFor(350);
      await expectHub(page, lang);
    });

    test('with reduced motion it leaves at once, with no overlay', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      // Survives the page change, so an overlay that only flashed would still be caught.
      await page.addInitScript(() => {
        new MutationObserver(() => {
          if (document.querySelector('[data-testid="rewind-overlay"]')) sessionStorage.setItem('sawOverlay', 'yes');
        }).observe(document, { childList: true, subtree: true });
      });
      await openFrozen(page, lang);
      // The clock is stopped, so arriving at all proves nothing was waited for.
      await page.getByTestId('rewind-to-hub').click();
      await expectHub(page, lang);
      expect(await page.evaluate(() => sessionStorage.getItem('sawOverlay'))).toBeNull();
    });

    test('goes to the homepage in the language chosen on the page', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      await page.getByTestId('lang-toggle').locator(`a[lang="${other}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${other}/about$`));
      await page.getByTestId('rewind-to-hub').click();
      await expectHub(page, other);
    });

    test('the overlay clears when Back restores the page, and the button works again', async ({ page }) => {
      await openFrozen(page, lang);
      // 204 leaves the page where it is, as if Back had brought it straight back.
      await page.route(`**/${lang}`, (route) => route.fulfill({ status: 204 }));
      const overlay = page.getByTestId('rewind-overlay');
      await page.getByTestId('rewind-to-hub').click();
      await page.clock.runFor(350);
      await expect(overlay).toBeVisible();
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
      await expect(overlay).toHaveCount(0);
      await page.unroute(`**/${lang}`);
      await page.getByTestId('rewind-to-hub').click();
      await page.clock.runFor(350);
      await expectHub(page, lang);
    });

    for (const [width, height] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1280, 860], [1440, 900]]) {
      test(`the button and overlay fit at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await openFrozen(page, lang);
        await page.evaluate(() => document.fonts.ready);
        const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        const header = await page.getByTestId('navbar').evaluate((el) => {
          const boxes = [...el.children, ...el.firstElementChild!.children].filter((c) => (c as HTMLElement).offsetParent).map((c) => c.getBoundingClientRect());
          return { spill: el.scrollWidth - el.clientWidth, inside: boxes.every((b) => b.left >= 0 && b.right <= innerWidth) };
        });
        expect(header).toEqual({ spill: 0, inside: true });
        expect(await overflow()).toBe(0);

        const rewind = page.getByTestId('rewind-to-hub');
        await expect(rewind).toBeInViewport({ ratio: 1 });
        await expect(page.getByTestId('open-palette')).toBeInViewport({ ratio: 1 });
        const [a, b] = [(await rewind.boundingBox())!, (await page.getByTestId('open-palette').boundingBox())!];
        expect(a.height).toBeGreaterThanOrEqual(44);
        // At the side each language starts from, clear of the palette button at the other end.
        expect(lang === 'ar' ? b.x + b.width <= a.x : a.x + a.width <= b.x).toBe(true);
        const icon = (await rewind.locator('svg').boundingBox())!;
        expect(icon.x + icon.width / 2 > a.x + a.width / 2).toBe(lang === 'ar');

        await rewind.click();
        const text = page.getByTestId('rewind-overlay').locator('p');
        await expect(text).toBeInViewport({ ratio: 1 });
        // One line: the message must not wrap on a phone.
        expect(await text.evaluate((el) => el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))).toBeLessThan(1.5);
        expect(await overflow()).toBe(0);
      });
    }
  });
}

test('the Rewind button has a hard shadow, presses in by a pixel and shows the yellow focus ring', async ({ page }) => {
  await page.goto('/en/about');
  const rewind = page.getByTestId('rewind-to-hub');
  await expect(rewind).toHaveCSS('border-top-width', '2px');
  await expect(rewind).toHaveCSS('box-shadow', /4px 4px 0px 0px/);
  // The emblem comes first, then this button.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(rewind).toBeFocused();
  await expect(rewind).toHaveCSS('outline-color', 'rgb(255, 210, 63)');
  await rewind.hover();
  await page.mouse.down();
  await expect(rewind).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 1, 1)');
});

test('Home in the brain menu goes straight home, without the rewind', async ({ page }) => {
  await openFrozen(page, 'en');
  await page.getByRole('button', { name: 'PetaByteMind menu' }).click();
  await page.locator('#brain-menu').getByRole('link', { name: 'PetaByteMind home' }).click();
  await expectHub(page, 'en');
});
