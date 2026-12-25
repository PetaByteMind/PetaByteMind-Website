'use client';

import type { MouseEvent, ReactNode } from 'react';
import type { Language } from '@/types';

const LABEL: Record<Language, string> = {
  en: 'PetaByteMind home',
  ar: 'PetaByteMind: الصفحة الرئيسية',
};

/**
 * Brand link that always loads a fresh homepage from the top. A plain anchor on purpose: next/link would skip the reload
 * when the visitor is already there.
 */
export function HomeLink({ lang, className = '', children }: { lang: Language; className?: string; children: ReactNode }) {
  const href = `/${lang}`;

  const goHome = (e: MouseEvent) => {
    // Leave "open in a new tab" clicks to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full reload is the point
    window.location.assign(href);
  };

  return (
    <a
      href={href}
      aria-label={LABEL[lang]}
      onClick={goHome}
      className={`cursor-pointer focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-spark active:translate-x-px active:translate-y-px ${className}`}
    >
      {children}
    </a>
  );
}
