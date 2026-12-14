import { useMemo } from 'react';
import type { CrestMotif, CrestShape } from '../data/teams';

/**
 * Pixel crests are generated on a 16x16 grid and rendered as crisp SVG rects,
 * so a club badge always looks like it came off a 1994 cartridge.
 */

const SIZE = 16;

type Cell = { x: number; y: number; fill: string };

function shapeMask(shape: CrestShape): boolean[][] {
  const m: boolean[][] = Array.from({ length: SIZE }, () =>
    Array<boolean>(SIZE).fill(false)
  );
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const cx = 7.5;
      const cy = 7.5;
      if (shape === 'shield') {
        if (y >= 1 && y <= 9 && x >= 2 && x <= 13) m[y][x] = true;
        if (y === 10 && x >= 3 && x <= 12) m[y][x] = true;
        if (y === 11 && x >= 4 && x <= 11) m[y][x] = true;
        if (y === 12 && x >= 5 && x <= 10) m[y][x] = true;
        if (y === 13 && x >= 6 && x <= 9) m[y][x] = true;
      } else if (shape === 'roundel') {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 6.6) m[y][x] = true;
      } else if (shape === 'diamond') {
        if (Math.abs(x - cx) + Math.abs(y - cy) <= 7.2) m[y][x] = true;
      } else {
        // pennant
        if (y >= 1 && y <= 8 && x >= 2 && x <= 13) m[y][x] = true;
        if (y === 9 && x >= 3 && x <= 12) m[y][x] = true;
        if (y === 10 && x >= 4 && x <= 11) m[y][x] = true;
        if (y === 11 && x >= 5 && x <= 10) m[y][x] = true;
        if (y === 12 && x >= 6 && x <= 9) m[y][x] = true;
        if (y === 13 && x >= 7 && x <= 8) m[y][x] = true;
      }
    }
  }
  return m;
}

const STAR: string[] = [
  '....X....',
  '....X....',
  '...XXX...',
  'XXXXXXXXX',
  '.XXXXXXX.',
  '..XXXXX..',
  '..XX.XX..',
  '.XX...XX.',
  'X.......X',
];

function motifCells(motif: CrestMotif, secondary: string, accent: string): Cell[] {
  const cells: Cell[] = [];
  const add = (x: number, y: number, fill: string) => {
    if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) cells.push({ x, y, fill });
  };

  switch (motif) {
    case 'stripes':
      for (let x = 3; x <= 12; x += 3)
        for (let y = 1; y <= 13; y++) {
          add(x, y, secondary);
          add(x + 1, y, secondary);
        }
      break;
    case 'chevron':
      for (let i = 0; i < 5; i++) {
        for (let x = 2 + i; x <= 13 - i; x++) {
          add(x, 6 + i, secondary);
          add(x, 7 + i, secondary);
        }
      }
      add(7, 3, accent);
      add(8, 3, accent);
      add(7, 4, accent);
      add(8, 4, accent);
      break;
    case 'cross':
      for (let y = 1; y <= 13; y++) {
        add(7, y, secondary);
        add(8, y, secondary);
      }
      for (let x = 3; x <= 12; x++) {
        add(x, 5, secondary);
        add(x, 6, secondary);
      }
      break;
    case 'star':
      STAR.forEach((row, ry) =>
        row.split('').forEach((ch, rx) => {
          if (ch === 'X') add(4 + rx, 3 + ry, accent);
        })
      );
      break;
    case 'ball': {
      const cx = 7.5;
      const cy = 7.5;
      for (let y = 0; y < SIZE; y++)
        for (let x = 0; x < SIZE; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= 3.4) add(x, y, secondary);
        }
      add(7, 7, '#0D1B2A');
      add(8, 8, '#0D1B2A');
      add(7, 4, '#0D1B2A');
      add(4, 7, '#0D1B2A');
      add(11, 8, '#0D1B2A');
      add(9, 11, '#0D1B2A');
      break;
    }
    case 'crown':
      for (let x = 4; x <= 11; x++) add(x, 9, accent);
      for (let x = 4; x <= 11; x++) add(x, 10, accent);
      [4, 7, 8, 11].forEach((x) => add(x, 8, accent));
      [3, 4, 11, 12].forEach((y) => add(y, 7, accent));
      add(7, 6, accent);
      add(8, 6, accent);
      break;
    case 'wings':
      for (let i = 0; i < 5; i++) {
        add(2 + i, 5 + i, secondary);
        add(3 + i, 5 + i, secondary);
        add(13 - i, 5 + i, secondary);
        add(12 - i, 5 + i, secondary);
      }
      add(7, 6, accent);
      add(8, 6, accent);
      add(7, 7, accent);
      add(8, 7, accent);
      break;
    case 'anchor':
      for (let y = 3; y <= 12; y++) add(7, y, accent);
      for (let x = 4; x <= 11; x++) add(x, 6, accent);
      for (let x = 5; x <= 10; x++) {
        add(x, 11, accent);
      }
      add(4, 10, accent);
      add(11, 10, accent);
      add(7, 2, accent);
      break;
  }
  return cells;
}

interface CrestProps {
  shape: CrestShape;
  motif: CrestMotif;
  primary: string;
  secondary: string;
  accent?: string;
  className?: string;
  title?: string;
}

export default function Crest({
  shape,
  motif,
  primary,
  secondary,
  accent = '#F2C14E',
  className = 'h-14 w-14',
  title,
}: CrestProps) {
  const cells = useMemo(() => {
    const mask = shapeMask(shape);
    const out: Cell[] = [];
    // navy outline: empty cells touching the mask
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        if (mask[y][x]) continue;
        const touching =
          (y > 0 && mask[y - 1][x]) ||
          (y < SIZE - 1 && mask[y + 1][x]) ||
          (x > 0 && mask[y][x - 1]) ||
          (x < SIZE - 1 && mask[y][x + 1]);
        if (touching) out.push({ x, y, fill: '#0D1B2A' });
      }
    // base fill
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++)
        if (mask[y][x]) out.push({ x, y, fill: primary });
    // motif, clipped to mask
    for (const c of motifCells(motif, secondary, accent)) {
      if (mask[c.y]?.[c.x]) out.push(c);
    }
    // top highlight for a bit of 16-bit sheen
    for (let x = 0; x < SIZE; x++)
      if (mask[1]?.[x] && x > 3 && x < 12)
        out.push({ x, y: 1, fill: 'rgba(244,241,222,0.28)' });
    return out;
  }, [shape, motif, primary, secondary, accent]);

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label={title ?? 'Club crest'}
    >
      {title ? <title>{title}</title> : null}
      {cells.map((c, i) => (
        <rect key={`${c.x}-${c.y}-${i}`} x={c.x} y={c.y} width={1} height={1} fill={c.fill} />
      ))}
    </svg>
  );
}
