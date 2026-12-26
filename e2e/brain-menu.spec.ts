import { expect, test, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';

const LANGS = [
  { lang: 'en', rtl: false, menu: 'PetaByteMind menu', links: ['Hub', 'Ask', 'Follow', 'About'], sfx: 'SFX', top: 'Back to top' },
  { lang: 'ar', rtl: true, menu: 'قائمة PetaByteMind', links: ['المحتوى', 'اسأل', 'تابعنا', 'من أنا'], sfx: 'المؤثرات', top: 'العودة إلى الأعلى' },
] as const;
const PAGES = ['', '/about', '/m11f20', '/info'] as const;

const scrollTo = (page: Page, y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);

/** How far the name has slid towards the emblem, as a share of its own width, and how solid it is. */
const wordmark = (page: Page) =>
  page.getByTestId('wordmark').evaluate((clip) => {
    const word = clip.firstElementChild as HTMLElement;
    const { transform, opacity } = getComputedStyle(word);
    const x = new DOMMatrix(transform).m41;
    return { slid: Math.round((x / word.offsetWidth) * 100) / 100 || 0, opacity: Math.round(Number(opacity) * 100) / 100, hidden: word.getAttribute('aria-hidden'), clicks: getComputedStyle(clip).pointerEvents };
  });

for (const { lang, rtl, menu, links, sfx, top } of LANGS) {
  test.describe(`brain menu /${lang}`, () => {
    for (const path of PAGES) {
      test(`/${lang}${path}: the emblem in the bar opens the whole menu, and closes it`, async ({ page }) => {
        await page.goto(`/${lang}${path}`);
        const button = page.getByTestId('navbar').getByRole('button', { name: menu });
        const panel = page.locator('#brain-menu');
        await expect(button).toHaveAttribute('aria-haspopup', 'menu');
        await expect(button).toHaveAttribute('aria-controls', 'brain-menu');
        await expect(button).toHaveAttribute('aria-expanded', 'false');
        await expect(panel).toBeHidden();

        await page.evaluate(() => Object.assign(window, { sameDocument: true }));
        await button.click();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        await expect(panel).toBeVisible();
        const text = (await panel.innerText()).toLowerCase();
        const order = [...links, sfx, top, 'en', 'عربي'].map((label) => text.indexOf(label.toLowerCase()));
        expect(order.every((at, i) => at > (i ? order[i - 1] : 0)), text).toBe(true);

        await button.click();
        await expect(panel).toBeHidden();
        expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);

        // By keyboard too, with Escape giving focus back.
        await button.focus();
        await page.keyboard.press('Enter');
        await expect(panel).toBeVisible();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(button).toBeFocused();

        await button.click();
        await page.mouse.click(rtl ? 300 : 980, 600);
        await expect(panel).toBeHidden();
      });

      for (const width of [360, 390, 768, 1440]) {
        test(`/${lang}${path}: the open menu hangs from the emblem and fits at ${width}px`, async ({ page }) => {
          await page.setViewportSize({ width, height: 780 });
          await page.goto(`/${lang}${path}`);
          await page.evaluate(() => document.fonts.ready);
          for (const y of path === '/about' ? [0] : [0, 300]) {
            await scrollTo(page, y);
            const button = page.getByRole('button', { name: menu });
            await expect(button).toHaveCount(1);
            if (y === 0) await button.click();
            await expect(page.locator('#brain-menu')).toBeVisible();
            await page.waitForTimeout(200);
            const [b, p] = [(await button.boundingBox())!, (await page.locator('#brain-menu').boundingBox())!];
            const inner = await page.evaluate(() => document.documentElement.clientWidth);
            expect(p.y - b.y - b.height).toBeGreaterThanOrEqual(8);
            expect(p.y - b.y - b.height).toBeLessThanOrEqual(28);
            // Lined up with the emblem, on the side the language starts from.
            expect(Math.abs(rtl ? p.x + p.width - b.x - b.width : p.x - b.x)).toBeLessThanOrEqual(1);
            expect(p.x).toBeGreaterThanOrEqual(0);
            expect(p.x + p.width).toBeLessThanOrEqual(inner);
            expect(p.y + p.height).toBeLessThanOrEqual(780);
            expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
          }
        });
      }
    }

    test('one menu stays open across the switch between the two emblems, without a jump', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${lang}`);
      await page.getByRole('button', { name: menu }).click();
      const panel = page.locator('#brain-menu');
      await panel.evaluate((el) => Object.assign(window, { panel: el }));
      await page.waitForTimeout(200);
      let last = (await panel.boundingBox())!;
      for (const y of [20, 40, 60, 79, 80, 100, 400, 81, 79, 40, 0]) {
        await scrollTo(page, y);
        await page.waitForTimeout(60);
        await expect(panel).toBeVisible();
        const box = (await panel.boundingBox())!;
        // From under one emblem to under the other in proportion to the scroll: at most 40 of its 120px per step here.
        expect(Math.hypot(box.x - last.x, box.y - last.y)).toBeLessThanOrEqual(70);
        last = box;
        await expect(page.getByRole('button', { name: menu })).toHaveCount(1);
        await expect(page.getByRole('button', { name: menu })).toHaveAttribute('aria-expanded', 'true');
      }
      expect(await panel.evaluate((el) => el === (window as unknown as { panel: Element }).panel)).toBe(true);
      await scrollTo(page, 300);
      await page.getByTestId('brain-hud').getByRole('button').click();
      await expect(panel).toBeHidden();
      await scrollTo(page, 0);
      await expect(page.getByRole('button', { name: menu })).toHaveAttribute('aria-expanded', 'false');
    });

    test('a choice in the menu closes it and goes there, from every page', async ({ page }) => {
      const panel = page.locator('#brain-menu');
      for (const path of PAGES) {
        await page.goto(`/${lang}${path}`);
        await page.getByRole('button', { name: menu }).click();
        await panel.getByRole('link', { name: links[1], exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`/${lang}#ask$`));
        await expect(page.locator('#ask')).toBeInViewport();
        await expect(panel).toBeHidden();
      }
      // On the dossier it is the open tab that scrolls.
      await page.setViewportSize({ width: 390, height: 780 });
      await page.goto(`/${lang}/about`);
      const area = page.getByTestId('workspace-scroller');
      await area.evaluate((el) => el.scrollTo({ top: 400, behavior: 'instant' }));
      await page.getByRole('button', { name: menu }).click();
      await panel.getByRole('button', { name: top }).click();
      await expect.poll(() => area.evaluate((el) => el.scrollTop)).toBe(0);
      await expect(panel).toBeHidden();
      // Switching language in place closes it too.
      await page.getByRole('button', { name: menu }).click();
      await page.getByTestId('lang-toggle-menu').getByRole('link', { name: rtl ? 'English' : 'عربي' }).click();
      await expect(page.locator('html')).toHaveAttribute('dir', rtl ? 'ltr' : 'rtl');
      await expect(panel).toBeHidden();
    });

    for (const width of [360, 390, 1440]) {
      test(`the name slides into the emblem with the scroll, and back out, at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 780 });
        await page.goto(`/${lang}`);
        await page.evaluate(() => document.fonts.ready);
        const word = page.getByTestId('wordmark');
        await expect(word).toBeVisible();
        const [emblem, clip] = [(await page.getByRole('button', { name: menu }).boundingBox())!, (await word.boundingBox())!];
        // Right beside the emblem, and cut off at its edge.
        expect(Math.abs(rtl ? emblem.x - clip.x - clip.width : clip.x - emblem.x - emblem.width)).toBeLessThanOrEqual(1);
        await expect(word).toHaveCSS('overflow-x', 'hidden');

        const side = rtl ? 1 : -1;
        const rest = { slid: 0, opacity: 1, hidden: null, clicks: 'auto' };
        const gone = { slid: side, opacity: 0, hidden: 'true', clicks: 'none' };
        await expect.poll(() => wordmark(page)).toEqual(rest);
        for (const [y, share] of [[20, 0.25], [40, 0.5], [60, 0.75]]) {
          await scrollTo(page, y);
          await expect.poll(() => wordmark(page)).toEqual({ ...rest, slid: side * share, opacity: 1 - share });
        }
        for (const y of [80, 500]) {
          await scrollTo(page, y);
          await expect.poll(() => wordmark(page)).toEqual(gone);
        }
        await scrollTo(page, 40);
        await expect.poll(() => wordmark(page)).toEqual({ ...rest, slid: side * 0.5, opacity: 0.5 });
        await scrollTo(page, 0);
        await expect.poll(() => wordmark(page)).toEqual(rest);
      });
    }

    test('reduced motion: the name never slides or fades, it is there or gone', async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 780 } });
      const page = await ctx.newPage();
      await page.goto(`/${lang}`);
      for (const y of [0, 40, 79]) {
        await scrollTo(page, y);
        await page.waitForTimeout(60);
        expect(await wordmark(page)).toMatchObject({ slid: 0, opacity: 1, hidden: null });
      }
      await scrollTo(page, 80);
      await expect.poll(() => wordmark(page)).toMatchObject({ opacity: 0, hidden: 'true', clicks: 'none' });
      await ctx.close();
    });

    test('a page restored by Safari’s Back button matches its scroll position', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 780 });
      await page.goto(`/${lang}`);
      await scrollTo(page, 300);
      await expect(page.getByTestId('brain-hud')).toBeVisible();
      // A restored page can move without a scroll event; only pageshow is certain. Hide the scroll event to prove it.
      await page.evaluate(() => {
        window.addEventListener('scroll', (e) => e.stopImmediatePropagation(), { capture: true });
      });
      await page.evaluate(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
      });
      await expect.poll(() => wordmark(page)).toMatchObject({ slid: 0, opacity: 1, hidden: null });
      await expect(page.getByTestId('brain-hud')).toHaveCount(0);
    });

    test('Arabic in the menu is joined Changa', async ({ page }) => {
      await page.goto(`/${lang}/m11f20`);
      await page.getByRole('button', { name: menu }).click();
      await page.evaluate(() => document.fonts.ready);
      expect(await spacedArabic(page)).toEqual([]);
      expect(await renderedFonts(page, '#brain-menu [data-testid="lang-toggle-menu"] a[lang="ar"]')).toEqual(['Changa']);
      if (rtl) expect(await renderedFonts(page, '#brain-menu nav a')).toEqual(['Changa']);
    });

    test('opening the menu makes a sound only when sound is on', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.addInitScript(() => {
        Object.assign(window, { notes: 0 });
        const start = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function (when) {
          (window as unknown as { notes: number }).notes++;
          return start.call(this, when);
        };
      });
      const notes = () => page.evaluate(() => (window as unknown as { notes: number }).notes);
      await page.goto(`/${lang}`);
      const button = page.getByRole('button', { name: menu });
      await button.click();
      await button.click();
      expect(await notes()).toBe(0);
      await page.getByTestId('sfx-toggle').click();
      await expect.poll(notes).toBe(2);
      await button.click();
      await expect.poll(notes).toBe(4);
      expect(errors).toEqual([]);
    });
  });
}
