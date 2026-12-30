import type { Design } from '../design';
import {
  BACK_DROP,
  BACK_PLATE_LIFT,
  COS,
  D2X4,
  LUMBER_T,
  RISE,
  SIDING_T,
  TRIM_T,
} from '../constants';
import { box, prism, rect } from '../geometry';
import type { Assembly, Point } from '../types';
import { cut, wall, wallBox, wallSheet, type Bay, type Kit, type Wall } from './kit';

/** Height of a line falling at the roof's slope from `top` at y = 0. */
export type Slope = (y: number) => number;
export const slopeFrom =
  (top: number): Slope =>
  (y) =>
    top - RISE * y;

/** Two slopes that rise from `eave` at y = 0 and y = D to a ridge halfway. */
export const gableFrom =
  (eave: number, D: number): Slope =>
  (y) =>
    eave + RISE * Math.min(y, D - y);

const plateV = LUMBER_T / COS;

/** Height from the underside of a gable's ridge board to the point its slopes aim at. */
const RIDGE_DROP = RISE * (LUMBER_T / 2) + D2X4 - D2X4 / COS;

/** Heights that follow from the roof's shape. Those of the framing are above the coop floor. */
export interface Shell {
  /** Underside of the rafters, above the ground. */
  slope: Slope;
  frame: { front: number; back: number };
  siding: { front: number; back: number };
  /** Bottom edge of the siding, above the ground. */
  bottom: { front: number; back: number; sides: number };
  /** Underside of the ridge board, above the ground. Absent under a slanted roof. */
  ridge?: number;
}

/**
 * Walls whose highest point is `high` above the floor, whichever shape the roof has: the front
 * wall under a slanted roof, or the ridge of a gable, which runs side to side.
 */
export function wallShell(
  shape: Design['roofShape'],
  { D, floor, high, lap }: { D: number; floor: number; high: number; lap: number },
): Shell {
  const bottom = floor - lap;
  if (shape === 'slant') {
    const low = high - RISE * D;
    return {
      slope: slopeFrom(floor + high),
      frame: { front: high, back: low + BACK_PLATE_LIFT },
      siding: { front: high + lap, back: low + lap },
      bottom: { front: bottom, back: bottom - BACK_DROP, sides: bottom },
    };
  }
  // Both long walls are built like the low wall under a slanted roof.
  const eave = high - (RISE * D) / 2;
  const each = <T>(v: T) => ({ front: v, back: v });
  return {
    slope: gableFrom(floor + eave, D),
    frame: each(eave + BACK_PLATE_LIFT),
    siding: each(eave + lap),
    bottom: { ...each(bottom - BACK_DROP), sides: bottom - BACK_DROP },
    ridge: floor + high - RIDGE_DROP,
  };
}

interface LongWall {
  /** Default: after the way the wall faces. */
  name?: string;
  /** Start of its part ids. Default: the name. */
  tag?: string;
  length: number;
  /** Framed height, plates included. */
  height: number;
  floor: number;
  studs: readonly number[];
  /** Studs left out for an opening, by index. */
  skip?: readonly number[];
}

/** A front or back wall: two plates and studs between them. */
export function longWall({ add }: Kit, w: Wall, spec: LongWall) {
  const { length, height, floor, studs, skip = [] } = spec;
  const { name = w.faces === 'front' ? 'Front' : 'Back' } = spec;
  const { tag = name.toUpperCase() } = spec;
  const thick = [-D2X4, 0] as const;
  for (const [i, z] of [0, height - LUMBER_T].entries())
    add(
      `${tag}-PLATE-${i ? 'TOP' : 'BOTTOM'}`,
      `${name} plate`,
      w.assembly,
      'SPF-2x4',
      cut(length),
      wallBox(w, [0, length], thick, [floor + z, floor + z + LUMBER_T]),
      'frame',
    );
  studs.forEach((u, i) => {
    if (skip.includes(i)) return;
    add(
      `${tag}-STUD-${i + 1}`,
      `${name} stud`,
      w.assembly,
      'SPF-2x4',
      cut(height - 3),
      wallBox(w, [u, u + LUMBER_T], thick, [floor + LUMBER_T, floor + height - LUMBER_T]),
      'frame',
    );
  });
}

interface SlopedWall {
  tag: string;
  name: string;
  assembly: Assembly;
  /** Left face. The wall is 3-1/2 in thick. */
  x: number;
  /** Fits between the front and back walls. */
  y: readonly [number, number];
  studs: readonly number[];
  floor: number;
  slope: Slope;
  /** Underside of a ridge board, which the middle stud then holds up. */
  ridge?: number | undefined;
  /** A stud that starts on top of a door header, at this height above the ground. */
  cripple?: { stud: number; from: number } | undefined;
}

