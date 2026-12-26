'use client';

import { useEffect, useRef } from 'react';
import { trackScroll } from './scroll';

const CELLS = 9;
const CELL = 4;

/** Segmented charge bar under the floating emblem. The last cell lights, and all turn gold, only at the very bottom. */
export function BrainCharge({ rtl }: { rtl: boolean }) {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = bar.current!;
    const cells = root.firstElementChild as HTMLElement;
    return trackScroll(null, ({ progress }) => {
      const missing = CELLS - Math.floor(progress * CELLS);
      cells.style.transform = `translate3d(${(rtl ? 1 : -1) * missing * CELL}px,0,0)`;
      root.toggleAttribute('data-full', progress === 1);
    });
  }, [rtl]);

  return (
    <span ref={bar} className="brain-charge" aria-hidden="true" data-clipped data-testid="brain-charge">
      <span />
    </span>
  );
}
