import type { Ref } from 'react';

/** Each layer repeats every `tile` pixels, so it only ever needs to be one screen plus one tile tall. */
const LAYERS = [
  { speed: 0.15, tile: 360, className: 'parallax-far' },
  { speed: 0.35, tile: 480, className: 'parallax-mid' },
] as const;

/** Circuit background fixed behind a page. Its page root needs `isolation: isolate`. */
export function Parallax({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="parallax" aria-hidden="true" data-testid="parallax">
      {LAYERS.map((layer) => (
        <div key={layer.className} className={layer.className} style={{ height: `calc(100% + ${layer.tile}px)` }} />
      ))}
    </div>
  );
}

/** Called from a scroll frame, so it writes transforms only. */
export function moveParallax(root: HTMLElement, y: number, still: boolean) {
  LAYERS.forEach(({ speed, tile }, i) => {
    const layer = root.children[i] as HTMLElement;
    layer.style.transform = still ? '' : `translate3d(0,${-Math.round((y * speed) % tile)}px,0)`;
  });
}
