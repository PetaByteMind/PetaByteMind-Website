'use client';

import type { ReactNode } from 'react';
import { playSfx, playSfxFromGesture } from '@/lib/arcadeSfx';
import s from './portal.module.css';

interface Props {
  href: string;
  tone: string;
  testId: string;
  children: ReactNode;
}

/** One personal account. Its contents come from the server; this part only adds the sounds. */
export function LinkCard({ href, tone, testId, children }: Props) {
  return (
    <a
      className={s.card}
      data-tone={tone}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => playSfxFromGesture('select')}
      // A touch also "enters", just before its click, and would play both sounds.
      onPointerEnter={(e) => e.pointerType === 'mouse' && playSfx('hover')}
      data-testid={testId}
    >
      {children}
    </a>
  );
}
