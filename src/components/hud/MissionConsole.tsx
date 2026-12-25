'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { Badge } from '@/components/ui/Badge';
import { NameLink } from '@/components/portal/NameLink';
import { Panel } from '@/components/ui/Panel';
import { ReticleCorner } from './ReticleCorner';

/** Who Mohammed is, the mission, and one button to each of the other tabs. */
export function MissionConsole() {
  const { setActiveWorkspace } = useWorkspace();
  const { copy, language } = useDirection();
  const t = copy.overview;

  return (
    <Panel data-testid="mission-console" data-reveal="mission">
      <ReticleCorner position="top-left" />
      <ReticleCorner position="top-right" />

      <div className="flex items-center gap-6 p-4 pt-6 md:p-6">
        <div className="flex-1 min-w-0">
          <Badge tone="spark">
            <GraduationCap className="w-4 h-4" />
            {t.badge}
          </Badge>
          <h1 className="type-hero mt-4 text-ink">
            <NameLink lang={language}>{t.name}</NameLink>
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-ink">{t.intro}</p>
        </div>
        {/* Drawn at 416x384; half size keeps its pixels whole. */}
        <Image
          src="/brand/portrait.png"
          width={208}
          height={192}
          alt={t.portraitAlt}
          unoptimized
          loading="eager"
          className="hidden shrink-0 border-2 border-edge bg-panel lg:block [image-rendering:pixelated]"
        />
      </div>

      <div className="border-t-2 border-edge bg-panel-low p-4 md:px-6">
        <p className="leading-relaxed">
          <span className="type-label me-2 text-spark">{t.missionLabel}</span>
          {t.mission}
        </p>
        <nav aria-label={t.jumpLabel} className="mt-4 grid gap-3 md:grid-cols-3">
          {(['vault', 'dossier', 'network'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveWorkspace(id)}
              data-testid={`jump-${id}`}
              className="flex min-h-16 items-center justify-between gap-3 border-2 border-edge bg-ground px-4 py-2 text-start transition-colors duration-100 hover:border-accent-soft hover:bg-panel-high"
            >
              <span className="min-w-0">
                <span dir="ltr" className="block text-start font-mono text-xs leading-5 text-muted rtl:text-end">
                  {copy.nav[id].code}
                </span>
                <span className="type-label block text-ink">{t.jumps[id]}</span>
              </span>
              <ArrowRight className="w-5 h-5 text-action rtl:rotate-180" />
            </button>
          ))}
        </nav>
      </div>
    </Panel>
  );
}
