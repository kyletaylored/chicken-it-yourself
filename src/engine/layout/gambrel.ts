import type { Design } from '../design';
import { D2X4, D2X6, LUMBER_T, PLY_T, SIDING_T, SPACING, TRIM_T } from '../constants';
import { box, prism } from '../geometry';
import type { Point } from '../types';
import { edgeMetal, SHINGLE_REACH, type EdgePlane } from './edges';
import { baysBetween, cut, ITEM, type Kit } from './kit';

/**
 * A barn roof: 30° at the top and 60° at the sides, so each slope takes a third of a 10 ft panel.
 * The ridge and the bend on each side are beams on posts. Nothing pushes the walls apart, so
 * nothing has to cross the coop to hold them together.
 */
const COS30 = Math.sqrt(3) / 2;
const TAN = { top: 1 / Math.sqrt(3), side: Math.sqrt(3) } as const;
/** Roofing on each of the four slopes. */
const LENGTH = 40;
/** From the end of the roofing to the end of a rafter: its overhang, and the fascia. */
const SHORT = 1.375 + TRIM_T;
/** How far in from the outside of the wall a side rafter's notch sits. */
const SEAT = 1;
/** From the ridge line to the outer faces of the beams at the bends. */
const BEND = 33.5;
const DECK = D2X4 + PLY_T;
const BACK_OVERHANG = 6;
/** Vertical thickness of the rafters. */
const V = { top: D2X4 / COS30, side: D2X4 * 2 };

/** Heights above the ground for a roof on walls this far apart, whose plates end at `plate`. */
export function gambrelHeights(W: number, plate: number) {
  /** Where the underside of the side rafters would meet the ridge line. */
  const side = plate + TAN.side * (W / 2 - SEAT);
  const bend = side + V.side - TAN.side * BEND;
  const top = bend - V.top + TAN.top * BEND;
  const under = (out: number) => Math.min(top - TAN.top * out, side - TAN.side * out);
  const seat = top - TAN.top * (BEND - LUMBER_T);
  const crown = top + V.top - (TAN.top * LUMBER_T) / 2;
  return {
    side,
    top,
    /** Underside and top of the rafters at a distance from the left wall. */
    under: (x: number) => under(Math.abs(x - W / 2)),
    roof: (x: number) => {
      const out = Math.abs(x - W / 2);
      return out < BEND ? top + V.top - TAN.top * out : side + V.side - TAN.side * out;
    },
    /** Top of the rafters at the bends. */
    bend,
    ridge: [crown - D2X6, crown] as const,
    beam: [seat - D2X6, seat] as const,
  };
}

/** Both faces of each beam, from the left wall. */
export const gambrelBeams = (W: number) =>
  [
    [W / 2 - BEND, W / 2 - BEND + LUMBER_T],
    [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2],
    [W / 2 + BEND - LUMBER_T, W / 2 + BEND],
  ] as const;

/** All four slopes together, and the finished length along the ridge. */
export const gambrelSize = (D: number, frontOverhang: number) => ({
  roofLengthIn: 4 * LENGTH,
  roofWidthIn: D + frontOverhang + BACK_OVERHANG,
});

interface GambrelRoof {
  roof: Design['roof'];
  W: number;
  D: number;
  /** Top of the wall plates, above the ground. */
  plate: number;
  /** Near face of each rafter, front to back. */
  rafters: readonly number[];
  /** Where lengths of beam meet, over posts. */
  beamJoints: readonly number[];
  /** Where sheets and fascia boards meet, over rafters. */
  joints: readonly number[];
  frontOverhang: number;
}

