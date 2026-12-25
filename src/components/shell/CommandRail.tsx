'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import type { WorkspaceId } from '@/types';
import { Terminal, Database, FileText, Globe, Languages, Activity } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { Wordmark } from '@/components/ui/Wordmark';

export function CommandRail() {
  const { activeWorkspace, setActiveWorkspace } = useWorkspace();
  const { language, toggleLanguage, t } = useDirection();
  const { telemetry } = useLiveTelemetry();

  const navItems: Array<{
    id: WorkspaceId;
    index: string;
    labelKey: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'cmd',
      index: '01',
      labelKey: 'nav.cmd',
      icon: <Terminal className="w-4 h-4" />,
    },
    {
      id: 'vault',
      index: '02',
      labelKey: 'nav.vault',
      icon: <Database className="w-4 h-4" />,
    },
    {
      id: 'dossier',
      index: '03',
      labelKey: 'nav.dossier',
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: 'network',
      index: '04',
      labelKey: 'nav.network',
      icon: <Globe className="w-4 h-4" />,
    },
  ];

  return (
    <aside
      className="w-16 md:w-60 h-full bg-panel border-e-2 border-edge flex flex-col justify-between select-none z-20 shrink-0"
    >
      {/* Top Brand Monogram */}
      <div>
        <div className="h-12 bg-ground border-b-2 border-edge flex items-center justify-center md:justify-start gap-2 px-3">
          <HomeLink lang={language} className="flex items-center gap-2">
            <Emblem size={36} />
            <Wordmark className="hidden md:inline text-[12px]" />
          </HomeLink>
        </div>

        {/* Workspace Navigation Item List */}
        <nav className="p-2 space-y-1">
          {navItems.map((item) => {
            const isActive = activeWorkspace === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveWorkspace(item.id)}
                className={`type-label w-full flex items-center justify-center md:justify-start gap-3 px-2.5 py-2.5 border-2 transition-colors duration-100 relative ${
                  isActive
                    ? 'bg-accent text-ground border-ground shadow-pixel'
                    : 'text-ink border-transparent hover:bg-panel-high hover:border-edge'
                }`}
                title={t(item.labelKey)}
                data-testid={`nav-${item.id}`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className={isActive ? 'text-ground' : 'text-accent-soft'}>
                  {item.icon}
                </span>

                <div className="hidden md:flex flex-col items-start text-start">
                  <span className={`font-mono text-[11px] leading-3 ${isActive ? 'text-ground' : 'text-muted'}`}>
                    SYS.{item.index}
                  </span>
                  <span dir="ltr">
                    {t(item.labelKey)}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls: Language Toggle & Telemetry */}
      <div className="p-2 border-t-2 border-edge space-y-2">
        {/* Language Switch Button */}
        <Button
          onClick={toggleLanguage}
          className="w-full flex-col md:flex-row justify-between !gap-1 !px-2"
          title="Toggle LTR / RTL Language (English / Arabic)"
          data-testid="lang-toggle"
        >
          <div className="flex items-center gap-2">
            <Languages className="w-3.5 h-3.5 text-accent" />
            <span dir="ltr" className="hidden md:inline">
              {language === 'en' ? 'EN // عربي' : 'عربي // EN'}
            </span>
          </div>
          <span className="text-spark">
            {language.toUpperCase()}
          </span>
        </Button>

        {/* Ping / RTT indicator */}
        <div className="hidden md:flex items-center justify-between px-2 text-[11px] font-mono text-muted">
          <span className="flex items-center gap-1.5">
            <Activity className="w-2.5 h-2.5 text-accent animate-pulse" />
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
