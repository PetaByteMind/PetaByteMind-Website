'use client';

import { useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { WHATSAPP_URL, X_COMPOSE_URL, type AskCopy } from '@/data/landing';
import { PixelIcon } from './PixelIcon';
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
  const [attempted, setAttempted] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const missing = attempted && !question;

  const requireQuestion = (e: MouseEvent) => {
    if (question) return;
    e.preventDefault();
    setAttempted(true);
    input.current?.focus();
  };

  return (
    <>
      <label className={s.label} htmlFor="question">
        {copy.label}
      </label>
      <textarea
        ref={input}
        className={s.input}
        id="question"
        maxLength={240}
        rows={3}
        placeholder={copy.placeholder}
        value={value}
        onChange={(e) => {
          setAttempted(false);
          setDraft(e.target.value);
        }}
        aria-invalid={missing || undefined}
        aria-describedby={missing ? 'question-error' : undefined}
      />
      <p id="question-error" className={s.error} role="alert">
        {missing && copy.empty}
      </p>
      <div className={s.cta}>
        <a
          className={`${s.btn} ${s.go}`}
          href={`${WHATSAPP_URL}?text=${encodeURIComponent(copy.greeting + question)}`}
          target="_blank"
          rel="noopener"
          onClick={requireQuestion}
        >
          <PixelIcon name="whatsapp" />
          {copy.whatsapp}
        </a>
        <a
          className={`${s.btn} ${s.alt}`}
          href={`${X_COMPOSE_URL}?text=${encodeURIComponent(`@PetaByteMind ${question}`)}`}
          target="_blank"
          rel="noopener"
          onClick={requireQuestion}
        >
          <PixelIcon name="x" />
          {copy.x}
        </a>
      </div>
      <p className={`${s.prose} ${s.note}`}>{copy.note}</p>
    </>
  );
}
