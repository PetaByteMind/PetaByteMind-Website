'use client';

import React, { createContext, useContext, useState } from 'react';
import { ABOUT } from '@/data/about';
import { ABOUT_META } from '@/lib/i18n';
import type { Language, Direction } from '@/types';

interface DirectionContextValue {
  language: Language;
  direction: Direction;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  /** Interface text in the current language. */
  copy: (typeof ABOUT)[Language];
}

const DirectionContext = createContext<DirectionContextValue | null>(null);

export function DirectionProvider({
  children,
  initialLanguage,
}: {
  children: React.ReactNode;
  initialLanguage: Language;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);
  const direction: Direction = language === 'ar' ? 'rtl' : 'ltr';

  // Both languages are already loaded, so switch in place and only rewrite the URL. A router navigation would remount
  // the page, losing the open tab and anything typed into the request form.
  const setLanguage = (lang: Language) => {
    if (lang === language) return;
    setLanguageState(lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang);
    document.title = ABOUT_META[lang].title;
    window.history.replaceState(null, '', `/${lang}/about`);
  };

  return (
    <DirectionContext.Provider
      value={{
        language,
        direction,
        setLanguage,
        toggleLanguage: () => setLanguage(language === 'en' ? 'ar' : 'en'),
        copy: ABOUT[language],
      }}
    >
      {children}
    </DirectionContext.Provider>
  );
}

export function useDirection() {
  const context = useContext(DirectionContext);
  if (!context) {
    throw new Error('useDirection must be used within a DirectionProvider');
  }
  return context;
}
