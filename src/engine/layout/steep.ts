import type { Design } from '../design';
import { D2X4, D2X6, GRID, LUMBER_T, PLY_T, SIDING_T, SPACING, TRIM_T } from '../constants';
import { box, prism } from '../geometry';
import type { Point } from '../types';
import { edgeMetal, SHINGLE_REACH, type EdgePlane } from './edges';
import { baysBetween, cut, ITEM, type Kit } from './kit';

/**
 * A 9:12 gable whose ridge runs front to back. Its rafters are 3-4-5 triangles: 3 up for every 4
 * across.
 */
export const STEEP = { rise: 0.75, cos: 0.8, sin: 0.6 } as const;
/** Inches up for every inch across: 9:12 on most coops, or 12:12, which is 45°. */
export type Pitch = 0.75 | 1;
const SQUARE = { rise: 1, cos: Math.SQRT1_2, sin: Math.SQRT1_2 } as const;
const angles = (pitch: Pitch) => (pitch === 1 ? SQUARE : STEEP);
/** Length of the roofing on each side, down the slope, unless a coop says otherwise. */
const LENGTH = 40;
const FRACTIONS: Record<number, string> = {
  30: 'quarter of a 10 ft panel',
  40: 'third of a 10 ft panel',
  48: 'half of an 8 ft panel',
  49.5: '49-1/2 in of a 10 ft panel',
  60: 'half of a 10 ft panel',
};
/** The rafters are this much shorter, so panels hang 1-3/8 in past the fascia and drip clear. */
const SHORT = 2.5;
export const OVERHANG = 6;
/** Width of a rafter's seat on the wall plate. Its heel hangs outside the siding. */
const SEAT = 1.5;

export interface SteepRoof {
  roof: Design['roof'];
  /** Width of the framing the roof covers. */
  W: number;
  /** Length of the framing it covers, front to back. */
  D: number;
  /** Top of the wall plates, above the ground. The left one, if they differ. */
  plate: number;
  /** Distance from the left face to the ridge, if it is not in the middle. */
  ridgeAt?: number;
  pitch?: Pitch;
  /** Near face of each rafter, front to back. */
  rafters: readonly number[];
  /** Rafter pairs between the end walls, which need a tie. */
  tied: readonly number[];
  /** Where sheets and fascia boards meet, if one length is not enough. */
  joints?: readonly number[];
  /** Where lengths of ridge board meet, over a post. */
  ridgeJoints?: readonly number[];
  /** Roofing down each slope, or the left and the right one, so it divides a panel. */
  length?: number | readonly [number, number];
  /** How far the roof reaches past the front. The back is always 6 in. */
  frontOverhang?: number;
  /** A ridge that carries the roof without ties is a 2x6. */
  ridge?: 'SPF-2x4' | 'SPF-2x6';
  /** Joints in the two rows of plywood each longer slope needs, the full-width row first. */
  rows?: Record<'L' | 'R', readonly [readonly number[], readonly number[]]>;
}

/** Both slopes together, and the finished length along the ridge. */
export const steepRoofSize = (D: number, length = LENGTH, frontOverhang = OVERHANG) => ({
  roofLengthIn: 2 * length,
  roofWidthIn: D + frontOverhang + OVERHANG,
  roofRise: 9 as const,
});

/** Underside of the rafters at a distance from the left face of the framing, above the ground. */
export const steepUnder =
  (W: number, plate: number, pitch: Pitch = 0.75) =>
  (x: number) =>
    plate + pitch * (Math.min(x, W - x) - SEAT);

/** Vertical thickness of a rafter. */
export const rafterV = (pitch: Pitch = 0.75) => D2X4 / angles(pitch).cos;
export const RAFTER_V = rafterV();

/** The ridge board, whose top corners line up with the tops of the rafters. */
export function ridgeHeights(
  W: number,
  plate: number,
  depth = D2X4,
  pitch: Pitch = 0.75,
): readonly [number, number] {
  const top = steepUnder(W, plate, pitch)(W / 2 - LUMBER_T / 2) + rafterV(pitch);
  return [top - depth, top];
}

