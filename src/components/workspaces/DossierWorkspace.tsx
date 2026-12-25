'use client';

import React, { useState } from 'react';
import { useDirection } from '@/context/DirectionContext';
import { DOSSIER_CASE_STUDIES, RESEARCH_ROADMAP } from '@/data/content';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import {
  GraduationCap,
  FileCheck2,
  ChevronRight,
  BookOpen,
  Microscope,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';

export function DossierWorkspace() {
  const { t, language } = useDirection();
  const [activeTab, setActiveTab] = useState<'case_studies' | 'roadmap'>('case_studies');

  return (
    <div className="w-full h-full flex flex-col space-y-4 p-3 md:p-4 overflow-y-auto">
      {/* Dossier Header & Admissions Target Notice */}
      <Panel className="w-full p-4 select-none">
        <ReticleCorner position="top-left" label="BLUEPRINTS.01 // DESIGN" />
        <ReticleCorner position="top-right" label="STATUS: DESIGN PHASE" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <Badge className="mb-3">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{t('dossier.target')}</span>
            </Badge>

            <h2 className="type-title text-ink">
              {t('dossier.title')}
            </h2>

            <p className="mt-1 text-sm font-sans text-muted max-w-2xl leading-relaxed">
              {t('dossier.subtitle')}
            </p>
          </div>

          {/* Quick Institutional Badges */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <div className="px-2.5 py-1.5 bg-panel border border-edge text-ink">
              <span className="text-muted">FOCUS: </span>
              <span className="text-accent-soft">DISTRIBUTED SYSTEMS & KERNEL I/O</span>
            </div>
            <div className="px-2.5 py-1.5 bg-panel border border-edge text-ink">
              <span className="text-muted">NEXT MILESTONE: </span>
              <span className="text-ink">5G NETWORK SLICING TESTBED</span>
            </div>
          </div>
        </div>

        {/* Tab Toggle */}
        <div className="mt-4 pt-3 border-t border-edge flex flex-wrap items-center gap-3">
          <Button
            variant={activeTab === 'case_studies' ? 'selected' : 'secondary'}
            aria-pressed={activeTab === 'case_studies'}
            onClick={() => setActiveTab('case_studies')}
          >
            <span className="flex items-center gap-1.5">
              <Microscope className="w-4 h-4 shrink-0" />
              <span>{t('dossier.case_studies')}</span>
            </span>
          </Button>

          <Button
            variant={activeTab === 'roadmap' ? 'selected' : 'secondary'}
            aria-pressed={activeTab === 'roadmap'}
            onClick={() => setActiveTab('roadmap')}
          >
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{t('dossier.publications')}</span>
            </span>
          </Button>
        </div>
      </Panel>

      {/* View 1: Case Study Blueprints */}
      {activeTab === 'case_studies' && (
        <section className="space-y-4">
          {DOSSIER_CASE_STUDIES.map((study) => (
            <div
              key={study.id}
              className="relative bg-ground border border-edge overflow-hidden select-text"
            >
              <ReticleCorner position="top-left" label={study.index} />

              {/* Case Study Header */}
              <div className="bg-panel border-b border-edge p-4 flex flex-col md:flex-row md:items-center justify-between gap-2 font-mono select-none">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-muted mb-1">
                    <span className="px-1.5 py-0.5 bg-spark text-ground font-bold">
                      {study.index}
                    </span>
                    <span>AREA: {study.targetCommittee}</span>
                  </div>
                  <h3 className="type-label text-ink">
                    {language === 'ar' ? study.titleAr : study.title}
                  </h3>
                </div>

                <div className="text-end font-mono text-[11px] text-muted shrink-0">
                  <div className="text-accent-soft font-semibold">ARCHITECTURE STUDY</div>
                  <div>{study.leadResearchArea}</div>
                </div>
              </div>

              {/* Problem vs Solution Split */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x md:divide-edge border-b border-edge">
                {/* Problem Statement */}
                <div className="p-4 bg-ground hover:bg-panel-low transition-colors duration-150">
                  <div className="text-[11px] font-mono text-muted uppercase tracking-wider mb-1 flex items-center gap-1.5 select-none">
                    <span className="w-1.5 h-1.5 bg-danger" />
                    <span>PROBLEM STATEMENT</span>
                  </div>
                  <p className="text-sm font-sans text-ink leading-relaxed">
                    {language === 'ar' ? study.problemStatementAr : study.problemStatement}
                  </p>
                </div>

                {/* System Architecture Solution */}
                <div className="p-4 bg-panel-low hover:bg-panel-low transition-colors duration-150">
                  <div className="text-[11px] font-mono text-muted uppercase tracking-wider mb-1 flex items-center gap-1.5 select-none">
                    <span className="w-1.5 h-1.5 bg-accent" />
                    <span>PROPOSED ARCHITECTURE</span>
                  </div>
                  <p className="text-sm font-sans text-ink leading-relaxed">
                    {language === 'ar' ? study.systemSolutionAr : study.systemSolution}
                  </p>
                </div>
              </div>

              {/* Empirical Benchmark Matrix */}
              <div className="p-4 bg-ground select-none">
                <div className="text-[11px] font-mono text-muted uppercase tracking-wider mb-3">
                  {t('dossier.benchmarks')}{' // MODELED, NOT YET MEASURED'}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {study.benchmarks.map((bm, bIdx) => (
                    <div
                      key={bIdx}
                      className="p-3 bg-panel border border-edge hover:border-accent hover:bg-panel transition-all duration-150 cursor-pointer flex flex-col justify-between group shadow-none hover:shadow-pixel"
                    >
                      <div className="text-[11px] font-mono text-muted mb-2 truncate">
                        {language === 'ar' ? bm.metricAr : bm.metric}
                      </div>

                      <div className="flex items-baseline justify-between mb-1">
                        <span className="text-[11px] font-mono text-muted line-through">
                          {bm.baseline}
                        </span>
                        <span className="text-sm font-mono font-bold text-spark">
                          {bm.petabyteResult}
                        </span>
                      </div>

                      <div className="pt-1.5 border-t border-edge flex items-center justify-between text-[11px] font-mono text-accent-soft font-semibold">
                        <span>TARGET Δ</span>
                        <span>{bm.delta}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* View 2: Research Roadmap — real, in-flight work only */}
      {activeTab === 'roadmap' && (
        <Panel className="p-4 select-text" data-testid="research-roadmap">
          <div className="text-xs font-mono text-muted mb-4 flex items-center justify-between border-b border-edge pb-2 select-none">
            <span className="type-label text-ink">{t('dossier.publications')}</span>
            <span>MEASURED RESULTS REPLACE DESIGN STUDIES ON COMPLETION</span>
          </div>

          <div className="space-y-4">
            {RESEARCH_ROADMAP.map((item) => (
              <div key={item.id} className="p-4 bg-panel border border-edge hover:border-accent transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted mb-1 select-none">
                  <span className="text-ink font-semibold">{item.kind}</span>
                  <span className="px-2 py-0.5 bg-ground border border-accent text-accent-soft font-semibold">
                    {item.status.replace('_', ' ')}
                  </span>
                </div>

                <h4 className="type-label text-ink mb-1.5">
                  {language === 'ar' ? item.titleAr : item.title}
                </h4>
                <p className="text-sm font-sans text-muted mb-3 leading-relaxed">
                  {language === 'ar' ? item.summaryAr : item.summary}
                </p>

                <ul className="space-y-1 text-sm font-sans text-ink mb-3">
                  {(language === 'ar' ? item.deliverablesAr : item.deliverables).map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <ChevronRight className="w-3 h-3 mt-0.5 text-accent shrink-0 rtl:rotate-180" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between gap-2 text-[11px] font-mono pt-2 border-t border-edge select-none">
                  <span className="text-muted">
                    RESULTS: <span className="text-ink">{item.resultsStatus}</span>
                  </span>
                  <span className="flex items-center gap-1 text-muted">
                    <FileCheck2 className="w-3 h-3 text-accent" />
                    <span>BENCHMARKS PUBLISH HERE WHEN MEASURED</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
