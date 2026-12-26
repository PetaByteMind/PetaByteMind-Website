import React from 'react';
import { ReticleCorner } from '@/components/hud/ReticleCorner';
import { Panel } from '@/components/ui/Panel';
import { PixelSprite, type SpriteName } from '@/components/ui/PixelSprite';

interface Props {
  code: string;
  title: string;
  lead: string;
  sprite: SpriteName;
  children?: React.ReactNode;
}

/** Title block at the top of each tab. */
export function WorkspaceHeader({ code, title, lead, sprite, children }: Props) {
  return (
    <Panel className="p-4 md:p-6" data-reveal={code}>
      <ReticleCorner position="top-left" />
      <ReticleCorner position="top-right" label={code} />
      <div className="flex items-start gap-4">
        <PixelSprite name={sprite} size={48} className="hidden sm:block" />
        <div className="min-w-0">
          <h1 className="type-title text-ink">{title}</h1>
          <p className="mt-2 max-w-2xl leading-relaxed text-ink">{lead}</p>
        </div>
      </div>
      {children}
    </Panel>
  );
}
