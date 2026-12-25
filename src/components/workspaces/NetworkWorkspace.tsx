'use client';

import React, { useEffect, useState } from 'react';
import { Globe, Terminal, ShieldCheck, Server, ExternalLink, Activity } from 'lucide-react';
import { useDirection } from '@/context/DirectionContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import { IntakeForm } from '@/components/network/IntakeForm';
import type { PublicMember } from '@/lib/contracts';
import { Badge } from '@/components/ui/Badge';
import { Panel } from '@/components/ui/Panel';
import { PixelSprite } from '@/components/ui/PixelSprite';

export function NetworkWorkspace() {
  const { t } = useDirection();
  const { presence, link } = useLiveTelemetry();
  const online = link === 'live' && presence ? presence.total.toLocaleString('en-US') : '—';

  return (
    <div className="w-full h-full flex flex-col space-y-4 p-3 md:p-4 overflow-y-auto">
      <Panel className="w-full p-4 select-none">
        <ReticleCorner position="top-left" label="NET.01 // CORRIDOR" />
        <ReticleCorner position="top-right" label={`STATUS: ${link.toUpperCase()}`} />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <Badge className="mb-3">
              <Globe className="w-3.5 h-3.5" />
              <span>TRANS-REGIONAL ENGINEERING BACKPLANE</span>
            </Badge>
            <h2 className="type-title text-ink">{t('network.title')}</h2>
            <p className="mt-1 text-sm font-sans text-muted max-w-2xl leading-relaxed">{t('network.subtitle')}</p>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px] text-muted">
            <div className="px-3 py-1.5 bg-panel border border-edge flex items-center gap-2" data-testid="presence-count">
              <span className={`w-2 h-2 ${link === 'live' ? 'bg-success animate-pulse' : 'bg-muted'}`} />
              <span>
                {t('telemetry.live')}: <span className="text-ink font-bold">{online}</span> {t('telemetry.online')}
              </span>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <Panel className="lg:col-span-5 p-4 flex flex-col justify-between">
          <ReticleCorner position="top-left" label="INTAKE // PROTOCOL" />
          <div>
            <div className="flex items-center justify-between border-b border-edge pb-2.5 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5 text-accent" />
                <span className="type-label text-ink">{t('network.intake_title')}</span>
              </div>
              <span className="font-mono text-[10px] text-muted">D1 // TURNSTILE</span>
            </div>
            <IntakeForm />
          </div>
          <div className="mt-4 pt-3 border-t border-edge flex items-center justify-between text-[11px] font-mono text-muted">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-accent" />
              <span>INVITE INTAKE: GATED & RATE-LIMITED (3/MIN)</span>
            </span>
          </div>
        </Panel>

        <div className="lg:col-span-7 flex flex-col gap-4">
          <PresencePanel />
          <SpotlightsPanel />
        </div>
      </div>
    </div>
  );
}

function PresencePanel() {
  const { t } = useDirection();
  const { presence, pings, link } = useLiveTelemetry();

  return (
    <Panel className="p-4" data-testid="presence-panel">
      <ReticleCorner position="top-left" label="PRESENCE // DO" />
      <div className="flex items-center justify-between border-b border-edge pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-accent" />
          <span className="type-label text-ink">{t('network.presence')}</span>
        </div>
        <span className="font-mono text-[11px] text-muted">DURABLE OBJECT // WEBSOCKET</span>
      </div>

      {link !== 'live' || !presence ? (
        <p className="font-mono text-xs text-muted">{link === 'connecting' ? 'LINKING TO EDGE ROOM…' : 'EDGE ROOM OFFLINE — retrying on focus.'}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
          <div>
            <div className="text-muted uppercase tracking-wider mb-1.5">BY COUNTRY</div>
            <ul className="space-y-1">
              {presence.byCountry.slice(0, 6).map((c) => (
                <li key={c.country} className="flex items-center justify-between bg-panel border border-edge px-2 py-1">
                  <span className="text-ink">{c.country}</span>
                  <span className="text-accent-soft tabular-nums font-semibold">{c.count}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 text-muted">
              POPS: <span className="text-ink">{presence.colos.join(' · ') || '—'}</span>
            </div>
          </div>
          <div>
            <div className="text-muted uppercase tracking-wider mb-1.5">RECENT LINKS</div>
            <ul className="space-y-1">
              {pings.length === 0 && <li className="text-muted">Awaiting next session…</li>}
              {pings.map((p) => (
                <li key={`${p.at}-${p.colo}`} className="flex items-center justify-between px-2 py-1 border border-edge">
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

function SpotlightsPanel() {
  const { t } = useDirection();
  const [members, setMembers] = useState<PublicMember[] | null>(null);

  useEffect(() => {
    fetch('/api/members')
      .then(async (r) => (r.ok ? ((await r.json()) as { members: PublicMember[] }) : { members: [] }))
      .then((d) => setMembers(d.members))
      .catch(() => setMembers([]));
  }, []);

  return (
    <Panel className="p-4 flex-1 flex flex-col justify-between">
      <ReticleCorner position="top-left" label="SPOTLIGHTS // VERIFIED" />
      <div>
        <div className="flex items-center justify-between border-b border-edge pb-2.5 mb-4">
          <div className="flex items-center gap-2">
            <PixelSprite name="hex-coin" size={16} />
            <span className="type-label text-ink">{t('network.spotlights')}</span>
          </div>
          <span className="font-mono text-[11px] text-muted">D1 // KV-CACHED</span>
        </div>

        {members === null ? (
          <p className="font-mono text-xs text-muted animate-pulse">QUERYING MEMBER LEDGER…</p>
        ) : members.length === 0 ? (
          <p className="font-sans text-sm text-muted leading-relaxed" data-testid="spotlights-empty">
            {t('network.no_members')}
          </p>
        ) : (
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.handle} className="p-3 bg-panel border border-edge hover:border-accent transition-all duration-150 font-mono">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-accent-soft font-bold">@{m.handle}</span>
                    <span className="text-muted">|</span>
                    <span className="text-ink font-semibold">{m.displayName}</span>
                  </div>
                  <span className="px-1.5 py-0.5 bg-ground border border-edge text-[10px] text-muted">{m.location}</span>
                </div>
                <div className="text-sm text-ink font-sans mb-1 font-medium">{m.discipline}</div>
                <div className="flex items-center justify-between text-[11px] text-muted pt-2 border-t border-edge">
                  <span className="truncate">
                    PROJECT: <span className="text-ink">{m.project}</span>
                  </span>
                  {m.projectUrl && (
                    <a href={m.projectUrl} target="_blank" rel="noreferrer" className="text-accent-soft ms-2 shrink-0 flex items-center gap-1 hover:underline">
                      REPO <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-edge flex items-center justify-between text-[11px] font-mono text-muted">
        <span className="flex items-center gap-1.5">
          <Server className="w-3 h-3 text-accent" />
          <span>REGIONAL BRIDGE: TORONTO ↔ BAGHDAD ↔ BOSTON</span>
        </span>
      </div>
    </Panel>
  );
}
