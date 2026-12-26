import { edge, json, logFailure } from '@/server/context';
import { turnstileConfig } from '@/server/turnstile';
import type { TurnstileKeyResponse } from '@/lib/contracts';

export const dynamic = 'force-dynamic';

/** The public site key, read from the Worker's settings on each request, so changing it needs no new build. */
export async function GET() {
  const config = turnstileConfig(edge().env);
  if (!config.ok) {
    logFailure('turnstile', config.code);
    return json({ siteKey: null } satisfies TurnstileKeyResponse, { status: 503 });
  }
  return json({ siteKey: config.siteKey } satisfies TurnstileKeyResponse);
}
