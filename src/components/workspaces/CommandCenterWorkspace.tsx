'use client';

import React, { useRef } from 'react';
import { MissionConsole } from '@/components/hud/MissionConsole';
import { SystemNodeGraph } from '@/components/hud/SystemNodeGraph';
import { TelemetryInspector } from '@/components/hud/TelemetryInspector';
import { WorkspaceFrame } from '@/components/motion/WorkspaceFrame';

export function CommandCenterWorkspace() {
  const details = useRef<HTMLDivElement>(null);

  // On phones the details sit under the map, so bring them into view. Side by side, they are already visible.
  const showDetails = () => {
    if (window.matchMedia('(min-width: 1024px)').matches) return;
    // Wait for the new node's text, which can change the height.
    requestAnimationFrame(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      details.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
    });
  };

  return (
    <WorkspaceFrame>
      <MissionConsole />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="min-w-0 lg:col-span-7 xl:col-span-8">
          <SystemNodeGraph onSelect={showDetails} />
        </div>
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <TelemetryInspector headingRef={details} />
        </div>
      </div>
    </WorkspaceFrame>
  );
}
