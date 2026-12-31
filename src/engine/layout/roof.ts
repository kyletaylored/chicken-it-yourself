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
import { edgeMetal, SHINGLE_REACH, type EdgePlane } from './edges';
import { baysBetween, cut, ITEM, type Kit } from './kit';
import { gableFrom, slopeFrom } from './walls';

export const GABLE_OVERHANG = 6;

export interface RoofSpec {
  roof: Design['roof'];
  roofShape: Design['roofShape'];
  /** Outside of the framing the roof covers. */
  W: number;
  D: 48 | 96;
  /** Highest point of the walls: their front under a slanted roof, or the ridge of a gable. */
  top: number;
  /** Near face of each rafter. */
  rafters: readonly number[];
  /** Metal goes straight on purlins, with no plywood. */
  open?: boolean;
}

/** Length down the slope (both slopes of a gable together) and width of the finished roof. */
export const roofSize = (W: number, D: number) => ({
  roofLengthIn: D === 48 ? 60 : 120,
  roofWidthIn: W + 2 * GABLE_OVERHANG,
  roofRise: 3 as const,
});

/**
 * The rafters stop short of the roofing, so that panels hang 1-3/8 in past the fascia board and
 * water falls clear of it. The high edge of a slanted roof is flush, under a metal cap.
 */
const SHORT = { slant: 2 * TRIM_T + 1.375, gable: 2.25 };

/** Joints between sheets, by row. Each lands on a rafter, and neighboring rows differ. */
const SHEET_JOINTS: Record<number, readonly (readonly number[])[]> = {
  96: [[72], [48]],
  144: [[72], [24, 120]],
};
const PURLIN_JOINTS: Record<number, readonly (readonly number[])[]> = {
  96: [[]],
  144: [[72], [24, 120]],
};

/** One flat side of a roof. s runs down the slope, t is height above the rafters' underside. */
interface Plane {
  tag: string;
  at(s: number, t: number): Point;
  /** Where a layer whose lower face is at height t starts. */
  start(t: number): number;
  /** Length of the roofing. */
  length: number;
  /** Lower end of the rafters. */
  tail: number;
  rafter: { length: number; outline: Point[]; fly: Point[] };
  /** Ends that get a fascia board, as the board's near edge. */
  fascia: readonly number[];
  /** Boards along a sloping end, between two heights above the rafters' underside. */
  rake(t0: number, t1: number): { length: number; outline: Point[] }[];
}

/** Outline of a layer lying on a plane. */
const slab = ({ at }: Plane, s0: number, s1: number, t0: number, t1: number): Point[] => [
  at(s0, t0),
  at(s1, t0),
  at(s1, t1),
  at(s0, t1),
];

/** Rows of purlins under an open roof, by its depth. The outer ones are flush with the rafters. */
const PURLIN_ROWS: Record<number, number> = { 48: 4, 96: 6 };
const purlinAt = (row: number, rows: number, length: number) =>
  (row * (length - D2X4)) / (rows - 1);

function slantPlane(D: number, top: number, depth: number): Plane {
  const slope = slopeFrom(top);
  const roofing = roofSize(0, D).roofLengthIn;
  const length = roofing - SHORT.slant;
  const y0 = (D - length * COS) / 2;
  const at = (s: number, t: number): Point => [
    y0 + s * COS + t * SIN,
    slope(y0) - s * SIN + t * COS,
  ];
  const backSeat = top - RISE * D + BACK_PLATE_LIFT;
  const ends = [at(length, 0), at(length, depth), at(0, depth)];
  const outline: Point[] = [
    at(0, 0),
    [0, slope(0)],
    [D2X4, top],
    [D2X4, slope(D2X4)],
    [D - D2X4, backSeat],
    [D, backSeat],
    [D, slope(D)],
    ...ends,
  ];
  return {
    tag: '',
    at,
    start: () => -TRIM_T,
    length: roofing,
    tail: length,
    rafter: { length, outline, fly: [at(0, 0), ...ends] },
    fascia: [-TRIM_T, length],
    rake: (t0, t1) => {
      // An 8 ft deep roof takes two boards. With no fly rafter behind them, they join on a purlin.
      const joint = t1 > depth ? purlinAt(2, PURLIN_ROWS[D]!, length) + D2X4 / 2 : length / 2;
      const ends = D === 48 ? [0, length] : [0, joint, length];
      return ends.slice(1).map((s1, i) => {
        const s0 = ends[i]!;
        return { length: s1 - s0, outline: [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)] };
      });
    },
  };
}

