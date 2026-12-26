import { expect, test, type Page } from '@playwright/test';
import { fakeTurnstile } from './turnstile';
import { renderedFonts, spacedArabic } from './fonts';

const LANGS = [
  { lang: 'en', rtl: false, menu: 'PetaByteMind menu', stages: ['Hero', 'Content', 'Ask', 'Links'] },
  { lang: 'ar', rtl: true, menu: 'قائمة PetaByteMind', stages: ['البداية', 'المحتوى', 'اسأل', 'الروابط'] },
] as const;
const SPARK = 'rgb(255, 210, 63)';

const scrollTo = (page: Page, part: number) =>
  page.evaluate((p) => window.scrollTo({ top: p * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }), part);

/** How much of the strip is lit, measured from the reading start, and where its spark is. */
const strip = (page: Page) =>
  page.getByTestId('scroll-strip').evaluate((el) => {
    const rtl = getComputedStyle(el).direction === 'rtl';
    const track = el.getBoundingClientRect();
    const [lit, spark] = [...el.children].map((c) => c.getBoundingClientRect());
    return {
      lit: (rtl ? track.right - lit.left : lit.right - track.left) / track.width,
      spark: (rtl ? track.right - spark.right : spark.left - track.left) / (track.width - spark.width),
    };
  });

/** Cells lit in the floating charge bar, of nine. */
const charge = (page: Page) =>
  page.getByTestId('brain-charge').evaluate((el) => {
    const rtl = getComputedStyle(el).direction === 'rtl';
    const [bar, cells] = [el, el.firstElementChild!].map((e) => e.getBoundingClientRect());
    return Math.round((36 - (rtl ? cells.left - bar.left - 2 : bar.left + 2 - cells.left)) / 4);
  });

/** Anything that names an entrance and is not fully visible once animations have ended. */
const hidden = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-reveal], [data-fill], [data-fill] > i')]
      .filter((el) => {
        const { bottom, top } = el.getBoundingClientRect();
        const moving = el.getAnimations().length > 0;
        const style = getComputedStyle(el);
        return top < innerHeight * 0.9 && bottom > 0 && (moving || el.dataset.state === 'wait' || style.opacity !== '1' || style.transform === 'matrix(0, 0, 0, 1, 0, 0)');
      })
      .map((el) => el.dataset.reveal ?? el.dataset.fill ?? el.className),
  );

test('switching language while scrolled throws nothing', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/en');
  for (const [name, url] of [['عربي', /\/ar$/], ['English', /\/en$/], ['عربي', /\/ar$/]] as const) {
    await page.getByTestId('lang-toggle').getByRole('link', { name }).click();
    await expect(page).toHaveURL(url);
    await scrollTo(page, 0.5);
    await page.waitForTimeout(150);
    await scrollTo(page, 0);
  }
  expect(errors).toEqual([]);
});

