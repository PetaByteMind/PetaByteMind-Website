'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useClock } from '@/context/ClockContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import { useDirection } from '@/context/DirectionContext';
import { Search, CheckCircle2, XCircle, Loader2, Radio, Terminal, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function TelemetryBar() {
  const { activeWorkspace, toggleCommandPalette } = useWorkspace();
  const { timecode: smpteTimecode } = useClock();
  const { t, language } = useDirection();
  const { build, presence, link, telemetry } = useLiveTelemetry();

  const ci = build?.ci;
  const buildState = !ci ? 'UNKNOWN' : ci.status !== 'completed' ? 'RUNNING' : ci.conclusion === 'success' ? 'PASSING' : 'FAILING';
  const BuildIcon = buildState === 'FAILING' ? XCircle : buildState === 'RUNNING' ? Loader2 : CheckCircle2;

  const workspacePaths: Record<string, string> = {
    cmd: '~/petabytemind/cmd-center',
    vault: '~/petabytemind/vault/artifacts',
    dossier: '~/petabytemind/dossier/curriculum-vitae',
    network: '~/petabytemind/network/nodes',
  };

  return (
    <header className="w-full h-12 bg-panel border-b-2 border-edge px-3 flex items-center justify-between text-xs font-mono select-none z-30">
      {/* Start: Path & Active Workspace Indicator */}
      <div className="flex items-center gap-3">
        {/* Terminal path prompt */}
        <div className="flex items-center gap-1.5 text-muted">
          <Terminal className="w-3.5 h-3.5 text-accent" />
          <span className="text-ink font-semibold tracking-wide hidden sm:inline">
            {workspacePaths[activeWorkspace]}
          </span>
          <span className="text-ink font-semibold sm:hidden">
            ~/{activeWorkspace}
          </span>
        </div>

        {/* Separator */}
        <span className="text-muted hidden md:inline">|</span>

        {/* Live Build Status */}
        <a
          href={ci?.url ?? build?.commitUrl ?? 'https://github.com/M11F20/PetaByteMind'}
          target="_blank"
          rel="noreferrer"
          title={build ? `${build.shortSha} — ${build.message}` : undefined}
          className="hidden lg:flex items-center gap-1.5 text-xs text-muted hover:text-ink"
          data-testid="build-status"
        >
          <BuildIcon className={`w-3 h-3 ${buildState === 'FAILING' ? 'text-danger' : buildState === 'PASSING' ? 'text-success' : 'text-accent-soft'} ${buildState === 'RUNNING' ? 'animate-spin' : ''}`} />
          <span>
            {t('telemetry.build')}: {buildState}{' // '}{build?.shortSha ?? '-------'}
          </span>
        </a>
      </div>

      {/* Center: Live Community & Module Telemetry */}
      <div className="hidden xl:flex items-center gap-5 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-accent" />
          <span>
            {t('telemetry.edge')}: <span className="text-ink">{telemetry?.edge.colo ?? '---'}</span>
          </span>
        </div>

        <span className="text-muted">|</span>

        <div className="flex items-center gap-1.5">
          <Radio className={`w-3 h-3 ${link === 'live' ? 'text-accent' : 'text-muted'}`} />
          <span>
            {t('telemetry.live')}: <span className="text-ink">{link === 'live' && presence ? presence.total : '—'}</span> {t('telemetry.online')}
          </span>
        </div>
      </div>

      {/* End: Search / Cmd+K Trigger & Timecode */}
      <div className="flex items-center gap-3">
        {/* Live SMPTE Indicator */}
        <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 bg-ground border border-edge text-[11px] text-muted">
          <span className="w-1.5 h-1.5 bg-danger animate-pulse" />
          <span className="text-ink tabular-nums">{smpteTimecode}</span>
        </div>

        {/* Command Palette Trigger Button */}
        <Button
          onClick={toggleCommandPalette}
          className="!py-1"
          title="Open Command Palette (Cmd+K / Ctrl+K)"
        >
          <Search className="w-3 h-3 text-accent" />
          <span className="hidden sm:inline">
            {language === 'ar' ? 'البحث' : 'DISPATCH'}
          </span>
          <kbd className="px-1.5 bg-panel font-mono text-xs text-ink font-semibold">
            ⌘K
          </kbd>
        </Button>
      </div>
    </header>
  );
}
