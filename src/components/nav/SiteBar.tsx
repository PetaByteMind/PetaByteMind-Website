import type { MouseEvent, ReactNode } from 'react';
import Link from 'next/link';
import type { Language } from '@/types';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { SfxToggle } from './SfxToggle';
import s from './nav.module.css';

const LANGUAGES = [
  { lang: 'en', label: 'EN', name: 'English' },
  { lang: 'ar', label: 'عربي', name: 'عربي' },
] as const;

interface ToggleProps {
  lang: Language;
  /** The page's address after the language, such as `/about`. */
  path?: string;
  /** Switches in place instead of loading the other language's page. */
  onSwitch?: (lang: Language) => void;
  onSelect?: () => void;
  testId?: string;
}

/** The one top bar, on the homepage and the dossier: emblem and name, the page's own controls, sound, then the language. */
export function SiteBar({ children, ...toggle }: ToggleProps & { children: ReactNode }) {
  return (
    <div className={s.hud}>
      <HomeLink lang={toggle.lang} className={s.brand}>
        <span className="border-2 border-accent">
          <Emblem size={36} />
        </span>
        <span dir="ltr" className={s.wordmark}>
          PetaByteMind
        </span>
      </HomeLink>
      {children}
      <SfxToggle lang={toggle.lang} />
      <LanguageToggle {...toggle} />
    </div>
  );
}

export function LanguageToggle({ lang, path = '', onSwitch, onSelect, testId = 'lang-toggle' }: ToggleProps) {
  const select = (e: MouseEvent, next: Language) => {
    onSelect?.();
    // Leave "open in a new tab" clicks to the browser.
    if (!onSwitch || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onSwitch(next);
  };

  return (
    <div className={s.lang} role="group" aria-label="Language / اللغة" data-testid={testId}>
      {LANGUAGES.map((l) => (
        <Link
          key={l.lang}
          href={`/${l.lang}${path}`}
          hrefLang={l.lang}
          lang={l.lang}
          scroll={false}
          prefetch={onSwitch ? false : undefined}
          aria-label={l.name}
          aria-current={l.lang === lang ? 'true' : undefined}
          onClick={(e) => select(e, l.lang)}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}
