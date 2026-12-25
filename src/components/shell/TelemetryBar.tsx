'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import { useDirection } from '@/context/DirectionContext';
import type { WorkspaceId } from '@/types';
import { Search, CheckCircle2, XCircle, Loader2, Radio, Terminal, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RewindButton } from './RewindToHub';

const PATHS: Record<WorkspaceId, string> = {
  cmd: 'overview',
  vault: 'projects',
  dossier: 'cv',
  network: 'collab',
};

export function TelemetryBar() {
  const { activeWorkspace, toggleCommandPalette } = useWorkspace();
  const { copy } = useDirection();
  const { build, presence, link, telemetry } = useLiveTelemetry();
  const t = copy.shell;

  const ci = build?.ci;
  const buildState = !ci ? 'UNKNOWN' : ci.status !== 'completed' ? 'RUNNING' : ci.conclusion === 'success' ? 'PASSING' : 'FAILING';
  const BuildIcon = buildState === 'FAILING' ? XCircle : buildState === 'RUNNING' ? Loader2 : CheckCircle2;

  return (
    <header className="w-full h-12 bg-panel border-b-2 border-edge px-3 flex items-center justify-between rtl:flex-row-reverse gap-3 text-xs font-mono select-none z-30 shrink-0">
      <div className="flex items-center rtl:flex-row-reverse gap-3 min-w-0">
        <RewindButton />
        <div className="flex items-center gap-1.5 text-ink font-semibold min-w-0">
          <Terminal className="w-3.5 h-3.5 text-accent" />
          <span className="truncate">
            <span className="hidden sm:inline">~/mohammed-falah/about</span>
            <span className="sm:hidden">~</span>/{PATHS[activeWorkspace]}
          </span>
        </div>

        <span className="text-muted hidden lg:inline">|</span>

        <a
          href={ci?.url ?? build?.commitUrl ?? 'https://github.com/PetaByteMind'}
          target="_blank"
          rel="noreferrer"
          title={build ? `${build.shortSha} — ${build.message}` : undefined}
          className="hidden lg:flex items-center gap-1.5 text-muted hover:text-ink"
          data-testid="build-status"
        >
          <BuildIcon className={`w-3 h-3 ${buildState === 'FAILING' ? 'text-danger' : buildState === 'PASSING' ? 'text-success' : 'text-accent-soft'} ${buildState === 'RUNNING' ? 'animate-spin' : ''}`} />
          <span>
            {t.build}: {buildState}{' // '}{build?.shortSha ?? '-------'}
          </span>
        </a>
      </div>

      <div className="hidden xl:flex items-center gap-5 text-muted">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-accent" />
          <span>
            {t.edge}: <span className="text-ink">{telemetry?.edge.colo ?? '---'}</span>
          </span>
        </div>
        <span>|</span>
        <div className="flex items-center gap-1.5">
          <Radio className={`w-3 h-3 ${link === 'live' ? 'text-accent' : 'text-muted'}`} />
          <span>
            {t.live}: <span className="text-ink">{link === 'live' && presence ? presence.total : '—'}</span> {t.online}
          </span>
        </div>
      </div>

      <Button onClick={toggleCommandPalette} className="shrink-0 !min-h-10 !py-1" title={t.openPalette} aria-label={t.openPalette} data-testid="open-palette">
        <Search className="w-4 h-4 text-accent" />
        <span className="hidden sm:inline">{t.commands}</span>
        <kbd className="hidden px-1.5 bg-panel font-mono text-xs text-ink font-semibold sm:inline">⌘K</kbd>
      </Button>
    </header>
  );
}
