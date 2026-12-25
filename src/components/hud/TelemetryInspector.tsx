'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { SYSTEM_PILLARS } from '@/data/content';
import { useLiveTelemetry } from '@/context/LiveTelemetryContext';
import { formatVital, vitalIsGood } from '@/lib/format';
import { ReticleCorner } from './ReticleCorner';
import { Activity, Cpu, ArrowUpRight, Terminal } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function TelemetryInspector() {
  const { activePillarNode, setActiveWorkspace } = useWorkspace();
  const { t, language } = useDirection();
  const { telemetry } = useLiveTelemetry();
  const vital = (m: string) => telemetry?.vitals.find((v) => v.metric === m);

  const node = SYSTEM_PILLARS.find((p) => p.id === activePillarNode) || SYSTEM_PILLARS[0];

  return (
    <div className="relative w-full h-full bg-ground border-2 border-edge p-4 flex flex-col justify-between overflow-y-auto select-none">
      <ReticleCorner position="top-left" label="INSP.01 // METRICS" />
      <ReticleCorner position="top-right" label={telemetry ? `EDGE: ${telemetry.edge.colo}` : 'EDGE: ---'} />
      <ReticleCorner position="bottom-left" label="CHANNEL: RX-02" />
      <ReticleCorner position="bottom-right" label={`REV: ${process.env.NEXT_PUBLIC_APP_VERSION}`} />

      {/* Panel Header */}
      <div>
        <div className="flex items-center justify-between border-b border-edge pb-2 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-accent animate-pulse" />
            <span className="type-label text-ink">
              {t('inspector.title')}
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-ground px-1.5 py-0.5 bg-spark shrink-0">
            {node.index}{' // ACTIVE'}
          </span>
        </div>

        {/* Node Heading */}
        <div className="space-y-1 mb-4">
          <div className="text-[11px] font-mono text-muted uppercase tracking-wider">
            {node.complexityScore}
          </div>
          <h3 className="type-label text-spark">
            {language === 'ar' ? node.labelAr : node.label}
          </h3>
          <p className="text-sm font-sans text-muted leading-relaxed">
            {language === 'ar' ? node.descriptionAr : node.description}
          </p>
        </div>

        {/* Structured Spec Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4 font-mono text-[11px]">
          {/* Latency Benchmark */}
          <div className="bg-panel border border-edge hover:border-accent transition-colors duration-150 p-2">
            <div className="text-muted text-[10px] mb-0.5 uppercase tracking-wider">
              {t('inspector.latency')}
            </div>
            <div className="text-accent-soft font-semibold tabular-nums text-xs">
              {node.latencyBenchmark}
            </div>
          </div>

          {/* Intended Target Audience */}
          <div className="bg-panel border border-edge hover:border-accent transition-colors duration-150 p-2">
            <div className="text-muted text-[10px] mb-0.5 uppercase tracking-wider">
              {t('inspector.audience')}
            </div>
            <div className="text-ink truncate text-[11px]">
              {node.targetAudience}
            </div>
          </div>
        </div>

        {/* Runtime Stack Badges */}
        <div className="mb-4">
          <div className="text-[10px] font-mono text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Cpu className="w-3 h-3 text-accent" />
            <span>{t('inspector.stack')}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {node.primaryStack.map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 bg-panel border border-edge text-ink font-mono text-[11px]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Live edge + real-user telemetry: every value here is measured, none hardcoded */}
      <div className="mb-3 border border-edge bg-panel-low p-2 font-mono text-[11px]" data-testid="live-telemetry">
        <div className="text-[10px] text-muted uppercase tracking-wider mb-1.5">{t('inspector.live')}</div>
        <div className="grid grid-cols-3 gap-1.5 mb-2">
          <LiveCell label="POP" value={telemetry?.edge.colo ?? '—'} />
          <LiveCell label="RTT" value={telemetry?.edge.rttMs != null ? `${telemetry.edge.rttMs}ms` : '—'} />
          <LiveCell label="PROTO" value={telemetry?.edge.httpProtocol?.replace('HTTP/', 'H') ?? '—'} />
        </div>
        <div className="text-[10px] text-muted uppercase tracking-wider mb-1.5">{t('inspector.rum')}</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(['LCP', 'INP', 'CLS'] as const).map((m) => (
            <LiveCell key={m} label={m} value={formatVital(vital(m))} good={vitalIsGood(vital(m))} />
          ))}
        </div>
      </div>

      {/* Artifact Link & Action Jump */}
      <div className="border-t border-edge pt-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono text-muted">
          <span>{t('inspector.artifact')}:</span>
          <span className="text-accent-soft hover:underline cursor-pointer">
            {node.artifactSlug}
          </span>
        </div>

        <Button
          onClick={() => setActiveWorkspace('vault')}
          className="w-full justify-between text-start"
        >
          <span className="flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-accent" />
            <span>INSPECT IN THE VAULT</span>
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
        </Button>
      </div>
    </div>
  );
}

function LiveCell({ label, value, good = null }: { label: string; value: string; good?: boolean | null }) {
  const tone = good === null ? 'text-ink' : good ? 'text-success' : 'text-spark';
  return (
    <div className="bg-ground border border-edge px-1.5 py-1">
      <div className="text-[10px] text-muted">{label}</div>
      <div className={`tabular-nums font-semibold ${tone}`} data-telemetry>
        {value}
      </div>
    </div>
  );
}
