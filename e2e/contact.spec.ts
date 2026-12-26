import { expect, test, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';
import { openPalette } from './palette';

const LANGS = [
  { lang: 'en', other: 'ar', dir: 'ltr', title: 'Info &amp; Contact | PetaByteMind', h1: 'Info & contact', link: 'Info & contact', email: 'Email', support: 'Support', write: 'Email us', personal: 'Mohammed directly', copy: 'Copy the address', copied: 'Copied! +10 XP', next: 'عربي', menu: 'PetaByteMind menu' },
  { lang: 'ar', other: 'en', dir: 'rtl', title: 'معلومات وتواصل | PetaByteMind', h1: 'معلومات وتواصل', link: 'معلومات وتواصل', email: 'البريد الإلكتروني', support: 'الدعم الفني', write: 'راسلنا', personal: 'محمد مباشرة', copy: 'انسخ العنوان', copied: 'تم النسخ! +10 XP', next: 'English', menu: 'قائمة PetaByteMind' },
] as const;

const MAIL = { info: 'info@petabytemind.com', support: 'support@petabytemind.com', personal: 'Mohammed@petabytemind.com' } as const;

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // The browser tests run without the Worker, whose live counter and data the dossier asks for.
  page.on('console', (m) => m.type() === 'error' && !/WebSocket|Failed to load resource/.test(m.text()) && errors.push(m.text()));
  return errors;
}

/** The mail link and the copy button of one address: names, address on show, the copied text and the message. */
async function checkAddress(page: Page, id: keyof typeof MAIL, label: string, t: { copy: string; copied: string }) {
  const link = page.getByTestId(`email-${id}`);
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', `mailto:${MAIL[id]}`);
  await expect(link).toHaveAccessibleName(`${label}: ${MAIL[id]}`);
  await expect(page.getByText(MAIL[id], { exact: true })).toBeVisible();

  const copy = page.getByTestId(`copy-${id}`);
  await expect(copy).toHaveAccessibleName(`${t.copy} ${MAIL[id]}`);
  await copy.scrollIntoViewIfNeeded();
  await copy.click();
  const toast = page.getByTestId(`copy-${id}-toast`);
  await expect(toast).toHaveText(t.copied);
  // Steps, never a smooth slide.
  expect(await toast.locator('span').first().evaluate((el) => getComputedStyle(el).animationTimingFunction)).toMatch(/^steps\(4/);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(MAIL[id]);
  await expect(toast).toBeEmpty();
}

/** What leaves the screen or its own box, what is too small to tap, and any copy button outside its card. */
const layout = (page: Page, scope: string) =>
  page.evaluate((root) => {
    const inner = document.documentElement.clientWidth;
    const all = [...document.querySelectorAll<HTMLElement>(root)].flatMap((el) => [el, ...el.querySelectorAll<HTMLElement>('*')]);
    const shown = all.filter((el) => !el.closest('.sr-only, [aria-hidden], svg, [data-clipped]') && el.getBoundingClientRect().width > 0);
    const spills = shown
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const cut = el.matches('h1,h2,a,button,span,bdi,p,dd') && getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 1;
        const link = el.matches('bdi') && el.closest('a')?.getBoundingClientRect();
        return r.left < -0.5 || r.right > inner + 0.5 || cut || (link && (r.left < link.left + 8 || r.right > link.right - 8));
      })
      .map((el) => `${el.tagName} "${(el.textContent ?? '').slice(0, 30)}"`);
    const small = shown.filter((el) => el.matches('a, button')).filter((el) => el.getBoundingClientRect().height < 44 || el.getBoundingClientRect().width < 44).length;
    return { page: document.documentElement.scrollWidth - innerWidth, spills, small };
  }, scope);

