import type { Page } from '@playwright/test';

export const SITE_KEY = '0x4AAAAAAAsmokeTestKey';

/** Stands in for Cloudflare: the Worker's key and a widget that passes when told to. */
export async function fakeTurnstile(page: Page, key: string | null = SITE_KEY) {
  await page.route('**/api/turnstile', (route) => route.fulfill({ status: key ? 200 : 503, json: { siteKey: key } }));
  await page.route('**/turnstile/v0/api.js*', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `let o; window.turnstile = { render: (el, opts) => { o = opts; window.turnstileOptions = opts; window.passTurnstile = () => o.callback('test-token'); return 'w'; }, reset: () => o.callback('test-token'), remove: () => {} };`,
    }),
  );
}
