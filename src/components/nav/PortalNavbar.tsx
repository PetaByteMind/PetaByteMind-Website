import type { Language } from '@/types';
import page from '@/components/landing/landing.module.css';
import { RewindButton } from '@/components/shell/RewindToHub';
import { SiteNav } from './SiteNav';
import s from './nav.module.css';

/** The bar of the personal links page and the Info page. */
export function PortalNavbar({ lang, path }: { lang: Language; path: string }) {
  return (
    <SiteNav lang={lang} path={path} className={`${s.bar} ${page.wrap}`} floats>
      <RewindButton />
      <span className="ms-auto" />
    </SiteNav>
  );
}
