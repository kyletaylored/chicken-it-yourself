import type { Design } from '../design';
import { D2X4, GRID, LUMBER_T, PLY_T, SPACING, TRIM_T } from '../constants';
import { box, prism } from '../geometry';
import type { Point } from '../types';
import { edgeMetal, SHINGLE_REACH } from './edges';
import { baysBetween, cut, ITEM, type Kit } from './kit';

/** A one-slope roof, 4 in 12, that falls from the right wall to the left one. */
export const LEAN = { rise: 1 / 3, cos: 3 / Math.sqrt(10), sin: 1 / Math.sqrt(10) } as const;
/** Length of the roofing down the slope: a whole 8 ft panel. */
const LENGTH = 96;
/** The rafters are this much shorter, so panels hang 1-3/8 in past the fascia and drip clear. */
const SHORT = 2 * TRIM_T + 1.375;
const OVERHANG = { front: 12, back: 6 } as const;
/** Vertical thickness of a rafter. */
const RAFTER_V = D2X4 / LEAN.cos;

export interface LeanRoof {
  roof: Design['roof'];
  /** Outside of the framing, side to side and front to back. */
  W: number;
  D: number;
  /** Underside of the rafters at the outside of the left wall, above the ground. */
  low: number;
  /** Near face of each rafter. */
  rafters: readonly number[];
  /** Where sheets of plywood meet, by row from the top. */
  rows: readonly (readonly number[])[];
  /** Where the fascia boards meet. */
  joints: readonly number[];
}

/** Underside of the rafters at a distance from the left face of the framing. */
export const leanUnder = (low: number) => (x: number) => low + LEAN.rise * x;

