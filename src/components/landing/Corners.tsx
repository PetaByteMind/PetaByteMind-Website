import s from './landing.module.css';

/** The four bolts of a `.frame` panel. */
export function Corners() {
  return [0, 1, 2, 3].map((i) => <i key={i} className={`bolt ${s.corner}`} aria-hidden="true" />);
}
