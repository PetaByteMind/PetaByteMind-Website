'use client';

import type { ReactNode } from 'react';
import { EMAILS } from '@/data/contact';
import { playSfx, playSfxFromGesture } from '@/lib/arcadeSfx';

interface Props {
  to: keyof typeof EMAILS;
  /** What the link says before the address, for screen readers. */
  label: string;
  className: string;
  tone?: string;
  children: ReactNode;
}

/** Opens the visitor's mail app. Its contents come from the server; this part only adds the sounds. */
export function MailLink({ to, label, className, tone, children }: Props) {
  return (
    <a
      href={`mailto:${EMAILS[to]}`}
      aria-label={`${label}: ${EMAILS[to]}`}
      className={className}
      data-tone={tone}
      onClick={() => playSfxFromGesture('select')}
      // A touch also "enters", just before its click, and would play both sounds.
      onPointerEnter={(e) => e.pointerType === 'mouse' && playSfx('hover')}
      data-testid={`email-${to}`}
    >
      {children}
    </a>
  );
}
