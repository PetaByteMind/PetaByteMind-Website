import { expect, test, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';
import { openPalette } from './palette';

const LANGS = [
  { lang: 'en', other: 'ar', dir: 'ltr', name: 'Mohammed Falah', open: 'Mohammed Falah — Open personal links portal', next: 'عربي', copied: 'Copied! +10 XP', title: 'Mohammed Falah (@M11F20) | Personal Links | PetaByteMind', whatsapp: 'Direct chat', dossier: 'Engineer Dossier' },
  { lang: 'ar', other: 'en', dir: 'rtl', name: 'محمد فلاح', open: 'محمد فلاح — فتح صفحة الروابط الشخصية', next: 'English', copied: 'تم النسخ! +10 XP', title: 'محمد فلاح (@M11F20) | الروابط الشخصية | PetaByteMind', whatsapp: 'محادثة مباشرة', dossier: 'ملف المهندس' },
] as const;

const LINKS = [
  ['x', 'https://x.com/M11f20', '@M11f20'],
  ['github', 'https://github.com/M11F20', '@M11F20'],
  ['linkedin', 'https://www.linkedin.com/in/m11f20', 'in/m11f20'],
  ['facebook', 'https://www.facebook.com/m11f20', 'm11f20'],
  ['instagram', 'https://www.instagram.com/m11f20', '@m11f20'],
  ['tiktok', 'https://www.tiktok.com/@m11f20', '@m11f20'],
  ['whatsapp', 'https://wa.me/9647763715460', ''],
] as const;

const BONUS = ['block-a', 'coin', 'block-b'] as const;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
}

const scrollTo = (page: Page, part: number) =>
  page.evaluate((p) => window.scrollTo({ top: p * document.documentElement.scrollHeight, behavior: 'instant' }), part);

