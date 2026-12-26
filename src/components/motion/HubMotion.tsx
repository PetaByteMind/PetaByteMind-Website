'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import type { StageCopy } from '@/data/landing';
import type { Language } from '@/types';
import { playSfx } from '@/lib/arcadeSfx';
import { Parallax, moveParallax } from './Parallax';
import { startReveals } from './reveal';
import { prefersReducedMotion, trackScroll } from './scroll';
import { TraceStrip, measureStrip, moveStrip } from './TraceStrip';

/** Section ids, in page order. The labels come from the copy. */
const STAGES = ['hero', 'content', 'ask', 'follow'] as const;

/** Everything on the homepage that follows the scroll: background layers, the top trace and the stage checkpoints. */
export function HubMotion({ lang, copy }: { lang: Language; copy: StageCopy }) {
  const backdrop = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const [stage, setStage] = useState(0);
  /** The checkpoint just clicked, when the page ends before its section can reach the top. Otherwise the last would light. */
  const clicked = useRef(-1);

  useEffect(() => {
    // Held here: on a language switch the refs empty before this effect is cleaned up, and a last frame can still run.
    const [backdropEl, stripEl, lineEl] = [backdrop.current!, strip.current!, line.current!];
    const rtl = lang === 'ar';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sections = STAGES.map((id) => document.getElementById(id)!);
    let tops: number[] = [];
    let last = -1;
    let wasAtEnd = false;
    let bar = measureStrip(stripEl);

    const stopTracking = trackScroll(
      null,
      ({ y, max, view, progress }) => {
        moveStrip(bar, progress, rtl);
        moveParallax(backdropEl, y, reduced.matches);

        // A stage starts when its section reaches the middle of the screen; the last one by the end of the page at most.
        const starts = tops.map((top, i) => (i === 0 ? 0 : Math.min(max, top - view / 2)));
        const atEnd = progress === 1;
        if (wasAtEnd && !atEnd) clicked.current = -1;
        wasAtEnd = atEnd;
        const end = clicked.current === -1 ? STAGES.length - 1 : clicked.current;
        const current = atEnd ? end : starts.findLastIndex((start) => y >= start);
        const next = starts[current + 1] ?? max;
        const part = atEnd || current === STAGES.length - 1 ? 0 : (y - starts[current]) / Math.max(1, next - starts[current]);
        lineEl.style.transform = `scaleY(${(current + part) / (STAGES.length - 1)})`;
        if (current === last) return;
        if (last !== -1) playSfx('checkpoint');
        last = current;
        setStage(current);
      },
      () => {
        bar = measureStrip(stripEl);
        tops = sections.map((el) => el.getBoundingClientRect().top + window.scrollY);
      },
    );
    const stopReveals = startReveals(document.body, null);
    return () => {
      stopTracking();
      stopReveals();
    };
  }, [lang]);

  const jump = (e: MouseEvent, id: (typeof STAGES)[number]) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
    const section = document.getElementById(id)!;
    const room = document.documentElement.getBoundingClientRect().bottom - window.innerHeight;
    const landing = section.getBoundingClientRect().top - parseFloat(getComputedStyle(section).scrollMarginTop);
    clicked.current = landing >= room - 2 ? STAGES.indexOf(id) : -1;
    if (id === 'hero') window.scrollTo({ top: 0, behavior });
    else section.scrollIntoView({ block: 'start', behavior });
    // Already there: nothing will scroll, so ask for a frame.
    window.dispatchEvent(new Event('scroll'));
    window.history.pushState(null, '', id === 'hero' ? `/${lang}` : `#${id}`);
  };

  return (
    <>
      <Parallax ref={backdrop} />
      <TraceStrip ref={strip} className="fixed inset-x-0 top-0 z-20" />
      <nav className="stage-rail" aria-label={copy.label} data-testid="stage-rail">
        <span className="stage-line" aria-hidden="true">
          <span ref={line} />
        </span>
        {STAGES.map((id, i) => (
          <a
            key={id}
            href={`#${id}`}
            className="stage-link"
            data-lit={i <= stage || undefined}
            aria-current={i === stage ? 'step' : undefined}
            onClick={(e) => jump(e, id)}
          >
            <span className="stage-node">{`0${i + 1}`}</span>
            <span className="stage-name">{copy.names[i]}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