export function steepRoof(kit: Kit, spec: SteepRoof) {
  const { add } = kit;
  const { roof, W, D, plate, rafters, tied, joints = [], ridgeJoints = [], rows } = spec;
  const { length: slopes = LENGTH, frontOverhang = OVERHANG, ridge: ridgeWood = 'SPF-2x4' } = spec;
  const { pitch = 0.75, ridgeAt: middle = W / 2 } = spec;
  const { rise, cos, sin } = angles(pitch);
  const V = rafterV(pitch);
  const ANGLE = pitch === 1 ? '45° at the ridge' : '37° at the ridge';
  const [front, back] = [-frontOverhang, D + OVERHANG];
  const width = back - front;
  const half = LUMBER_T / 2;
  const peak = plate + rise * (middle - SEAT);
  const spans = (from: number, to: number, at = joints) =>
    [from, ...at].map((y, i) => [y, at[i] ?? to] as const);

  const [r0, r1] = ridgeHeights(2 * middle, plate, ridgeWood === 'SPF-2x6' ? D2X6 : D2X4, pitch);
  const ends = [front + TRIM_T, back - TRIM_T] as const;
  const ridge = spans(...ends, ridgeJoints);
  ridge.forEach(([y0, y1], i) =>
    add(
      ridge.length > 1 ? `RIDGE-${i + 1}` : 'RIDGE',
      'Ridge board',
      'roof-frame',
      ridgeWood,
      cut(y1 - y0),
      box(middle - half, middle + half, y0, y1, r0, r1),
      'frame',
    ),
  );
  tied.forEach((y, i) =>
    add(
      `TIE-${i + 1}`,
      'Ceiling tie',
      'roof-frame',
      'SPF-2x4',
      cut(W - 1),
      box(0.5, W - 0.5, y + LUMBER_T, y + 2 * LUMBER_T, plate, plate + D2X4),
      'frame',
    ),
  );

  const planes = (['L', 'R'] as const).map((tag) => {
    const toward = tag === 'L' ? -1 : 1;
    /** From the ridge to the outside of the wall. */
    const span = tag === 'L' ? middle : W - middle;
    const slope = typeof slopes === 'number' ? slopes : slopes[tag === 'L' ? 0 : 1];
    /** Top of this side's wall plate. */
    const seat = peak - rise * (span - SEAT);
    /** Point at distance `out` from the ridge line. */
    const point = (out: number, z: number): Point => [middle + toward * out, z];
    /** s runs down the slope, t is height above the rafters' underside. */
    const at = (s: number, t: number) => point(s * cos + t * sin, peak - s * sin + t * cos);
    const under = (out: number) => peak - rise * out;
    // Each layer starts where its lower face meets the other side's.
    const start = (t: number) => -rise * t;
    const slab = (s0: number, s1: number, t0: number, t1: number) => [
      at(s0, t0),
      at(s1, t0),
      at(s1, t1),
      at(s0, t1),
    ];
    const tail = start(D2X4) + slope - SHORT;
    const lower = [at(tail, 0), at(tail, D2X4), point(half, under(half) + V)];
    const heel = span + SIDING_T;
    const rafter = [
      point(half, under(half)),
      point(span - SEAT, seat),
      point(heel, seat),
      point(heel, under(heel)),
      ...lower,
    ];
    const length = cut(slope - SHORT - half / cos);
    const fly = [point(half, under(half)), ...lower];
    return { tag, at, start, slab, tail, rafter, fly, slope, length, seat };
  });

  let sheets = 0;
  for (const { tag, start, slab, tail, rafter, fly, length } of planes) {
    rafters.forEach((y, i) =>
      add(
        `RAFTER-${tag}-${i + 1}`,
        'Rafter',
        'roof-frame',
        'SPF-2x4',
        length,
        prism('y', y, y + LUMBER_T, rafter),
        'frame',
        { note: ANGLE },
      ),
    );
    for (const [i, y] of [front + TRIM_T, back - TRIM_T - LUMBER_T].entries())
      add(
        `FLY-RAFTER-${tag}-${i + 1}`,
        'Fly rafter',
        'roof-frame',
        'SPF-2x4',
        length,
        prism('y', y, y + LUMBER_T, fly),
        'frame',
        { note: ANGLE },
      );
    // Out to the face of the fascia boards, in rows no wider than a sheet.
    const [s0, s1] = [start(D2X4), tail + TRIM_T];
    const strips = rows
      ? ([
          [s1 - GRID, s1, rows[tag][0]],
          [s0, s1 - GRID, rows[tag][1]],
        ] as const)
      : ([[s0, s1, joints]] as const);
    for (const [from, to, at] of strips)
      for (const [y0, y1] of spans(front, back, at))
        add(
          `SHEATHING-${++sheets}`,
          'Roof sheathing',
          'roof',
          'CDX-15/32',
          ITEM,
          prism('y', y0, y1, slab(from, to, D2X4, D2X4 + PLY_T)),
          'roof',
        );
  }

  const deck = D2X4 + PLY_T;
  const material = roof === 'metal' ? 'METAL' : 'SHINGLE';
  for (const { tag, start, slab, tail, slope } of planes) {
    const s0 = start(deck);
    if (roof === 'shingle') {
      const low = tail + TRIM_T + SHINGLE_REACH;
      const width = [front - SHINGLE_REACH, back + SHINGLE_REACH] as const;
      const shape = prism('y', ...width, slab(s0, low, deck, deck + 0.25));
      const loose = { solid: false };
      add(`SHINGLES-${tag}`, 'Shingles', 'roof', material, ITEM, shape, 'roof', loose);
      continue;
    }
    const n = Math.ceil(width / SPACING);
    for (let i = 0; i < n; i++) {
      const [y, lift] = [front + (i * (width - 26)) / (n - 1), deck + (i % 2) * 0.1];
      add(
        `ROOF-PANEL-${tag}${i + 1}`,
        `Roof panel (${FRACTIONS[slope]})`,
        'roof',
        material,
        ITEM,
        prism('y', y, y + 26, slab(s0, s0 + slope, lift, lift + 0.1)),
        'roof',
        { solid: false },
      );
    }
  }
  // Thin and lapped, so it is drawn just above the roofing.
  const top = (h: number): Point => [middle, peak + (deck + h) / cos];
  const [l, r] = [planes[0]!, planes[1]!];
  const cap = [
    l.at(5, deck + 0.3),
    top(0.3),
    r.at(5, deck + 0.3),
    r.at(5, deck + 0.4),
    top(0.4),
    l.at(5, deck + 0.4),
  ];
  const capName = roof === 'shingle' ? 'Ridge shingles' : 'Ridge cap';
  const reach = roof === 'shingle' ? SHINGLE_REACH : 0;
  const capShape = prism('y', front - reach, back + reach, cap);
  add('RIDGE-CAP', capName, 'roof', material, ITEM, capShape, 'roof', { solid: false });

  for (const { tag, at, start, slab, tail } of planes) {
    spans(front, back).forEach(([y0, y1], k) =>
      add(
        `FASCIA-${tag}${k + 1}`,
        'Fascia',
        'roof',
        'PINE-1x4',
        cut(y1 - y0),
        prism('y', y0, y1, slab(tail, tail + TRIM_T, 0, D2X4)),
        'roof',
      ),
    );
    const crown = (t: number): Point => [middle, peak + t / cos];
    const outline = [at(tail, 0), at(tail, D2X4), crown(D2X4), crown(0)];
    for (const [i, y] of [front, back - TRIM_T].entries())
      add(
        `RAKE-${tag}${i + 1}`,
        'Rake board',
        'roof',
        'PINE-1x4',
        cut(tail - start(D2X4)),
        prism('y', y, y + TRIM_T, outline),
        'roof',
        { note: ANGLE },
      );
  }

  const edges = planes.map(({ tag, at, start, tail, slope }): EdgePlane => ({
    tag,
    at,
    low: tail + TRIM_T,
    top: (t) => [middle, peak + t / cos],
    end: start(deck) + slope,
  }));
  edgeMetal(kit, { roof, along: 'y', ends: [front, back], deck }, edges);

  // Eave vents: mesh between the rafters, from the wall plate to the roof deck.
  const vent = rise * (0.75 - SEAT) + V;
  baysBetween(rafters).forEach((bay, i) => {
    // A porch in front of the walls is open anyway.
    if (bay.from < 0) return;
    for (const [tag, x, seat] of [
      ['L', 0.75, planes[0]!.seat],
      ['R', W - 0.75, planes[1]!.seat],
    ] as const)
      add(
        `VENT-${tag}${i + 1}`,
        'Eave vent mesh',
        'roof-frame',
        'HC',
        ITEM,
        box(x - 0.05, x + 0.05, bay.from, bay.to, seat, seat + vent),
        'mesh',
        { solid: false },
      );
  });
}

/** Roll feet of 48 in mesh for the eaves: a 6 in strip along each. */
export const steepEaveMeshFt = (D: number) => (2 * (D / 12) * 6) / 48;