export function leanRoof({ add }: Kit, spec: LeanRoof) {
  const { roof, W, D, low, rafters, rows, joints } = spec;
  const { cos, sin } = LEAN;
  const under = leanUnder(low);
  const [front, back] = [-OVERHANG.front, D + OVERHANG.back];
  const width = back - front;
  const length = LENGTH - SHORT;
  /** Upper end, so that both sides hang over by the same amount. */
  const x0 = (W + length * cos) / 2;
  /** s runs down the slope, t is height above the rafters' underside. */
  const at = (s: number, t: number): Point => [
    x0 - s * cos - t * sin,
    under(x0) - s * sin + t * cos,
  ];
  /** Lengths of board or sheet from front to back, with these joints. */
  const spans = (at: readonly number[]) =>
    [front, ...at].map((y, i) => [y, at[i] ?? back] as const);
  const slab = (s0: number, s1: number, t0: number, t1: number) => [
    at(s0, t0),
    at(s1, t0),
    at(s1, t1),
    at(s0, t1),
  ];

  const inner = [D2X4, W - D2X4] as const;
  const ends = [at(length, 0), at(length, D2X4), at(0, D2X4)];
  // Notched to sit flat on both walls.
  const outline: Point[] = [
    at(0, 0),
    [W, under(W)],
    [inner[1], under(W)],
    [inner[1], under(inner[1])],
    [inner[0], under(inner[0])],
    [0, under(inner[0])],
    [0, under(0)],
    ...ends,
  ];
  const rafter = (tag: string, name: string, y: number, shape: readonly Point[]) =>
    add(
      tag,
      name,
      'roof-frame',
      'SPF-2x4',
      cut(length),
      prism('y', y, y + LUMBER_T, shape),
      'frame',
    );
  rafters.forEach((y, i) => rafter(`RAFTER-${i + 1}`, 'Rafter', y, outline));
  for (const [i, y] of [front + TRIM_T, back - TRIM_T - LUMBER_T].entries())
    rafter(`FLY-RAFTER-${i + 1}`, 'Fly rafter', y, [at(0, 0), ...ends]);
  // They hold up the front one, which is out past the wall.
  const gap = [front + TRIM_T + LUMBER_T, rafters[0]!] as const;
  for (const i of [1, 2, 3]) {
    const s = (i * length) / 4;
    add(
      `LOOKOUT-${i}`,
      'Overhang block',
      'roof-frame',
      'SPF-2x4',
      cut(gap[1] - gap[0]),
      prism('y', ...gap, slab(s - LUMBER_T / 2, s + LUMBER_T / 2, 0, D2X4)),
      'frame',
    );
  }

  // Out to the faces of the fascia boards.
  const [s0, s1] = [-TRIM_T, length + TRIM_T];
  let sheets = 0;
  rows.forEach((at, row) => {
    const s = [s0 + row * GRID, Math.min(s0 + (row + 1) * GRID, s1)] as const;
    for (const [a, b] of spans(at))
      add(
        `SHEATHING-${++sheets}`,
        'Roof sheathing',
        'roof',
        'CDX-15/32',
        ITEM,
        prism('y', a, b, slab(...s, D2X4, D2X4 + PLY_T)),
        'roof',
      );
  });

  const deck = D2X4 + PLY_T;
  if (roof === 'shingle') {
    const shape = prism(
      'y',
      front - SHINGLE_REACH,
      back + SHINGLE_REACH,
      slab(s0, s1 + SHINGLE_REACH, deck, deck + 0.25),
    );
    add('SHINGLES', 'Shingles', 'roof', 'SHINGLE', ITEM, shape, 'roof', { solid: false });
  } else {
    const n = Math.ceil(width / SPACING);
    for (let i = 0; i < n; i++) {
      const [y, lift] = [front + (i * (width - 26)) / (n - 1), deck + (i % 2) * 0.1];
      const shape = prism('y', y, y + 26, slab(s0, s0 + LENGTH, lift, lift + 0.1));
      const name = 'Roof panel (a whole 8 ft panel)';
      add(`ROOF-PANEL-${i + 1}`, name, 'roof', 'METAL', ITEM, shape, 'roof', { solid: false });
    }
  }

  for (const [tag, s] of [
    ['HIGH', -TRIM_T],
    ['LOW', length],
  ] as const)
    for (const [k, [a, b]] of spans(joints).entries())
      add(
        `FASCIA-${tag}-${k + 1}`,
        'Fascia',
        'roof',
        'PINE-1x4',
        cut(b - a),
        prism('y', a, b, slab(s, s + TRIM_T, 0, D2X4)),
        'roof',
      );
  for (const [i, y] of [front, back - TRIM_T].entries())
    add(
      `RAKE-${i + 1}`,
      'Rake board',
      'roof',
      'PINE-1x4',
      cut(length),
      prism('y', y, y + TRIM_T, slab(0, length, 0, D2X4)),
      'roof',
    );
  edgeMetal({ add } as Kit, { roof, along: 'y', ends: [front, back], deck }, [
    { tag: '', at, low: s1, high: s0, top: (h) => at(s0, h), end: s0 + LENGTH },
  ]);

  // Eave vents: mesh between the rafters, from the wall plate to the roof deck.
  for (const [tag, x, seat] of [
    ['L', D2X4 / 2, under(inner[0])],
    ['R', W - D2X4 / 2, under(W)],
  ] as const)
    baysBetween(rafters).forEach((bay, i) =>
      add(
        `VENT-${tag}${i + 1}`,
        'Eave vent mesh',
        'roof-frame',
        'HC',
        ITEM,
        box(x - 0.05, x + 0.05, bay.from, bay.to, seat, under(x) + RAFTER_V),
        'mesh',
        { solid: false },
      ),
    );
}

export const leanRoofSize = (D: number) => ({
  roofLengthIn: LENGTH,
  roofWidthIn: D + OVERHANG.front + OVERHANG.back,
  roofRise: 4 as const,
});

/** Roll feet of 48 in mesh for the eaves: two 6 in strips as long as the walls. */
export const leanEaveMeshFt = (D: number) => (2 * (D / 12) * 6) / 48;
