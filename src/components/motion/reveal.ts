import { playSfx, type SfxName } from '@/lib/arcadeSfx';
import { prefersReducedMotion } from './scroll';

/*
 * Entrances. The markup only names what can move:
 *   data-reveal="key"  locks in, in steps, when it scrolls into view
 *   data-fill="key"    a segmented bar that fills when it scrolls into view
 *   data-boot         with data-reveal: also plays from CSS on load, for what is already on screen
 *   data-once="key"    a one-shot extra (XP pop, phone ring) when it is half in view,
 *                      with the sound named in data-sfx
 * This script then sets data-state="wait" or "play", and src/app/motion.css does the rest.
 *
 * Nothing can stay hidden: the server sends everything visible, only this script hides, and only what is still below the
 * screen. If it never runs, or motion is reduced, or IntersectionObserver is missing, everything simply stays visible.
 */

/** Played since the page was loaded. Outlives remounts, so changing tab or language never replays anything. */
const seen = new Set<string>();
let hydrated = false;

const keyOf = (el: HTMLElement) =>
  el.dataset.once ? `once:${el.dataset.once}` : el.dataset.fill ? `fill:${el.dataset.fill}` : `reveal:${el.dataset.reveal}`;

export function startReveals(root: HTMLElement, scroller: HTMLElement | null) {
  // On the first load the browser has already painted what is on screen, so hiding it again would flash.
  const alreadyPainted = !hydrated;
  hydrated = true;
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) return () => {};

  const bounds = () => (scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight });
  const waiting = new Set<HTMLElement>();

  const finish = (el: HTMLElement, animate: boolean) => {
    waiting.delete(el);
    entrances.unobserve(el);
    seen.add(keyOf(el));
    if (animate) el.dataset.state = 'play';
    else delete el.dataset.state;
  };

  const entrances = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && finish(e.target as HTMLElement, true)),
    { root: scroller, rootMargin: '0px 0px -8% 0px' },
  );
  const extras = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        extras.unobserve(el);
        seen.add(keyOf(el));
        el.dataset.state = 'play';
        playSfx(el.dataset.sfx as SfxName);
      }),
    { root: scroller, threshold: 0.5 },
  );

  // Read every position first, then write, so this costs one layout.
  const { bottom } = bounds();
  const fresh = [...root.querySelectorAll<HTMLElement>('[data-reveal], [data-fill]')].filter((el) => !seen.has(keyOf(el)));
  const onScreen = fresh.map((el) => el.getBoundingClientRect().top < bottom);
  fresh.forEach((el, i) => {
    if (onScreen[i]) return finish(el, !alreadyPainted && !('boot' in el.dataset));
    el.dataset.state = 'wait';
    waiting.add(el);
    entrances.observe(el);
  });
  root.querySelectorAll<HTMLElement>('[data-once]').forEach((el) => !seen.has(keyOf(el)) && extras.observe(el));

  /** Safety net: shows anything that has reached the screen, or been jumped past, without its observer firing. */
  const sweep = () => {
    if (!waiting.size) return;
    const area = bounds();
    const reached = [...waiting].map((el) => [el, el.getBoundingClientRect()] as const).filter(([, box]) => box.top < area.bottom);
    reached.forEach(([el, box]) => finish(el, box.bottom > area.top));
  };
  let idle = 0;
  const onScroll = () => {
    window.clearTimeout(idle);
    idle = window.setTimeout(sweep, 120);
  };
  const onFocus = (e: FocusEvent) => [...waiting].forEach((el) => el.contains(e.target as Node) && finish(el, true));
  const showAll = () => [...waiting].forEach((el) => finish(el, false));

  const target = scroller ?? window;
  target.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('hashchange', sweep);
  window.addEventListener('pageshow', sweep);
  window.addEventListener('beforeprint', showAll);
  root.addEventListener('focusin', onFocus);

  return () => {
    window.clearTimeout(idle);
    entrances.disconnect();
    extras.disconnect();
    waiting.forEach((el) => delete el.dataset.state);
    target.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    window.removeEventListener('hashchange', sweep);
    window.removeEventListener('pageshow', sweep);
    window.removeEventListener('beforeprint', showAll);
    root.removeEventListener('focusin', onFocus);
  };
}
