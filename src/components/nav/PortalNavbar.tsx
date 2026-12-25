'use client';

import type { Language } from '@/types';
import page from '@/components/landing/landing.module.css';
import { RewindButton } from '@/components/shell/RewindToHub';
import { PORTAL_PATH } from '@/data/portal';
import { SiteBar } from './SiteBar';
import s from './nav.module.css';

export function PortalNavbar({ lang }: { lang: Language }) {
  return (
    <header className={`${s.bar} ${page.wrap}`} data-testid="navbar">
      <SiteBar lang={lang} path={PORTAL_PATH}>
        <RewindButton />
        <span className="ms-auto" />
      </SiteBar>
    </header>
  );
}
