import { useSyncExternalStore } from 'react';

/** A playful score for this browser tab only. It survives a reload and a language switch, and is never sent anywhere. */
const STORAGE_KEY = 'pbm:xp';
const listeners = new Set<() => void>();
let xp: number | undefined;

function read() {
  if (xp === undefined) {
    try {
      xp = Number(sessionStorage.getItem(STORAGE_KEY)) || 0;
    } catch {
      xp = 0; // Storage is blocked.
    }
  }
  return xp;
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export function addXp(amount: number) {
  xp = read() + amount;
  try {
    sessionStorage.setItem(STORAGE_KEY, String(xp));
  } catch {
    // The score lasts until the page is left.
  }
  listeners.forEach((notify) => notify());
}

export const useXp = () => useSyncExternalStore(subscribe, read, () => 0);