for (const { lang, rtl, menu, stages } of LANGS) {
  test.describe(`scroll motion /${lang}`, () => {
    for (const width of [390, 1440]) {
      test(`trace and charge bar follow the scroll from 0% to 100% at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${lang}`);
        for (const part of [0, 0.25, 0.5, 0.8, 1, 0.4]) {
          await scrollTo(page, part);
          await expect.poll(async () => Math.abs((await strip(page)).lit - part)).toBeLessThan(0.006);
          await expect.poll(async () => Math.abs((await strip(page)).spark - part)).toBeLessThan(0.006);
          if (part === 0) continue; // The full navbar is showing instead.
          await expect.poll(() => charge(page)).toBe(Math.floor(part * 9));
          await expect.poll(() => page.getByTestId('brain-charge').getAttribute('data-full')).toBe(part === 1 ? '' : null);
        }
        await expect(page.getByTestId('scroll-strip')).toHaveCSS('pointer-events', 'none');
      });
    }

    test('checkpoints light up as stages are crossed, and jump on click', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${lang}`);
      const rail = page.getByTestId('stage-rail');
      const links = rail.getByRole('link');
      await expect(links).toHaveText(stages.map((name, i) => `0${i + 1}${name}`));
      await expect(links.nth(0)).toHaveAttribute('aria-current', 'step');

      // On the reading-end side, clear of the content.
      const box = (await rail.boundingBox())!;
      const inner = await page.evaluate(() => document.documentElement.clientWidth);
      expect(Math.round(rtl ? box.x : inner - box.x - box.width)).toBe(14);
      const frame = (await page.locator('#ask > div').boundingBox())!;
      const pad = await page.locator('#ask > div').evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
      if (rtl) expect(box.x + box.width).toBeLessThanOrEqual(frame.x + pad);
      else expect(box.x).toBeGreaterThanOrEqual(frame.x + frame.width - pad);

      for (const [i, id] of [[1, 'content'], [2, 'ask']] as const) {
        await links.nth(i).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await expect(links.nth(i)).toHaveAttribute('aria-current', 'step');
        await expect(rail.locator('[data-lit]')).toHaveCount(i + 1);
        await expect(links.nth(i).locator('.stage-node')).toHaveCSS('background-color', SPARK);
        await expect(page.locator(`#${id}`)).toBeInViewport();
      }
      await links.nth(3).click();
      await expect(links.nth(3)).toHaveAttribute('aria-current', 'step');
      await links.nth(0).click();
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await expect(page).toHaveURL(new RegExp(`/${lang}$`));
      await expect(rail.locator('[data-lit]')).toHaveCount(1);

      await page.setViewportSize({ width: 1023, height: 800 });
      await expect(rail).toBeHidden();
    });

    test('a clicked checkpoint stays lit even where the page ends before its section reaches the top', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 1100 });
      await page.goto(`/${lang}`);
      const links = page.getByTestId('stage-rail').getByRole('link');
      await scrollTo(page, 1);
      await expect(links.nth(3)).toHaveAttribute('aria-current', 'step');
      await links.nth(2).click();
      await expect(links.nth(2)).toHaveAttribute('aria-current', 'step');
      await scrollTo(page, 0);
      await expect(links.nth(0)).toHaveAttribute('aria-current', 'step');
      await links.nth(2).click();
      await expect.poll(() => page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1)).toBe(true);
      await page.waitForTimeout(200);
      await expect(links.nth(2)).toHaveAttribute('aria-current', 'step');
      // Leaving the end forgets the click. The page updates once per frame, so wait until it has seen the move: two jumps
      // inside one frame look like no move at all.
      await scrollTo(page, 0);
      await expect(links.nth(0)).toHaveAttribute('aria-current', 'step');
      await scrollTo(page, 1);
      await expect(links.nth(3)).toHaveAttribute('aria-current', 'step');
    });

    test('checkpoint names use the right font', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${lang}`);
      await page.evaluate(() => document.fonts.ready);
      expect(await renderedFonts(page, '.stage-name')).toEqual([rtl ? 'Changa' : 'Silkscreen']);
      expect(await spacedArabic(page)).toEqual([]);
    });

    test('everything is visible after a slow scroll, a fast jump and a direct #hash', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${lang}`);
      await expect.poll(() => page.locator('[data-state="wait"]').count()).toBeGreaterThan(0);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await expect.poll(() => hidden(page)).toEqual([]);
      }
      await expect(page.locator('[data-state="wait"]')).toHaveCount(0);

      await page.goto('about:blank');
      await page.goto(`/${lang}`);
      await scrollTo(page, 1);
      await expect.poll(() => hidden(page)).toEqual([]);
      await expect(page.locator('[data-state="wait"]')).toHaveCount(0);

      for (const id of ['content', 'ask', 'follow']) {
        await page.goto('about:blank');
        await page.goto(`/${lang}#${id}`);
        await expect(page.locator(`#${id}`)).toBeInViewport();
        await expect.poll(() => hidden(page)).toEqual([]);
      }
    });

    test('coin, star and phone ring play once and never again', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.addInitScript(() => {
        const log: string[] = [];
        (window as unknown as { started: string[] }).started = log;
        document.addEventListener('animationstart', (e) => log.push(e.animationName));
      });
      const count = (name: string) => page.evaluate((n) => (window as unknown as { started: string[] }).started.filter((x) => x === n).length, name);
      await page.goto(`/${lang}`);
      const pop = page.getByTestId('xp-content');
      await expect(pop).toHaveCSS('pointer-events', 'none');
      await expect(pop.locator('> span')).toHaveCSS('visibility', 'hidden');
      expect(await count('xp-rise')).toBe(0);

      const go = (id: string) => page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ behavior: 'instant' }), id);
      await go('content');
      await expect.poll(() => count('xp-rise')).toBe(1);
      await go('ask');
      await expect.poll(() => count('xp-rise')).toBe(2);
      await expect.poll(() => count('ring')).toBe(1);
      await expect(pop.locator('> span')).toHaveCSS('visibility', 'hidden');

      await scrollTo(page, 0);
      await go('content');
      await go('ask');
      await page.waitForTimeout(400);
      expect([await count('xp-rise'), await count('ring')]).toEqual([2, 1]);
    });

    test('parallax layers move at their own speeds without shifting the page', async ({ page }) => {
      await page.goto(`/${lang}`);
      const layers = page.getByTestId('parallax').locator('> div');
      await expect(page.getByTestId('parallax')).toHaveCSS('pointer-events', 'none');
      await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
      await expect(layers.nth(0)).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -60)');
      await expect(layers.nth(1)).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -140)');
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });

    test('reduced motion shows everything at once, with the progress trace still working', async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      for (const path of ['', '/about']) {
        await page.goto(`/${lang}${path}`);
        if (path) await page.getByTestId('jump-vault').click();
        await expect(page.locator('[data-reveal]').first()).toBeVisible();
        await expect(page.locator('[data-state]')).toHaveCount(0);
        const dim = await page.locator('[data-reveal], [data-fill] > i').evaluateAll((els) => els.filter((el) => getComputedStyle(el).opacity !== '1' || getComputedStyle(el).animationName !== 'none').length);
        expect(dim).toBe(0);
      }
      await page.goto(`/${lang}`);
      await scrollTo(page, 1);
      await expect.poll(async () => (await strip(page)).lit).toBeCloseTo(1, 2);
      for (const layer of await page.getByTestId('parallax').locator('> div').all()) await expect(layer).toHaveCSS('transform', 'none');
      await expect(page.locator('[data-state]')).toHaveCount(0);
      await expect(page.getByTestId('xp-ask').locator('> span')).toHaveCSS('visibility', 'hidden');
      await expect(page.locator('.stage-link[aria-current] .stage-node')).toHaveCSS('background-color', SPARK);
      await ctx.close();
    });

    test('dossier: the trace follows the open tab, and every tab shows everything', async ({ page }) => {
      // Cloudflare's own widget can arrive at any moment and make the page longer than what was scrolled.
      await fakeTurnstile(page);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${lang}/about`);
      const area = page.getByTestId('workspace-scroller');
      for (const tab of ['cmd', 'vault', 'dossier', 'network']) {
        await page.getByTestId(`nav-${tab}`).click();
        await expect.poll(async () => (await strip(page)).lit).toBeLessThan(0.01);
        const steps = await area.evaluate((el) => Math.ceil((el.scrollHeight - el.clientHeight) / 400));
        for (let i = 1; i <= steps; i++) {
          await area.evaluate((el, y) => el.scrollTo({ top: y, behavior: 'instant' }), i * 400);
          await expect.poll(() => hidden(page)).toEqual([]);
        }
        await expect.poll(async () => (await strip(page)).lit).toBeGreaterThan(0.99);
        await expect(page.locator('[data-state="wait"]')).toHaveCount(0);
      }
    });

    test('dossier: projects pop a coin once, and the split bar is ten blocks', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      await page.getByTestId('nav-vault').click();
      await expect(page.getByTestId('xp-projects')).toHaveAttribute('data-state', 'play');
      const cells = page.getByTestId('split-bar').locator('i');
      await expect(cells).toHaveCount(10);
      expect(await cells.evaluateAll((els) => els.filter((el) => getComputedStyle(el).backgroundColor === 'rgb(255, 122, 41)').length)).toBe(6);
      await page.getByTestId('nav-cmd').click();
      await page.getByTestId('nav-vault').click();
      await page.waitForTimeout(300);
      await expect(page.getByTestId('xp-projects')).not.toHaveAttribute('data-state');
    });

    test('everything is visible without JavaScript', async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(`/${lang}`);
      await expect(page.locator('[data-state]')).toHaveCount(0);
      for (const el of await page.locator('[data-reveal]').all()) await expect(el).toHaveCSS('opacity', '1');
      await ctx.close();
    });

    for (const path of ['', '/about']) {
      for (const width of [360, 390, 1440]) {
        test(`/${lang}${path} has no sideways scroll at ${width}px, at any depth`, async ({ page }) => {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(`/${lang}${path}`);
          const area = path ? page.getByTestId('workspace-scroller') : page.locator('html');
          for (const part of [0, 0.5, 1]) {
            await area.evaluate((el, p) => el.scrollTo({ top: p * el.scrollHeight, behavior: 'instant' }), part);
            await area.evaluate((el) => (el.scrollLeft = document.dir === 'rtl' ? -50 : 50));
            expect(await area.evaluate((el) => [el.scrollLeft, Math.max(0, el.scrollWidth - el.clientWidth), scrollX])).toEqual([0, 0, 0]);
          }
        });
      }
    }

    test('the floating menu still opens clear of the charge bar', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await page.goto(`/${lang}#ask`);
      const button = page.getByTestId('brain-hud').getByRole('button', { name: menu });
      await button.click();
      const [b, p] = [(await button.boundingBox())!, (await page.locator('#brain-menu').boundingBox())!];
      expect(p.y).toBeGreaterThanOrEqual(b.y + b.height);
      expect(p.y + p.height).toBeLessThanOrEqual(780);
    });
  });
}
