'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from 'react';
import Link from 'next/link';
import type { Language } from '@/types';
import { CONTACT, INFO_PATH } from '@/data/contact';
import { LANDING } from '@/data/landing';
import { BrainCharge } from '@/components/motion/BrainCharge';
import { prefersReducedMotion, trackScroll } from '@/components/motion/scroll';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { playSfxFromGesture } from '@/lib/arcadeSfx';
import { LanguageToggle } from './LanguageToggle';
import { SfxToggle } from './SfxToggle';
import s from './nav.module.css';

/** Pixels scrolled before the full bar, which moves with the page, has left the screen. */
const COLLAPSE_AT = 80;
/** Where the floating emblem and the menu under it sit: `start-4` and `top-[88px]` below. */
const FLOAT_EDGE = 16;
const FLOAT_MENU_TOP = 88;
const GAP = 12;

const MENU_ID = 'brain-menu';

function subscribeToScroll(notify: () => void) {
  window.addEventListener('scroll', notify, { passive: true });
  // Safari's Back button restores the page, scroll position included, without loading it again.
  window.addEventListener('pageshow', notify);
  return () => {
    window.removeEventListener('scroll', notify);
    window.removeEventListener('pageshow', notify);
  };
}

interface Props {
  lang: Language;
  /** The page's address after the language, such as `/about`. */
  path?: string;
  /** Switches language in place instead of loading the other language's page. */
  onSwitch?: (lang: Language) => void;
  className: string;
  /** The page scrolls the bar away, and a floating emblem takes over. */
  floats?: boolean;
  /** The page's own controls. */
  children: ReactNode;
}

/**
 * The one top bar, on every page: emblem and name, the page's own controls, sound, then the language. The emblem opens the
 * menu, both here and once it floats. There is only one menu, so it stays open while the page scrolls from one to the other.
 */
