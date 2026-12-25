import { expect, test, type Page } from '@playwright/test';
import { renderedFonts } from './fonts';

const LANGS = [
  { lang: 'en', dir: 'ltr', title: 'Where engineering meets infinite curiosity', ask: 'The orange phone is on', host: 'Mohammed Falah', video: 'Mohammed could answer it in an upcoming video.', menu: 'PetaByteMind menu', links: ['Hub', 'Ask', 'Follow', 'About'], dossier: 'Open Engineer Dossier', top: 'Back to top', empty: 'Write your question first, then press send.', profiles: ['LinkedIn', 'GitHub', 'YouTube', 'Instagram', 'TikTok', 'X', 'Facebook', 'WhatsApp'] },
  { lang: 'ar', dir: 'rtl', title: 'حيث تلتقي الهندسة بفضول لا حدود له', ask: 'الهاتف البرتقالي بانتظارك', host: 'محمد فلاح', video: 'وقد يجيب عنه محمد في أحد الفيديوهات القادمة.', menu: 'قائمة PetaByteMind', links: ['المحتوى', 'اسأل', 'تابعنا', 'من أنا'], dossier: 'ملف المهندس التفاعلي', top: 'العودة إلى الأعلى', empty: 'اكتب سؤالك أولًا، ثم اضغط إرسال.', profiles: ['لينكدإن', 'جيت هاب', 'يوتيوب', 'إنستغرام', 'تيك توك', 'X', 'فيسبوك', 'واتساب'] },
] as const;

const VIEWPORTS = [
  { name: 'small mobile', width: 360, height: 780 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'large tablet', width: 901, height: 1024 },
  { name: 'small desktop', width: 1101, height: 800 },
  { name: 'desktop', width: 1440, height: 900 },
] as const;

const SOCIAL = [
  'https://www.linkedin.com/company/petabytemind',
  'https://github.com/PetaByteMind',
  'https://www.youtube.com/@PetaByteMind',
  'https://www.instagram.com/PetaByteMind',
  'https://tiktok.com/@PetaByteMind',
  'https://x.com/PetaByteMind',
  'https://www.facebook.com/profile.php?id=61597877556614',
  'https://wa.me/9647712299299',
];

/** The page clips sideways overflow, so document width alone would hide a bug: check every element's box too. */
async function overflowing(page: Page) {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    const out = [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((el) => !el.matches('a[href="#main"]:first-child, script, next-route-announcer, [data-clipped] *'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const spills = getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 1;
        return r.width > 0 && (r.left < -0.5 || r.right > width + 0.5 || (spills && el.matches('h1,h2,h3,a,label,dt,dd')));
      })
      .map((el) => `${el.tagName} "${(el.textContent ?? '').slice(0, 30)}"`);
    return { page: document.documentElement.scrollWidth - width, out };
  });
}

