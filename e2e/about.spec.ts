import { existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { renderedFonts, spacedArabic } from './fonts';
import { openPalette } from './palette';

const TABS = ['cmd', 'vault', 'dossier', 'network'] as const;
const SKILLS = ['frontend', 'backend', 'systems', 'ai', 'media'] as const;
const HAS_CV = existsSync('public/cv/mohammed-falah-cv.pdf');

const LANGS = [
  {
    lang: 'en', dir: 'ltr', other: 'ar', title: 'Mohammed Falah | Engineer Dossier | PetaByteMind',
    headings: { cmd: 'Mohammed Falah', vault: 'Engineering projects', dossier: 'CV & stack', network: 'Work & collaboration' },
    labels: { cmd: 'Overview', vault: 'Projects', dossier: 'CV & Stack', network: 'Work & Collab' },
    skills: { frontend: 'Web interfaces', backend: 'Services at the edge', systems: 'Networks and control', ai: 'Computer vision', media: 'Video and brand' },
    education: ['B.Sc. in Computer Engineering', 'Al-Farabi University, Baghdad', '4th year', '2027'],
    cvRequest: 'Request CV via Network tab', phone: 'Go to the Orange Phone', askTitle: 'The orange phone is on', submit: 'Send request',
    challenge: 'Complete the verification', done: 'Request received', limited: 'Too many requests',
    blocked: 'The verification did not load', verification: 'The verification is down on our side', unavailable: 'Your request was not saved',
  },
  {
    lang: 'ar', dir: 'rtl', other: 'en', title: 'محمد فلاح | ملف المهندس التفاعلي | PetaByteMind',
    headings: { cmd: 'محمد فلاح', vault: 'المشاريع الهندسية', dossier: 'السيرة والعدة', network: 'التعاون والأعمال' },
    labels: { cmd: 'من أنا', vault: 'المشاريع', dossier: 'السيرة والعدة', network: 'التعاون والأعمال' },
    skills: { frontend: 'واجهات الويب', backend: 'خدمات على الحافة', systems: 'الشبكات وأنظمة التحكم', ai: 'الرؤية الحاسوبية', media: 'الفيديو والهوية البصرية' },
    education: ['بكالوريوس هندسة الحاسوب', 'جامعة الفارابي، بغداد', 'المرحلة الرابعة', '2027'],
    cvRequest: 'اطلب السيرة عبر قسم التعاون', phone: 'اذهب إلى الهاتف البرتقالي', askTitle: 'الهاتف البرتقالي بانتظارك', submit: 'أرسل الطلب',
    challenge: 'أكمل التحقق', done: 'وصل طلبك', limited: 'طلبات كثيرة',
    blocked: 'لم يعمل التحقق', verification: 'التحقق متوقف لخلل عندنا', unavailable: 'لم يُحفظ طلبك',
  },
] as const;

const TOOLS = { frontend: 'Next.js App Router', backend: 'Durable Objects', systems: 'URLLC / mMTC / eMBB', ai: 'ResNet-50', media: 'DaVinci Resolve' } as const;

const SITE_KEY = '0x4AAAAAAAsmokeTestKey';

/** Stands in for Cloudflare: the Worker's key and a widget that passes when told to. */
async function fakeTurnstile(page: Page, key: string | null = SITE_KEY) {
  await page.route('**/api/turnstile', (route) => route.fulfill({ status: key ? 200 : 503, json: { siteKey: key } }));
  await page.route('**/turnstile/v0/api.js*', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `let o; window.turnstile = { render: (el, opts) => { o = opts; window.turnstileOptions = opts; window.passTurnstile = () => o.callback('test-token'); return 'w'; }, reset: () => o.callback('test-token'), remove: () => {} };`,
    }),
  );
}

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'small desktop', width: 1024, height: 768 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
  { name: 'small mobile', width: 360, height: 740 },
] as const;

