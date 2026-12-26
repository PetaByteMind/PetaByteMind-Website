import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Language } from '@/types';
import { Corners } from '@/components/landing/Corners';
import { PixelIcon } from '@/components/landing/PixelIcon';
import page from '@/components/landing/landing.module.css';
import { EmailCard } from '@/components/contact/EmailCard';
import { PageFooter } from '@/components/shell/PageFooter';
import { PortalNavbar } from '@/components/nav/PortalNavbar';
import { RewindIcon, RewindProvider } from '@/components/shell/RewindToHub';
import { HomeLink } from '@/components/ui/HomeLink';
import { DirectionProvider } from '@/context/DirectionContext';
import { CONTACT } from '@/data/contact';
import { PERSONAL_LINKS, PORTAL, PORTAL_PATH } from '@/data/portal';
import { BonusBlocks } from './BonusBlocks';
import { LinkCard } from './LinkCard';
import { CopyHandle, XpBadge } from './PlayerTools';
import { PortalMotion } from './PortalMotion';
import s from './portal.module.css';

/** Mohammed's personal accounts, at /[lang]/m11f20. */
export function PortalPage({ lang }: { lang: Language }) {
  const t = PORTAL[lang];

  return (
    <DirectionProvider initialLanguage={lang}>
      <RewindProvider>
        <div className={`${page.page} ${s.portal}`}>
          <a className={page.skip} href="#links">
            {t.skip}
          </a>
          <PortalMotion lang={lang} />

          <PortalNavbar lang={lang} path={PORTAL_PATH} />

          <main className={s.stage}>
            <div className={s.column}>
              <section className={`${page.frame} ${s.player}`} data-testid="player-card">
                <Corners />
                {/* Shown at half its drawn size, so its pixels stay whole. */}
                <div className={s.portrait}>
                  <Image src="/brand/portrait.png" width={208} height={192} alt={t.portraitAlt} preload unoptimized />
                </div>
                <div className={s.id}>
                  <div className={s.top}>
                    <p className={s.badge}>
                      <PixelIcon name="star" />
                      {t.stage}
                    </p>
                    <XpBadge lang={lang} />
                  </div>
                  <h1 className={s.name}>{t.name}</h1>
                  <p className={s.role}>{t.role}</p>
                </div>
                <div className={s.tools}>
                  <CopyHandle lang={lang} />
                  <div className={s.jumps}>
                    <Link className={`${page.btn} ${page.go}`} href={`/${lang}/about`}>
                      {t.dossier}
                    </Link>
                    <HomeLink lang={lang} className={`${page.btn} ${page.alt}`}>
                      {t.hub}
                    </HomeLink>
                  </div>
                </div>
              </section>
            </div>

            <BonusBlocks lang={lang} />

            <section className={`${s.column} scroll-mt-6`} id="links">
              <header className={s.heading}>
                <h2 className={page.big}>{t.links}</h2>
                <p>{t.lead}</p>
              </header>
              <ul className={s.links}>
                <li data-boot data-reveal="portal-email" style={{ '--i': 0 } as CSSProperties}>
                  <EmailCard lang={lang} to="personal" icon="mail" label={CONTACT[lang].email} tone="action" />
                </li>
                {PERSONAL_LINKS.map(({ id, href, label, detail, tone }, i) => (
                  <li key={id} data-boot data-reveal={`portal-${id}`} style={{ '--i': i + 1 } as CSSProperties}>
                    <LinkCard href={href} tone={tone} testId={`link-${id}`}>
                      {[0, 1, 2, 3].map((n) => (
                        <i key={n} className={s.bolt} aria-hidden="true" />
                      ))}
                      <span className={s.icon}>
                        <PixelIcon name={id} size={36} />
                      </span>
                      <span className={s.text}>
                        <span className={s.label}>{label[lang]}</span>{' '}
                        {typeof detail === 'string' ? (
                          <bdi dir="ltr" className={s.detail}>
                            {detail}
                          </bdi>
                        ) : (
                          <span className={s.detail}>{detail[lang]}</span>
                        )}{' '}
                        <span className="sr-only">{t.newTab}</span>
                      </span>
                      <span className={s.chevron}>
                        {/* ◀◀ turned to point the way the page reads */}
                        <RewindIcon className="w-[27px] -scale-x-100 rtl:scale-x-100" />
                      </span>
                    </LinkCard>
                  </li>
                ))}
              </ul>
            </section>
          </main>

          <PageFooter lang={lang} path={PORTAL_PATH} />
        </div>
      </RewindProvider>
    </DirectionProvider>
  );
}