for (const { lang, dir, title, ask, host, video, menu, links, dossier, top, empty, profiles } of LANGS) {
  test.describe(`homepage /${lang}`, () => {
    test('is server-rendered in the right language and direction', async ({ request }) => {
      const html = await (await request.get(`/${lang}`)).text();
      expect(html).toContain(`<html lang="${lang}" dir="${dir}"`);
      expect(html).toContain(title);
      expect(html).toContain(`<link rel="canonical" href="https://petabytemind.com/${lang}"/>`);
      expect(html).toMatch(/hrefLang="ar"/);
      expect(html).toMatch(/hrefLang="x-default"/);
    });

    test('shows every section and loads every image', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await page.goto(`/${lang}`);

      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: host })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: ask })).toBeVisible();
      await expect(page.locator('#content article')).toHaveCount(3);
      await expect(page.locator('#content article').nth(2).locator('img')).toHaveAttribute('src', /video-monitor\.svg$/);
      await expect(page.getByTestId('stats').locator('dt')).toHaveCount(6);
      await expect(page.locator('html')).toHaveCSS('direction', dir);

      const broken = await page.evaluate(async () => {
        const images = [...document.images];
        images.forEach((img) => (img.loading = 'eager'));
        await Promise.all(images.map((img) => img.decode().catch(() => {})));
        return images.filter((img) => !img.naturalWidth).map((img) => img.src);
      });
      expect(broken).toEqual([]);
      expect(errors).toEqual([]);
    });

    test('draws display text in the pixel font and reading text in Plex', async ({ page }) => {
      await page.goto(`/${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const heading = lang === 'ar' ? 'Changa' : 'Press Start 2P';
      const label = lang === 'ar' ? 'Changa' : 'Silkscreen';
      for (const selector of ['h1', '#content h2', '#ask h2', 'main h2', '#content h3', '.scroll-mt-20 a[target]:has(svg)', 'main a[href="#ask"]:not(article a)']) {
        expect(await renderedFonts(page, selector), selector).toEqual([heading]);
      }
      for (const selector of ['header nav a', '#ask label', 'dt', '[data-testid="social-links"] a']) {
        expect(await renderedFonts(page, selector), selector).toEqual([label]);
      }
      for (const selector of ['#content article p', '#ask p:not(:empty)', '#question']) {
        expect(await renderedFonts(page, selector), selector).toEqual(['IBM Plex Sans Arabic']);
      }
    });

    test('stat bars fill from the reading start', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/${lang}`);
      const gaps = await page.getByTestId('stats').locator('i').evaluateAll((bars) =>
        bars.map((bar) => {
          const fill = bar.getBoundingClientRect();
          const track = bar.parentElement!.getBoundingClientRect();
          const border = 4;
          return { left: fill.left - track.left - border, right: track.right - border - fill.right };
        }),
      );
      expect(gaps).toHaveLength(6);
      // Level is 99 of 100, so its small gap shows which side the bar grows towards.
      const [level] = gaps;
      const [start, end] = dir === 'rtl' ? [level.right, level.left] : [level.left, level.right];
      expect(start).toBeCloseTo(0, 1);
      expect(end).toBeGreaterThan(1);
    });

    test('pressing send with no question explains what to do instead of leaving', async ({ page, context }) => {
      await page.goto(`/${lang}`);
      const alert = page.locator('#question-error');
      const send = page.locator('#ask a[href^="https://wa.me/"]');
      await expect(alert).toBeEmpty();
      await send.click();
      await expect(alert).toHaveText(empty);
      await expect(page.locator('#question')).toBeFocused();
      await expect(page.locator('#question')).toHaveAttribute('aria-invalid', 'true');
      expect(context.pages()).toHaveLength(1);
      await page.locator('#question').fill('SQL?');
      await expect(alert).toBeEmpty();
    });

    test('question form shares one edge on desktop and is centred on mobile', async ({ page }) => {
      const parts = '#ask h2, #ask p:not(:empty), #ask label, #question, #ask a[href^="https://wa.me/"]';
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(`/${lang}`);
      const edges = await page.locator(parts).evaluateAll((els, rtl) => els.map((el) => Math.round(el.getBoundingClientRect()[rtl ? 'right' : 'left'])), dir === 'rtl');
      expect(new Set(edges).size, edges.join()).toBe(1);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.locator('#ask h2')).toHaveCSS('text-align', 'center');
    });

    test('footer links to all 8 official profiles, in order', async ({ page }) => {
      await page.goto(`/${lang}`);
      const links = page.getByTestId('social-links').getByRole('link');
      await expect(links).toHaveCount(SOCIAL.length);
      for (const [i, href] of SOCIAL.entries()) {
        await expect(links.nth(i)).toBeVisible();
        await expect(links.nth(i)).toHaveText(profiles[i]);
        await expect(links.nth(i)).toHaveCSS('text-decoration-line', 'none');
        await expect(links.nth(i)).toHaveAttribute('href', href);
        await expect(links.nth(i)).toHaveAttribute('target', '_blank');
        await expect(links.nth(i)).toHaveAttribute('rel', /noopener/);
      }
    });

    test('WhatsApp and X buttons carry the typed question', async ({ page }) => {
      await page.goto(`/${lang}`);
      const question = 'Why is 100% of my & query slow? لماذا';
      await page.locator('#question').fill(question);
      const wa = page.locator('#ask a[href^="https://wa.me/9647712299299?"]');
      const x = page.locator('#ask a[href^="https://x.com/intent/post?"]');
      await expect.poll(async () => new URL((await wa.getAttribute('href'))!).searchParams.get('text')).toContain(question);
      await expect.poll(async () => new URL((await x.getAttribute('href'))!).searchParams.get('text')).toBe(`@PetaByteMind ${question}`);
    });

    test('the profile card, navbar and floating menu all open the dossier', async ({ page }) => {
      const card = page.locator('main').getByRole('link', { name: dossier });
      const bar = page.getByTestId('navbar').getByRole('link', { name: links[3], exact: true });
      const menuLink = page.locator('#brain-menu').getByRole('link', { name: links[3], exact: true });
      for (const width of [390, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${lang}`);
        // On a phone the bar shows the name instead of links; the menu has them all.
        await expect(bar).toBeVisible({ visible: width > 760 });
        for (const link of width > 760 ? [card, bar, menuLink] : [card, menuLink]) {
          await page.goto(`/${lang}`);
          if (link === menuLink) {
            await page.goto(`/${lang}#ask`);
            await page.getByTestId('brain-hud').getByRole('button', { name: menu }).click();
          }
          await expect(link).toHaveAttribute('href', `/${lang}/about`);
          await link.click();
          await expect(page).toHaveURL(new RegExp(`/${lang}/about$`));
          await expect(page.getByRole('heading', { level: 1, name: host })).toBeVisible();
        }
      }
    });

    test('promises videos, never a live stream', async ({ page }) => {
      await page.goto(`/${lang}`);
      await expect(page.locator('#ask')).toContainText(video);
      const text = `${await page.title()} ${await page.locator('meta[name="description"]').getAttribute('content')} ${await page.locator('body').innerText()}`;
      expect(text).not.toMatch(/\blive\b|stream|بث|مباشر/i);
    });

    for (const vp of [VIEWPORTS[1], { name: 'desktop', width: 1280, height: 800 }]) {
      test(`scrolling swaps the navbar for the floating emblem: ${vp.name}`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(`/${lang}`);
        const navbar = page.getByTestId('navbar');
        const hud = page.getByTestId('brain-hud');
        const button = hud.getByRole('button', { name: menu });
        const panel = page.locator('#brain-menu');
        const scrollTo = (y: number) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);

        await scrollTo(79);
        await expect(navbar).toBeVisible();
        await expect(hud).toHaveCount(0);

        // A real wheel scroll of 300px, then back to the very top.
        await page.mouse.move(vp.width / 2, vp.height / 2);
        await page.mouse.wheel(0, 221);
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(300);
        await expect(navbar).toBeHidden();
        await expect(button).toBeVisible();
        await button.click({ trial: true });
        await scrollTo(0);
        await expect(navbar).toBeVisible();
        await expect(hud).toHaveCount(0);

        await scrollTo(80);
        await expect(navbar).toBeHidden();
        await expect(button).toBeVisible();
        await expect(button).toHaveAttribute('aria-expanded', 'false');
        await expect(panel).toBeHidden();
        await expect(hud).toHaveCSS('pointer-events', 'none');
        await expect(button).toHaveCSS('pointer-events', 'auto');
        // Top corner on the reading-start side: 16px from the left in English, from the right in Arabic.
        const box = (await button.boundingBox())!;
        const inner = await page.evaluate(() => document.documentElement.clientWidth);
        expect(box.y).toBe(16);
        expect(dir === 'rtl' ? inner - box.x - box.width : box.x).toBe(16);

        // Opens with everything inside, and nothing spills sideways.
        await button.click();
        await expect(button).toHaveAttribute('aria-expanded', 'true');
        for (const name of links) await expect(panel.getByRole('link', { name })).toBeVisible();
        await expect(panel.getByRole('link', { name: 'English' })).toBeVisible();
        await expect(panel.getByRole('link', { name: 'عربي' })).toBeVisible();
        expect(await overflowing(page)).toEqual({ page: 0, out: [] });

        // Escape closes it and returns focus; so does a click outside; so does the button.
        await page.keyboard.press('Escape');
        await expect(panel).toBeHidden();
        await expect(button).toBeFocused();
        await expect(button).toHaveCSS('outline-color', 'rgb(255, 210, 63)');
        await page.keyboard.press('Enter');
        await expect(panel).toBeVisible();
        await page.mouse.click(vp.width / 2, vp.height - 20);
        await expect(panel).toBeHidden();
        await button.click();
        await button.click();
        await expect(panel).toBeHidden();

        // A link navigates, closes the menu and leaves the section heading clear of the button.
        await button.click();
        await panel.getByRole('link', { name: links[1] }).click();
        await expect(page).toHaveURL(/#ask$/);
        await expect(panel).toBeHidden();
        // It lands 80px down, or lower when the page ends first on a tall window.
        const landing = await page.evaluate(() => {
          const askTop = document.querySelector('#ask')!.getBoundingClientRect().top + window.scrollY;
          return Math.max(80, askTop - (document.documentElement.scrollHeight - window.innerHeight));
        });
        await expect.poll(async () => Math.abs((await page.locator('#ask').boundingBox())!.y - landing)).toBeLessThanOrEqual(1);
        await expect(page.locator('#ask').getByRole('heading', { name: ask })).toBeInViewport();

        // Back to top restores the full bar.
        await button.click();
        await panel.getByRole('button', { name: top }).click();
        await expect(navbar).toBeVisible();
        await expect(hud).toHaveCount(0);
        expect(await page.evaluate(() => window.scrollY)).toBeLessThan(80);
      });
    }

    for (const vp of VIEWPORTS) {
      test(`no horizontal overflow: ${vp.name} ${vp.width}px`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(`/${lang}`);
        await page.evaluate(() => document.fonts.ready);
        expect(await overflowing(page)).toEqual({ page: 0, out: [] });
      });
    }
  });
}

