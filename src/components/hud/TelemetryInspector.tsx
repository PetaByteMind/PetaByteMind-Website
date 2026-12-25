'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import { PROJECTS, SKILLS } from '@/data/about';
import { formatVital, vitalIsGood } from '@/lib/format';
import { ReticleCorner } from './ReticleCorner';
import { ArrowRight } from 'lucide-react';
import { Panel } from '@/components/ui/Panel';
import { TagList } from '@/components/ui/Tag';

export function TelemetryInspector({ headingRef }: { headingRef?: React.Ref<HTMLDivElement> }) {
  const { activeSkill, setActiveSkill, openProject } = useWorkspace();
  const { copy, language } = useDirection();
  const { telemetry } = useLiveTelemetry();
  const vital = (m: string) => telemetry?.vitals.find((v) => v.metric === m);
  const t = copy.inspector;

  const skill = SKILLS.find((s) => s.id === activeSkill)!;
  const linked = SKILLS.filter((s) => skill.linkedTo.includes(s.id));
  const projects = PROJECTS.filter((p) => skill.projects.includes(p.id));

  return (
    <Panel className="flex h-full flex-col gap-4 p-4" data-testid="skill-inspector" data-reveal="inspector">
      <ReticleCorner position="top-left" />
      <ReticleCorner position="bottom-right" />

      <div aria-live="polite" className="flex flex-col gap-4">
        <div ref={headingRef} className="scroll-m-4">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-edge pb-3">
            <h2 className="type-label text-ink">{t.title}</h2>
            <span className="bg-spark px-1.5 py-0.5 font-mono text-xs font-bold text-ground">{skill.index}</span>
          </div>
          <h3 dir="ltr" className="type-label text-start text-spark rtl:text-end">
            {skill.code}
          </h3>
          <p className="font-medium text-ink">{skill.title[language]}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink">{skill.summary[language]}</p>
        </div>

        <Section title={t.tools}>
          <TagList items={skill.tools} lang={language} />
        </Section>

        <Section title={t.linked}>
          <div className="flex flex-wrap gap-2">
            {linked.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSkill(s.id)}
                className="min-h-11 border-2 border-edge bg-ground px-3 font-mono text-xs text-accent-soft hover:border-accent-soft hover:text-ink"
              >
                {s.code}
              </button>
            ))}
          </div>
        </Section>

        <Section title={t.usedIn}>
          <div className="space-y-2">
            {projects.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => openProject(p.id)}
                className="flex min-h-11 w-full items-center justify-between gap-2 border-2 border-edge bg-ground px-3 py-2 text-start text-sm text-ink hover:border-accent-soft hover:bg-panel-high"
              >
                {p.title[language]}
                <ArrowRight className="w-4 h-4 text-action rtl:rotate-180" />
              </button>
            ))}
          </div>
        </Section>
      </div>

      {/* Measured, never hardcoded: this visitor's connection, and real visitors' page speed */}
      <div className="mt-auto space-y-3 border border-edge bg-panel-low p-3" data-testid="live-telemetry">
        <Section title={t.live}>
          <div className="grid grid-cols-3 gap-1.5">
            <LiveCell label="POP" value={telemetry?.edge.colo ?? '—'} />
            <LiveCell label="RTT" value={telemetry?.edge.rttMs != null ? `${telemetry.edge.rttMs}ms` : '—'} />
            <LiveCell label="PROTO" value={telemetry?.edge.httpProtocol?.replace('HTTP/', 'H') ?? '—'} />
          </div>
        </Section>
        <Section title={t.vitals}>
          <div className="grid grid-cols-3 gap-1.5">
            {(['LCP', 'INP', 'CLS'] as const).map((m) => (
              <LiveCell key={m} label={m} value={formatVital(vital(m))} good={vitalIsGood(vital(m))} />
            ))}
          </div>
        </Section>
      </div>
    </Panel>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-1.5 text-xs font-medium text-muted">{title}</h4>
      {children}
    </div>
  );
}

function LiveCell({ label, value, good = null }: { label: string; value: string; good?: boolean | null }) {
  const tone = good === null ? 'text-ink' : good ? 'text-success' : 'text-spark';
  return (
    <div className="border border-edge bg-ground px-1.5 py-1 font-mono text-[11px]">
      <div className="text-[10px] text-muted">{label}</div>
      <div className={`tabular-nums font-semibold ${tone}`}>{value}</div>
    </div>
  );
}
