'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useDirection } from '@/context/DirectionContext';
import { TurnstileWidget } from './TurnstileWidget';
import type { CORRIDORS, DISCIPLINES, IntakeResponse } from '@/lib/contracts';
import { Button } from '@/components/ui/Button';
import { fieldInput, fieldLabel } from '@/components/ui/field';

type Discipline = (typeof DISCIPLINES)[number];
type Corridor = (typeof CORRIDORS)[number];
type Phase = { kind: 'idle' } | { kind: 'sending' } | { kind: 'done'; duplicate: boolean } | { kind: 'error'; message: string };

const DISCIPLINE_OPTIONS: Array<[Discipline, string]> = [
  ['distributed_systems', '01 // Distributed Systems & Consensus'],
  ['kernel_baremetal', '02 // Bare-Metal Kernel & io_uring'],
  ['agentic_workflows', '03 // Agentic Tool Synthesis & Compilers'],
  ['silicon_accelerators', '04 // Hardware SIMD / GPU Acceleration'],
  ['wireless_5g', '05 // 5G, SDR & Network Slicing'],
];

export function IntakeForm() {
  const { t, language } = useDirection();
  const [handle, setHandle] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [discipline, setDiscipline] = useState<Discipline>('distributed_systems');
  const [corridor, setCorridor] = useState<Corridor>('MENA_TO_NA');
  const [token, setToken] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setPhase({ kind: 'error', message: 'Complete the verification challenge first.' });
      return;
    }
    setPhase({ kind: 'sending' });
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle, email, discipline, corridor, turnstileToken: token, website }),
      });
      const data = (await res.json()) as IntakeResponse;
      if (data.ok) setPhase({ kind: 'done', duplicate: data.duplicate });
      else setPhase({ kind: 'error', message: data.message });
    } catch {
      setPhase({ kind: 'error', message: 'Network error. Retry shortly.' });
    } finally {
      // Turnstile tokens are single-use.
      setToken(null);
      setResetSignal((n) => n + 1);
    }
  };

  if (phase.kind === 'done') {
    return (
      <div className="p-4 bg-panel border-2 border-success text-ink font-mono text-xs space-y-3" role="status" data-testid="intake-success">
        <div className="type-label flex items-center gap-2 text-success">
          <CheckCircle2 className="w-4 h-4" />
          <span>{phase.duplicate ? 'ALREADY IN QUEUE' : 'DISPATCH QUEUED'}</span>
        </div>
        <p className="text-muted text-xs leading-relaxed">
          {phase.duplicate ? (
            <>
              <span className="text-accent-soft font-semibold">@{handle.replace(/^@/, '')}</span> is already pending review.
            </>
          ) : (
            <>
              Request for <span className="text-accent-soft font-semibold">@{handle.replace(/^@/, '')}</span> is stored and the maintainers
              were notified. Approved members receive a Slack invite at the email provided.
            </>
          )}
        </p>
        <div className="text-[11px] text-muted border-t border-edge pt-2">CORRIDOR: {corridor}</div>
        <Button
          onClick={() => {
            setPhase({ kind: 'idle' });
            setHandle('');
            setEmail('');
          }}
          className="mt-2 w-full justify-center"
        >
          DISPATCH ANOTHER HANDLE
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 font-mono text-xs" data-testid="intake-form" noValidate={false}>
      <div>
        <label htmlFor="intake-handle" className={fieldLabel}>
          01 // GITHUB HANDLE
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 start-0 flex items-center ps-3 text-accent-soft font-semibold">@</span>
          <input
            id="intake-handle"
            type="text"
            required
            maxLength={40}
            pattern="@?[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}"
            autoComplete="username"
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="engineer_handle"
            className={`${fieldInput} ps-8`}
            dir="ltr"
          />
        </div>
      </div>

      <div>
        <label htmlFor="intake-email" className={fieldLabel}>
          02 // INVITE EMAIL
        </label>
        <input
          id="intake-email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.dev"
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

      <div>
        <label htmlFor="intake-discipline" className={fieldLabel}>
          03 // PRIMARY DISCIPLINE CLUSTER
        </label>
        <select id="intake-discipline" value={discipline} onChange={(e) => setDiscipline(e.target.value as Discipline)} className={fieldInput}>
          {DISCIPLINE_OPTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className={fieldLabel}>04 // REGIONAL GATEWAY ROUTE</legend>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {(
            [
              ['MENA_TO_NA', 'MENA → NORTH AM', 'Baghdad / Cairo / Dubai'],
              ['NA_TO_GLOBAL', 'NORTH AM RESIDENT', 'Boston / Toronto / SF'],
            ] as const
          ).map(([value, title, sub]) => (
            <button
              key={value}
              type="button"
              aria-pressed={corridor === value}
              onClick={() => setCorridor(value)}
              className={`p-2 border-2 text-start transition-colors duration-100 ${
                corridor === value
                  ? 'border-spark bg-panel text-ink shadow-pixel'
                  : 'border-edge bg-ground text-muted hover:border-accent hover:text-ink hover:bg-panel-low'
              }`}
            >
              <div className="type-label text-ink">{title}</div>
              <div className="text-[10px] text-muted">{sub}</div>
            </button>
          ))}
        </div>
      </fieldset>

      <TurnstileWidget onToken={setToken} language={language} resetSignal={resetSignal} />

      {phase.kind === 'error' && (
        <div className="flex items-start gap-2 p-2 border-2 border-danger text-danger text-sm" role="alert">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{phase.message}</span>
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={phase.kind === 'sending'}
        className="w-full justify-center"
      >
        {phase.kind === 'sending' ? (
          <span className="animate-pulse">VERIFYING & DISPATCHING...</span>
        ) : (
          <>
            <Send className="w-4 h-4 shrink-0 rtl:-scale-x-100" />
            <span>{t('network.verify_handle')}</span>
          </>
        )}
      </Button>
    </form>
  );
}
