import Image from 'next/image';
import s from './landing.module.css';

/** Circuit-brain mark, the same artwork as the favicon. Drawn at 96px, so sizes up to 48 stay sharp on 2x screens. */
export function Emblem({ size }: { size: 24 | 32 | 40 }) {
  return <Image src="/brand/emblem.png" width={size} height={size} alt="" className={s.emblem} loading="eager" unoptimized />;
}
