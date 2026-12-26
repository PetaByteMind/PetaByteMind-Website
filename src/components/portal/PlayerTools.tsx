'use client';

import type { Language } from '@/types';
import contact from '@/components/contact/contact.module.css';
import { CopyButton } from '@/components/contact/CopyButton';
import { PixelSprite } from '@/components/ui/PixelSprite';
import { HANDLE, PORTAL } from '@/data/portal';
import { useXp } from './xp';
import s from './portal.module.css';

export function CopyHandle({ lang }: { lang: Language }) {
  return (
    <div className={`${contact.bar} ${s.handle}`}>
      <bdi dir="ltr" className={s.handleText}>
        {HANDLE}
      </bdi>
      <CopyButton lang={lang} value={HANDLE} label={PORTAL[lang].copyLabel} id="handle" toastClass={s.toastArea} />
    </div>
  );
}

export function XpBadge({ lang }: { lang: Language }) {
  const xp = useXp();
  return (
    <p className={s.xp} role="status" aria-label={`${PORTAL[lang].xp}: ${xp}`} data-testid="xp-badge">
      <PixelSprite name="hex-coin" size={16} />
      <span dir="ltr">
        XP <b>{xp}</b>
      </span>
    </p>
  );
}