for (const t of LANGS) {
  const { lang, other, dir } = t;
  test.describe(`contact /${lang}`, () => {
    test('the Info page is server-rendered with its own title, share card and place in the sitemap', async ({ request }) => {
      const html = await (await request.get(`/${lang}/info`)).text();
      expect(html).toContain(`<html lang="${lang}" dir="${dir}"`);
      expect(html).toContain(`<title>${t.title}</title>`);
      expect(html).toContain(`<link rel="canonical" href="https://petabytemind.com/${lang}/info"/>`);
      expect(html).toContain(`<meta property="og:title" content="${t.title}"/>`);
      expect(html).toContain(`<meta property="og:url" content="https://petabytemind.com/${lang}/info"/>`);
      expect(html).toMatch(/<meta name="description" content="[^"]{60,}"/);
      expect(html).toMatch(new RegExp(`hrefLang="${other}" href="https://petabytemind.com/${other}/info"`));
      expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>https://petabytemind.com/${lang}/info</loc>`);
    });

    test('the Info page lists the three addresses, info@ first, and leads onwards', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const errors = watchErrors(page);
      await page.goto(`/${lang}/info`);
      await expect(page.getByRole('heading', { level: 1, name: t.h1 })).toBeVisible();
      await expect(page.getByTestId('channel-info')).toContainText(MAIL.info);
      expect(await page.locator('main a[href^="mailto:"]').evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual(Object.values(MAIL).map((m) => `mailto:${m}`));
      await checkAddress(page, 'info', t.write, t);
      await checkAddress(page, 'support', t.support, t);
      await checkAddress(page, 'personal', t.personal, t);
      await expect(page.locator(`main a[href="/${lang}"]`)).toBeVisible();
      await expect(page.locator(`main a[href="/${lang}/about"]`)).toBeVisible();
      await page.locator(`main a[href="/${lang}/m11f20"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/m11f20$`));
      expect(errors).toEqual([]);
    });

    test('the personal page has the email card, by mouse and by keyboard, and its XP counts', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const errors = watchErrors(page);
      await page.goto(`/${lang}/m11f20`);
      await expect(page.getByTestId('email-personal')).toContainText(t.email);
      await checkAddress(page, 'personal', t.email, t);
      await expect(page.getByTestId('xp-badge')).toHaveText('XP 10');
      await page.getByTestId('email-personal').focus();
      await page.keyboard.press('Tab');
      await expect(page.getByTestId('copy-personal')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('xp-badge')).toHaveText('XP 20');
      expect(errors).toEqual([]);
    });

    for (const where of ['footer', 'dossier'] as const) {
      test(`the Support button works in the ${where} and the Info page is one tap away`, async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        const errors = watchErrors(page);
        await page.goto(`/${lang}${where === 'footer' ? '' : '/about'}`);
        if (where === 'dossier') await page.getByTestId('nav-network').click();
        const area = page.getByTestId(where === 'footer' ? 'footer-contact' : 'support-panel');
        await expect(area.getByTestId('email-support')).toContainText(t.support);
        await checkAddress(page, 'support', t.support, t);
        await area.locator(`a[href="/${lang}/info"]`).click();
        await expect(page).toHaveURL(new RegExp(`/${lang}/info$`));
        expect(errors).toEqual([]);
      });
    }

    test('the emblem menu, the personal page footer and the command palette lead to the Info page', async ({ page }) => {
      const arrived = async () => {
        await expect(page).toHaveURL(new RegExp(`/${lang}/info$`));
        await expect(page.getByRole('heading', { level: 1, name: t.h1 })).toBeVisible();
      };
      await page.setViewportSize({ width: 360, height: 740 });
      await page.goto(`/${lang}`);
      await page.getByTestId('navbar').getByRole('button', { name: t.menu }).click();
      const menu = page.locator('#brain-menu');
      expect(await menu.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
      await menu.getByRole('link', { name: t.link }).click();
      await arrived();
      await page.goto(`/${lang}/m11f20`);
      await page.locator('footer').getByRole('link', { name: t.link }).click();
      await arrived();
      await page.goto(`/${lang}/about`);
      for (const word of ['support', 'بريد']) {
        const palette = await openPalette(page);
        await palette.getByRole('combobox').fill(word);
        await expect(palette.getByRole('option', { name: t.link })).toBeVisible();
        await page.keyboard.press('Escape');
      }
      const palette = await openPalette(page);
      await palette.getByRole('combobox').fill(t.link);
      await page.keyboard.press('Enter');
      await arrived();
    });

    test('switching language stays on the Info page and keeps Arabic letters joined', async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/${lang}/info`);
      for (const to of [other, lang]) {
        await page.getByTestId('lang-toggle').getByRole('link', { name: to === other ? t.next : lang === 'ar' ? 'عربي' : 'English' }).click();
        await expect(page).toHaveURL(new RegExp(`/${to}/info$`));
        await expect(page.locator('html')).toHaveAttribute('dir', to === 'ar' ? 'rtl' : 'ltr');
        await page.evaluate(() => document.fonts.ready);
        expect(await spacedArabic(page)).toEqual([]);
        if (to === 'ar') for (const selector of ['h1', '[data-testid="channel-info"] h2', 'dt']) expect(await renderedFonts(page, selector), selector).toEqual(['Changa']);
      }
      await page.getByTestId('rewind-to-hub').click();
      await expect(page).toHaveURL(new RegExp(`/${lang}$`));
      expect(errors).toEqual([]);
    });

    test('copy buttons and email cards have the depth of the arcade buttons, and nothing cuts their shadow off', async ({ page }) => {
      const shadow = (testId: string) => page.getByTestId(testId).evaluate((el) => getComputedStyle(el).boxShadow);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${lang}/m11f20`);
      const arcade = await page.getByTestId('player-card').locator(`a[href="/${lang}/about"]`).evaluate((el) => getComputedStyle(el).boxShadow);
      expect(await shadow('email-personal')).toBe(await shadow('link-x'));
      expect(await shadow('copy-personal')).toBe(arcade);
      expect(await page.getByTestId('copy-handle').evaluate((el) => getComputedStyle(el.parentElement!).boxShadow)).toBe(arcade);
      for (const id of ['copy-personal', 'copy-handle']) {
        const button = page.getByTestId(id);
        const sides = () => button.evaluate((el) => [getComputedStyle(el).borderTopColor, getComputedStyle(el).borderBottomColor]);
        const [light, dark] = await sides();
        expect(light).not.toBe(dark);
        await button.hover();
        await page.mouse.down();
        if (id === 'copy-personal') {
          await expect(button).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 2, 2)');
          expect(await shadow(id)).not.toBe(arcade);
        } else expect(await sides()).toEqual([dark, light]);
        await page.mouse.up();
      }

      for (const path of ['/m11f20', '/info', '/about', '']) {
        await page.goto(`/${lang}${path}`);
        if (path === '/about') await page.getByTestId('nav-network').click();
        await expect(page.locator('[data-testid^="email-"]').first()).toBeVisible();
        // The room each shadow needs, against every ancestor that could clip or contain it.
        const cut = await page.evaluate(() =>
          [...document.querySelectorAll('[data-testid^="email-"], [data-testid^="copy-"]:not([data-testid$="-toast"])')].flatMap((el) => {
            const piece = getComputedStyle(el).boxShadow === 'none' ? el.parentElement! : el;
            const room = piece.matches('[data-tone]') ? 16 : 8;
            const r = piece.getBoundingClientRect();
            const clips = [];
            for (let p = piece.parentElement; p && p !== document.body; p = p.parentElement) {
              const { overflowX, containerType, clipPath } = getComputedStyle(p);
              const box = p.getBoundingClientRect();
              if ((overflowX !== 'visible' || containerType !== 'normal' || clipPath !== 'none') && (r.right + room > box.right + 0.5 || (overflowX === 'visible' && r.bottom + room > box.bottom + 0.5))) clips.push(`${el.getAttribute('data-testid')} in ${p.className}`);
            }
            return clips;
          }),
        );
        expect(cut, path || 'home').toEqual([]);
      }
    });

    test('reduced motion: nothing on the Info page moves or waits', async ({ browser }) => {
      const ctx = await browser.newContext({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
      const page = await ctx.newPage();
      await page.goto(`/${lang}/info`);
      await page.getByTestId('copy-info').click();
      await expect(page.getByTestId('copy-info-toast')).toHaveText(t.copied);
      expect(await page.evaluate(() => [...document.querySelectorAll('main *, [data-testid="sky"] *')].filter((el) => getComputedStyle(el).animationName !== 'none').length)).toBe(0);
      await expect(page.locator('[data-state="wait"]')).toHaveCount(0);
      await ctx.close();
    });

    test('email buttons make sound only when it is switched on', async ({ page }) => {
      await page.addInitScript(() => {
        Object.assign(window, { notes: 0 });
        const start = OscillatorNode.prototype.start;
        OscillatorNode.prototype.start = function (when) {
          (window as unknown as { notes: number }).notes++;
          return start.call(this, when);
        };
      });
      const notes = () => page.evaluate(() => (window as unknown as { notes: number }).notes);
      await page.goto(`/${lang}/info`);
      await page.getByTestId('copy-support').click();
      await page.waitForTimeout(100);
      expect(await notes()).toBe(0);
      await page.getByTestId('sfx-toggle').click();
      await expect.poll(notes).toBe(2);
      await page.getByTestId('copy-support').click();
      await expect.poll(notes).toBe(4);
    });

    for (const width of [360, 390, 768, 901, 1440]) {
      test(`email buttons and the Info page fit at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        for (const [path, scope] of [['/info', 'main, footer'], ['/m11f20', '#links, footer'], ['', '[data-testid="footer-contact"]'], ['/about', '[data-testid="support-panel"]']]) {
          await page.goto(`/${lang}${path}`);
          if (path === '/about') await page.getByTestId('nav-network').click();
          await expect(page.getByTestId(`email-${path === '/m11f20' ? 'personal' : 'support'}`)).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          expect(await layout(page, scope), path || 'home').toEqual({ page: 0, spills: [], small: 0 });
          if (path === '/info') {
            // The message is part of the layout too.
            for (const id of Object.keys(MAIL)) {
              await page.getByTestId(`copy-${id}`).click();
              const toast = (await page.getByTestId(`copy-${id}-toast`).locator('> span').boundingBox())!;
              expect(toast.x).toBeGreaterThanOrEqual(0);
              expect(toast.x + toast.width).toBeLessThanOrEqual(width);
            }
            await page.evaluate(() => (document.documentElement.scrollLeft = document.dir === 'rtl' ? -50 : 50));
            expect(await page.evaluate(() => scrollX)).toBe(0);
          }
        }
      });
    }
  });
}

test('/info follows the browser language', async ({ request }) => {
  const go = async (language: string) => {
    const res = await request.get('/info', { maxRedirects: 0, headers: { 'accept-language': language } });
    return [res.status(), res.headers().location];
  };
  expect(await go('en-US')).toEqual([307, '/en/info']);
  expect(await go('ar-IQ,ar;q=0.9')).toEqual([307, '/ar/info']);
});

test('only the public addresses appear, on every page', async ({ request }) => {
  for (const { lang } of LANGS)
    for (const path of ['', '/about', '/m11f20', '/info']) {
      const html = await (await request.get(`/${lang}${path}`)).text();
      const found = new Set(html.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) ?? []);
      expect([...found].filter((address) => !(Object.values(MAIL) as string[]).includes(address))).toEqual([]);
    }
});
