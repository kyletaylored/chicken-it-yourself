import type { Design } from '../design';
import {
  BACK_PLATE_LIFT,
  COS,
  D2X4,
  D2X6,
  LUMBER_T,
  PLY_T,
  RISE,
  SIN,
  SPACING,
  TRIM_T,
} from '../constants';
import { box, prism } from '../geometry';
import type { Point } from '../types';
import { baysBetween, cut, ITEM, type Kit } from './kit';
import { slopeFrom } from './walls';

export const GABLE_OVERHANG = 6;

export interface RoofSpec {
  roof: Design['roof'];
  /** Outside of the framing the roof covers. */
  W: number;
  D: 48 | 96;
  /** Top of the front wall. The back wall is lower by the slope, plus the lift for its seat. */
  top: number;
  /** Near face of each rafter. */
  rafters: readonly number[];
  /** Metal goes straight on purlins, with no plywood. PVC always does. */
  open?: boolean;
}

/** Length down the slope and width of the finished roof. */
export const roofSize = (W: number, D: number) => ({
  roofLengthIn: D === 48 ? 60 : 120,
  roofWidthIn: W + 2 * GABLE_OVERHANG,
});

/** Joints between sheets, by row. Each lands on a rafter, and neighboring rows differ. */
const SHEET_JOINTS: Record<number, readonly (readonly number[])[]> = {
  96: [[72], [48]],
  144: [[72], [24, 120]],
};
const PURLIN_JOINTS: Record<number, readonly (readonly number[])[]> = {
  96: [[]],
  144: [[72], [24, 120]],
};

export function roof({ add }: Kit, { roof, W, D, top, rafters, open }: RoofSpec) {
  const { roofLengthIn: roofLength, roofWidthIn: width } = roofSize(W, D);
  const slope = slopeFrom(top);
  const [length, lumber, depth] =
    D === 48 ? ([59.9375, 'SPF-2x4', D2X4] as const) : ([120, 'SPF-2x6', D2X6] as const);
  // s runs down the slope from the front (high) end; t is height above the rafter underside.
  const y0 = (D - length * COS) / 2;
  const at = (s: number, t: number): Point => [
    y0 + s * COS + t * SIN,
    slope(y0) - s * SIN + t * COS,
  ];
  const slab = (s0: number, s1: number, t0: number, t1: number): Point[] => [
    at(s0, t0),
    at(s1, t0),
    at(s1, t1),
    at(s0, t1),
  ];
  const backSeat = top - RISE * D + BACK_PLATE_LIFT;
  const notched: Point[] = [
    at(0, 0),
    [0, slope(0)],
    [D2X4, top],
    [D2X4, slope(D2X4)],
    [D - D2X4, backSeat],
    [D, backSeat],
    [D, slope(D)],
    at(length, 0),
    at(length, depth),
    at(0, depth),
  ];
  rafters.forEach((x, i) =>
    add(
      `RAFTER-${i + 1}`,
      'Rafter',
      'roof-frame',
      lumber,
      cut(length),
      prism('x', x, x + LUMBER_T, notched),
      'frame',
    ),
  );

  const [left, right] = [-GABLE_OVERHANG, W + GABLE_OVERHANG];
  const spans = (joints: readonly number[]) =>
    [left, ...joints].map((x, i) => [x, joints[i] ?? right] as const);
  let t = depth;
  if (roof !== 'pvc' && !open) {
    for (const [i, x] of [left, right - LUMBER_T].entries())
      add(
        `FLY-RAFTER-${'LR'[i]}`,
        'Fly rafter',
        'roof-frame',
        lumber,
        cut(length),
        prism('x', x, x + LUMBER_T, slab(0, length, 0, depth)),
        'frame',
      );
    let n = 0;
    for (let row = 0; row * 48 < roofLength; row++) {
      const s = [row * 48, Math.min((row + 1) * 48, roofLength)] as const;
      for (const [x0, x1] of spans(SHEET_JOINTS[W]![row % 2]!))
        add(
          `SHEATHING-${++n}`,
          'Roof sheathing',
          'roof',
          'CDX-15/32',
          ITEM,
          prism('x', x0, x1, slab(...s, t, t + PLY_T)),
          'roof',
        );
    }
    t += PLY_T;
  } else {
    const rows = D === 48 ? 4 : 6;
    for (let i = 0; i < rows; i++) {
      const s = (i * (roofLength - D2X4)) / (rows - 1);
      const joints = PURLIN_JOINTS[W]!;
      const pieces = spans(joints[i % joints.length]!);
      pieces.forEach(([x0, x1], k) =>
        add(
          pieces.length > 1 ? `PURLIN-${i + 1}-${k + 1}` : `PURLIN-${i + 1}`,
          'Purlin',
          'roof-frame',
          'SPF-2x4',
          cut(x1 - x0),
          prism('x', x0, x1, slab(s, s + D2X4, t, t + LUMBER_T)),
          'frame',
        ),
      );
    }
    t += LUMBER_T;
  }

  if (roof === 'shingle')
    add(
      'SHINGLES',
      'Shingles',
      'roof',
      'SHINGLE',
      ITEM,
      prism('x', left, right, slab(0, roofLength, t, t + 0.25)),
      'roof',
      { solid: false },
    );
  else {
    const n = Math.ceil(width / SPACING);
    const step = (width - 26) / (n - 1);
    for (let i = 0; i < n; i++) {
      const [x, lift] = [left + i * step, t + (i % 2) * 0.1];
      add(
        `ROOF-PANEL-${i + 1}`,
        roofLength === 60 ? 'Roof panel (half of a 10 ft panel)' : 'Roof panel',
        'roof',
        roof === 'metal' ? 'METAL' : 'PVC',
        ITEM,
        prism('x', x, x + 26, slab(0, roofLength, lift, lift + 0.1)),
        'roof',
        { solid: false },
      );
    }
  }
  for (const [j, s] of [-TRIM_T, length].entries())
    for (const i of [0, 1])
      add(
        `FASCIA-${'FB'[j]}${i + 1}`,
        'Fascia',
        'roof',
        'PINE-1x4',
        cut(width / 2),
        prism(
          'x',
          left + (i * width) / 2,
          left + ((i + 1) * width) / 2,
          slab(s, s + TRIM_T, depth - D2X4, depth),
        ),
        'roof',
      );

  // Eave vents: mesh between the rafters, from the top plate to the roof deck.
  for (const [tag, y, seat] of [
    ['F', 1.75, top],
    ['B', D - 1.75, backSeat],
  ] as const)
    baysBetween(rafters).forEach((bay, i) =>
      add(
        `VENT-${tag}${i + 1}`,
        'Eave vent mesh',
        'roof-frame',
        'HC',
        ITEM,
        box(bay.from, bay.to, y - 0.05, y + 0.05, seat, slope(y) + depth / COS),
        'mesh',
        { solid: false },
      ),
    );
}

/** Roll feet of 48 in mesh for the eaves: two strips as long as the wall line. */
export const eaveMeshFt = (W: number, D: number) => (2 * (W / 12) * (D === 48 ? 6 : 8)) / 48;
