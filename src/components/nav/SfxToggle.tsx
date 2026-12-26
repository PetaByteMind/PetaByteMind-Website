'use client';

import { useSyncExternalStore } from 'react';
import type { Language } from '@/types';
import { pixelPath } from '@/components/landing/PixelIcon';
import { isSfxOn, setSfx, subscribeSfx } from '@/lib/arcadeSfx';
import s from './nav.module.css';

const SPEAKER = pixelPath(['............', '....#.......', '...##.......', '..###.......', '#####.......', '#####.......', '#####.......', '#####.......', '..###.......', '...##.......', '....#.......', '............']);
const WAVES = pixelPath(['............', '..........#.', '........#..#', '.........#.#', '......#..#.#', '.......#.#.#', '.......#.#.#', '......#..#.#', '.........#.#', '........#..#', '..........#.', '............']);
const CROSS = pixelPath(['............', '............', '............', '............', '.......#...#', '........#.#.', '.........#..', '........#.#.', '.......#...#', '............', '............', '............']);

const COPY: Record<Language, { short: string; label: string; on: string; off: string }> = {
  en: { short: 'SFX', label: 'Arcade sound effects', on: 'On', off: 'Off' },
  ar: { short: 'المؤثرات', label: 'المؤثرات الصوتية', on: 'تشغيل', off: 'إيقاف' },
};

/** Speaker button. Sound is off until someone presses it. `row` is the labelled version for the floating menu. */
export function SfxToggle({ lang, row = false }: { lang: Language; row?: boolean }) {
  const on = useSyncExternalStore(subscribeSfx, isSfxOn, () => false);
  const t = COPY[lang];
  const name = `${t.label}: ${on ? t.on : t.off}`;

  return (
    <button
      type="button"
      className={row ? s.sfxRow : s.sfx}
      aria-pressed={on}
      aria-label={name}
      title={row ? undefined : name}
      onClick={() => setSfx(!on)}
      data-testid={row ? 'sfx-toggle-menu' : 'sfx-toggle'}
    >
      <svg viewBox="0 0 12 12" width={24} height={24} shapeRendering="crispEdges" className="shrink-0" aria-hidden="true">
        <path d={SPEAKER} fill="currentColor" />
        <path d={on ? WAVES : CROSS} className={on ? 'fill-spark' : 'fill-accent-soft'} />
      </svg>
      {row && t.short}
    </button>
  );
}
