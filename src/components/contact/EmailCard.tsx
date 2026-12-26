import type { Language } from '@/types';
import { PixelIcon, type IconName } from '@/components/landing/PixelIcon';
import portal from '@/components/portal/portal.module.css';
import { CONTACT, EMAILS } from '@/data/contact';
import { Address } from './Address';
import { CopyButton } from './CopyButton';
import { MailLink } from './MailLink';
import s from './contact.module.css';

interface Props {
  lang: Language;
  to: keyof typeof EMAILS;
  icon: IconName;
  label: string;
  tone: 'accent' | 'spark' | 'action';
  note?: string;
}

/** A panel like the personal links: all of it opens the mail app, except the copy button on top of it. */
export function EmailCard({ lang, to, icon, label, tone, note }: Props) {
  return (
    <div className={s.mail}>
      <div className={s.panel}>
        <MailLink to={to} label={label} className={`${portal.card} ${s.mailLink}`} tone={tone}>
          {[0, 1, 2, 3].map((n) => (
            <i key={n} className={portal.bolt} aria-hidden="true" />
          ))}
          <span className={portal.icon}>
            <PixelIcon name={icon} size={36} />
          </span>
          <span className={`${portal.label} ${s.label}`}>{label}</span>
          <Address of={to} className={s.address} />
          {note && <span className={s.note}>{note}</span>}
        </MailLink>
        <span className={s.copyCell}>
          <CopyButton lang={lang} value={EMAILS[to]} label={`${CONTACT[lang].copyAddress} ${EMAILS[to]}`} id={to} />
        </span>
      </div>
    </div>
  );
}

/** The support address in one row, for footers and notes. */
export function SupportButton({ lang }: { lang: Language }) {
  const t = CONTACT[lang];
  return (
    <div className={s.chipBox}>
      <div className={s.bar}>
        <MailLink to="support" label={t.support} className={s.chipLink}>
          <PixelIcon name="headset" />
          <span className={s.chipLabel}>{t.support}</span>
          <Address of="support" className={s.address} />
        </MailLink>
        <CopyButton lang={lang} value={EMAILS.support} label={`${t.copyAddress} ${EMAILS.support}`} id="support" />
      </div>
    </div>
  );
}