/** Visible elements that leave the page or the panel they sit in. The shell clips overflow, so widths alone would hide a bug. */
function spills(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector('main')!.getBoundingClientRect();
    const scroller = document.querySelector('[data-testid="workspace-scroller"]')!;
    const out = [...document.querySelectorAll<HTMLElement>('.app-shell *')]
      .filter((el) => !el.matches('input[name="website"], [data-testid="turnstile"] *, [data-clipped] *, svg *') && el.offsetParent !== null)
      .filter((el) => {
        const r = el.getBoundingClientRect();
        if (!r.width) return false;
        const [left, right] = el.closest('main') ? [main.left, main.right] : [0, document.documentElement.clientWidth];
        const clipped = getComputedStyle(el).display !== 'inline' && el.matches('h1,h2,h3,a,button,label,li,p') && el.scrollWidth > el.clientWidth + 1;
        return r.left < left - 0.5 || r.right > right + 0.5 || clipped;
      })
      .map((el) => `${el.tagName} "${(el.textContent ?? '').slice(0, 30)}"`);
    return { page: document.documentElement.scrollWidth - innerWidth, workspace: scroller.scrollWidth - scroller.clientWidth, out };
  });
}

const openTab = async (page: Page, tab: (typeof TABS)[number]) => {
  await page.getByTestId(`nav-${tab}`).click();
  await expect(page.getByTestId(`nav-${tab}`)).toHaveAttribute('aria-current', 'page');
};

test.describe('routing', () => {
  test('root redirects to /en by default', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en$/);
  });

  test('root redirects Arabic browsers to /ar', async ({ browser }) => {
    const ctx = await browser.newContext({ locale: 'ar-IQ', extraHTTPHeaders: { 'Accept-Language': 'ar-IQ,ar;q=0.9' } });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/ar$/);
    await ctx.close();
  });

  for (const [from, to] of [['/ide', '/en/about'], ['/en/ide', '/en/about'], ['/ar/ide', '/ar/about']]) {
    test(`${from} permanently redirects to ${to}`, async ({ page, request }) => {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status()).toBe(308);
      expect(res.headers().location).toBe(to);
      expect((await page.goto(from))!.status()).toBe(200);
      expect(new URL(page.url()).pathname).toBe(to);
    });
  }

  test('the sitemap lists the dossier and not the old route', async ({ request }) => {
    const xml = await (await request.get('/sitemap.xml')).text();
    for (const { lang } of LANGS) expect(xml).toContain(`<loc>https://petabytemind.com/${lang}/about</loc>`);
    expect(xml).not.toContain('/ide');
  });
});

