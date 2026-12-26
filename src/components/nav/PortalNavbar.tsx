import type { Language } from '@/types';
import page from '@/components/landing/landing.module.css';
import { RewindButton } from '@/components/shell/RewindToHub';
import { PORTAL_PATH } from '@/data/portal';
import { SiteNav } from './SiteNav';
import s from './nav.module.css';

export function PortalNavbar({ lang }: { lang: Language }) {
  return (
    <SiteNav lang={lang} path={PORTAL_PATH} className={`${s.bar} ${page.wrap}`} floats>
      <RewindButton />
      <span className="ms-auto" />
    </SiteNav>
  );
}
