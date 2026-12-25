'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import type { WorkspaceId } from '@/types';
import { Terminal, Database, FileText, Handshake, type LucideIcon } from 'lucide-react';

export const TABS: ReadonlyArray<{ id: WorkspaceId; icon: LucideIcon }> = [
  { id: 'cmd', icon: Terminal },
  { id: 'vault', icon: Database },
  { id: 'dossier', icon: FileText },
  { id: 'network', icon: Handshake },
];

export function CommandRail() {
  const { activeWorkspace, setActiveWorkspace } = useWorkspace();
  const { copy } = useDirection();
  const { link, presence } = useLiveTelemetry();
  const live = link === 'live' && presence;

  return (
    <aside className="w-[4.5rem] md:w-60 h-full bg-panel border-e-2 border-edge flex flex-col justify-between overflow-y-auto select-none z-20 shrink-0">
      <nav className="p-1 md:p-2 space-y-1">
        {TABS.map(({ id, icon: Icon }) => {
          const isActive = activeWorkspace === id;
          const { code, label, short } = copy.nav[id];

          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveWorkspace(id)}
              className={`w-full min-h-14 flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 px-0.5 md:px-2.5 py-2 border-2 transition-colors duration-100 ${
                isActive
                  ? 'bg-accent text-ground border-ground shadow-pixel'
                  : 'text-ink border-transparent hover:bg-panel-high hover:border-edge'
              }`}
              aria-label={`${code}: ${label}`}
              data-testid={`nav-${id}`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={`w-5 h-5 md:w-4 md:h-4 ${isActive ? 'text-ground' : 'text-accent-soft'}`} />
              <span className="md:hidden text-xs leading-4 font-medium">{short}</span>
              <span className="hidden md:flex flex-col items-start text-start">
                <span dir="ltr" className={`font-mono text-[11px] leading-4 ${isActive ? 'text-ground' : 'text-muted'}`}>
                  {code}
                </span>
                <span className="type-label">{label}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <p
        className="flex flex-wrap items-center justify-center gap-x-2 border-t-2 border-edge px-1 py-3 text-xs text-muted md:justify-start md:px-4 md:text-sm"
        data-testid="presence-status"
      >
        <span className={`size-2 ${live ? 'bg-success' : 'bg-muted'}`} aria-hidden="true" />
        <span className="font-semibold tabular-nums text-ink md:order-last md:ms-auto">{live ? presence.total : '—'}</span>
        <span className="basis-full text-center md:basis-auto">{copy.shell.online}</span>
      </p>
    </aside>
  );
}