/** Half of a gable: rafters cut plumb against the ridge board, with one seat on the wall. */
function gablePlane(end: 'front' | 'back', D: number, top: number, depth: number): Plane {
  const middle = D / 2;
  const toward = end === 'front' ? -1 : 1;
  /** Point at distance `out` from the ridge line. */
  const point = (out: number, z: number): Point => [middle + toward * out, z];
  const at = (s: number, t: number) => point(s * COS + t * SIN, top - s * SIN + t * COS);
  const under = (out: number) => top - RISE * out;
  const length = roofSize(0, D).roofLengthIn / 2;
  // Each layer starts where its lower face meets the other half's.
  const start = (t: number) => -RISE * t;
  const tail = start(depth) + length - SHORT.gable;
  const half = LUMBER_T / 2;
  const ends = [at(tail, 0), at(tail, depth), point(half, under(half) + depth / COS)];
  const seat = under(middle) + BACK_PLATE_LIFT;
  return {
    tag: end === 'front' ? 'F-' : 'B-',
    at,
    start,
    length,
    tail,
    rafter: {
      length: length - SHORT.gable - half / COS,
      outline: [
        point(half, under(half)),
        point(middle - D2X4, seat),
        point(middle, seat),
        point(middle, under(middle)),
        ...ends,
      ],
      fly: [point(half, under(half)), ...ends],
    },
    fascia: [tail],
    rake: (t0, t1) => {
      const peak = (t: number) => point(0, top + t / COS);
      const outline = [at(tail, t0), at(tail, t1), peak(t1), peak(t0)];
      return [{ length: tail - start(t1), outline }];
    },
  };
}