test('language toggle switches direction, URL and text, and keeps the unsent question', async ({ page }) => {
  await page.goto('/en');
  const toggle = page.getByTestId('lang-toggle');
  await page.locator('#question').fill('Is my index used?');
  // Typing scrolled the page down; the full bar is back at the top.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));

  await toggle.getByRole('link', { name: 'عربي' }).click();
  await expect(page).toHaveURL(/\/ar$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.getByRole('heading', { level: 1, name: LANGS[1].title })).toBeVisible();
  await expect(toggle.getByRole('link', { name: 'عربي' })).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#question')).toHaveValue('Is my index used?');

  await toggle.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.getByRole('heading', { level: 1, name: LANGS[0].title })).toBeVisible();
});

test('the full navbar never stays pinned, even without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto('/ar#ask');
  await expect(page.getByTestId('navbar')).not.toBeInViewport();
  await ctx.close();
});

test('coins bob in steps', async ({ page }) => {
  await page.goto('/en');
  const coins = page.locator('img[src$="hex-coin.svg"]');
  await expect(coins).toHaveCount(2);
  for (const coin of await coins.all()) {
    await expect(coin).toHaveCSS('animation-timing-function', 'steps(2)');
    await expect(coin).not.toHaveCSS('animation-name', 'none');
  }
});

