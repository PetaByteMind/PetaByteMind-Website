/*
 * Arcade sound effects, synthesised in the browser: no audio files.
 *
 * Off until the visitor turns them on. Safari only lets a page make sound from inside a tap or key press, so the audio
 * context is created and resumed there and nowhere else. Every audio call may fail quietly: sound is never worth an error.
 */

/** [frequency in Hz, start in ms, length in ms] */
type Note = readonly [number, number, number];
interface Sound {
  wave: 'square' | 'triangle';
  gain: number;
  notes: readonly Note[];
}

const B5 = 987.77;
const C6 = 1046.5;
const E6 = 1318.51;

/** Each is under 180ms and no louder than 0.12. */
const SOUNDS = {
  sfxToggleOn: { wave: 'square', gain: 0.06, notes: [[523.25, 0, 60], [783.99, 60, 90]] },
  checkpoint: { wave: 'triangle', gain: 0.1, notes: [[C6, 0, 35], [E6, 35, 35]] },
  coinPop: { wave: 'square', gain: 0.06, notes: [[B5, 0, 50], [E6, 50, 90]] },
  phoneRing: { wave: 'square', gain: 0.05, notes: [[880, 0, 35], [1108.73, 35, 35], [880, 90, 35], [1108.73, 125, 35]] },
  rewind: { wave: 'square', gain: 0.06, notes: [[1046.5, 0, 30], [783.99, 30, 30], [587.33, 60, 30], [440, 90, 30], [329.63, 120, 30], [246.94, 150, 25]] },
  select: { wave: 'triangle', gain: 0.09, notes: [[783.99, 0, 35], [1174.66, 35, 45]] },
  hover: { wave: 'triangle', gain: 0.035, notes: [[C6, 0, 25]] },
} as const satisfies Record<string, Sound>;

export type SfxName = keyof typeof SOUNDS;

const STORAGE_KEY = 'pbm:sfx';
/** A fast scroll can cross several checkpoints at once; one blip is enough. */
const MIN_GAP_MS = 90;

let enabled: boolean | undefined;
let context: AudioContext | undefined;
const lastPlayed: Partial<Record<SfxName, number>> = {};
const listeners = new Set<() => void>();

export function isSfxOn() {
  if (enabled === undefined) {
    try {
      enabled = localStorage.getItem(STORAGE_KEY) === 'on';
    } catch {
      enabled = false; // Storage is blocked.
    }
  }
  return enabled;
}

/** Call only from a click, tap or key press. */
export function setSfx(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Storage is blocked: the choice lasts until the page is left.
  }
  listeners.forEach((notify) => notify());
  if (on) playSfxFromGesture('sfxToggleOn');
}

export function subscribeSfx(notify: () => void) {
  if (!listeners.size) GESTURES.forEach((type) => window.addEventListener(type, unlock, { capture: true, passive: true }));
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
    if (!listeners.size) GESTURES.forEach((type) => window.removeEventListener(type, unlock, { capture: true }));
  };
}

/** Plays only if sound is on and a tap or key press has already started audio. */
export function playSfx(name: SfxName) {
  if (isSfxOn() && context?.state === 'running') schedule(name);
}

/** For sounds caused directly by a tap or key press, which may also be the one that starts audio. */
export function playSfxFromGesture(name: SfxName) {
  if (!isSfxOn()) return;
  unlock();
  if (context?.state === 'running') schedule(name);
  else context?.resume().then(() => schedule(name), () => {});
}

// Safari counts the end of a touch as a gesture, not its start. Kept for the whole visit, as a phone call or a trip to
// another app can suspend audio again.
const GESTURES = ['pointerup', 'touchend', 'keydown'] as const;

function unlock() {
  if (!isSfxOn()) return;
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') context.resume().catch(() => {});
  } catch {
    // No Web Audio here, or it was refused.
  }
}

function schedule(name: SfxName) {
  const now = performance.now();
  if (!context || now - (lastPlayed[name] ?? -Infinity) < MIN_GAP_MS) return;
  lastPlayed[name] = now;
  try {
    const { wave, gain, notes } = SOUNDS[name];
    const start = context.currentTime + 0.005;
    for (const [frequency, at, length] of notes) {
      const from = start + at / 1000;
      const to = from + length / 1000;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, from);
      // Short ramps at both ends, or each note would click.
      envelope.gain.setValueAtTime(0, from);
      envelope.gain.linearRampToValueAtTime(gain, from + 0.004);
      envelope.gain.setValueAtTime(gain, to - 0.012);
      envelope.gain.linearRampToValueAtTime(0, to);
      oscillator.connect(envelope).connect(context.destination);
      oscillator.start(from);
      oscillator.stop(to);
    }
  } catch {
    // The context was closed or interrupted between the check and the call.
  }
}
