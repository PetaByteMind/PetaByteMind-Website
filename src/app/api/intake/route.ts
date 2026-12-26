import { getDb, schema } from '@/server/db/client';
import { clientIp, edge, json, logFailure, withinLimit } from '@/server/context';
import { turnstileConfig, verifyTurnstile } from '@/server/turnstile';
import { notifyIntake } from '@/server/slack';
import { intakeSchema, type IntakeResponse } from '@/lib/contracts';

export const dynamic = 'force-dynamic';

const reply = (body: IntakeResponse, status = 200) => json(body, { status });

export async function POST(request: Request) {
  const { env, ctx, cf } = edge();
  const ip = clientIp(request);

  if (!(await withinLimit(env.INTAKE_LIMITER, `intake:${ip}`))) {
    return reply({ ok: false, error: 'rate_limited', message: 'Too many requests. Retry in a minute.' }, 429);
  }

  const parsed = intakeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return reply({ ok: false, error: 'invalid', message: parsed.error.issues[0]?.message ?? 'Invalid payload' }, 400);
  }
  const input = parsed.data;

  // Honeypot tripped: pretend success so bots learn nothing.
  if (input.website) return reply({ ok: true, id: null, duplicate: false });

  const config = turnstileConfig(env);
  const captcha = config.ok ? await verifyTurnstile(input.turnstileToken, ip, config.secret) : { ...config, detail: undefined };
  if (!captcha.ok) {
    logFailure('intake', captcha.code, captcha.detail);
    return captcha.code === 'turnstile_rejected'
      ? reply({ ok: false, error: 'captcha', message: 'Verification rejected.' }, 403)
      : reply({ ok: false, error: 'verification', message: 'Verification unavailable.' }, 503);
  }

  const country = cf?.country ? String(cf.country) : null;
  try {
    if (!env.DB) throw new Error('no DB binding');
    const [row] = await getDb(env.DB)
      .insert(schema.intakeRequests)
      .values({
        handle: input.handle,
        email: input.email,
        discipline: input.discipline,
        corridor: input.corridor,
        country,
        createdAt: new Date(),
      })
      .onConflictDoNothing({ target: schema.intakeRequests.handle })
      .returning({ id: schema.intakeRequests.id });

    if (!row) return reply({ ok: true, id: null, duplicate: true });

    ctx.waitUntil(
      notifyIntake(env.SLACK_WEBHOOK_URL, { id: row.id, ...input, country }).catch((err) =>
        console.error('slack notify failed', err),
      ),
    );
    return reply({ ok: true, id: row.id, duplicate: false }, 201);
  } catch (err) {
    // Drizzle's own message lists the values it tried to save, which are personal. The cause is only SQLite's reason.
    const reason = String((err as Error).cause ?? (err as Error).message.split('\n')[0]);
    logFailure('intake', storageCode(reason), reason.startsWith('Failed query') ? undefined : reason);
    return reply({ ok: false, error: 'unavailable', message: 'Intake store unavailable.' }, 503);
  }
}

/** Names the usual causes: no binding, migrations not applied, or a table that does not match the code. */
function storageCode(reason: string) {
  if (reason.includes('no DB binding')) return 'd1_binding_missing';
  if (reason.includes('no such table')) return 'd1_table_missing';
  if (/no such column|has no column|constraint/i.test(reason)) return 'd1_schema_mismatch';
  return 'd1_insert_failed';
}
