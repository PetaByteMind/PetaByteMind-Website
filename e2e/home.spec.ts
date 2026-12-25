import { expect, test, type Page } from '@playwright/test';

const LANGS = [
  { lang: 'en', dir: 'ltr', title: 'Where engineering meets infinite curiosity', ask: 'The orange phone is on', host: 'Mohammed Falah' },
  { lang: 'ar', dir: 'rtl', title: 'حيث تلتقي الهندسة بفضول لا حدود له', ask: 'الهاتف البرتقالي بانتظارك', host: 'محمد فلاح' },
] as const;

const VIEWPORTS = [
  { name: 'small mobile', width: 360, height: 780 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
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
      .filter((el) => !el.matches('a[href="#main"]:first-child, script, next-route-announcer'))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        const spills = getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 1;
        return r.width > 0 && (r.left < -0.5 || r.right > width + 0.5 || (spills && el.matches('h1,h2,h3,a,label,dt,dd')));
      })
      .map((el) => `${el.tagName} "${(el.textContent ?? '').slice(0, 30)}"`);
    return { page: document.documentElement.scrollWidth - width, out };
  });
}

for (const { lang, dir, title, ask, host } of LANGS) {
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
      await expect(page.locator('#hub article')).toHaveCount(3);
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

    test('footer links to all 8 official profiles, in order', async ({ page }) => {
      await page.goto(`/${lang}`);
      const links = page.getByTestId('social-links').getByRole('link');
      await expect(links).toHaveCount(SOCIAL.length);
      for (const [i, href] of SOCIAL.entries()) {
        await expect(links.nth(i)).toBeVisible();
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

test('navbar links jump to their sections, clear of the sticky bar', async ({ page }) => {
  await page.goto('/en');
  for (const [name, id] of [['Hub', 'hub'], ['Ask', 'ask']] as const) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id} h2`)).toBeInViewport();
  }
});

test('homepage does not open the IDE live connections', async ({ page }) => {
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
