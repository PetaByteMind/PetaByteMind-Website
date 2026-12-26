'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Activity, ArrowRight, ExternalLink, Send, ShieldCheck, Users } from 'lucide-react';
import { useDirection } from '@/context/DirectionContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import { SupportButton } from '@/components/contact/EmailCard';
import { IntakeForm } from '@/components/network/IntakeForm';
import { CONTACT, INFO_PATH } from '@/data/contact';
import type { PublicMember } from '@/lib/contracts';
import { buttonClass } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceFrame } from '@/components/motion/WorkspaceFrame';

export function NetworkWorkspace() {
  const { copy } = useDirection();
  const t = copy.network;

  return (
    <WorkspaceFrame>
      <WorkspaceHeader code={copy.nav.network.code} title={t.title} lead={t.lead} sprite="hex-coin" />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <div className="min-w-0 lg:col-span-5 lg:col-start-8">
          <OrangePhone />
        </div>

        <Panel className="min-w-0 p-4 lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1" data-reveal="request">
          <ReticleCorner position="top-left" />
          <h2 className="type-label mb-4 flex items-center gap-2 border-b border-edge pb-3 text-ink">
            <Send className="w-4 h-4 text-accent rtl:-scale-x-100" />
            {t.formTitle}
          </h2>
          <IntakeForm />
          <p className="mt-4 flex items-start gap-2 border-t border-edge pt-3 text-sm text-muted">
            <ShieldCheck className="mt-0.5 w-4 h-4 text-accent" />
            {t.privacy}
          </p>
        </Panel>

        <div className="min-w-0 space-y-4 lg:col-span-5 lg:col-start-8">
          <SupportPanel />
          <PresencePanel />
          <SpotlightsPanel />
        </div>
      </div>
    </WorkspaceFrame>
  );
}

/** Video questions belong on the homepage. Shown above the form on phones so nobody fills in the wrong one. */
function OrangePhone() {
  const { copy, language } = useDirection();
  const t = copy.network.phone;

  return (
    <Panel className="flex items-start gap-4 bg-panel p-4" data-testid="orange-phone" data-reveal="orange-phone">
      <ReticleCorner position="top-left" />
      <Image src="/brand/sprites/orange-phone.svg" width={72} height={72} alt="" className="shrink-0 [image-rendering:pixelated]" />
      <div className="min-w-0">
        <h2 className="type-label text-spark">{t.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink">{t.body}</p>
        <Link href={`/${language}#ask`} className={buttonClass('secondary', 'mt-3')}>
          {t.link}
          <ArrowRight className="w-4 h-4 text-action rtl:rotate-180" />
        </Link>
      </div>
    </Panel>
  );
}

function SupportPanel() {
  const { language } = useDirection();
  const t = CONTACT[language].supportNote;

  return (
    <Panel className="p-4" data-testid="support-panel" data-reveal="support">
      <ReticleCorner position="top-left" />
      <h2 className="type-label text-spark">{t.title}</h2>
      <p className="mb-3 mt-1 text-sm leading-relaxed text-ink">{t.body}</p>
      <SupportButton lang={language} />
      <Link href={`/${language}${INFO_PATH}`} className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-accent-soft hover:underline">
        {t.link}
        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
      </Link>
    </Panel>
  );
}

function PresencePanel() {
  const { copy } = useDirection();
  const { presence, pings, link } = useLiveTelemetry();
  const t = copy.network.presence;

  return (
    <Panel className="p-4" data-testid="presence-panel" data-reveal="presence">
      <ReticleCorner position="top-left" />
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-edge pb-3">
        <h2 className="type-label flex items-center gap-2 text-ink">
          <Activity className="w-4 h-4 text-accent" />
          {t.title}
        </h2>
        <span className="flex items-center gap-2 font-mono text-sm font-bold text-ink" data-testid="presence-count">
          <span className={`size-2 ${link === 'live' ? 'bg-success' : 'bg-muted'}`} />
          {link === 'live' && presence ? presence.total.toLocaleString('en-US') : '—'}
        </span>
      </div>

      {link !== 'live' || !presence ? (
        <p className="text-sm text-muted">{link === 'offline' ? t.offline : t.connecting}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <h3 className="mb-1.5 text-xs text-muted">{t.countries}</h3>
            <ul className="space-y-1 font-mono text-xs">
              {presence.byCountry.slice(0, 6).map((c) => (
                <li key={c.country} className="flex items-center justify-between border border-edge bg-panel px-2 py-1">
                  <span className="text-ink">{c.country}</span>
                  <span className="text-accent-soft tabular-nums font-semibold">{c.count}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">
              {t.locations}: <bdi className="font-mono text-ink">{presence.colos.join(' · ') || '—'}</bdi>
            </p>
          </div>
          <div>
            <h3 className="mb-1.5 text-xs text-muted">{t.recent}</h3>
            <ul className="space-y-1 text-xs">
              {pings.length === 0 && <li className="text-muted">{t.waiting}</li>}
              {pings.map((p) => (
                <li key={`${p.at}-${p.colo}`} className="flex items-center justify-between border border-edge px-2 py-1 font-mono">
                  <span>
                    <span className="text-accent-soft">{p.country}</span> → <span className="text-ink">{p.colo}</span>
                  </span>
                  <span className="text-muted tabular-nums">{new Date(p.at).toISOString().slice(11, 19)}Z</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Panel>
  );
}

/** Approved collaborators from D1. Hidden until there is at least one. */
function SpotlightsPanel() {
  const { copy } = useDirection();
  const [members, setMembers] = useState<PublicMember[]>([]);
  const t = copy.network.spotlights;

  useEffect(() => {
    fetch('/api/members')
      .then(async (r) => (r.ok ? ((await r.json()) as { members: PublicMember[] }) : { members: [] }))
      .then((d) => setMembers(d.members))
      .catch(() => setMembers([]));
  }, []);

  if (members.length === 0) return null;

  return (
    <Panel className="p-4" data-testid="spotlights">
      <ReticleCorner position="top-left" />
      <h2 className="type-label mb-4 flex items-center gap-2 border-b border-edge pb-3 text-ink">
        <Users className="w-4 h-4 text-accent" />
        {t.title}
      </h2>
      <div className="space-y-3">
        {members.map((m) => (
          <div key={m.handle} className="border-2 border-edge bg-panel p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-ink">{m.displayName}</span>
              <span className="font-mono text-xs text-accent-soft">@{m.handle}</span>
            </div>
            <p className="text-muted">
              {m.discipline}, {m.location}
            </p>
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-edge pt-2">
              <span className="truncate">
                {t.project}: {m.project}
              </span>
              {m.projectUrl && (
                <a href={m.projectUrl} target="_blank" rel="noreferrer" className="flex min-h-11 shrink-0 items-center gap-1 text-accent-soft hover:underline">
                  {t.repo} <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
