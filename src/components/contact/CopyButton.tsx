'use client';

import { useEffect, useRef, useState } from 'react';
import type { Language } from '@/types';
import { PixelIcon } from '@/components/landing/PixelIcon';
import { addXp } from '@/components/portal/xp';
import { CONTACT } from '@/data/contact';
import { playSfxFromGesture } from '@/lib/arcadeSfx';
import s from './contact.module.css';

const TOAST_MS = 1400;

/** The clipboard API needs https, so a phone testing over plain http on the local network takes the older way. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    // 16px stops iPhone zooming in on it.
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    const focused = document.activeElement as HTMLElement | null;
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    field.remove();
    focused?.focus({ preventScroll: true });
    return copied;
  }
}

interface Props {
  lang: Language;
  value: string;
  /** Accessible name. */
  label: string;
  /** Test ids: `copy-<id>` for the button, `copy-<id>-toast` for its message. */
  id: string;
  className?: string;
  /** Where the message shows. Above the button unless told otherwise; the parent must be positioned. */
  toastClass?: string;
}

/** Copies one line of text, then says so for a moment and adds 10 XP. */
export function CopyButton({ lang, value, label, id, className = s.copy, toastClass = s.above }: Props) {
  const t = CONTACT[lang];
  const [toast, setToast] = useState<{ id: number; ok: boolean } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    // Started now, as Safari only allows sound from inside the tap itself.
    playSfxFromGesture('coinPop');
    const ok = await copyText(value);
    if (ok) addXp(10);
    setToast({ id: Date.now(), ok });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  };

  return (
    <>
      <button type="button" className={className} onClick={copy} aria-label={label} data-testid={`copy-${id}`}>
        <PixelIcon name={toast?.ok ? 'check' : 'copy'} />
        <span aria-hidden="true" className={s.copyText}>
          {t.copy}
        </span>
      </button>
      {/* Always present, so screen readers announce the text when it appears. */}
      <span role="status" className={`${s.toastArea} ${toastClass}`} data-testid={`copy-${id}-toast`}>
        {toast && (
          <span key={toast.id} className={s.toast}>
            {toast.ok ? (
              <>
                {t.copied} <bdi dir="ltr">+10 XP</bdi>
              </>
            ) : (
              t.copyFailed
            )}
          </span>
        )}
      </span>
    </>
  );
}
