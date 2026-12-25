'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import type { WorkspaceId } from '@/types';
import { Terminal, Database, FileText, Handshake, Languages, Activity, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { Wordmark } from '@/components/ui/Wordmark';

export const TABS: ReadonlyArray<{ id: WorkspaceId; icon: LucideIcon }> = [
  { id: 'cmd', icon: Terminal },
  { id: 'vault', icon: Database },
  { id: 'dossier', icon: FileText },
  { id: 'network', icon: Handshake },
];

export function CommandRail() {
  const { activeWorkspace, setActiveWorkspace } = useWorkspace();
  const { language, toggleLanguage, copy } = useDirection();
  const { telemetry } = useLiveTelemetry();

  return (
    <aside className="w-[4.5rem] md:w-60 h-full bg-panel border-e-2 border-edge flex flex-col justify-between overflow-y-auto select-none z-20 shrink-0">
      <div>
        <div className="h-12 bg-ground border-b-2 border-edge flex items-center justify-center md:justify-start gap-2 px-3">
          <HomeLink lang={language} className="flex min-h-11 items-center gap-2">
            <Emblem size={36} />
            <Wordmark className="hidden md:inline text-[12px]" />
          </HomeLink>
        </div>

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
      </div>

      <div className="p-1 md:p-2 border-t-2 border-edge space-y-2">
        <Button
          onClick={toggleLanguage}
          className="w-full justify-center md:justify-between !px-1 md:!px-2"
          aria-label={copy.shell.switchLanguage}
          lang={language === 'en' ? 'ar' : 'en'}
          data-testid="lang-toggle"
        >
          <Languages className="hidden md:block w-4 h-4 text-accent" />
          {/* The label is in the other language, so it names its font: the English page's label font has no Arabic. */}
          <span className={language === 'en' ? 'font-[family-name:var(--font-changa)] text-[18px] font-bold' : ''}>
            {language === 'en' ? 'عربي' : <><span className="md:hidden">EN</span><span className="hidden md:inline">English</span></>}
          </span>
        </Button>

        <div className="hidden md:flex items-center justify-between px-2 text-[11px] font-mono text-muted">
          <span className="flex items-center gap-1.5">
            <Activity className="w-2.5 h-2.5 text-accent" />
            <span>RTT</span>
          </span>
          <span>v{process.env.NEXT_PUBLIC_APP_VERSION}</span>
          <span className="text-ink tabular-nums">
            {telemetry?.edge.rttMs != null ? `${telemetry.edge.rttMs}ms @ ${telemetry.edge.colo}` : '—'}
          </span>
        </div>
      </div>
    </aside>
  );
}
