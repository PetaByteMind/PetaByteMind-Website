'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { startReveals } from './reveal';
import { trackScroll } from './scroll';
import { TraceStrip, measureStrip, moveStrip } from './TraceStrip';

/** The scrolling area of a dossier tab, with the trace above it that shows how far down it is. */
export function WorkspaceFrame({ children }: { children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // Layout effect: a newly opened tab must be marked before it is painted, or its panels would flash.
  useLayoutEffect(() => {
    const area = scroller.current!;
    const stripEl = strip.current!;
    let bar = measureStrip(stripEl);
    let rtl = false;
    const stopTracking = trackScroll(
      area,
      ({ progress }) => moveStrip(bar, progress, rtl),
      () => {
        bar = measureStrip(stripEl);
        rtl = getComputedStyle(area).direction === 'rtl';
      },
    );
    const stopReveals = startReveals(area, area);
    return () => {
      stopTracking();
      stopReveals();
    };
  }, []);

  return (
    <>
      <TraceStrip ref={strip} />
      <div ref={scroller} id="workspace-scroller" className="min-h-0 w-full flex-1 space-y-4 overflow-y-auto p-3 md:p-4" data-testid="workspace-scroller">
        {children}
      </div>
    </>
  );
}
