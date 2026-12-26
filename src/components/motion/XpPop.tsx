import { PixelSprite } from '@/components/ui/PixelSprite';

/** One-shot reward in the corner of a section. Invisible until its section is first seen, and gone again within a second. */
export function XpPop({ id, sprite, className = '' }: { id: string; sprite: 'hex-coin' | 'spark'; className?: string }) {
  return (
    <span className={`xp-pop ${className}`} aria-hidden="true" data-once={`xp-${id}`} data-sfx="coinPop" data-testid={`xp-${id}`}>
      <span dir="ltr">
        <PixelSprite name={sprite} size={32} />
        <span className="xp-tag">+100 XP</span>
      </span>
    </span>
  );
}
