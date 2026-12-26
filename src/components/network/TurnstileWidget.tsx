'use client';

import { useEffect, useEffectEvent, useRef } from 'react';
import type { TurnstileKeyResponse } from '@/lib/contracts';

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
      remove: (id: string) => void;
    };
  }
}

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** Wrong key or address: Cloudflare will not recover from these by retrying. */
const SETUP_ERROR = /^(110|400)/;

let keyPromise: Promise<string> | null = null;
/** Asks the Worker, never the build, so a missing key can only ever show as a fault. */
function loadSiteKey(): Promise<string> {
  keyPromise ??= fetch('/api/turnstile')
    .then((res) => res.json() as Promise<TurnstileKeyResponse>)
    .then(({ siteKey }) => {
      if (!siteKey) throw new Error('turnstile not configured');
      return siteKey;
    })
    .catch((err) => {
      keyPromise = null;
      throw err;
    });
  return keyPromise;
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = SCRIPT_SRC;
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => {
      scriptPromise = null;
      reject(new Error('turnstile load failed'));
    };
    document.head.appendChild(el);
  });
  return scriptPromise;
}

interface Props {
  onToken: (token: string | null) => void;
  /** The check cannot run at all: not configured, blocked by the browser, or refused by Cloudflare. */
  onFail: () => void;
  language: 'en' | 'ar';
  resetSignal: number;
}

export function TurnstileWidget({ onToken, onFail, language, resetSignal }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);
  const emitToken = useEffectEvent(onToken);
  const fail = useEffectEvent(() => {
    onToken(null);
    onFail();
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadSiteKey(), loadScript()])
      .then(([siteKey]) => {
        if (cancelled || !ref.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(ref.current, {
          sitekey: siteKey,
          theme: 'dark',
          size: 'flexible',
          language,
          callback: (t: string) => emitToken(t),
          'expired-callback': () => emitToken(null),
          'error-callback': (code: string) => {
            if (SETUP_ERROR.test(code)) fail();
            else emitToken(null);
          },
        });
      })
      .catch(() => !cancelled && fail());

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [language]);

  useEffect(() => {
    if (resetSignal && widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetSignal]);

  // The widget's own height, so nothing below it moves when it arrives.
  return <div ref={ref} className="min-h-[72px]" data-testid="turnstile" />;
}
