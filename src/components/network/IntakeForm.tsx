'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useDirection } from '@/context/DirectionContext';
import { EMAILS } from '@/data/contact';
import { useWorkspace } from '@/context/WorkspaceContext';
import { TurnstileWidget } from './TurnstileWidget';
import type { InquiryType, IntakeResponse, Region } from '@/lib/contracts';
import { Button } from '@/components/ui/Button';
import { fieldInput, fieldLabel } from '@/components/ui/field';

type FormError = 'challenge' | 'invalid' | 'rate_limited' | 'captcha' | 'verification' | 'unavailable' | 'network';
/** Not something the sender can fix, so these also offer the email address. */
const OUR_FAULT: readonly FormError[] = ['verification', 'unavailable'];
type Phase = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; duplicate: boolean } | { kind: 'error'; error: FormError };

export function IntakeForm() {
  const { copy, language } = useDirection();
  const { inquiry, setInquiry } = useWorkspace();
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [region, setRegion] = useState<Region>('MENA_TO_NA');
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  /** The verification cannot run, so sending would only fail. */
  const [blocked, setBlocked] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });
  const t = copy.form;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setPhase({ kind: 'error', error: 'challenge' });
      return;
    }
    setPhase({ kind: 'sending' });
    const res = await fetch('/api/intake', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handle, email, discipline: inquiry, corridor: region, turnstileToken: token, website }),
    }).catch(() => null);
    // An answer that is not JSON is a crashed server, not a lost connection.
    const data = (await res?.json().catch(() => null)) as IntakeResponse | null | undefined;
    if (data?.ok) setPhase({ kind: 'done', duplicate: data.duplicate });
    else setPhase({ kind: 'error', error: data?.error ?? (res ? 'unavailable' : 'network') });
    // Turnstile tokens are single-use.
    setToken(null);
    setResetSignal((n) => n + 1);
  };

  if (phase.kind === 'done') {
    const { title, body } = phase.duplicate ? t.duplicate : t.done;
    const [before, after] = body.split('{handle}');
    return (
      <div className="space-y-3 border-2 border-success bg-panel p-4" role="status" data-testid="intake-success">
        <p className="type-label flex items-center gap-2 text-success">
          <CheckCircle2 className="w-4 h-4" />
          {title}
        </p>
        <p className="leading-relaxed text-ink">
          {before}
          <bdi className="font-mono font-semibold text-accent-soft">@{handle.trim().replace(/^@/, '')}</bdi>
          {after}
        </p>
        <Button
          onClick={() => {
            setPhase({ kind: 'idle' });
            setHandle('');
            setEmail('');
          }}
        >
          {t.again}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5" data-testid="intake-form">
      <div>
        <label htmlFor="intake-inquiry" className={fieldLabel}>
          {t.inquiry}
        </label>
        <select id="intake-inquiry" value={inquiry} onChange={(e) => setInquiry(e.target.value as InquiryType)} className={fieldInput}>
          {Object.entries(t.inquiries).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="intake-handle" className={fieldLabel}>
          {t.handle}
        </label>
        <p id="intake-handle-hint" className="mb-1.5 text-sm text-muted">
          {t.handleHint}
        </p>
        <div dir="ltr" className="relative">
          <span className="absolute inset-y-0 start-0 flex items-center ps-3 font-mono text-accent-soft" aria-hidden="true">
            @
          </span>
          <input
            id="intake-handle"
            type="text"
            required
            maxLength={40}
            pattern="@?[A-Za-z0-9_][A-Za-z0-9._\-]{0,38}"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-describedby="intake-handle-hint"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="username"
            className={`${fieldInput} ps-8`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="intake-email" className={fieldLabel}>
          {t.email}
        </label>
        <input
          id="intake-email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={fieldInput}
          dir="ltr"
        />
      </div>

      {/* Honeypot: invisible to humans, irresistible to form-filling bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="fixed top-0 start-0 h-px w-px opacity-0 pointer-events-none -z-10"
        aria-hidden="true"
      />

      <fieldset>
        <legend className={fieldLabel}>{t.region}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {Object.entries(t.regions).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={region === value}
              onClick={() => setRegion(value as Region)}
              className={`min-h-11 border-2 px-3 py-2 text-start text-sm font-medium transition-colors duration-100 ${
                region === value
                  ? 'border-spark bg-panel text-ink shadow-pixel'
                  : 'border-edge bg-ground text-ink hover:border-accent-soft hover:bg-panel-low'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      {blocked ? (
        <Problem text={t.blocked} email />
      ) : (
        <TurnstileWidget onToken={setToken} onFail={() => setBlocked(true)} language={language} resetSignal={resetSignal} />
      )}

      {phase.kind === 'error' && !blocked && (
        <Problem text={phase.error === 'challenge' ? t.challenge : t.errors[phase.error]} email={OUR_FAULT.includes(phase.error)} />
      )}

      <p className="text-sm leading-relaxed text-ink">{t.next}</p>

      <Button type="submit" variant="primary" disabled={blocked || phase.kind === 'sending'} className="w-full justify-center">
        <Send className="w-4 h-4 rtl:-scale-x-100" />
        {phase.kind === 'sending' ? t.sending : t.submit}
      </Button>
    </form>
  );
}

function Problem({ text, email }: { text: string; email: boolean }) {
  return (
    <p className="flex items-start gap-2 border-2 border-danger p-3 text-sm text-danger" role="alert">
      <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0" />
      <span className="min-w-0">
        {text}{' '}
        {email && (
          <a href={`mailto:${EMAILS.info}`} dir="ltr" className="inline-block py-1 font-semibold text-accent-soft underline underline-offset-4 hover:text-spark">
            {EMAILS.info}
          </a>
        )}
      </span>
    </p>
  );
}