test('floating menu switches language in place', async ({ page }) => {
  await page.goto('/en#ask');
  await page.getByTestId('brain-hud').getByRole('button', { name: LANGS[0].menu }).click();
  await page.getByTestId('lang-toggle-menu').getByRole('link', { name: 'عربي' }).click();
  await expect(page).toHaveURL(/\/ar$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('button', { name: LANGS[1].menu })).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(80);
});

test('reduced motion: no menu animation and an instant return to the top', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/en#ask');
  await page.getByTestId('brain-hud').getByRole('button', { name: LANGS[0].menu }).click();
  await expect(page.locator('#brain-menu')).toHaveCSS('animation-name', 'none');
  for (const moving of await page.locator('main [aria-hidden] img, dl i').all()) await expect(moving).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: LANGS[0].top }).click();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await ctx.close();
});

test('navbar links jump to their sections', async ({ page }) => {
  for (const [name, id] of [['Hub', 'content'], ['Ask', 'ask'], ['Follow', 'follow']] as const) {
    // The full bar only exists at the top of the page.
    await page.goto('/en');
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test('homepage does not open the dossier live connections', async ({ page }) => {
  const calls: string[] = [];
  page.on('websocket', (ws) => calls.push(ws.url()));
  page.on('request', (r) => /\/api\/(github|presence)/.test(r.url()) && calls.push(r.url()));
  await page.goto('/en', { waitUntil: 'networkidle' });
  expect(calls).toEqual([]);
});

test('brand icons, manifest and share image are wired and served at their declared size', async ({ page, request }) => {
  await page.goto('/en');
  const manifest = await (await request.get('/manifest.webmanifest')).json();
  const declared: Array<{ src: string; sizes: string }> = [
    ...manifest.icons,
    ...(await page.locator('link[rel="icon"][type="image/png"], link[rel="apple-touch-icon"]').evaluateAll((links) =>
      links.map((l) => ({ src: l.getAttribute('href')!, sizes: l.getAttribute('sizes')! })),
    )),
    { src: '/brand/og.png', sizes: '1200x630' },
  ];
  expect(declared.length).toBeGreaterThanOrEqual(7);
  for (const { src, sizes } of declared) {
    const res = await request.get(src);
    expect(res.headers()['content-type'], src).toBe('image/png');
    const png = await res.body();
    // PNG header: width and height are big-endian at bytes 16 and 20.
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, src).toBe(sizes);
  }
  expect((await request.get('/favicon.ico')).headers()['content-type']).toBe('image/x-icon');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://petabytemind.com/brand/og.png');
});
