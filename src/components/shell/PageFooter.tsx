import Link from 'next/link';
import type { Language } from '@/types';
import page from '@/components/landing/landing.module.css';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { CONTACT, INFO_PATH } from '@/data/contact';

/** The short footer of the personal links page and the Info page. */
export function PageFooter({ lang, path }: { lang: Language; path: string }) {
  return (
    <footer className={page.footer}>
      <div className={page.wrap}>
        <div className={page.id}>
          <HomeLink lang={lang} className="-mx-2.5 grid size-11 place-items-center">
            <Emblem size={24} />
          </HomeLink>
          <bdi>© 2026 PetaByteMind</bdi>
        </div>
        {path === INFO_PATH ? (
          <bdi className={page.handle}>@PetaByteMind</bdi>
        ) : (
          <Link href={`/${lang}${INFO_PATH}`} className={page.footLink}>
            {CONTACT[lang].info}
          </Link>
        )}
      </div>
    </footer>
  );
}
