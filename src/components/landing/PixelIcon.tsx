/** 12x12 one-colour icons, shown at 24px so every pixel stays whole. */
const ICONS = {
  whatsapp: [
    '...######...',
    '..########..',
    '.###..#####.',
    '###...######',
    '###..#######',
    '###...######',
    '####...#..##',
    '#####.....##',
    '.######..##.',
    '.#########..',
    '###.####....',
    '##..........',
  ],
  x: [
    '............',
    '####.....##.',
    '#..##...##..',
    '##..##.##...',
    '.##..###....',
    '..##..#.....',
    '...##..#....',
    '..####..#...',
    '.##..##..#..',
    '##....##..#.',
    '#......####.',
    '............',
  ],
  star: [
    '............',
    '.....##.....',
    '.....##.....',
    '....####....',
    '.##########.',
    '..########..',
    '...######...',
    '...######...',
    '..###..###..',
    '..#......#..',
    '............',
    '............',
  ],
} as const;

/** Turns rows of `#` pixels into one SVG path. */
export function pixelPath(rows: readonly string[]) {
  return rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`)).join('');
}

const PATHS = Object.fromEntries(Object.entries(ICONS).map(([name, rows]) => [name, pixelPath(rows)]));

export function PixelIcon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 12 12" width={24} height={24} shapeRendering="crispEdges" fill="currentColor" className="shrink-0" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
