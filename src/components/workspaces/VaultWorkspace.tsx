'use client';

import React, { useState } from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { VAULT_SNIPPETS } from '@/data/content';
import { ComplexityLevel } from '@/types';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import {
  Sliders,
  Copy,
  Check,
  FileCode,
  Layers,
  Terminal,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { PixelSprite } from '@/components/ui/PixelSprite';

export function VaultWorkspace() {
  const { complexityFilter, setComplexityFilter } = useWorkspace();
  const { t, language } = useDirection();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSchematicStage, setActiveSchematicStage] = useState<number>(1);

  const filterButtons: Array<{ id: ComplexityLevel; labelKey: string }> = [
    { id: 'all', labelKey: 'vault.filter_all' },
    { id: 'vibe_primer', labelKey: 'vault.filter_vibe' },
    { id: 'fullstack_arch', labelKey: 'vault.filter_fullstack' },
    { id: 'systems_design', labelKey: 'vault.filter_systems' },
    { id: 'silicon_limits', labelKey: 'vault.filter_silicon' },
  ];

  const filteredSnippets = VAULT_SNIPPETS.filter((s) => {
    if (complexityFilter === 'all') return true;
    return s.complexity === complexityFilter;
  });

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const schematicStages = [
    {
      id: 0,
      name: 'KERNEL BUS',
      nameAr: 'ناقل النواة',
      tag: 'io_uring // DPDK',
      desc: 'Zero-copy ring buffers bypass kernel context switching to feed frames directly into L3 cache lines.',
      descAr: 'حلقات الذاكرة بدون نسخ تتجاوز تبديل السياق وتمرر الحزم مباشرة لكاش المعالج.',
    },
    {
      id: 1,
      name: 'SIMD DEDUP',
      nameAr: 'إزالة التكرار بالمتجهات',
      tag: 'AVX-512 FINGERPRINT',
      desc: 'Parallel 512-bit register comparisons identify redundant payload spikes in under 840ns.',
      descAr: 'مقارنات متوازية بسجلات 512-بت تكشف حزم البيانات المتكررة في زمن يقل عن 840 نانوثانية.',
    },
    {
      id: 2,
      name: 'CONSENSUS LOG',
      nameAr: 'سجل الإجماع الموزع',
      tag: 'RAFT RING ATOMIC',
      desc: 'Sequential atomic memory commits with memory-barrier fences guarantee crash-fault tolerance.',
      descAr: 'تثبيت متسلسل ذري على الذاكرة مع حواجز عتادية لضمان الصمود أمام انهيار العقد.',
    },
    {
      id: 3,
      name: 'AGENT DISPATCH',
      nameAr: 'توجيه الوكلاء الأذكياء',
      tag: 'TREE-SITTER AST',
      desc: 'Speculative AST synthesizers analyze grammar invariants and stream verified mutations to browser viewports.',
      descAr: 'محللات شجرية تكهنية تفحص القواعد اللغوية وتدفق التعديلات المتحقق منها لمتصفح المستخدم.',
    },
  ];

  return (
    <div className="w-full h-full flex flex-col space-y-4 p-3 md:p-4 overflow-y-auto">
      {/* Header Banner */}
      <Panel className="w-full p-4 select-none">
        <ReticleCorner position="top-left" label="VAULT.01 // SPECS" />
        <ReticleCorner position="top-right" label="SECURITY: LEVEL 4" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <PixelSprite name="circuit-block" />
              <h2 className="type-title text-ink">
                {t('vault.title')}
              </h2>
            </div>
            <p className="text-sm font-sans text-muted max-w-2xl leading-relaxed">
              {t('vault.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-muted">
            <span className="px-2 py-1 bg-panel border border-edge">
              SNIPPETS: <span className="text-accent-soft font-semibold">{filteredSnippets.length}</span>
            </span>
          </div>
        </div>

        {/* Complexity Filter Navigation Bar */}
        <div className="mt-4 pt-3 border-t border-edge flex md:flex-wrap items-center gap-2 overflow-x-auto p-1 pb-2">
          <Sliders className="w-3.5 h-3.5 text-accent shrink-0 me-1" />
          {filterButtons.map((btn) => {
            const isActive = complexityFilter === btn.id;
            return (
              <Button
                key={btn.id}
                variant={isActive ? 'selected' : 'secondary'}
                aria-pressed={isActive}
                onClick={() => setComplexityFilter(btn.id)}
                className="whitespace-nowrap"
              >
                {t(btn.labelKey)}
              </Button>
            );
          })}
        </div>
      </Panel>

      {/* Compartment 1: Interactive Architecture Schematic */}
      <Panel className="w-full p-4 select-none">
        <ReticleCorner position="top-left" label="SCHEMATIC // BUS-04" />
        <ReticleCorner position="top-right" label="BUS: ZERO-COPY" />

        <div className="flex items-center justify-between border-b border-edge pb-2.5 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-accent" />
            <span className="type-label text-ink">
              {t('vault.architecture_schematic')}
            </span>
          </div>
          <span className="font-mono text-[11px] text-muted">
            CLICK STAGE TO INSPECT DATA PATH
          </span>
        </div>

        {/* Multi-stage pipeline block graph */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {schematicStages.map((stage) => {
            const isSelected = activeSchematicStage === stage.id;
            return (
              <div
                key={stage.id}
                onClick={() => setActiveSchematicStage(stage.id)}
                className={`p-3 bg-panel border-2 cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? 'border-spark text-ink shadow-pixel'
                    : 'border-edge hover:border-accent hover:bg-panel text-muted hover:text-ink shadow-none hover:shadow-pixel'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                  <span className="text-accent-soft font-semibold">STAGE 0{stage.id + 1}</span>
                  <span className="px-1.5 py-0.5 bg-ground border border-edge text-[10px]">
                    {stage.tag}
                  </span>
                </div>
                <h4 className="type-label text-ink mb-1">
                  {language === 'ar' ? stage.nameAr : stage.name}
                </h4>
                <p className="text-sm font-sans leading-relaxed text-muted">
                  {language === 'ar' ? stage.descAr : stage.desc}
                </p>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Compartment 2: Timestamped Code Snapshot Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between font-mono text-xs text-muted px-1">
          <span className="flex items-center gap-2">
            <FileCode className="w-3.5 h-3.5 text-accent" />
            <span className="type-label text-ink">
              {t('vault.code_snapshot')}
            </span>
          </span>
          <span>DISPATCH LOG: {filteredSnippets.length} ARTIFACTS</span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredSnippets.map((snippet) => (
            <div
              key={snippet.id}
              className="relative bg-ground border border-edge hover:border-accent transition-all duration-150 overflow-hidden group select-text shadow-none hover:shadow-pixel"
            >
              <ReticleCorner position="top-left" label={snippet.timestamp} />

              {/* Code Snapshot Header */}
              <div className="bg-panel border-b border-edge px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs select-none">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 bg-spark text-ground font-bold text-[11px]">
                    {snippet.timestamp}
                  </span>
                  <span className="text-ink font-semibold text-xs break-all">
                    {snippet.file}
                  </span>
                  <span className="text-[11px] text-muted hidden sm:inline">
                    [{snippet.language.toUpperCase()}]
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleCopy(snippet.id, snippet.code)}
                    className="!py-1"
                  >
                    {copiedId === snippet.id ? (
                      <>
                        <Check className="w-4 h-4 text-success" />
                        <span className="text-success">COPIED</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>COPY SOURCE</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Code Snippet Title */}
              <div className="px-4 pt-3 pb-1 select-none">
                <h3 className="type-label text-ink">
                  {language === 'ar' ? snippet.titleAr : snippet.title}
                </h3>
              </div>

              {/* Syntax Highlighted Code Viewer */}
              <div className="p-4 overflow-x-auto bg-well border-y border-edge">
                <pre className="font-mono text-xs text-ink leading-relaxed">
                  <code>{snippet.code}</code>
                </pre>
              </div>

              {/* Technical Takeaway */}
              <div className="p-3 bg-panel-low flex items-start gap-2.5 text-sm font-sans text-muted select-none">
                <Terminal className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="font-mono font-semibold text-ink me-1">
                    ENGINEERING VERIFICATION:
                  </span>
                  {language === 'ar' ? snippet.takeawayAr : snippet.takeaway}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