export function SiteNav({ lang, path = '', onSwitch, className, floats = false, children }: Props) {
  const copy = LANDING[lang].nav;
  const collapsed = useSyncExternalStore(subscribeToScroll, () => floats && window.scrollY >= COLLAPSE_AT, () => false);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const barButton = useRef<HTMLButtonElement>(null);
  const floatButton = useRef<HTMLButtonElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const anchor = useRef<HTMLDivElement>(null);

  // The name slides into the emblem, and the menu moves from under one emblem to under the other, both with the scroll.
  useEffect(() => {
    const [barEl, buttonEl, wordEl, anchorEl] = [bar.current!, barButton.current!, word.current!, anchor.current!];
    const side = lang === 'ar' ? 1 : -1;
    let dx = 0;
    let dy = 0;

    return trackScroll(
      null,
      ({ y }) => {
        const scrolled = Math.min(1, y / COLLAPSE_AT);
        const progress = prefersReducedMotion() ? Math.floor(scrolled) : scrolled;
        const gone = progress === 1;
        wordEl.style.transform = `translate3d(${side * progress * 100}%,0,0)`;
        wordEl.style.opacity = String(1 - progress);
        wordEl.parentElement!.style.pointerEvents = gone ? 'none' : '';
        if (gone) wordEl.setAttribute('aria-hidden', 'true');
        else wordEl.removeAttribute('aria-hidden');
        anchorEl.style.transform = `translate3d(${Math.round((1 - progress) * dx)}px,${Math.round((1 - progress) * dy)}px,0)`;
      },
      () => {
        const button = buttonEl.getBoundingClientRect();
        dx = side === 1 ? button.right - (document.documentElement.clientWidth - FLOAT_EDGE) : button.left - FLOAT_EDGE;
        dy = barEl.getBoundingClientRect().bottom + window.scrollY + GAP - FLOAT_MENU_TOP;
      },
    );
  }, [lang]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-brain]')) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      (floatButton.current ?? barButton.current)?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const toggle = () => {
    playSfxFromGesture('select');
    setOpen(!open);
  };
  const close = () => setOpen(false);

  const backToTop = () => {
    close();
    const behavior = prefersReducedMotion() ? 'instant' : 'smooth';
    window.scrollTo({ top: 0, behavior });
    // The dossier's window never scrolls; its open tab does.
    document.getElementById('workspace-scroller')?.scrollTo({ top: 0, behavior });
  };

  const button = { open, label: copy.menu, onClick: toggle };

  return (
    <>
      <header className={className} data-collapsed={collapsed || undefined} data-testid="navbar">
        <div ref={bar} className={s.hud}>
          <div className={s.brand} data-brain>
            <BrainButton ref={barButton} {...button} className="h-11 w-10 place-items-center" />
            {/* For a mouse or a tap only: the button beside it does the same for everyone else. */}
            <span className={s.wordclip} onClick={toggle} data-clipped data-testid="wordmark">
              <span ref={word} dir="ltr" className={s.wordmark}>
                PetaByteMind
              </span>
            </span>
          </div>
          {children}
          <SfxToggle lang={lang} />
          <LanguageToggle lang={lang} path={path} onSwitch={onSwitch} onSelect={close} />
        </div>
      </header>

      {collapsed && (
        <div className="pointer-events-none fixed start-4 top-4 z-30" data-brain data-testid="brain-hud">
          <BrainButton ref={floatButton} {...button} className="pointer-events-auto w-12 justify-items-center gap-1 py-1 shadow-pixel">
            <BrainCharge rtl={lang === 'ar'} />
          </BrainButton>
        </div>
      )}

      <div ref={anchor} className="pointer-events-none fixed start-4 top-[88px] z-30" data-brain>
        <div
          id={MENU_ID}
          hidden={!open}
          className={`${s.menu} pointer-events-auto w-56 border-2 border-accent-soft bg-ground p-2 shadow-pixel`}
          // Any choice that leads somewhere closes it, so the Back button does not find it open.
          onClick={(e) => (e.target as Element).closest('a') && close()}
        >
          <HomeLink lang={lang}>
            <Emblem size={24} /> {copy.home}
          </HomeLink>
          <nav aria-label={copy.label}>
            <SiteLinks lang={lang} path={path} />
            <Link href={`/${lang}${INFO_PATH}`}>{CONTACT[lang].info}</Link>
          </nav>
          <SfxToggle lang={lang} row />
          <button type="button" className={s.top} onClick={backToTop}>
            <span aria-hidden="true">▲</span> {copy.top}
          </button>
          <LanguageToggle lang={lang} path={path} onSwitch={onSwitch} onSelect={close} testId="lang-toggle-menu" />
        </div>
      </div>
    </>
  );
}

interface ButtonProps {
  ref: Ref<HTMLButtonElement>;
  open: boolean;
  label: string;
  onClick: () => void;
  className: string;
  children?: ReactNode;
}

function BrainButton({ ref, open, label, onClick, className, children }: ButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={`grid shrink-0 border-2 bg-ground hover:border-accent-soft active:translate-x-px active:translate-y-px ${open ? 'border-spark' : 'border-accent'} ${className}`}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={MENU_ID}
      aria-label={label}
      onClick={onClick}
    >
      <Emblem size={36} />
      {children}
    </button>
  );
}

/** Links to the homepage's sections and to the dossier. On the homepage itself the first three only scroll. */
export function SiteLinks({ lang, path = '' }: { lang: Language; path?: string }) {
  const copy = LANDING[lang].nav;
  const sections = [
    ['#content', copy.content],
    ['#ask', copy.ask],
    ['#follow', copy.follow],
  ] as const;

  return (
    <>
      {sections.map(([hash, label]) =>
        path ? (
          <Link key={hash} href={`/${lang}${hash}`}>
            {label}
          </Link>
        ) : (
          <a key={hash} href={hash}>
            {label}
          </a>
        ),
      )}
      <Link href={`/${lang}/about`}>{copy.about}</Link>
    </>
  );
}
