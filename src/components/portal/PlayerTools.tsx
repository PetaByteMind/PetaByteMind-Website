'use client';

import { useEffect, useRef, useState } from 'react';
import type { Language } from '@/types';
import { PixelIcon } from '@/components/landing/PixelIcon';
import { PixelSprite } from '@/components/ui/PixelSprite';
import { HANDLE, PORTAL } from '@/data/portal';
import { playSfxFromGesture } from '@/lib/arcadeSfx';
import { addXp, useXp } from './xp';
import s from './portal.module.css';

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

export function CopyHandle({ lang }: { lang: Language }) {
  const t = PORTAL[lang];
  const [toast, setToast] = useState<{ id: number; ok: boolean } | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    // Started now, as Safari only allows sound from inside the tap itself.
    playSfxFromGesture('coinPop');
    const ok = await copyText(HANDLE);
    if (ok) addXp(10);
    setToast({ id: Date.now(), ok });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), TOAST_MS);
  };

  return (
    <div className={s.handle}>
      <bdi dir="ltr" className={s.handleText}>
        {HANDLE}
      </bdi>
      <button type="button" className={s.copy} onClick={copy} aria-label={t.copyLabel} data-testid="copy-handle">
        <PixelIcon name={toast?.ok ? 'check' : 'copy'} />
        <span aria-hidden="true">{t.copy}</span>
      </button>
      {/* Always present, so screen readers announce the text when it appears. */}
      <span role="status" className={s.toastArea} data-testid="copy-toast">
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