for (const { lang, dir, other, title, headings, labels, skills, education, cvRequest, phone, askTitle, submit, challenge, done, limited, blocked, verification, unavailable } of LANGS) {
  test.describe(`/${lang}/about`, () => {
    test('is server-rendered with its own title, share tags and language links', async ({ request }) => {
      const html = await (await request.get(`/${lang}/about`)).text();
      expect(html).toContain(`<html lang="${lang}" dir="${dir}"`);
      expect(html).toContain(`<title>${title}</title>`);
      expect(html).toContain(`<meta property="og:title" content="${title}"/>`);
      expect(html).toContain(`<meta property="og:url" content="https://petabytemind.com/${lang}/about"/>`);
      expect(html).toContain(`<link rel="canonical" href="https://petabytemind.com/${lang}/about"/>`);
      expect(html).toMatch(/<link rel="alternate" hrefLang="ar" href="https:\/\/petabytemind.com\/ar\/about"/);
      expect(html).toMatch(/hrefLang="x-default"/);
      expect(html).toContain(headings.cmd);
    });

    test('all four tabs open with their own heading and none of the old copy', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`/${lang}/about`);
      for (const tab of TABS) {
        await expect(page.getByTestId(`nav-${tab}`)).toContainText(labels[tab]);
        await openTab(page, tab);
        await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
        await expect(page.getByRole('heading', { level: 1, name: headings[tab] })).toBeVisible();
        await expect(page.locator('body')).not.toContainText(/filmmaker|صانع أفلام|34:12|runtime|cinematic|سينمائي|slack|سلاك|io_uring|raft/i);
      }
      expect(errors).toEqual([]);
    });

    test('quick-jump buttons open the other three tabs', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      for (const tab of ['vault', 'dossier', 'network'] as const) {
        await openTab(page, 'cmd');
        await page.getByTestId(`jump-${tab}`).click();
        await expect(page.getByRole('heading', { level: 1, name: headings[tab] })).toBeVisible();
      }
    });

    for (const width of [390, 1440]) {
      test(`every skill node updates the inspector at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${lang}/about`);
        const map = page.getByTestId('skill-map');
        const inspector = page.getByTestId('skill-inspector');
        await expect(map.getByRole('button')).toHaveCount(5);
        for (const id of [...SKILLS].reverse()) {
          const node = map.getByTestId(`skill-${id}`);
          await node.click();
          await expect(node).toHaveAttribute('aria-pressed', 'true');
          await expect(map.locator('[aria-pressed="true"]')).toHaveCount(1);
          await expect(node).toContainText(skills[id]);
          await expect(inspector).toContainText(skills[id]);
          await expect(inspector).toContainText(TOOLS[id]);
          // On a phone the details are below the map, so a tap has to bring them on screen.
          await expect(inspector.getByRole('heading', { level: 3 })).toBeInViewport();
        }
        // Nodes stay inside the map and never cover each other.
        const boxes = await map.getByRole('button').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON() as DOMRect));
        const frame = (await map.boundingBox())!;
        for (const [i, a] of boxes.entries()) {
          expect(a.height).toBeGreaterThanOrEqual(44);
          expect(a.left >= frame.x && a.right <= frame.x + frame.width).toBe(true);
          const overlaps = boxes.slice(i + 1).some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom);
          expect(overlaps).toBe(false);
        }
      });
    }

    test('the inspector opens the project that uses a skill', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      await page.getByTestId('skill-ai').click();
      await page.getByTestId('skill-inspector').getByRole('button').last().click();
      await expect(page.getByTestId('project-control-research')).toBeInViewport();
      await expect(page.getByTestId('nav-vault')).toHaveAttribute('aria-current', 'page');
    });

    test('the vault shows four projects and only real repository links', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      await openTab(page, 'vault');
      await expect(page.locator('main article')).toHaveCount(4);
      const links = await page.locator('main article a').evaluateAll((els) => els.map((a) => a.getAttribute('href')));
      expect(links).toEqual(['https://github.com/PetaByteMind', 'https://github.com/M11F20/COM404-CV026-Mohammed-Falah-Jasir']);
      const network = page.getByTestId('project-private-5g');
      for (const text of ['URLLC', 'mMTC', 'eMBB', '60%', '40%']) await expect(network).toContainText(text);
      await expect(page.getByTestId('project-dog-retrieval')).toContainText('COM404');
      for (const text of ['Maglev', 'EDS', 'YOLOv8', 'Q-learning']) await expect(page.getByTestId('project-control-research')).toContainText(text);
    });

    test('the CV tab shows education and stack, and its CV button always leads somewhere', async ({ page, request }) => {
      await page.goto(`/${lang}/about`);
      await openTab(page, 'dossier');
      for (const text of education) await expect(page.getByTestId('education')).toContainText(text);
      for (const text of ['Next.js', 'React', 'Tailwind CSS', 'TypeScript', 'Python', 'C#', 'GitHub', 'Cloudflare', 'DaVinci Resolve', 'Apple Log']) {
        await expect(page.getByTestId('stack')).toContainText(text);
      }
      const cv = page.getByTestId('cv-action');
      if (HAS_CV) {
        const res = await request.get((await cv.getByRole('link').getAttribute('href'))!);
        expect(res.headers()['content-type']).toBe('application/pdf');
      } else {
        await expect(cv.getByRole('link')).toHaveCount(0);
        await cv.getByRole('button', { name: cvRequest }).click();
        await expect(page.getByRole('heading', { level: 1, name: headings.network })).toBeVisible();
        await expect(page.locator('#intake-inquiry')).toHaveValue('cv_request');
      }
    });

    test('the request form sends the right fields and explains every outcome', async ({ page }) => {
      // An API that first refuses and then accepts.
      await fakeTurnstile(page);
      const sent: unknown[] = [];
      await page.route('**/api/intake', (route) => {
        sent.push(route.request().postDataJSON());
        return sent.length === 1
          ? route.fulfill({ status: 429, json: { ok: false, error: 'rate_limited', message: 'x' } })
          : route.fulfill({ status: 201, json: { ok: true, id: 1, duplicate: false } });
      });

      await page.goto(`/${lang}/about`);
      await openTab(page, 'network');
      const form = page.getByTestId('intake-form');
      await expect(form.locator('input[name="website"]')).toHaveAttribute('tabindex', '-1');
      await expect(form.locator('option')).toHaveCount(5);
      await form.locator('#intake-inquiry').selectOption('sponsorship');
      await form.locator('#intake-handle').fill('@some.brand_1');
      await form.locator('#intake-email').fill('brand@example.com');
      const send = form.getByRole('button', { name: submit });

      await send.click();
      await expect(form.getByRole('alert')).toContainText(challenge);
      expect(sent).toEqual([]);

      await page.evaluate(() => (window as unknown as { passTurnstile: () => void }).passTurnstile());
      await send.click();
      await expect(form.getByRole('alert')).toContainText(limited);
      await send.click();
      await expect(page.getByTestId('intake-success')).toContainText(done);
      await expect(page.getByTestId('intake-success')).toContainText('@some.brand_1');
      expect(sent[1]).toEqual({ handle: '@some.brand_1', email: 'brand@example.com', discipline: 'sponsorship', corridor: 'MENA_TO_NA', turnstileToken: 'test-token', website: '' });
    });

    test('when the fault is ours, the form says which and gives the email address', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 780 });
      await fakeTurnstile(page);
      const answers = [
        { status: 503, json: { ok: false, error: 'verification', message: 'x' } },
        { status: 503, json: { ok: false, error: 'unavailable', message: 'x' } },
        { status: 500, contentType: 'text/html', body: '<h1>crashed</h1>' },
      ];
      await page.route('**/api/intake', (route) => route.fulfill(answers.shift()!));
      await page.goto(`/${lang}/about`);
      await openTab(page, 'network');
      const form = page.getByTestId('intake-form');
      await form.locator('#intake-inquiry').selectOption('cv_request');
      await form.locator('#intake-handle').fill('M11F20');
      await form.locator('#intake-email').fill('me@example.com');
      await page.waitForFunction(() => 'passTurnstile' in window);
      // The key comes from the Worker, not from the page's own code.
      expect(await page.evaluate(() => (window as unknown as { turnstileOptions: { sitekey: string } }).turnstileOptions.sitekey)).toBe(SITE_KEY);
      await page.evaluate(() => (window as unknown as { passTurnstile: () => void }).passTurnstile());
      for (const text of [verification, unavailable, unavailable]) {
        await form.getByRole('button', { name: submit }).click();
        await expect(form.getByRole('alert')).toContainText(text);
        await expect(form.getByRole('alert').getByRole('link')).toHaveAttribute('href', 'mailto:info@petabytemind.com');
        await expect(form.getByRole('button', { name: submit })).toBeEnabled();
      }
      expect(await spills(page)).toEqual({ page: 0, workspace: 0, out: [] });
      await expect(form.locator('#intake-handle')).toHaveValue('M11F20');
    });

    test('without a working verification the form cannot be sent, and never falls back to a test key', async ({ page }) => {
      for (const cause of ['no key', 'refused address']) {
        await page.unrouteAll();
        await fakeTurnstile(page, cause === 'no key' ? null : SITE_KEY);
        await page.goto(`/${lang}/about`);
        await openTab(page, 'network');
        const form = page.getByTestId('intake-form');
        if (cause === 'refused address') {
          await page.waitForFunction(() => 'turnstileOptions' in window);
          await page.evaluate(() => (window as unknown as { turnstileOptions: { 'error-callback': (code: string) => void } }).turnstileOptions['error-callback']('110200'));
        } else expect(await page.evaluate(() => 'turnstileOptions' in window)).toBe(false);
        await expect(form.getByRole('alert')).toContainText(blocked);
        await expect(form.getByRole('alert').getByRole('link', { name: 'info@petabytemind.com' })).toHaveAttribute('href', 'mailto:info@petabytemind.com');
        await expect(form.getByRole('button', { name: submit })).toBeDisabled();
      }
    });

    test('video questions are sent back to the Orange Phone', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${lang}/about`);
      await openTab(page, 'network');
      const link = page.getByTestId('orange-phone').getByRole('link', { name: phone });
      await expect(link).toHaveAttribute('href', `/${lang}#ask`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/${lang}#ask$`));
      await expect(page.getByRole('heading', { name: askTitle })).toBeInViewport();
    });

    test('command palette: opens, filters, moves by keyboard and jumps', async ({ page }) => {
      await page.goto(`/${lang}/about`);
      const palette = await openPalette(page);
      const input = palette.getByRole('combobox');
      await page.keyboard.press('Escape');
      await expect(palette).toHaveCount(0);

      await page.getByTestId('open-palette').click();
      await expect(palette.getByRole('option')).toHaveCount(13);
      await palette.getByRole('option', { name: labels.dossier }).click();
      await expect(page.getByRole('heading', { level: 1, name: headings.dossier })).toBeVisible();

      // A tool name finds its skill.
      await page.keyboard.press('Control+k');
      await input.fill('yolo');
      await expect(palette.getByRole('option')).toHaveCount(1);
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('skill-ai')).toHaveAttribute('aria-pressed', 'true');

      await page.keyboard.press('Control+k');
      await input.fill('zzz');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(palette.getByRole('option')).toHaveCount(0);
      await input.fill('');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(page.getByRole('heading', { level: 1, name: headings.vault })).toBeVisible();
    });

    test('switching language keeps the open tab and what was typed', async ({ page }) => {
      const next = LANGS.find((l) => l.lang === other)!;
      await page.goto(`/${lang}/about`);
      await openTab(page, 'network');
      await page.locator('#intake-email').fill('me@example.com');
      await page.getByTestId('lang-toggle').getByRole('link', { name: other === 'ar' ? 'عربي' : 'English' }).click();
      await expect(page).toHaveURL(new RegExp(`/${other}/about$`));
      await expect(page).toHaveTitle(next.title);
      await expect(page.locator('html')).toHaveAttribute('dir', next.dir);
      await expect(page.locator('html')).toHaveAttribute('lang', other);
      await expect(page.getByRole('heading', { level: 1, name: next.headings.network })).toBeVisible();
      await expect(page.locator('#intake-email')).toHaveValue('me@example.com');
      await page.reload();
      await expect(page.getByRole('heading', { level: 1, name: next.headings.cmd })).toBeVisible();
    });

    for (const vp of VIEWPORTS) {
      test(`no overflow in any tab: ${vp.name} ${vp.width}px`, async ({ page }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(`/${lang}/about`);
        await page.evaluate(() => document.fonts.ready);
        for (const tab of TABS) {
          await openTab(page, tab);
          expect(await spills(page), tab).toEqual({ page: 0, workspace: 0, out: [] });
        }
        // Top bar, tabs, language button and status bar are all on screen at once.
        for (const part of ['open-palette', 'nav-network', 'lang-toggle']) await expect(page.getByTestId(part)).toBeInViewport({ ratio: 1 });
        await expect(page.locator('footer')).toBeInViewport({ ratio: 1 });
      });
    }
  });
}

