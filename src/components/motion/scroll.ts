export interface ScrollFrame {
  /** Pixels scrolled, without Safari's rubber-band overshoot. */
  y: number;
  /** The furthest it can scroll. */
  max: number;
  /** 0 at the top, exactly 1 at the bottom. A page too short to scroll is already at 1. */
  progress: number;
  /** Height of the visible area. */
  view: number;
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Calls `onFrame` at most once per animation frame while the page (or `scroller`) scrolls. Sizes are measured only when
 * something resizes, so a scroll frame never forces layout. Listeners should write nothing but transforms and opacity.
 */
export function trackScroll(scroller: HTMLElement | null, onFrame: (frame: ScrollFrame) => void, onMeasure?: () => void) {
  let raf = 0;
  let view = 0;
  let max = 0;

  const run = () => {
    raf = 0;
    const y = Math.min(max, Math.max(0, scroller ? scroller.scrollTop : window.scrollY));
    onFrame({ y, max, view, progress: max <= 1 || max - y < 1.5 ? 1 : y / max });
  };
  const queue = () => {
    raf ||= requestAnimationFrame(run);
  };
  const measure = () => {
    view = scroller ? scroller.clientHeight : window.innerHeight;
    max = Math.max(0, (scroller ?? document.documentElement).scrollHeight - view);
    onMeasure?.();
    queue();
  };

  const target = scroller ?? window;
  const sizes = new ResizeObserver(measure);
  if (scroller) [scroller, ...scroller.children].forEach((el) => sizes.observe(el));
  else sizes.observe(document.body);
  target.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  // Safari's Back button restores the page without loading it again.
  window.addEventListener('pageshow', measure);
  measure();

  return () => {
    cancelAnimationFrame(raf);
    sizes.disconnect();
    target.removeEventListener('scroll', queue);
    window.removeEventListener('resize', measure);
    window.removeEventListener('pageshow', measure);
  };
}
