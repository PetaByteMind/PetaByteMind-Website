import type { Ref } from 'react';

/** The parts that move. `moveStrip` is called from a scroll frame, so it writes transforms only. */
export interface StripHandle {
  root: HTMLElement;
  width: number;
}

/** Circuit trace that lights up from the reading start. Decorative: the browser's own scrollbar tells assistive tech. */
export function TraceStrip({ ref, className = '' }: { ref: Ref<HTMLDivElement>; className?: string }) {
  return (
    <div ref={ref} className={`trace-strip ${className}`} aria-hidden="true" data-clipped data-testid="scroll-strip">
      <div className="trace-lit">
        <div className="trace-lit-art" />
      </div>
      <div className="trace-spark" />
    </div>
  );
}

const SPARK = 8;

export const measureStrip = (root: HTMLElement): StripHandle => ({ root, width: root.clientWidth });

export function moveStrip({ root, width }: StripHandle, progress: number, rtl: boolean) {
  const [lit, spark] = root.children as unknown as [HTMLElement, HTMLElement];
  const art = lit.firstElementChild as HTMLElement;
  const side = rtl ? -1 : 1;
  // Whole pixels keep the art sharp. The clip slides in while its art slides back, so the trace itself stands still.
  const tip = Math.round(progress * width);
  lit.style.transform = `translate3d(${side * (tip - width)}px,0,0)`;
  art.style.transform = `translate3d(${side * (width - tip)}px,0,0)`;
  spark.style.transform = `translate3d(${side * Math.round(progress * (width - SPARK))}px,0,0)`;
}
