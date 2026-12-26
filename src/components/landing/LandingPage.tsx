import type { CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Language } from '@/types';
import { SupportButton } from '@/components/contact/EmailCard';
import { CONTACT, INFO_PATH } from '@/data/contact';
import { LANDING, SOCIAL_LINKS } from '@/data/landing';
import { AskForm } from './AskForm';
import { Corners } from './Corners';
import { NameLink } from '@/components/portal/NameLink';
import { Emblem } from '@/components/ui/Emblem';
import { HomeLink } from '@/components/ui/HomeLink';
import { HubMotion } from '@/components/motion/HubMotion';
import { XpPop } from '@/components/motion/XpPop';
import { HubNavbar } from '@/components/nav/HubNavbar';
import { PixelIcon } from './PixelIcon';
import s from './landing.module.css';

const BAR_TONE = { accent: '', spark: s.barSpark, hp: s.barHp };

/** Decorative sprite from public/brand/sprites. next/image serves SVG files as they are. */
function Sprite({ name, size, className }: { name: string; size: number; className?: string }) {
  return <Image src={`/brand/sprites/${name}.svg`} width={size} height={size} alt="" className={className} />;
}

/** Two arcs of signal beside the ringing phone, bulging to the right. */
function Signal({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 8 16" width={32} height={64} shapeRendering="crispEdges" aria-hidden="true" className={`signal ${className}`}>
      <path className="fill-accent" d="M0 4h1v1h-1zM1 5h1v1h-1zM2 6h1v4h-1zM1 10h1v1h-1zM0 11h1v1h-1z" />
      <path className="fill-action" d="M3 1h1v1h-1zM4 2h1v2h-1zM5 4h1v2h-1zM6 6h1v4h-1zM5 10h1v2h-1zM4 12h1v2h-1zM3 14h1v1h-1z" />
    </svg>
  );
}

export function LandingPage({ lang }: { lang: Language }) {
  const { skip, stages, hero, host, hub, ask, social } = LANDING[lang];

  return (
    <div className={s.page}>
      <a className={s.skip} href="#main">
        {skip}
      </a>

      <HubNavbar lang={lang} />
      <HubMotion lang={lang} copy={stages} />

      <main id="main">
        <section className={s.hero} id="hero">
          <div className={s.wrap}>
            <div className={s.pitch}>
              <p className={s.stage}>
                <PixelIcon name="star" />
                {hero.stage}
              </p>
              <div className={s.plate}>
                <h1 className={s.plateTitle}>{hero.title}</h1>
              </div>
              <p className={s.lead}>{hero.lead}</p>
              <div className={s.cta}>
                <a className={`${s.btn} ${s.go}`} href="#ask">
                  {hero.ask}
                </a>
                <a className={`${s.btn} ${s.alt}`} href="#content">
                  {hero.explore}
                </a>
              </div>
            </div>

            <div className={s.host}>
              <div className={s.frame} data-reveal="portrait">
                <Corners />
                {/* Drawn at its exact pixel size, so the optimizer must not resample or re-encode it. */}
                <Image src="/brand/portrait.png" width={416} height={384} alt={host.portraitAlt} preload unoptimized />
              </div>
              <div className={s.name}>
                <div className={s.plate}>
                  <h2 className={s.plateTitle}>
                    <NameLink lang={lang}>{host.name}</NameLink>
                  </h2>
                  <p>{host.role}</p>
                </div>
              </div>
              <dl className={s.stats} data-testid="stats" data-reveal="stats">
                {host.stats.map((stat, i) => (
                  <div key={stat.label}>
                    <div className={s.row}>
                      <dt>{stat.label}</dt>
                      <dd>
                        <bdi>{stat.value}</bdi>
                      </dd>
                    </div>
                    <div className={`${s.meter} ${BAR_TONE[stat.tone]}`} aria-hidden="true" data-fill={stat.tone + i}>
                      <i style={{ width: `${stat.fill}%` }} />
                    </div>
                  </div>
                ))}
              </dl>
              <Link className={`${s.btn} ${s.alt} ${s.dossier}`} href={`/${lang}/about`}>
                {host.dossier}
              </Link>
            </div>
          </div>

          <div className={s.ground} aria-hidden="true">
            <Sprite name="microchip" size={72} />
            <Sprite name="data-cube" size={96} className={s.hop} />
            <Sprite name="hex-coin" size={48} className={s.coin} />
            <Sprite name="hex-coin" size={48} className={s.coin} />
          </div>
        </section>

        <section className={`${s.hub} scroll-mt-20`} id="content">
          <div className={s.wrap}>
            <header data-reveal="content">
              <XpPop id="content" sprite="hex-coin" className="-top-9 end-0" />
              <h2 className={s.big}>{hub.title}</h2>
              <p>{hub.lead}</p>
            </header>
            <div className={s.cards}>
              {hub.cards.map((card, i) => (
                <article key={card.title} className={s.window} data-reveal={`card-${i}`} style={{ '--i': i } as CSSProperties}>
                  <h3 className={s.windowBar}>{card.title}</h3>
                  <div className={s.scene}>
                    <Sprite name={card.sprite} size={96} />
                  </div>
                  <div className={s.windowBody}>
                    <p className={s.prose}>{card.body}</p>
                    <a className={s.more} href={card.href} {...(card.href.startsWith('#') ? {} : { target: '_blank', rel: 'noopener' })}>
                      {card.link}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${s.ask} scroll-mt-20`} id="ask">
          <div className={s.wrap}>
            <div className={s.frame} data-reveal="ask">
              <Corners />
              <div className={s.handset} data-once="ring" data-sfx="phoneRing" data-testid="handset">
                <Signal className="-start-9 -scale-x-100 rtl:scale-x-100" />
                <Sprite name="orange-phone" size={288} className={s.phone} />
                <Signal className="-end-9 rtl:-scale-x-100" />
                {/* The handset is never mirrored, so the free space under its speech bubble is always on the right. */}
                <XpPop id="ask" sprite="spark" className="-right-6 bottom-2 min-[901px]:right-0" />
              </div>
              <div>
                <h2 className={s.big}>{ask.title}</h2>
                <p className={s.prose}>{ask.lead}</p>
                <AskForm copy={ask} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={`${s.footer} scroll-mt-20`} id="follow">
        <div className={s.wrap}>
          <div className={s.id}>
            <HomeLink lang={lang} className="-mx-2.5 grid size-11 place-items-center">
              <Emblem size={24} />
            </HomeLink>
            <bdi>© 2026 PetaByteMind</bdi>
          </div>
          <bdi className={s.handle}>@PetaByteMind</bdi>
          <nav aria-label={social} data-testid="social-links">
            {SOCIAL_LINKS.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener">
                {link.label[lang]}
              </a>
            ))}
          </nav>
          <div className={s.contact} data-testid="footer-contact">
            <SupportButton lang={lang} />
            <Link href={`/${lang}${INFO_PATH}`} className={s.footLink}>
              {CONTACT[lang].info}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