test('Arabic: Changa for headings and labels, no letter-spacing and no system fonts in any tab', async ({ page }) => {
  await page.goto('/ar/about');
  await page.evaluate(() => document.fonts.ready);
  for (const tab of TABS) {
    await openTab(page, tab);
    expect(await renderedFonts(page, 'main h1'), tab).toEqual(['Changa']);
    expect(await spacedArabic(page), tab).toEqual([]);
    // Tag every element with Arabic text of its own, then ask Chrome which font files it drew them with.
    const count = await page.evaluate(() => {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let found = 0;
      while (walker.nextNode()) {
        const el = walker.currentNode.parentElement!;
        if (!/[\u0621-\u064a]/.test(walker.currentNode.textContent ?? '') || !el.offsetParent || el.matches('option')) continue;
        el.dataset.arabicText = '';
        found += 1;
      }
      return found;
    });
    expect(count).toBeGreaterThan(8);
    expect((await renderedFonts(page, '[data-arabic-text]')).filter((name) => name.startsWith('system:')), tab).toEqual([]);
    expect((await renderedFonts(page, '.type-label[data-arabic-text]')).filter((name) => !['Changa', 'Silkscreen'].includes(name)), tab).toEqual([]);
  }
});

test('iPhone: form fields are large enough that Safari does not zoom in', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/about');
  await openTab(page, 'network');
  for (const id of ['intake-inquiry', 'intake-handle', 'intake-email']) await expect(page.locator(`#${id}`)).toHaveCSS('font-size', '16px');
});
