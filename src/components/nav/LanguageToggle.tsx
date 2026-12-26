import type { MouseEvent } from 'react';
import Link from 'next/link';
import type { Language } from '@/types';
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
