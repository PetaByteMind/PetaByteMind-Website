import type { Language } from '@/types';
import { LANDING } from '@/data/landing';
import page from '@/components/landing/landing.module.css';
import { SiteLinks, SiteNav } from './SiteNav';
import s from './nav.module.css';

export function HubNavbar({ lang }: { lang: Language }) {
  return (
    <SiteNav lang={lang} className={`${s.bar} ${page.wrap}`} floats>
      <nav className={s.links} aria-label={LANDING[lang].nav.label}>
        <SiteLinks lang={lang} />
      </nav>
    </SiteNav>
  );
}