export function gambrelRoof(kit: Kit, spec: GambrelRoof) {
  const { add } = kit;
  const { roof, W, D, plate, rafters, beamJoints, joints, frontOverhang } = spec;
  const heights = gambrelHeights(W, plate);
  const { side, top, ridge, beam } = heights;
  const [front, back] = [-frontOverhang, D + BACK_OVERHANG];
  const width = back - front;
  const middle = W / 2;
  const loose = { solid: false };
  const spans = (from: number, to: number, at: readonly number[]) =>
    [from, ...at].map((y, i) => [y, at[i] ?? to] as const);

  const beams = [
    ['BEAM-L', 'Roof beam', beam],
    ['RIDGE', 'Ridge board', ridge],
    ['BEAM-R', 'Roof beam', beam],
  ] as const;
  gambrelBeams(W).forEach(([x0, x1], k) => {
    const [tag, name, z] = beams[k]!;
    spans(front + TRIM_T, back - TRIM_T, beamJoints).forEach(([y0, y1], i) => {
      const shape = box(x0, x1, y0, y1, z[0], z[1]);
      add(`${tag}-${i + 1}`, name, 'roof-frame', 'SPF-2x6', cut(y1 - y0), shape, 'frame');
    });
  });

  let sheets = 0;
  const edges: EdgePlane[] = [];
  for (const hand of ['L', 'R'] as const) {
    const toward = hand === 'L' ? -1 : 1;
    const point = (out: number, z: number): Point => [middle + toward * out, z];
    /** On each slope, s runs down from the ridge line and t is height above the underside. */
    const atTop = (s: number, t: number) => point(s * COS30 + t / 2, top - s / 2 + t * COS30);
    const atSide = (s: number, t: number) => point(s / 2 + t * COS30, side - s * COS30 + t / 2);
    /** Where the two slopes meet at height t, and at the ridge. */
    const bend = (t: number) => {
      const out = (side - top + t * (2 - 1 / COS30)) / (TAN.side - TAN.top);
      return point(out, side + 2 * t - TAN.side * out);
    };
    const crown = (t: number) => point(0, top + t / COS30);
    const ridgeAt = (t: number) => -t * TAN.top;
    /** The bend, at the top of the rafters. */
    const from = 2 * (BEND - D2X4 * COS30);
    const upTo = (BEND - D2X4 / 2) / COS30;
    const end = from + 0.25 + LENGTH;
    const tail = end - SHORT;

    const slab = (at: typeof atTop, s0: number, s1: number, t0: number, t1: number) => [
      at(s0, t0),
      at(s1, t0),
      at(s1, t1),
      at(s0, t1),
    ];
    const half = LUMBER_T / 2;
    const under = {
      top: (o: number) => top - TAN.top * o,
      side: (o: number) => side - TAN.side * o,
    };
    const upper = [
      point(half, under.top(half)),
      point(BEND - LUMBER_T, beam[1]),
      point(BEND, beam[1]),
      point(BEND, under.top(BEND) + V.top),
      point(half, under.top(half) + V.top),
    ];
    const heel = middle + SIDING_T;
    const low = [
      atSide(tail, 0),
      atSide(tail, D2X4),
      point(BEND, under.side(BEND) + V.side),
    ] as const;
    const fly = [point(BEND, under.side(BEND)), ...low];
    const lower = [
      point(BEND, under.side(BEND)),
      point(middle - SEAT, plate),
      point(heel, plate),
      point(heel, under.side(heel)),
      ...low,
    ];
    // Long point to long point.
    const topLength = BEND * COS30 + (top - beam[1]) / 2 - (half / COS30 - D2X4 * TAN.top);
    const sideLength = tail - from;
    const rafter = (
      tag: string,
      name: string,
      length: number,
      y: number,
      outline: readonly Point[],
      note: string,
    ) => {
      const shape = prism('y', y, y + LUMBER_T, outline);
      add(tag, name, 'roof-frame', 'SPF-2x4', cut(length), shape, 'frame', { note });
    };
    rafters.forEach((y, i) => {
      rafter(`TOP-RAFTER-${hand}${i + 1}`, 'Top rafter', topLength, y, upper, '30° both ends');
      rafter(`SIDE-RAFTER-${hand}${i + 1}`, 'Side rafter', sideLength, y, lower, '60° at the top');
    });
    for (const [i, y] of [front + TRIM_T, back - TRIM_T - LUMBER_T].entries()) {
      rafter(`TOP-FLY-${hand}${i + 1}`, 'Top fly rafter', topLength, y, upper, '30° both ends');
      rafter(`SIDE-FLY-${hand}${i + 1}`, 'Side fly rafter', sideLength, y, fly, '60° at the top');
    }

    const planes = [
      { tag: `${hand}T`, at: atTop, s: [ridgeAt(D2X4), upTo] },
      { tag: `${hand}S`, at: atSide, s: [from, tail + TRIM_T] },
    ] as const;
    for (const { at, s } of planes)
      for (const [y0, y1] of spans(front, back, joints)) {
        const shape = prism('y', y0, y1, slab(at, s[0], s[1], D2X4, DECK));
        add(`SHEATHING-${++sheets}`, 'Roof sheathing', 'roof', 'CDX-15/32', ITEM, shape, 'roof');
      }

    const ridgeEnd = ridgeAt(DECK);
    const roofing = [
      { tag: `${hand}S`, at: atSide, s: [from + 0.25, end], lift: 0 },
      { tag: `${hand}T`, at: atTop, s: [ridgeEnd, ridgeEnd + LENGTH], lift: 0.05 },
    ] as const;
    for (const { tag, at, s, lift } of roofing) {
      if (roof === 'shingle') {
        const last = tag.endsWith('S') ? tail + TRIM_T + SHINGLE_REACH : s[1];
        const outline = slab(at, s[0], last, DECK + lift, DECK + lift + 0.25);
        const shape = prism('y', front - SHINGLE_REACH, back + SHINGLE_REACH, outline);
        add(`SHINGLES-${tag}`, 'Shingles', 'roof', 'SHINGLE', ITEM, shape, 'roof', loose);
        continue;
      }
      const n = Math.ceil(width / SPACING);
      for (let i = 0; i < n; i++) {
        const y = front + (i * (width - 26)) / (n - 1);
        const t = DECK + lift + (i % 2) * 0.1;
        const shape = prism('y', y, y + 26, slab(at, s[0], s[1], t, t + 0.1));
        const id = `ROOF-PANEL-${tag}${i + 1}`;
        add(id, 'Roof panel (third)', 'roof', 'METAL', ITEM, shape, 'roof', loose);
      }
    }
    // Over the top of the lower roofing, and under the end of the upper one.
    const [cx, cz] = bend(DECK);
    const flashing = [
      atTop(upTo - 3, DECK),
      [cx, cz] as const,
      atSide(from + 3, DECK + 0.3),
      atSide(from + 3, DECK + 0.38),
      bend(DECK + 0.38),
      atTop(upTo - 3, DECK + 0.05),
    ];
    const bent = prism('y', front, back, flashing);
    add(`BEND-TRIM-${hand}`, 'Roof bend trim', 'roof', 'FLASHING', ITEM, bent, 'roof', loose);

    spans(front, back, joints).forEach(([y0, y1], k) => {
      const shape = prism('y', y0, y1, slab(atSide, tail, tail + TRIM_T, 0, D2X4));
      add(`FASCIA-${hand}${k + 1}`, 'Fascia', 'roof', 'PINE-1x4', cut(y1 - y0), shape, 'roof');
    });
    const rakes = [
      {
        id: 'TOP',
        name: 'Top rake board',
        length: upTo - ridgeAt(D2X4),
        outline: [crown(0), crown(D2X4), bend(D2X4), bend(0)],
        note: '30° at the ridge, 15° at the bend',
      },
      {
        id: 'SIDE',
        name: 'Side rake board',
        length: sideLength,
        outline: [bend(0), bend(D2X4), atSide(tail, D2X4), atSide(tail, 0)],
        note: '15° at the bend',
      },
    ];
    for (const { id, name, length, outline, note } of rakes)
      for (const [i, y] of [front, back - TRIM_T].entries()) {
        const shape = prism('y', y, y + TRIM_T, outline);
        add(`${id}-RAKE-${hand}${i + 1}`, name, 'roof', 'PINE-1x4', cut(length), shape, 'roof', {
          note,
        });
      }

    edges.push(
      { tag: `${hand}T`, at: atTop, low: upTo, top: crown, end: ridgeEnd + LENGTH, bend: true },
      { tag: `${hand}S`, at: atSide, low: tail + TRIM_T, top: bend, end },
    );

    // Eave vents: mesh between the rafters, from the wall plate to the roof deck.
    const x = middle + toward * (middle - 0.75);
    baysBetween(rafters).forEach((bay, i) => {
      const shape = box(
        x - 0.05,
        x + 0.05,
        bay.from,
        bay.to,
        plate,
        under.side(middle - 0.75) + V.side,
      );
      const id = `VENT-${hand}${i + 1}`;
      add(id, 'Eave vent mesh', 'roof-frame', 'HC', ITEM, shape, 'mesh', loose);
    });
  }

  // Thin and lapped, so it is drawn just above the roofing.
  const capAt = (toward: 1 | -1, s: number, t: number): Point => [
    middle + toward * (s * COS30 + t / 2),
    top - s / 2 + t * COS30,
  ];
  const crown = (t: number): Point => [middle, top + t / COS30];
  const t = DECK + 0.35;
  const cap = [
    capAt(-1, 5, t),
    crown(t),
    capAt(1, 5, t),
    capAt(1, 5, t + 0.1),
    crown(t + 0.1),
    capAt(-1, 5, t + 0.1),
  ];
  const reach = roof === 'shingle' ? SHINGLE_REACH : 0;
  const shape = prism('y', front - reach, back + reach, cap);
  const [capName, material] =
    roof === 'shingle'
      ? (['Ridge shingles', 'SHINGLE'] as const)
      : (['Ridge cap', 'METAL'] as const);
  add('RIDGE-CAP', capName, 'roof', material, ITEM, shape, 'roof', loose);
  edgeMetal(kit, { roof, along: 'y', ends: [front, back], deck: DECK }, edges);
}
