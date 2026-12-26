import 'server-only';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
/*
 * Cloudflare's published test keys start with 1x, 2x or 3x and a run of zeros; real ones start with 0x. They let anyone
 * through and show visitors a "testing only" banner, so they work in `next dev`, or where TURNSTILE_ALLOW_TEST_KEYS=1 says
 * so (.dev.vars), and are refused everywhere else.
 */
const TEST_KEY = /^[123]x0{10}/;
const DEV_SITE_KEY = '1x00000000000000000000AA';
const DEV_SECRET = '1x0000000000000000000000000000000AA';

type ConfigProblem = 'turnstile_site_key_missing' | 'turnstile_site_key_is_test_key' | 'turnstile_secret_missing' | 'turnstile_secret_is_test_key';
type TurnstileConfig = { ok: true; siteKey: string; secret: string } | { ok: false; code: ConfigProblem };

/** Both keys, or the first thing wrong with them. The form needs the pair, so one without the other counts as broken. */
export function turnstileConfig(env: CloudflareEnv): TurnstileConfig {
  const dev = process.env.NODE_ENV !== 'production';
  const testKeysAllowed = dev || env.TURNSTILE_ALLOW_TEST_KEYS === '1';
  // The build-time name still works, but only here on the server: it never reaches the page's JavaScript.
  const siteKey = (env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || (dev ? DEV_SITE_KEY : '')).trim();
  const secret = (env.TURNSTILE_SECRET_KEY || (dev ? DEV_SECRET : '')).trim();

  if (!secret) return { ok: false, code: 'turnstile_secret_missing' };
  if (!siteKey) return { ok: false, code: 'turnstile_site_key_missing' };
  if (!testKeysAllowed && TEST_KEY.test(secret)) return { ok: false, code: 'turnstile_secret_is_test_key' };
  if (!testKeysAllowed && TEST_KEY.test(siteKey)) return { ok: false, code: 'turnstile_site_key_is_test_key' };
  return { ok: true, siteKey, secret };
}

type TurnstileResult =
  | { ok: true }
  /** `rejected` is about the visitor's token. Everything else is a fault on our side or Cloudflare's. */
  | { ok: false; code: 'turnstile_rejected' | 'turnstile_secret_invalid' | 'turnstile_unreachable'; detail: string };

export async function verifyTurnstile(token: string, ip: string, secret: string): Promise<TurnstileResult> {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip !== 'local') body.append('remoteip', ip);

  try {
    const res = await fetch(VERIFY_URL, { method: 'POST', body, signal: AbortSignal.timeout(5000) });
    const data = (await res.json()) as { success: boolean; 'error-codes'?: string[] };
    if (data.success) return { ok: true };
    const errors = data['error-codes'] ?? [];
    const detail = errors.join(', ') || `HTTP ${res.status}`;
    if (errors.some((code) => code.endsWith('-input-secret'))) return { ok: false, code: 'turnstile_secret_invalid', detail };
    if (errors.includes('internal-error')) return { ok: false, code: 'turnstile_unreachable', detail };
    return { ok: false, code: 'turnstile_rejected', detail };
  } catch (err) {
    return { ok: false, code: 'turnstile_unreachable', detail: String(err) };
  }
}
