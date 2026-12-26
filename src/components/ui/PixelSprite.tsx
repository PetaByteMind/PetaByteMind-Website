import React from 'react';

/**
 * 16x16 flat-step sprites. Each character is one pixel, mapped to a token class.
 * Render at multiples of 16px so pixels stay whole.
 */
const FILL: Record<string, string> = {
  n: 'fill-well',
  p: 'fill-panel',
  e: 'fill-edge',
  a: 'fill-accent',
  s: 'fill-accent-soft',
  o: 'fill-action',
  h: 'fill-action-high',
  d: 'fill-action-low',
  y: 'fill-spark',
  w: 'fill-ink',
};

const SPRITES = {
  'circuit-block': [
    'nnnnnnnnnnnnnnnn',
    'nssssssssssssssn',
    'nsppppppppppppan',
    'nspyypppppppppan',
    'nspyyaaaaapppoan',
    'nspppppppappooan',
    'nspppppppappppan',
    'nsppppnnnnnpppan',
    'nspaaannynnaaaan',
    'nsppppnnnnnpppan',
    'nspppppappppppan',
    'nspooppappppppan',
    'nspooaaapppyypan',
    'nsppppppaaayypan',
    'naaaaaaaaaaaaaan',
    'nnnnnnnnnnnnnnnn',
  ],
  'data-cube': [
    '.......nn.......',
    '.....nnssnn.....',
    '...nnssssssnn...',
    '.nnssssssssssnn.',
    'nssssssssssssssn',
    'nannssssssssnnpn',
    'naaannssssnnpppn',
    'naaaaannnnpppppn',
    'nayaaaannpppoppn',
    'naaaaaannppppppn',
    'naaayaannpoppppn',
    'naaaaaannppppppn',
    '.nnaaaannppppnn.',
    '...nnaannppnn...',
    '.....nnnnnn.....',
    '.......nn.......',
  ],
  microchip: [
    '...y..y..y..y...',
    '...y..y..y..y...',
    '..nnnnnnnnnnnn..',
    'yynssssssssssnyy',
    '..nsppppppppan..',
    '..nsppppppppan..',
    'yynsppaaaappanyy',
    '..nsppaooappan..',
    '..nsppaooappan..',
    'yynsppaaaappanyy',
    '..nsppppppppan..',
    '..nswpppppppan..',
    'yynaaaaaaaaaanyy',
    '..nnnnnnnnnnnn..',
    '...y..y..y..y...',
    '...y..y..y..y...',
  ],
  'hex-coin': [
    '.....nnnnnn.....',
    '....nyyyyyyn....',
    '...nywwyyyyon...',
    '..nywyyyyyyyon..',
    '.nyyyynnnnyyyon.',
    'nyyyynyyyynyyyon',
    'nyyyynyyyynyyyon',
    'nyyyynyyyynyyyon',
    'nyyyynnnnnyyyyon',
    'nyyyynyyyyyyyyon',
    'nyyyynyyyyyyyyon',
    '.nyyynyyyyyyyon.',
    '..nyyyyyyyyyon..',
    '...nyyyyyyyon...',
    '....noooooon....',
    '.....nnnnnn.....',
  ],
  spark: [
    '................',
    '.......nn.......',
    '......nyyn......',
    '......nyyn......',
    '......nyyn......',
    '.....nyyyyn.....',
    '..nnnyywwyynnn..',
    '.nyyyywwwwyyyyn.',
    '.nooyywwwwyyoon.',
    '..nnnyywwyynnn..',
    '.....nyyyyn.....',
    '......nyyn......',
    '......noon......',
    '......noon......',
    '.......nn.......',
    '................',
  ],
  star: [
    '................',
    '.......ss.......',
    '.......ss.......',
    '.......ss.......',
    '......swws......',
    '......swws......',
    '....sswwwwss....',
    '.ssswwwwwwwwsss.',
    '.ssswwwwwwwwsss.',
    '....sswwwwss....',
    '......swws......',
    '......swws......',
    '.......ss.......',
    '.......ss.......',
    '.......ss.......',
    '................',
  ],
  mystery: [
    'nnnnnnnnnnnnnnnn',
    'nhhhhhhhhhhhhhhn',
    'nhyooooooooooydn',
    'nhoooowwwwoooodn',
    'nhooowwwwwwooodn',
    'nhooowwoowwooodn',
    'nhoooooowwwooodn',
    'nhooooowwwoooodn',
    'nhooooowwooooodn',
    'nhoooooooooooodn',
    'nhooooowwooooodn',
    'nhooooowwooooodn',
    'nhoooooooooooodn',
    'nhyooooooooooydn',
    'nddddddddddddddn',
    'nnnnnnnnnnnnnnnn',
  ],
} as const;

export type SpriteName = keyof typeof SPRITES;

/** Merge each row's runs of one colour into a single rect. */
function runs(rows: readonly string[]) {
  const out: Array<{ x: number; y: number; w: number; fill: string }> = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      let end = x + 1;
      while (end < row.length && row[end] === row[x]) end++;
      const fill = FILL[row[x]];
      if (fill) out.push({ x, y, w: end - x, fill });
      x = end;
    }
  });
  return out;
}

const RUNS = Object.fromEntries(Object.entries(SPRITES).map(([name, rows]) => [name, runs(rows)])) as Record<
  SpriteName,
  ReturnType<typeof runs>
>;

export function PixelSprite({ name, size = 32, className = '' }: { name: SpriteName; size?: 16 | 32 | 48 | 64; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={`pixel-art shrink-0 ${className}`}
    >
      {RUNS[name].map((r) => (
        <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.w} height={1} className={r.fill} />
      ))}
    </svg>
  );
}
