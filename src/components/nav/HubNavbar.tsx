'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import type { Language } from '@/types';
import type { NavCopy } from '@/data/landing';
import page from '@/components/landing/landing.module.css';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { BrainCharge } from '@/components/motion/BrainCharge';
import { SfxToggle } from './SfxToggle';
import { LanguageToggle, SiteBar } from './SiteBar';
import s from './nav.module.css';

/** An 80px strip at the very top of the page. Once it has scrolled away, the floating emblem replaces the full bar. */
const SENTINEL_ID = 'page-top';

function subscribeToSentinel(notify: () => void) {
  const observer = new IntersectionObserver(notify);
  observer.observe(document.getElementById(SENTINEL_ID)!);
  // Capture hears scrolling inside any wrapper too, not only the window.
  document.addEventListener('scroll', notify, { capture: true, passive: true });
  return () => {
    observer.disconnect();
    document.removeEventListener('scroll', notify, { capture: true });
  };
}

function isPastTop() {
  const sentinel = document.getElementById(SENTINEL_ID);
  return !!sentinel && sentinel.getBoundingClientRect().bottom <= 0;
}

interface Props {
  lang: Language;
  copy: NavCopy;
}

export function HubNavbar({ lang, copy }: Props) {
  const collapsed = useSyncExternalStore(subscribeToSentinel, isPastTop, () => false);

  return (
    <>
      <div id={SENTINEL_ID} className="pointer-events-none absolute start-0 top-0 h-20 w-px" aria-hidden="true" />
      <header className={`${s.bar} ${page.wrap}`} data-collapsed={collapsed || undefined} data-testid="navbar">
        <SiteBar lang={lang}>
          <nav className={s.links} aria-label={copy.label}>
            <SiteLinks lang={lang} copy={copy} />
          </nav>
        </SiteBar>
      </header>
      {/* Mounted only while collapsed, so scrolling back to the top also closes the menu. */}
      {collapsed && <FloatingHud lang={lang} copy={copy} />}
    </>
  );
}

function FloatingHud({ lang, copy }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const backToTop = () => {
    setOpen(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(SENTINEL_ID)?.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
  };

  return (
    <div
      ref={root}
      className="pointer-events-none fixed start-4 top-4 z-10 flex flex-col items-start gap-3"
      data-testid="brain-hud"
    >
      <button
        ref={button}
        type="button"
        className="pointer-events-auto grid w-12 justify-items-center gap-1 border-2 py-1 border-accent bg-ground shadow-pixel hover:border-accent-soft active:translate-x-1 active:translate-y-1 active:shadow-none"
        aria-expanded={open}
        aria-controls="brain-menu"
        aria-label={copy.menu}
        onClick={() => setOpen(!open)}
      >
        <Emblem size={36} />
        <BrainCharge rtl={lang === 'ar'} />
      </button>
      <div
        id="brain-menu"
        hidden={!open}
        className={`${s.menu} pointer-events-auto w-56 border-2 border-accent-soft bg-ground p-2 shadow-pixel`}
      >
        <HomeLink lang={lang}>
          <Emblem size={24} /> {copy.home}
        </HomeLink>
        <nav aria-label={copy.label} onClick={() => setOpen(false)}>
          <SiteLinks lang={lang} copy={copy} />
        </nav>
        <button type="button" className={s.top} onClick={backToTop}>
          <span aria-hidden="true">▲</span> {copy.top}
        </button>
        <SfxToggle lang={lang} row />
        <LanguageToggle lang={lang} onSelect={() => setOpen(false)} testId="lang-toggle-menu" />
      </div>
    </div>
  );
}

function SiteLinks({ lang, copy }: Props) {
  return (
    <>
      <a href="#content">{copy.content}</a>
      <a href="#ask">{copy.ask}</a>
      <a href="#follow">{copy.follow}</a>
      <Link href={`/${lang}/about`}>{copy.about}</Link>
    </>
  );
}
