'use client';

import React from 'react';
import { ArrowRight, Award, Download, FileText, GraduationCap, Layers, Mail, Video, type LucideIcon } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { CV_URL, MEDIA_PIPELINE, STACK_GROUPS } from '@/data/about';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonClass } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { TagList } from '@/components/ui/Tag';
import { WorkspaceHeader } from './WorkspaceHeader';
import { WorkspaceFrame } from '@/components/motion/WorkspaceFrame';

export function DossierWorkspace() {
  const { copy, language } = useDirection();
  const { openSkill } = useWorkspace();
  const t = copy.dossier;

  return (
    <WorkspaceFrame>
      <WorkspaceHeader code={copy.nav.dossier.code} title={t.title} lead={t.lead} sprite="data-cube">
        <CvAction />
      </WorkspaceHeader>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card icon={GraduationCap} title={t.education.title} testId="education">
          <p className="text-lg font-bold text-ink">{t.education.degree}</p>
          <p className="mt-1 text-ink">{t.education.school}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="spark">{t.education.year}</Badge>
            <Badge>{t.education.graduation}</Badge>
          </div>
        </Card>

        <Card icon={Award} title={t.certifications.title} testId="certifications">
          <ul className="space-y-2">
            {t.certifications.items.map((item) => (
              <li key={item} className="flex items-center gap-3 border-2 border-edge bg-panel px-3 py-2 font-medium text-ink">
                <span className="size-3 shrink-0 bg-spark" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card icon={Layers} title={t.stack.title} testId="stack">
        <div className="grid gap-3 lg:grid-cols-3">
          {STACK_GROUPS.map((group) => (
            <div key={group.skill} className="flex flex-col gap-3 border-2 border-edge bg-panel-low p-3">
              <h3 className="font-medium text-ink">{group.title[language]}</h3>
              <TagList items={group.items} lang={language} />
              <button
                type="button"
                onClick={() => openSkill(group.skill)}
                className="mt-auto flex min-h-11 items-center gap-2 self-start text-start text-sm text-accent-soft underline underline-offset-4 hover:text-spark"
              >
                {t.stack.open}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card icon={Video} title={t.media.title} testId="media-pipeline">
        <ol className="grid gap-3 lg:grid-cols-3">
          {MEDIA_PIPELINE.map(({ tool, step }, i) => (
            <li key={tool} className="flex items-center gap-3 border-2 border-edge bg-panel px-3 py-3">
              <span className="font-brand text-[16px] leading-6 text-spark">{i + 1}</span>
              <span>
                <span className="block font-medium text-ink">{step[language]}</span>
                <bdi className="block text-sm text-muted">{tool}</bdi>
              </span>
            </li>
          ))}
        </ol>
      </Card>
    </WorkspaceFrame>
  );
}

/** A download once the PDF is in public/cv; until then, a button that opens the request form. */
function CvAction() {
  const { copy } = useDirection();
  const { openRequest } = useWorkspace();
  const t = copy.dossier.cv;

  return (
    <div className="mt-5 flex flex-col gap-3 border-t-2 border-edge pt-4 md:flex-row md:items-center md:justify-between" data-testid="cv-action">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 w-5 h-5 text-accent" />
        <div>
          <h2 className="type-label text-ink">{t.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink">{CV_URL ? t.ready : t.pending}</p>
        </div>
      </div>
      {CV_URL ? (
        <a href={CV_URL} target="_blank" rel="noopener" className={buttonClass('primary', 'justify-center md:shrink-0')}>
          <Download className="w-4 h-4" />
          {t.download}
        </a>
      ) : (
        <Button variant="primary" onClick={() => openRequest('cv_request')} className="justify-center md:shrink-0">
          <Mail className="w-4 h-4" />
          {t.request}
        </Button>
      )}
    </div>
  );
}

function Card({ icon: Icon, title, testId, children }: { icon: LucideIcon; title: string; testId: string; children: React.ReactNode }) {
  return (
    <Panel className="p-4" data-testid={testId} data-reveal={testId}>
      <ReticleCorner position="top-left" />
      <h2 className="type-label mb-4 flex items-center gap-2 border-b border-edge pb-3 text-ink">
        <Icon className="w-4 h-4 text-accent" />
        {title}
      </h2>
      {children}
    </Panel>
  );
}
