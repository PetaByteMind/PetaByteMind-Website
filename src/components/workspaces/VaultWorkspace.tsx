'use client';

import React, { useEffect, useRef } from 'react';
import { ExternalLink, MessageSquare } from 'lucide-react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { PROJECTS } from '@/data/about';
import type { Project, ProjectStatus } from '@/types';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import { Button, buttonClass } from '@/components/ui/Button';
import { TagList } from '@/components/ui/Tag';
import { WorkspaceHeader } from './WorkspaceHeader';
import { XpPop } from '@/components/motion/XpPop';
import { WorkspaceFrame } from '@/components/motion/WorkspaceFrame';

const STATUS_TONE: Record<ProjectStatus, string> = {
  live: 'bg-success text-ground border-success',
  progress: 'bg-spark text-ground border-spark',
  code: 'bg-accent text-ground border-accent',
  research: 'bg-ground text-accent-soft border-accent',
};

export function VaultWorkspace() {
  const { copy } = useDirection();

  return (
    <WorkspaceFrame>
      <WorkspaceHeader code={copy.nav.vault.code} title={copy.vault.title} lead={copy.vault.lead} sprite="circuit-block" />
      <div className="relative grid gap-4 xl:grid-cols-2">
        <XpPop id="projects" sprite="hex-coin" className="end-3 -top-6" />
        {PROJECTS.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </WorkspaceFrame>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { copy, language } = useDirection();
  const { focusedProject, openRequest } = useWorkspace();
  const ref = useRef<HTMLElement>(null);
  const focused = focusedProject === project.id;
  const t = copy.vault;

  useEffect(() => {
    if (focused) ref.current?.scrollIntoView({ block: 'start' });
  }, [focused]);

  return (
    <article
      ref={ref}
      data-testid={`project-${project.id}`}
      data-reveal={project.id}
      className={`relative flex scroll-m-3 flex-col border-2 bg-ground ${focused ? 'border-spark shadow-pixel' : 'border-edge'}`}
    >
      <ReticleCorner position="top-left" />

      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-edge bg-panel px-4 pb-3 pt-4">
        <span className="flex items-center gap-3">
          <span className="font-brand text-[16px] leading-6 text-spark">{project.index}</span>
          <span className="text-sm font-medium text-ink">{project.kind[language]}</span>
        </span>
        <span className={`type-label border-2 px-2 ${STATUS_TONE[project.status]}`}>{t.status[project.status]}</span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <h2 className="type-label text-ink">{project.title[language]}</h2>
        <p className="leading-relaxed text-ink">{project.summary[language]}</p>
        <ul className="space-y-2 text-sm leading-relaxed text-ink">
          {project.points[language].map((point) => (
            <li key={point} className="flex gap-3">
              <span className="mt-2 size-2 shrink-0 bg-accent" aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        {project.split && (
          <div>
            <div className="mb-1.5 flex justify-between text-sm font-medium">
              <span>
                {t.hardware} <bdi className="text-action">{project.split.hardware}%</bdi>
              </span>
              <span>
                {t.software} <bdi className="text-accent-soft">{project.split.software}%</bdi>
              </span>
            </div>
            {/* One block for every 10% */}
            <div className="cells" aria-hidden="true" data-fill={`split-${project.id}`} data-testid="split-bar">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} className={i * 10 < project.split!.hardware ? 'bg-action' : 'bg-accent'} style={{ '--i': i } as React.CSSProperties} />
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto">
          <h3 className="mb-1.5 text-xs font-medium text-muted">{t.stack}</h3>
          <TagList items={project.stack} lang={language} />
        </div>

        <div className="flex flex-wrap gap-3">
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noopener" className={buttonClass('primary')}>
              {t.repo}
              <ExternalLink className="w-4 h-4 rtl:-scale-x-100" />
            </a>
          )}
          <Button onClick={() => openRequest('collaboration')}>
            <MessageSquare className="w-4 h-4 text-accent" />
            {t.discuss}
          </Button>
        </div>
      </div>
    </article>
  );
}
