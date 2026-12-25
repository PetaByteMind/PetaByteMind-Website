'use client';

import React from 'react';
import { useWorkspace } from '@/context/WorkspaceContext';
import { useDirection } from '@/context/DirectionContext';
import { SKILLS } from '@/data/about';
import type { SkillId } from '@/types';
import { ReticleCorner } from './ReticleCorner';
import { Panel } from '@/components/ui/Panel';
import { PixelSprite } from '@/components/ui/PixelSprite';

/** Middle of the wide map, where the chip sits. */
const HUB = { x: 50, y: 40 };

const EDGES = SKILLS.flatMap((from) => SKILLS.filter((to) => from.id < to.id && from.linkedTo.includes(to.id)).map((to) => ({ from, to })));

/**
 * The skill map. Nodes are real buttons: on phones they stack along one bus line at full size, and from `md` up they spread
 * around the chip. Both layouts use the same markup, so there is one set of buttons for keyboards and screen readers.
 */
export function SystemNodeGraph({ onSelect }: { onSelect?: () => void }) {
  const { activeSkill, setActiveSkill } = useWorkspace();
  const { language, copy } = useDirection();

  const select = (id: SkillId) => {
    setActiveSkill(id);
    onSelect?.();
  };

  return (
    <Panel className="flex h-full flex-col p-4 select-none" data-testid="skill-map">
      <ReticleCorner position="top-left" />
      <ReticleCorner position="bottom-right" />

      <div className="mb-3 border-b border-edge pb-3">
        <h2 className="type-label text-ink">{copy.map.title}</h2>
        <p className="mt-1 text-sm text-muted">{copy.map.hint}</p>
      </div>

      <div role="group" aria-label={copy.map.group} className="relative flex flex-1 flex-col gap-3 md:block md:min-h-[430px]">
        {/* Phone: one bus line behind the stack */}
        <span className="absolute inset-y-6 start-6 w-1 bg-edge md:hidden" aria-hidden="true" />

        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className="absolute inset-0 hidden h-full w-full md:block rtl:-scale-x-100"
        >
          {SKILLS.map(({ id, position }) => (
            <Wire key={id} from={HUB} to={position} active={id === activeSkill} dashed />
          ))}
          {EDGES.map(({ from, to }) => (
            <Wire key={`${from.id}-${to.id}`} from={from.position} to={to.position} active={from.id === activeSkill || to.id === activeSkill} />
          ))}
        </svg>

        <span
          className="absolute hidden -translate-x-1/2 -translate-y-1/2 bg-ground p-2 md:block rtl:translate-x-1/2"
          style={{ insetInlineStart: `${HUB.x}%`, top: `${HUB.y}%` }}
          aria-hidden="true"
        >
          <PixelSprite name="microchip" size={48} />
        </span>

        {SKILLS.map((skill) => {
          const isActive = skill.id === activeSkill;
          return (
            <button
              key={skill.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => select(skill.id)}
              data-testid={`skill-${skill.id}`}
              style={{ '--x': `${skill.position.x}%`, '--y': `${skill.position.y}%` } as React.CSSProperties}
              className={`relative md:absolute md:start-[var(--x)] md:top-[var(--y)] flex min-h-16 w-full items-center gap-3 border-2 px-3 py-2 text-start transition-colors duration-100 md:w-[41%] md:max-w-64 md:-translate-x-1/2 md:-translate-y-1/2 md:rtl:translate-x-1/2 ${
                isActive ? 'border-spark bg-accent text-ground shadow-pixel' : 'border-edge bg-panel text-ink hover:border-accent-soft hover:bg-panel-high'
              }`}
            >
              <span className={`font-brand text-[16px] leading-6 ${isActive ? 'text-ground' : 'text-spark'}`}>{skill.index}</span>
              <span className="min-w-0">
                <span dir="ltr" className="type-label block text-start rtl:text-end">
                  {skill.code}
                </span>
                <span className={`block text-sm leading-5 ${isActive ? 'text-ground' : 'text-muted'}`}>{skill.title[language]}</span>
              </span>
            </button>
          );
        })}
      </div>
    </Panel>
  );
}

interface Point {
  x: number;
  y: number;
}

function Wire({ from, to, active, dashed }: { from: Point; to: Point; active: boolean; dashed?: boolean }) {
  return (
    <line
      x1={from.x}
      y1={from.y}
      x2={to.x}
      y2={to.y}
      vectorEffect="non-scaling-stroke"
      strokeWidth={active ? 4 : 2}
      strokeDasharray={dashed ? '8 8' : undefined}
      className={active ? 'stroke-spark' : 'stroke-edge'}
    />
  );
}