for (const { lang, other, dir, name, open, next, copied, title, whatsapp, dossier } of LANGS) {
  test.describe(`personal links /${lang}/m11f20`, () => {
    for (const path of ['', '/about']) {
      test(`his name on /${lang}${path} opens the page, by mouse and by keyboard`, async ({ page }) => {
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(`/${lang}${path}`);
          const link = page.getByRole('link', { name: open, exact: true });
          await expect(link).toHaveCount(1);
          await expect(link).toHaveText(name);
          await expect(link).toHaveAttribute('href', `/${lang}/m11f20`);
          if (width === 390) await link.click();
          else {
            await link.focus();
            await page.keyboard.press('Shift+Tab');
            await page.keyboard.press('Tab');
            await expect(link).toBeFocused();
            await expect(link).toHaveCSS('outline-color', 'rgb(255, 210, 63)');
            await page.keyboard.press('Enter');
          }
          await expect(page).toHaveURL(new RegExp(`/${lang}/m11f20$`));
          await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
          expect(await page.evaluate(() => scrollY)).toBe(0);
        }
      });
    }

    test('is server-rendered with its own title, share card and addresses', async ({ request }) => {
      const html = await (await request.get(`/${lang}/m11f20`)).text();
      expect(html).toContain(`<html lang="${lang}" dir="${dir}"`);
      expect(html).toContain(`<title>${title}</title>`);
      expect(html).toContain(`<link rel="canonical" href="https://petabytemind.com/${lang}/m11f20"/>`);
      expect(html).toContain(`<meta property="og:title" content="${title}"/>`);
      expect(html).toContain(`<meta property="og:url" content="https://petabytemind.com/${lang}/m11f20"/>`);
      expect(html).toMatch(/hrefLang="ar" href="https:\/\/petabytemind.com\/ar\/m11f20"/);
      for (const [, href] of LINKS) expect(html).toContain(`href="${href}"`);
      expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>https://petabytemind.com/${lang}/m11f20</loc>`);
    });

    test('has the email card, then exactly the 7 personal links, each opening safely in a new tab', async ({ page }) => {
      await page.goto(`/${lang}/m11f20`);
      await expect(page.locator('#links a').first()).toHaveAttribute('href', 'mailto:Mohammed@petabytemind.com');
      const cards = page.locator('#links a[target]');
      await expect(cards).toHaveCount(LINKS.length);
      for (const [i, [id, href, handle]] of LINKS.entries()) {
        const card = cards.nth(i);
        await expect(card).toHaveAttribute('data-testid', `link-${id}`);
        await expect(card).toHaveAttribute('href', href);
        await expect(card).toHaveAttribute('target', '_blank');
        await expect(card).toHaveAttribute('rel', 'noopener noreferrer');
        await expect(card).toContainText(handle || whatsapp);
        await expect(card.locator('svg').first()).toBeVisible();
        await expect(card).toHaveCSS('opacity', '1');
      }
      const player = page.getByTestId('player-card');
      await expect(player.getByRole('link', { name: dossier })).toHaveAttribute('href', `/${lang}/about`);
      await expect(player.locator(`a[href="/${lang}"]`)).toBeVisible();
    });

    test('switching language stays on the page and keeps Arabic letters joined', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/${lang}/m11f20`);
      await page.getByTestId('bonus-coin').click();
      for (const to of [other, lang]) {
        await page.getByTestId('lang-toggle').getByRole('link', { name: to === other ? next : lang === 'ar' ? 'عربي' : 'English' }).click();
        await expect(page).toHaveURL(new RegExp(`/${to}/m11f20$`));
        await expect(page.locator('html')).toHaveAttribute('dir', to === 'ar' ? 'rtl' : 'ltr');
        await expect(page.getByTestId('xp-badge')).toHaveText('XP 50');
        await page.evaluate(() => document.fonts.ready);
        expect(await spacedArabic(page)).toEqual([]);
        if (to === 'ar') {
          for (const selector of ['h1', '#links h2', '[data-testid="link-github"] > span:nth-of-type(2) > span:first-child']) {
            expect(await renderedFonts(page, selector), selector).toEqual(['Changa']);
          }
        }
      }
      expect(errors).toEqual([]);
    });

    test('bonus blocks add XP, once per tap, and the score survives a reload', async ({ page }) => {
      const errors = watchErrors(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${lang}/m11f20`);
      const badge = page.getByTestId('xp-badge');
      await expect(badge).toHaveText('XP 0');
      let xp = 0;
      for (const id of [...BONUS, 'block-a']) {
        const block = page.getByTestId(`bonus-${id}`);
        await block.click();
        xp += 50;
        await expect(badge).toHaveText(`XP ${xp}`);
        await expect(block).toContainText('+50 XP');
        // The burst ends out of sight and never catches a tap.
        await expect(block.locator('b')).toHaveCSS('visibility', 'hidden');
        await expect(block.locator('b')).toHaveCSS('pointer-events', 'none');
      }
      await page.reload();
      await expect(badge).toHaveText(`XP ${xp}`);
      expect(errors).toEqual([]);
    });

    test('copies the handle, with and without the clipboard API', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      for (const plainHttp of [false, true]) {
        if (plainHttp) await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
        await page.goto(`/${lang}/m11f20`);
        const before = Number((await page.getByTestId('xp-badge').innerText()).replace(/\D/g, ''));
        await page.evaluate(() => {
          document.addEventListener('copy', () => Object.assign(window, { copied: String(getSelection()) || (document.activeElement as HTMLTextAreaElement).value }));
        });
        await page.getByTestId('copy-handle').click();
        await expect(page.getByTestId('copy-handle-toast')).toHaveText(copied);
        await expect(page.getByTestId('xp-badge')).toHaveText(`XP ${before + 10}`);
        if (plainHttp) expect(await page.evaluate(() => (window as unknown as { copied: string }).copied)).toBe('@M11F20');
        else expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('@M11F20');
        await expect(page.getByTestId('copy-handle')).toBeFocused();
        await expect(page.getByTestId('copy-handle-toast')).toBeEmpty();
      }
    });

    test('Rewind to Hub returns to the homepage, by button and by Alt+H', async ({ page }) => {
      for (const how of ['button', 'keys']) {
        await page.goto(`/${lang}/m11f20`);
        if (how === 'button') await page.getByTestId('rewind-to-hub').click();
        else await page.keyboard.press('Alt+H');
        await expect(page).toHaveURL(new RegExp(`/${lang}$`));
        await expect(page.locator('#ask')).toBeAttached();
      }
    });

    test('the command palette opens it', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      const palette = await openPalette(page);
      await palette.getByRole('combobox').fill('m11f20');
      await expect(palette.getByRole('option')).toHaveCount(1);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`/${lang}/m11f20$`));
    });

    test('reduced motion: everything shown at once, nothing floats, XP still counts', async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const errors = watchErrors(page);
      await page.goto(`/${lang}/m11f20`);
      await expect(page.locator('[data-state]')).toHaveCount(0);
      const moving = () => page.evaluate(() => [...document.querySelectorAll('main *, [data-testid="sky"] *')].filter((el) => getComputedStyle(el).animationName !== 'none').length);
      expect(await moving()).toBe(0);
      for (const li of await page.locator('#links li').all()) await expect(li).toHaveCSS('opacity', '1');
      await page.mouse.move(1200, 700);
      await scrollTo(page, 1);
      await page.waitForTimeout(100);
      for (const id of ['parallax', 'sky']) for (const layer of await page.getByTestId(id).locator('> div').all()) await expect(layer).toHaveCSS('transform', 'none');
      await page.getByTestId('bonus-block-b').click();
      await expect(page.getByTestId('xp-badge')).toHaveText('XP 50');
      expect(await moving()).toBe(0);
      expect(errors).toEqual([]);
      await ctx.close();
    });

    test('the sky follows the scroll at two depths, and drifts with a mouse', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 700 });
      await page.goto(`/${lang}/m11f20`);
      const [far, near] = [0, 1].map((i) => page.getByTestId('sky').locator('> div').nth(i));
      await expect(page.getByTestId('sky')).toHaveCSS('pointer-events', 'none');
      await page.mouse.move(720, 350);
      await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }));
      await expect(far).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -30)');
      await expect(near).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -70)');
      await page.mouse.move(1439, 350);
      await expect(near).toHaveCSS('transform', 'matrix(1, 0, 0, 1, -10, -70)');
    });

    test('no card stays hidden after scrolling, a jump to the end, a #links address or without JavaScript', async ({ page, browser }) => {
      await page.setViewportSize({ width: 360, height: 640 });
      const settled = () => page.locator('#links li').evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === '1' && !el.getAnimations().length && el.dataset.state !== 'wait'));
      await page.goto(`/${lang}/m11f20`);
      await expect.poll(() => page.locator('[data-state="wait"]').count()).toBeGreaterThan(0);
      await scrollTo(page, 1);
      await expect.poll(settled).toBe(true);
      await page.goto('about:blank');
      await page.goto(`/${lang}/m11f20#links`);
      await expect(page.getByTestId('link-x')).toBeInViewport();
      await scrollTo(page, 1);
      await expect.poll(settled).toBe(true);

      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const plain = await ctx.newPage();
      await plain.goto(`/${lang}/m11f20`);
      for (const li of await plain.locator('#links li').all()) await expect(li).toHaveCSS('opacity', '1');
      await ctx.close();
    });

    for (const width of [360, 390, 768, 1199, 1200, 1440]) {
      test(`fits at ${width}px, with the bonus blocks clear of everything`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${lang}/m11f20`);
        await page.evaluate(() => document.fonts.ready);
        await page.getByTestId('copy-handle').click();
        const result = await page.evaluate(() => {
          const inner = document.documentElement.clientWidth;
          const box = (el: Element) => el.getBoundingClientRect();
          const spills = [...document.querySelectorAll<HTMLElement>('body *')]
            .filter((el) => !el.matches('a[href="#links"], script, next-route-announcer, .sr-only, [data-clipped] *, img, [aria-hidden] *'))
            .filter((el) => {
              const r = box(el);
              const cut = el.matches('h1,h2,a,button,span,bdi,p') && getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 1;
              return r.width > 0 && (r.left < -0.5 || r.right > inner + 0.5 || cut);
            })
            .map((el) => `${el.tagName} "${(el.textContent ?? '').slice(0, 30)}"`);
          const blocks = [...document.querySelectorAll('[data-testid^="bonus-"]')].map(box);
          const others = [...document.querySelectorAll('header, [data-testid="player-card"], #links h2, #links p, #links a, footer')].map(box);
          const hits = [...blocks, ...others].flatMap((a, i, all) =>
            all.slice(i + 1).filter((b) => blocks.includes(a) && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
          ).length;
          const small = [...document.querySelectorAll('main a, main button')].map(box).filter((r) => r.height < 44 || r.width < 44).length;
          return { page: document.documentElement.scrollWidth - innerWidth, spills, hits, small };
        });
        expect(result).toEqual({ page: 0, spills: [], hits: 0, small: 0 });
        await page.evaluate(() => (document.documentElement.scrollLeft = document.dir === 'rtl' ? -50 : 50));
        expect(await page.evaluate(() => scrollX)).toBe(0);
      });
    }

    test('makes sound only when switched on', async ({ page }) => {
      const errors = watchErrors(page);
      await page.addInitScript(() => {
        Object.assign(window, { notes: 0 });
        const start = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function (when) {
          (window as unknown as { notes: number }).notes++;
          return start.call(this, when);
        };
      });
      const notes = () => page.evaluate(() => (window as unknown as { notes: number }).notes);
      await page.goto(`/${lang}/m11f20`);
      await page.getByTestId('bonus-coin').click();
      await page.waitForTimeout(100);
      expect(await notes()).toBe(0);
      await page.getByTestId('sfx-toggle').click();
      await expect.poll(notes).toBe(2);
      await page.getByTestId('bonus-coin').click();
      await expect.poll(notes).toBe(4);
      await page.getByTestId('link-github').hover();
      await expect.poll(notes).toBe(5);
      expect(errors).toEqual([]);
    });
  });
}

test('short addresses lead to the page in the right language', async ({ request }) => {
  const go = async (path: string, language = 'en-US') => {
    const res = await request.get(path, { maxRedirects: 0, headers: { 'accept-language': language } });
    return [res.status(), res.headers().location];
  };
  expect(await go('/m11f20')).toEqual([307, '/en/m11f20']);
  expect(await go('/m11f20', 'ar-IQ,ar;q=0.9')).toEqual([307, '/ar/m11f20']);
  expect(await go('/en/links')).toEqual([308, '/en/m11f20']);
  expect(await go('/ar/links')).toEqual([308, '/ar/m11f20']);
});
