'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Language } from '@/types';
import { PixelSprite } from '@/components/ui/PixelSprite';
import { PORTAL, PORTAL_PATH } from '@/data/portal';
import { playSfxFromGesture } from '@/lib/arcadeSfx';
import s from './portal.module.css';

/** Mohammed's name, wherever it opens his personal links. */
export function NameLink({ lang, children }: { lang: Language; children: ReactNode }) {
  return (
    <Link
      href={`/${lang}${PORTAL_PATH}`}
      className={s.nameLink}
      aria-label={PORTAL[lang].open}
      onClick={() => playSfxFromGesture('select')}
      data-testid="name-link"
    >
      {children}
      <PixelSprite name="spark" size={16} className={s.nameSpark} />
    </Link>
  );
}
