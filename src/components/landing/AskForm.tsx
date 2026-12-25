'use client';

import { useSyncExternalStore } from 'react';
import { WHATSAPP_URL, X_COMPOSE_URL, type AskCopy } from '@/data/landing';
import s from './landing.module.css';

// Switching language remounts the page, so the unsent question lives outside React to survive it.
let draft = '';
const listeners = new Set<() => void>();

function setDraft(value: string) {
  draft = value;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

/** Opens WhatsApp or X with the question filled in. Nothing is sent to this site. */
export function AskForm({ copy }: { copy: AskCopy }) {
  const value = useSyncExternalStore(subscribe, () => draft, () => '');
  const question = value.trim();

  return (
    <>
      <label className={s.label} htmlFor="question">
        {copy.label}
      </label>
      <textarea
        className={s.input}
        id="question"
        maxLength={240}
        rows={3}
        placeholder={copy.placeholder}
        value={value}
        onChange={(e) => setDraft(e.target.value)}
      />
      <div className={s.cta}>
        <a
          className={`${s.btn} ${s.go}`}
          href={`${WHATSAPP_URL}?text=${encodeURIComponent(copy.greeting + question)}`}
          target="_blank"
          rel="noopener"
        >
          {copy.whatsapp}
        </a>
        <a
          className={`${s.btn} ${s.alt}`}
          href={`${X_COMPOSE_URL}?text=${encodeURIComponent(`@PetaByteMind ${question}`)}`}
          target="_blank"
          rel="noopener"
        >
          {copy.x}
        </a>
      </div>
      <p className={`${s.prose} ${s.note}`}>{copy.note}</p>
    </>
  );
}
