'use client';

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useDirection } from '@/context/DirectionContext';
import { Button } from '@/components/ui/Button';
import { ReticleCorner } from '@/components/hud/ReticleCorner';

/** Matches the .rewind-* animations in globals.css. */
const REWIND_MS = 320;

const RewindContext = createContext<(() => void) | null>(null);

/** Starts the rewind to the homepage. */
export function useRewindToHub() {
  const rewind = useContext(RewindContext);
  if (!rewind) throw new Error('useRewindToHub must be used within a RewindProvider');
  return rewind;
}

/** Alt+H, but not while typing. Option+H on a Mac and Arabic keyboards give another character, so those go by the key's position. */
function isRewindShortcut(e: KeyboardEvent) {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.repeat) return false;
  const focused = document.activeElement;
  if (focused?.matches('input, textarea, select') || (focused instanceof HTMLElement && focused.isContentEditable)) return false;
  return /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() === 'h' : e.code === 'KeyH';
}

/** Owns the transition, so it outlives whatever started it: the palette closes as soon as a command runs. */
export function RewindProvider({ children }: { children: React.ReactNode }) {
  const { language, copy } = useDirection();
  const [rewinding, setRewinding] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const rewind = () => {
    if (timer.current !== undefined) return;
    const go = () => {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load, like HomeLink
      window.location.assign(`/${language}`);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    setRewinding(true);
    timer.current = window.setTimeout(go, REWIND_MS);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isRewindShortcut(e)) return;
      e.preventDefault();
      rewind();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    const reset = () => {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    };
    // Safari's Back button brings this page back exactly as it was left, with the overlay still up.
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      reset();
      setRewinding(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => {
      window.removeEventListener('pageshow', onPageShow);
      reset();
    };
  }, []);

  return (
    <RewindContext.Provider value={rewind}>
      {children}
      {/* Always present, so screen readers announce the text when it appears. */}
      <div role="status" className="pointer-events-none fixed inset-0 z-[60]" data-testid="rewind-status">
        {rewinding && (
          <div className="rewind-screen relative flex h-full items-center justify-center overflow-hidden bg-ground/95 px-3" data-testid="rewind-overlay">
            <div className="scanlines absolute inset-0" />
            <div className="rewind-band absolute inset-x-0 top-full h-6 bg-accent/30" />
            <div className="relative border-4 border-accent bg-ground px-4 py-4 shadow-pixel md:px-8 md:py-6">
              <ReticleCorner position="top-left" />
              <ReticleCorner position="top-right" />
              <ReticleCorner position="bottom-left" />
              <ReticleCorner position="bottom-right" />
              <p className="type-title flex items-center gap-3 text-ink">
                <RewindIcon className="w-[27px] text-action md:w-9" />
                {copy.rewind.status}
              </p>
              <div className="mt-3 h-2 bg-well">
                <div className="rewind-tape h-full bg-action" />
              </div>
            </div>
          </div>
        )}
      </div>
    </RewindContext.Provider>
  );
}

export function RewindButton() {
  const rewind = useRewindToHub();
  const { direction, copy } = useDirection();

  return (
    <Button
      variant="primary"
      // The top bar is monospaced and so always left to right; the label is not.
      dir={direction}
      onClick={rewind}
      className="shrink-0 !min-h-10 !px-2 !py-1 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none focus-visible:outline-offset-0 sm:!px-3"
      title={copy.rewind.action}
      aria-label={copy.rewind.action}
      aria-keyshortcuts="Alt+H"
      data-testid="rewind-to-hub"
    >
      <RewindIcon className="w-[18px]" />
      {copy.rewind.button}
    </Button>
  );
}

/**
 * ◀◀ drawn as pixels. None of our fonts has the character, and an iPhone may show it as an emoji. It points left in both
 * languages, like the rewind key on any player.
 */
export function RewindIcon({ className = '' }: { className?: string }) {
  const arrow = 'v1h1v1h1v1h1v1h1v-7h-1v1h-1v1h-1v1h-1z';
  return (
    <svg viewBox="0 0 9 7" fill="currentColor" aria-hidden="true" className={`pixel-art shrink-0 ${className}`}>
      <path d={`M0 3${arrow}M5 3${arrow}`} />
    </svg>
  );
}
