import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Language } from '@/types';
import { Address } from '@/components/contact/Address';
import { CopyButton } from '@/components/contact/CopyButton';
import { EmailCard } from '@/components/contact/EmailCard';
import { MailLink } from '@/components/contact/MailLink';
import { Corners } from '@/components/landing/Corners';
import { PixelIcon } from '@/components/landing/PixelIcon';
import page from '@/components/landing/landing.module.css';
import { PortalNavbar } from '@/components/nav/PortalNavbar';
import { PortalMotion } from '@/components/portal/PortalMotion';
import portal from '@/components/portal/portal.module.css';
import { PageFooter } from '@/components/shell/PageFooter';
import { RewindProvider } from '@/components/shell/RewindToHub';
import { HomeLink } from '@/components/ui/HomeLink';
import { DirectionProvider } from '@/context/DirectionContext';
import { CONTACT, EMAILS, INFO_PATH } from '@/data/contact';
import { INFO } from '@/data/info';
import { PORTAL, PORTAL_PATH } from '@/data/portal';
import s from './info.module.css';

/** Who to write to and what PetaByteMind is, at /[lang]/info. */
export function InfoPage({ lang }: { lang: Language }) {
  const t = INFO[lang];
  const contact = CONTACT[lang];

  return (
    <DirectionProvider initialLanguage={lang}>
      <RewindProvider>
        <div className={`${page.page} ${portal.portal}`}>
          <a className={page.skip} href="#contact">
            {t.skip}
          </a>
          <PortalMotion lang={lang} />

          <PortalNavbar lang={lang} path={INFO_PATH} />

          <main className={portal.stage}>
            <section className={`${portal.column} scroll-mt-6`} id="contact">
              <p className={page.stage}>
                <PixelIcon name="star" />
                {t.stage}
              </p>
              <header className={`${portal.heading} ${s.heading}`}>
                <h1 className={page.big}>{t.title}</h1>
                <p>{t.lead}</p>
              </header>

              <article className={`${page.frame} ${s.primary}`} data-testid="channel-info">
                <Corners />
                <Image src="/brand/sprites/orange-phone.svg" width={144} height={144} alt="" className={s.phone} />
                <div className={s.body}>
                  <h2 className={s.title}>{t.general.title}</h2>
                  <p>{t.general.body}</p>
                  <Address of="info" className={s.address} />
                  <div className={s.actions}>
                    <MailLink to="info" label={t.general.write} className={`${page.btn} ${page.go}`}>
                      <PixelIcon name="mail" />
                      {t.general.write}
                    </MailLink>
                    <span className={s.copyCell}>
                      <CopyButton
                        lang={lang}
                        value={EMAILS.info}
                        label={`${contact.copyAddress} ${EMAILS.info}`}
                        id="info"
                        className={`${page.btn} ${page.alt}`}
                        toastClass={s.toast}
                      />
                    </span>
                  </div>
                </div>
              </article>

              <div className={s.channels}>
                <div data-boot data-reveal="info-support" style={{ '--i': 0 } as CSSProperties}>
                  <EmailCard lang={lang} to="support" icon="headset" label={contact.support} tone="accent" note={t.support.body} />
                </div>
                <div data-boot data-reveal="info-personal" style={{ '--i': 1 } as CSSProperties}>
                  <EmailCard lang={lang} to="personal" icon="person" label={t.personal.title} tone="spark" note={t.personal.body} />
                  <Link href={`/${lang}${PORTAL_PATH}`} className={s.more}>
                    {t.personal.links} (<bdi dir="ltr">@M11F20</bdi>)
                  </Link>
                </div>
              </div>
            </section>

            <section className={`${portal.column} ${s.about}`} data-reveal="info-about">
              <h2 className={page.big}>{t.about.title}</h2>
              <dl>
                {t.about.points.map(({ title, body }) => (
                  <div key={title}>
                    <dt>{title}</dt>
                    <dd>{body}</dd>
                  </div>
                ))}
              </dl>
              <nav aria-label={t.explore} className={s.explore}>
                <HomeLink lang={lang} className={`${page.btn} ${page.alt}`}>
                  {PORTAL[lang].hub}
                </HomeLink>
                <Link className={`${page.btn} ${page.alt}`} href={`/${lang}/about`}>
                  {PORTAL[lang].dossier}
                </Link>
              </nav>
            </section>
          </main>

          <PageFooter lang={lang} path={INFO_PATH} />
        </div>
      </RewindProvider>
    </DirectionProvider>
  );
}
