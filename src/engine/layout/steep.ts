import type { Design } from '../design';
import { D2X4, LUMBER_T, PLY_T, SIDING_T, SPACING, TRIM_T } from '../constants';
import { box, prism } from '../geometry';
import type { Point } from '../types';
import { edgeMetal, SHINGLE_REACH, type EdgePlane } from './edges';
import { baysBetween, cut, ITEM, type Kit } from './kit';

/**
 * A 9:12 gable whose ridge runs front to back. Its rafters are 3-4-5 triangles: 3 up for every 4
 * across.
 */
export const STEEP = { rise: 0.75, cos: 0.8, sin: 0.6 } as const;
/** Length of the roofing on each side, down the slope: a third of a 10 ft panel. */
const LENGTH = 40;
/** The rafters are this much shorter, so panels hang 1-3/8 in past the fascia and drip clear. */
const SHORT = 2.5;
export const OVERHANG = 6;
const FLY = { t: TRIM_T, inset: OVERHANG - TRIM_T };
/** Width of a rafter's seat on the wall plate. Its heel hangs outside the siding. */
const SEAT = 1.5;
const ANGLE = '37° at the ridge';

export interface SteepRoof {
  roof: Design['roof'];
  /** Width of the framing the roof covers. */
  W: number;
  /** Length of the framing it covers, front to back. */
  D: number;
  /** Top of the wall plates, above the ground. */
  plate: number;
  /** Near face of each rafter, front to back. */
  rafters: readonly number[];
  /** Rafter pairs between the end walls, which need a tie. */
  tied: readonly number[];
  /** Where sheets and fascia boards meet, if one length is not enough. */
  joint?: number | undefined;
  /** Where two lengths of ridge board meet, over a post. */
  ridgeJoint?: number | undefined;
}

/** Both slopes together, and the finished length along the ridge. */
export const steepRoofSize = (D: number) => ({
  roofLengthIn: 2 * LENGTH,
  roofWidthIn: D + 2 * OVERHANG,
  roofRise: 9 as const,
});

/** Underside of the rafters at a distance from the left face of the framing, above the ground. */
export const steepUnder = (W: number, plate: number) => (x: number) =>
  plate + STEEP.rise * (Math.min(x, W - x) - SEAT);

/** Vertical thickness of a rafter. */
export const RAFTER_V = D2X4 / STEEP.cos;

/** The ridge board, whose top corners line up with the tops of the rafters. */
export function ridgeHeights(W: number, plate: number): readonly [number, number] {
  const top = steepUnder(W, plate)(W / 2 - LUMBER_T / 2) + RAFTER_V;
  return [top - D2X4, top];
}

export function steepRoof(kit: Kit, spec: SteepRoof) {
  const { add } = kit;
  const { roof, W, D, plate, rafters, tied, joint, ridgeJoint } = spec;
  const { rise, cos, sin } = STEEP;
  const [front, back] = [-OVERHANG, D + OVERHANG];
  const width = back - front;
  const half = LUMBER_T / 2;
  const middle = W / 2;
  const peak = plate + rise * (middle - SEAT);
  const spans = (from: number, to: number) =>
    joint === undefined ? [[from, to] as const] : [[from, joint] as const, [joint, to] as const];

  const [r0, r1] = ridgeHeights(W, plate);
  const ends = [front + TRIM_T, back - TRIM_T] as const;
  const ridge =
    ridgeJoint === undefined
      ? [ends]
      : [[ends[0], ridgeJoint] as const, [ridgeJoint, ends[1]] as const];
  ridge.forEach(([y0, y1], i) =>
    add(
      ridge.length > 1 ? `RIDGE-${i + 1}` : 'RIDGE',
      'Ridge board',
      'roof-frame',
      'SPF-2x4',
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
    const tail = start(D2X4) + LENGTH - SHORT;
    const lower = [at(tail, 0), at(tail, D2X4), point(half, under(half) + RAFTER_V)];
    const heel = middle + SIDING_T;
    const rafter = [
      point(half, under(half)),
      point(middle - SEAT, plate),
      point(heel, plate),
      point(heel, under(heel)),
      ...lower,
    ];
    return { tag, at, start, slab, tail, rafter, fly: [point(half, under(half)), ...lower] };
  });

  const length = cut(LENGTH - SHORT - half / cos);
  let sheets = 0;
  for (const { tag, start, slab, tail, rafter, fly } of planes) {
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
    for (const [i, y] of [front + FLY.t, back - FLY.t - LUMBER_T].entries())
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
    const s0 = start(D2X4);
    for (const [y0, y1] of spans(front, back))
      add(
        `SHEATHING-${++sheets}`,
        'Roof sheathing',
        'roof',
        'CDX-15/32',
        ITEM,
        // Out to the face of the fascia boards.
        prism('y', y0, y1, slab(s0, tail + TRIM_T, D2X4, D2X4 + PLY_T)),
        'roof',
      );
  }

  const deck = D2X4 + PLY_T;
  const material = roof === 'metal' ? 'METAL' : 'SHINGLE';
  for (const { tag, start, slab, tail } of planes) {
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
        'Roof panel (third of a 10 ft panel)',
        'roof',
        material,
        ITEM,
        prism('y', y, y + 26, slab(s0, s0 + LENGTH, lift, lift + 0.1)),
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

  const edges = planes.map(({ tag, at, start, tail }): EdgePlane => ({
    tag,
    at,
    low: tail + TRIM_T,
    top: (t) => [middle, peak + t / cos],
    end: start(deck) + LENGTH,
  }));
  edgeMetal(kit, { roof, along: 'y', ends: [front, back], deck }, edges);

  // Eave vents: mesh between the rafters, from the wall plate to the roof deck.
  const vent = steepUnder(W, plate)(0.75) + RAFTER_V;
  baysBetween(rafters).forEach((bay, i) => {
    for (const [tag, x] of [
      ['L', 0.75],
      ['R', W - 0.75],
    ] as const)
      add(
        `VENT-${tag}${i + 1}`,
        'Eave vent mesh',
        'roof-frame',
        'HC',
        ITEM,
        box(x - 0.05, x + 0.05, bay.from, bay.to, plate, vent),
        'mesh',
        { solid: false },
      );
  });
}

/** Roll feet of 48 in mesh for the eaves: a 6 in strip along each. */
export const steepEaveMeshFt = (D: number) => (2 * (D / 12) * 6) / 48;
