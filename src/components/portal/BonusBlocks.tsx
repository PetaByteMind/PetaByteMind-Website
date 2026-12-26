'use client';

import { useState, type CSSProperties } from 'react';
import type { Language } from '@/types';
import { PixelSprite } from '@/components/ui/PixelSprite';
import { PORTAL } from '@/data/portal';
import { playSfxFromGesture } from '@/lib/arcadeSfx';
import { addXp } from './xp';
import s from './portal.module.css';

const BLOCKS = [
  { id: 'block-a', sprite: 'mystery', label: 'block' },
  { id: 'coin', sprite: 'hex-coin', label: 'coin' },
  { id: 'block-b', sprite: 'mystery', label: 'block' },
] as const;

/** Where the pieces of a burst fly to, in pixels. */
const PIECES = [[-48, -32], [-32, -56], [0, -64], [32, -56], [48, -32], [0, 32]] as const;

/**
 * Floating blocks to tap for XP. They have a strip of their own between the panels, and move out to the page margins once
 * those are wide enough, so they never sit on text or links.
 */
export function BonusBlocks({ lang }: { lang: Language }) {
  return (
    <div className={s.bonus} data-testid="bonus">
      <div className={`${s.trace} ${s.bonusTrace}`} aria-hidden="true">
        <i />
        <i />
      </div>
      {BLOCKS.map((block) => (
        <Bonus key={block.id} {...block} name={PORTAL[lang][block.label]} />
      ))}
    </div>
  );
}

function Bonus({ id, sprite, name }: { id: string; sprite: 'mystery' | 'hex-coin'; name: string }) {
  const [hits, setHits] = useState(0);

  const hit = () => {
    playSfxFromGesture('coinPop');
    addXp(50);
    setHits(hits + 1);
  };

  return (
    // The button stays put and only the sprite inside it floats, so it is never a moving target.
    <button type="button" className={s.block} aria-label={name} onClick={hit} data-testid={`bonus-${id}`}>
      <span className={s.float}>
        <PixelSprite name={sprite} size={48} />
      </span>
      {hits > 0 && (
        <span key={hits} className={s.burst} aria-hidden="true">
          {PIECES.map(([x, y], i) => (
            <span key={i} style={{ '--x': `${x}px`, '--y': `${y}px` } as CSSProperties}>
              <PixelSprite name={i % 2 ? 'spark' : 'hex-coin'} size={16} />
            </span>
          ))}
          <b className="xp-tag" dir="ltr">
            +50 XP
          </b>
        </span>
      )}
    </button>
  );
}