export function roof(kit: Kit, spec: RoofSpec) {
  const { add } = kit;
  const { roof, W, D, top, rafters, open } = spec;
  const gable = spec.roofShape === 'gable';
  const { roofWidthIn: width } = roofSize(W, D);
  const [lumber, depth] =
    D === 48 || gable ? (['SPF-2x4', D2X4] as const) : (['SPF-2x6', D2X6] as const);
  const planes = gable
    ? (['front', 'back'] as const).map((end) => gablePlane(end, D, top, depth))
    : [slantPlane(D, top, depth)];
  const sheathed = !open;
  const [left, right] = [-GABLE_OVERHANG, W + GABLE_OVERHANG];
  const spans = (joints: readonly number[], inset = 0) =>
    [left + inset, ...joints].map((x, i) => [x, joints[i] ?? right - inset] as const);

  for (const { tag, rafter } of planes)
    rafters.forEach((x, i) =>
      add(
        `RAFTER-${tag}${i + 1}`,
        'Rafter',
        'roof-frame',
        lumber,
        cut(rafter.length),
        prism('x', x, x + LUMBER_T, rafter.outline),
        'frame',
        gable ? { note: '14° at the ridge' } : {},
      ),
    );
  if (gable) ridgeAndTies(kit, spec, sheathed ? [left + TRIM_T, right - TRIM_T] : [0, W]);

  let t = depth;
  let sheets = 0;
  planes.forEach((plane) => {
    const { tag, rafter, start, tail } = plane;
    if (sheathed) {
      // The boards on the sloping ends tuck under the edge of the plywood.
      for (const [i, x] of [left + TRIM_T, right - TRIM_T - LUMBER_T].entries())
        add(
          `FLY-RAFTER-${tag}${'LR'[i]}`,
          'Fly rafter',
          'roof-frame',
          lumber,
          cut(rafter.length),
          prism('x', x, x + LUMBER_T, rafter.fly),
          'frame',
          gable ? { note: '14° at the ridge' } : {},
        );
      const s0 = start(t);
      // Out to the face of the fascia boards.
      const reach = tail + TRIM_T - s0;
      for (let row = 0; row * 48 < reach; row++) {
        const s = [s0 + row * 48, s0 + Math.min((row + 1) * 48, reach)] as const;
        for (const [x0, x1] of spans(SHEET_JOINTS[W]![row % 2]!))
          add(
            `SHEATHING-${++sheets}`,
            'Roof sheathing',
            'roof',
            'CDX-15/32',
            ITEM,
            prism('x', x0, x1, slab(plane, ...s, t, t + PLY_T)),
            'roof',
          );
      }
      return;
    }
    const rows = PURLIN_ROWS[D]!;
    for (let i = 0; i < rows; i++) {
      const s = purlinAt(i, rows, tail);
      const joints = PURLIN_JOINTS[W]!;
      const pieces = spans(joints[i % joints.length]!, TRIM_T);
      pieces.forEach(([x0, x1], k) =>
        add(
          `PURLIN-${tag}${i + 1}${pieces.length > 1 ? `-${k + 1}` : ''}`,
          'Purlin',
          'roof-frame',
          'SPF-2x4',
          cut(x1 - x0),
          prism('x', x0, x1, slab(plane, s, s + D2X4, t, t + LUMBER_T)),
          'frame',
        ),
      );
    }
  });
  t += sheathed ? PLY_T : LUMBER_T;

  for (const plane of planes) {
    const { tag, start, length, tail } = plane;
    const s0 = start(t);
    if (roof === 'shingle')
      add(
        `SHINGLES${tag && `-${tag[0]}`}`,
        'Shingles',
        'roof',
        'SHINGLE',
        ITEM,
        prism(
          'x',
          left - SHINGLE_REACH,
          right + SHINGLE_REACH,
          slab(plane, s0, tail + TRIM_T + SHINGLE_REACH, t, t + 0.25),
        ),
        'roof',
        { solid: false },
      );
    else {
      const n = Math.ceil(width / SPACING);
      const step = (width - 26) / (n - 1);
      const share = { 30: ' (quarter of a 10 ft panel)', 60: ' (half of a 10 ft panel)' }[length];
      for (let i = 0; i < n; i++) {
        const [x, lift] = [left + i * step, t + (i % 2) * 0.1];
        add(
          `ROOF-PANEL-${tag}${i + 1}`,
          `Roof panel${share ?? ''}`,
          'roof',
          'METAL',
          ITEM,
          prism('x', x, x + 26, slab(plane, s0, s0 + length, lift, lift + 0.1)),
          'roof',
          { solid: false },
        );
      }
    }
  }
  if (gable) {
    // Thin and lapped, so it is drawn just above the roofing.
    const cap = planes.map(({ at }) => [at(6, t + 0.3), at(6, t + 0.4)] as const);
    const peak = (h: number): Point => [D / 2, top + (t + h) / COS];
    const [front, back] = [cap[0]!, cap[1]!];
    const outline = [front[0], peak(0.3), back[0], back[1], peak(0.4), front[1]];
    const material = roof === 'metal' ? 'METAL' : 'SHINGLE';
    const name = roof === 'shingle' ? 'Ridge shingles' : 'Ridge cap';
    const reach = roof === 'shingle' ? SHINGLE_REACH : 0;
    const shape = prism('x', left - reach, right + reach, outline);
    add('RIDGE-CAP', name, 'roof', material, ITEM, shape, 'roof', { solid: false });
  }

  // Heights of the edge boards. On an open roof they cover the purlins too.
  const edge = sheathed
    ? ([depth - D2X4, depth] as const)
    : ([depth - 2, depth + LUMBER_T] as const);
  const ends = planes.flatMap((plane) => plane.fascia.map((s) => [plane, s] as const));
  for (const [j, [plane, s]] of ends.entries())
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
          slab(plane, s, s + TRIM_T, ...edge),
        ),
        'roof',
      );

  for (const { tag, rake: boards } of planes)
    for (const [i, x] of [left, right - TRIM_T].entries())
      boards(...edge).forEach(({ length, outline }, k) =>
        add(
          `RAKE-${tag}${'LR'[i]}${k + 1}`,
          'Rake board',
          'roof',
          'PINE-1x4',
          cut(length),
          prism('x', x, x + TRIM_T, outline),
          'roof',
          gable ? { note: '14° at the ridge' } : {},
        ),
      );

  const edges = planes.map(({ tag, at, start, length, tail }): EdgePlane => ({
    tag: tag.replace('-', ''),
    at,
    low: tail + TRIM_T,
    high: gable ? undefined : -TRIM_T,
    top: (h) => (gable ? [D / 2, top + h / COS] : at(-TRIM_T, h)),
    end: start(t) + length,
  }));
  edgeMetal(kit, { roof, along: 'x', ends: [left, right], deck: t }, edges);

  // Eave vents: mesh between the rafters, from the top plate to the roof deck.
  const low = top - RISE * (gable ? D / 2 : D);
  const slope = gable ? gableFrom(low, D) : slopeFrom(top);
  const lowSeat = low + BACK_PLATE_LIFT;
  for (const [tag, y, seat] of [
    ['F', 1.75, gable ? lowSeat : top],
    ['B', D - 1.75, lowSeat],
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

/**
 * The ridge board, held up by a post in each end wall, and a tie beside every rafter pair between
 * them, which keeps the long walls from spreading.
 */
function ridgeAndTies({ add }: Kit, spec: RoofSpec, [x0, x1]: readonly [number, number]) {
  const { D, top, rafters } = spec;
  const half = LUMBER_T / 2;
  const ridgeTop = top - RISE * half + D2X4 / COS;
  add(
    'RIDGE',
    'Ridge board',
    'roof-frame',
    'SPF-2x4',
    cut(x1 - x0),
    box(x0, x1, D / 2 - half, D / 2 + half, ridgeTop - D2X4, ridgeTop),
    'frame',
  );
  const eave = top - (RISE * D) / 2;
  const seat = eave + BACK_PLATE_LIFT;
  // The top corners would stick out above the rafters, so they are cut to the roof's slope.
  const outer = eave + D2X4 / COS;
  const clip = (seat + D2X4 - outer) / RISE;
  rafters.slice(1, -1).forEach((x, i) =>
    add(
      `TIE-${i + 1}`,
      'Ceiling tie',
      'roof-frame',
      'SPF-2x4',
      cut(D),
      prism('x', x + LUMBER_T, x + 2 * LUMBER_T, [
        [0, seat],
        [D, seat],
        [D, outer],
        [D - clip, seat + D2X4],
        [clip, seat + D2X4],
        [0, outer],
      ]),
      'frame',
      { note: 'top corners cut to the slope' },
    ),
  );
}

/** Roll feet of 48 in mesh for the eaves: two strips as long as the wall line. */
export const eaveMeshFt = (W: number, D: number) => (2 * (W / 12) * (D === 48 ? 6 : 8)) / 48;
