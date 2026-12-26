// Runtime settings, set in the dashboard (Worker → Settings → Variables & Secrets) or `wrangler secret put`.
// Optional by design: every consumer degrades gracefully when one is missing.
interface CloudflareEnv {
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  /** `1` accepts Cloudflare's test keys. For .dev.vars and CI only: never set it on the real Worker. */
  TURNSTILE_ALLOW_TEST_KEYS?: string;
  SLACK_WEBHOOK_URL?: string;
  GITHUB_TOKEN?: string;
}