/** A side wall or partition with a sloping top plate, or two that meet at a ridge. */
export function slopedWall({ add }: Kit, spec: SlopedWall) {
  const { tag, name, assembly, x, y, studs, floor, slope, ridge, cripple } = spec;
  const [y0, y1] = y;
  add(
    `${tag}-PLATE-BOTTOM`,
    `${name} bottom plate`,
    assembly,
    'SPF-2x4',
    cut(y1 - y0),
    box(x, x + D2X4, y0, y1, floor, floor + LUMBER_T),
    'frame',
  );
  const middle = (studs.length - 1) / 2;
  const plates =
    ridge === undefined
      ? [y]
      : [[y0, studs[middle]!] as const, [studs[middle]! + LUMBER_T, y1] as const];
  plates.forEach(([a, b], i) =>
    add(
      plates.length > 1 ? `${tag}-PLATE-TOP-${i + 1}` : `${tag}-PLATE-TOP`,
      `${name} top plate`,
      assembly,
      'SPF-2x4',
      cut((b - a) / COS),
      prism('x', x, x + D2X4, [
        [a, slope(a) - plateV],
        [b, slope(b) - plateV],
        [b, slope(b)],
        [a, slope(a)],
      ]),
      'frame',
      { note: '14° ends' },
    ),
  );
  studs.forEach((at, i) => {
    const top = (p: number) => slope(p) - plateV;
    if (ridge !== undefined && i === middle) {
      const shape = box(x, x + D2X4, at, at + LUMBER_T, floor + LUMBER_T, ridge);
      const length = cut(ridge - floor - LUMBER_T);
      add(`${tag}-POST`, `${name} ridge post`, assembly, 'SPF-2x4', length, shape, 'frame');
      return;
    }
    // Both halves of a gable wall use the same studs, turned around.
    const n = ridge === undefined ? i + 1 : Math.min(i, studs.length - 1 - i) + 1;
    const short = cripple?.stud === i;
    const from = short ? cripple.from : floor + LUMBER_T;
    add(
      `${tag}-STUD-${i + 1}`,
      short ? 'Door cripple' : `${name} stud ${n}`,
      assembly,
      'SPF-2x4',
      cut(Math.max(top(at), top(at + LUMBER_T)) - from),
      prism('x', x, x + D2X4, [
        [at, from],
        [at + LUMBER_T, from],
        [at + LUMBER_T, top(at + LUMBER_T)],
        [at, top(at)],
      ]),
      'frame',
      { note: '14° top' },
    );
  });
}

/** Blocks under and over an opening. Heights are measured from the ground. */
export function blocks(
  { add }: Kit,
  w: Wall,
  tag: string,
  name: string,
  bay: Bay,
  sill: number,
  head: number,
) {
  for (const [i, z] of [sill - LUMBER_T, head].entries())
    add(
      `${tag}-BLOCK-${i ? 'HEAD' : 'SILL'}`,
      name,
      w.assembly,
      'SPF-2x4',
      cut(bay.to - bay.from),
      wallBox(w, [bay.from, bay.to], [-D2X4, 0], [z, z + LUMBER_T]),
      'frame',
    );
}

/** Full-width siding sheets side by side on a front or back wall. */
export function longSiding(
  { add }: Kit,
  w: Wall,
  name: string,
  tag: string,
  sheets: number,
  bottom: number,
  height: number,
) {
  for (let i = 0; i < sheets; i++)
    add(
      sheets > 1 ? `${tag}-${i + 1}` : tag,
      name,
      w.assembly,
      'T111-19/32',
      cut(height),
      wallSheet(
        w,
        [0, SIDING_T],
        rect(i * 48, (i + 1) * 48, bottom, bottom + height),
        w.holes.filter((h) => h.every(([u]) => u >= i * 48 && u <= (i + 1) * 48)),
      ),
      'siding',
    );
}

interface CornerTrim {
  /** Width and depth of the box the siding covers. */
  W: number;
  D: number;
  shell: Shell;
  /** Corners that get trim. Default: all four. */
  sides?: readonly ('L' | 'R')[];
  /** Heights a nest bank in an end bay needs free on the back wall. */
  notch?: { L?: readonly [number, number]; R?: readonly [number, number] };
}

/** One board on each face of each corner. */
export function cornerTrim({ add }: Kit, spec: CornerTrim) {
  const { W, D, shell, sides = ['L', 'R'], notch = {} } = spec;
  for (const end of ['front', 'back'] as const)
    for (const side of sides) {
      const front = end === 'front';
      const height = shell.siding[end];
      const z0 = shell.bottom[end];
      const z1 = z0 + height;
      const tag = `TRIM-${front ? 'F' : 'B'}${side}`;
      const out = SIDING_T + TRIM_T;
      const face = wall(end, front ? 0 : D, `trim-${end}`);
      const [x0, x1] = side === 'L' ? [-out, D2X4 - out] : [W + out - D2X4, W + out];
      const cutAway = front ? undefined : notch[side];
      const board = (id: string, shape: ReturnType<typeof box>, note?: string) =>
        add(
          `${tag}-${id}`,
          'Corner trim',
          `trim-${end}`,
          'PINE-1x4',
          cut(height),
          shape,
          'siding',
          note ? { note } : {},
        );
      if (cutAway) {
        const [n0, n1] = cutAway;
        // The nest bank starts 1/16 in inside the corner of the framing.
        const [inner, edge] = side === 'L' ? [0, x1] : [W, x0];
        const outer = side === 'L' ? x0 : x1;
        const outline: Point[] = [
          [outer, z0],
          [edge, z0],
          [edge, n0],
          [inner, n0],
          [inner, n1],
          [edge, n1],
          [edge, z1],
          [outer, z1],
        ];
        board(
          'FACE',
          wallSheet(face, [SIDING_T, out], outline),
          'notched where it meets a nest bank',
        );
      } else board('FACE', wallBox(face, [x0, x1], [SIDING_T, out], [z0, z1]));
      const sx = side === 'L' ? -out : W + SIDING_T;
      const sy = front ? -SIDING_T : D + SIDING_T - D2X4;
      board('SIDE', box(sx, sx + TRIM_T, sy, sy + D2X4, z0, z1));
    }
}
