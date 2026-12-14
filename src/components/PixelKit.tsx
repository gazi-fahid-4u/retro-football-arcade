import { useMemo } from 'react';
import type { KitPattern } from '../data/teams';

interface KitProps {
  primary: string;
  secondary: string;
  accent?: string;
  pattern: KitPattern;
  className?: string;
  number?: number;
}

/**
 * Pixel jersey on a 14x16 grid. Sleeves + collar + patterns, all rects.
 */
export default function PixelKit({
  primary,
  secondary,
  accent = '#F2C14E',
  pattern,
  className = 'h-24 w-20',
  number,
}: KitProps) {
  const cells = useMemo(() => {
    const W = 14;
    const H = 16;
    const body: boolean[][] = Array.from({ length: H }, () => Array(W).fill(false));
    // torso
    for (let y = 4; y <= 14; y++) for (let x = 4; x <= 9; x++) body[y][x] = true;
    // sleeves
    for (let y = 5; y <= 8; y++) {
      for (let x = 1; x <= 3; x++) body[y][x] = true;
      for (let x = 10; x <= 12; x++) body[y][x] = true;
    }
    // shoulders
    for (let x = 3; x <= 10; x++) body[4][x] = true;

    const out: Array<{ x: number; y: number; fill: string }> = [];
    const colourAt = (x: number, y: number): string => {
      switch (pattern) {
        case 'stripes':
          return Math.floor((x - 4) / 2) % 2 === 0 ? primary : secondary;
        case 'hoops':
          return (y - 4) % 4 < 2 ? primary : secondary;
        case 'halves':
          return x < 7 ? primary : secondary;
        case 'sash':
          return Math.abs(x - (y * 0.55 + 3)) < 2 ? secondary : primary;
        default:
          return primary;
      }
    };

    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!body[y][x]) continue;
        const edge =
          !body[y - 1]?.[x] || !body[y + 1]?.[x] || !body[y][x - 1] || !body[y][x + 1];
        out.push({ x, y, fill: edge ? '#0D1B2A' : colourAt(x, y) });
      }

    // collar
    out.push({ x: 5, y: 3, fill: accent });
    out.push({ x: 6, y: 3, fill: secondary });
    out.push({ x: 7, y: 3, fill: secondary });
    out.push({ x: 8, y: 3, fill: accent });

    // number plate
    if (number !== undefined) {
      out.push({ x: 6, y: 8, fill: '#F4F1DE' });
      out.push({ x: 7, y: 8, fill: '#F4F1DE' });
      out.push({ x: 6, y: 9, fill: '#F4F1DE' });
      out.push({ x: 7, y: 9, fill: '#F4F1DE' });
    }

    // shorts
    for (let y = 15; y <= 15; y++)
      for (let x = 4; x <= 9; x++) out.push({ x, y, fill: '#0D1B2A' });

    return out;
  }, [primary, secondary, accent, pattern, number]);

  return (
    <svg viewBox="0 0 14 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {cells.map((c, i) => (
        <rect key={i} x={c.x} y={c.y} width={1} height={1} fill={c.fill} />
      ))}
    </svg>
  );
}
