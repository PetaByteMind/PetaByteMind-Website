'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import type { Language } from '@/types';
import { Parallax, moveParallax } from '@/components/motion/Parallax';
import { startReveals } from '@/components/motion/reveal';
import { trackScroll } from '@/components/motion/scroll';
import { TraceStrip, measureStrip, moveStrip } from '@/components/motion/TraceStrip';
import { PixelSprite, type SpriteName } from '@/components/ui/PixelSprite';
import s from './portal.module.css';

type Flyer = readonly [sprite: SpriteName, x: number, y: number, size: 16 | 32 | 48, motion: 'bob' | 'twinkle' | 'drift'];

/**
 * Percent from the reading start and from the top. Most sit in the page margins, where the panels do not cover them.
 * No `?` blocks here: every one of those on the page can be tapped.
 */
const FAR: readonly Flyer[] = [
  ['star', 5, 22, 16, 'twinkle'],
  ['spark', 22, 9, 16, 'twinkle'],
  ['star', 93, 34, 16, 'twinkle'],
  ['hex-coin', 88, 12, 16, 'bob'],
  ['star', 12, 74, 32, 'twinkle'],
  ['spark', 95, 88, 16, 'twinkle'],
];
const NEAR: readonly Flyer[] = [
  ['hex-coin', 13, 40, 32, 'bob'],
  ['data-cube', 91, 58, 32, 'drift'],
  ['spark', 84, 76, 32, 'twinkle'],
  ['circuit-block', 4, 96, 32, 'drift'],
  ['hex-coin', 86, 112, 32, 'bob'],
];
const LAYERS = [
  { flyers: FAR, speed: 0.15, drift: 4 },
  { flyers: NEAR, speed: 0.35, drift: 10 },
] as const;

/** Everything on the links page that moves behind the panels, plus the progress trace. */
export function PortalMotion({ lang }: { lang: Language }) {
  const backdrop = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Held here: on a language switch the refs empty before this effect is cleaned up, and a last frame can still run.
    const [backdropEl, stripEl] = [backdrop.current!, strip.current!];
    const rtl = lang === 'ar';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
    const layers = [...sky.current!.children] as HTMLElement[];
    let bar = measureStrip(stripEl);
    let scrolled = 0;
    // Where the pointer is, from -1 to 1 across the window.
    let px = 0;
    let py = 0;
    let raf = 0;

    const moveSky = () => {
      raf = 0;
      layers.forEach((layer, i) => {
        const { speed, drift } = LAYERS[i];
        const [x, y] = [-Math.round(px * drift), -Math.round(scrolled * speed + py * drift)];
        layer.style.transform = reduced.matches ? '' : `translate3d(${x}px,${y}px,0)`;
      });
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !mouse.matches) return;
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
      raf ||= requestAnimationFrame(moveSky);
    };

    const stopTracking = trackScroll(
      null,
      ({ y, progress }) => {
        scrolled = y;
        moveStrip(bar, progress, rtl);
        moveParallax(backdropEl, y, reduced.matches);
        moveSky();
      },
      () => {
        bar = measureStrip(stripEl);
      },
    );
    const stopReveals = startReveals(document.body, null);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      stopTracking();
      stopReveals();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [lang]);

  return (
    <>
      <Parallax ref={backdrop} />
      <div ref={sky} className={s.sky} aria-hidden="true" data-clipped data-testid="sky">
        {LAYERS.map(({ flyers }, layer) => (
          <div key={layer}>
            {layer === 0 && (
              <>
                <Trace style={{ insetInlineStart: '-3%', top: '58%' }} />
                <Trace style={{ insetInlineEnd: '-3%', top: '24%' }} />
              </>
            )}
            {flyers.map(([sprite, x, y, size, motion], i) => (
              <span key={i} className={s[motion]} style={{ insetInlineStart: `${x}%`, top: `${y}%`, animationDelay: `${i * -0.37}s` }}>
                <PixelSprite name={sprite} size={size} />
              </span>
            ))}
          </div>
        ))}
      </div>
      <TraceStrip ref={strip} className="fixed inset-x-0 top-0 z-20" />
    </>
  );
}

/** A circuit trace with two sparks running along it. */
function Trace({ style }: { style: CSSProperties }) {
  return (
    <div className={s.trace} style={style}>
      <i />
      <i />
    </div>
  );
}
