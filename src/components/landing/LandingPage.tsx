import Image from 'next/image';
import Link from 'next/link';
import type { Language } from '@/types';
import { LANDING, SOCIAL_LINKS } from '@/data/landing';
import { AskForm } from './AskForm';
import s from './landing.module.css';

const LANGUAGE_LINKS = [
  { lang: 'en', label: 'EN', name: 'English' },
  { lang: 'ar', label: 'عربي', name: 'عربي' },
] as const;

const BAR_TONE = { accent: '', spark: s.barSpark, hp: s.barHp };

/** Decorative sprite from public/brand/sprites. next/image serves SVG files as they are. */
function Sprite({ name, size, className }: { name: string; size: number; className?: string }) {
  return <Image src={`/brand/sprites/${name}.svg`} width={size} height={size} alt="" className={className} />;
}

function Corners() {
  return [0, 1, 2, 3].map((i) => <i key={i} className={s.corner} aria-hidden="true" />);
}

export function LandingPage({ lang }: { lang: Language }) {
  const { skip, nav, hero, host, hub, ask, social } = LANDING[lang];

  return (
    <div className={s.page}>
      <a className={s.skip} href="#main">
        {skip}
      </a>

      <header className={`${s.bar} ${s.wrap}`}>
        <div className={s.hud}>
          <a className={s.brand} href="#main" aria-label="PetaByteMind">
            <Sprite name="emblem-small" size={32} />
            <span dir="ltr">PetaByteMind</span>
          </a>
          <nav className={s.links} aria-label={nav.label}>
            <a href="#hub">{nav.hub}</a>
            <a href="#ask">{nav.ask}</a>
            <a href="#follow">{nav.follow}</a>
          </nav>
          <div className={s.lang} role="group" aria-label="Language / اللغة" data-testid="lang-toggle">
            {LANGUAGE_LINKS.map((l) => (
              <Link
                key={l.lang}
                href={`/${l.lang}`}
                hrefLang={l.lang}
                lang={l.lang}
                scroll={false}
                aria-label={l.name}
                aria-current={l.lang === lang ? 'true' : undefined}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main id="main">
        <section className={s.hero}>
          <div className={s.wrap}>
            <div className={s.pitch}>
              <div className={s.plate}>
                <h1 className={s.plateTitle}>{hero.title}</h1>
              </div>
              <p className={s.lead}>{hero.lead}</p>
              <div className={s.cta}>
                <a className={`${s.btn} ${s.go}`} href="#ask">
                  {hero.ask}
                </a>
                <a className={`${s.btn} ${s.alt}`} href="#hub">
                  {hero.explore}
                </a>
              </div>
            </div>

            <div className={s.host}>
              <div className={s.frame}>
                <Corners />
                {/* Drawn at its exact pixel size, so the optimizer must not resample or re-encode it. */}
                <Image src="/brand/portrait.png" width={416} height={384} alt={host.portraitAlt} preload unoptimized />
              </div>
              <div className={s.name}>
                <div className={s.plate}>
                  <h2 className={s.plateTitle}>{host.name}</h2>
                  <p>{host.role}</p>
                </div>
              </div>
              <dl className={s.stats} data-testid="stats">
                {host.stats.map((stat) => (
                  <div key={stat.label}>
                    <div className={s.row}>
                      <dt>{stat.label}</dt>
                      <dd>
                        <bdi>{stat.value}</bdi>
                      </dd>
                    </div>
                    <div className={`${s.meter} ${BAR_TONE[stat.tone]}`} aria-hidden="true">
                      <i />
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className={s.ground} aria-hidden="true">
            <Sprite name="microchip" size={72} />
            <Sprite name="data-cube" size={96} className={s.hop} />
            <Sprite name="hex-coin" size={48} />
            <Sprite name="hex-coin" size={48} />
          </div>
        </section>

        <section className={s.hub} id="hub">
          <div className={s.wrap}>
            <header>
              <h2 className={s.big}>{hub.title}</h2>
              <p>{hub.lead}</p>
            </header>
            <div className={s.cards}>
              {hub.cards.map((card) => (
                <article key={card.title} className={s.window}>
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

        <section className={s.ask} id="ask">
          <div className={s.wrap}>
            <div className={s.frame}>
              <Corners />
              <Sprite name="orange-phone" size={288} className={s.phone} />
              <div>
                <h2 className={s.big}>{ask.title}</h2>
                <p className={s.prose}>{ask.lead}</p>
                <AskForm copy={ask} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer} id="follow">
        <div className={s.wrap}>
          <div className={s.id}>
            <Sprite name="emblem-favicon" size={16} />
            <bdi>© 2026 PetaByteMind</bdi>
          </div>
          <nav aria-label={social} data-testid="social-links">
            <bdi className={s.handle}>@PetaByteMind</bdi>
            {SOCIAL_LINKS.map((link) => (
              <a key={link.href} href={link.href} target="_blank" rel="noopener">
                {link.label[lang]}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
}
