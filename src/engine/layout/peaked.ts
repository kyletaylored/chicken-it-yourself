import { D2X4, FULL_LAP, LUMBER_T, OUT, SIDING_T, TRIM_1X2 } from '../constants';
import { braces, rect } from '../geometry';
import type { Material, Point } from '../types';
import { cut, hardware, wallBox, wallSheet, type Kit, type Wall } from './kit';
import { nestOpening } from './nestbox';
import { POP } from './openings';
import { RAFTER_V, ridgeHeights, steepUnder } from './steep';

/** Parts shared by the coops with a steep roof and a peaked end that faces front. */

export type Span = readonly [number, number];
export const THICK = [-D2X4, 0] as const;
const FACE = [SIDING_T, OUT] as const;

export interface Body {
  W: number;
  D: number;
  /** Top of the coop's floor, above the ground. */
  floor: number;
  /** Framed height of the side walls. */
  height: number;
  /** Depth of the ridge board. */
  ridge?: number;
}

/** Top of the skirt boards, above the bottom edge of the siding. */
export const SKIRT = D2X4;
export const bottomOf = ({ floor }: Body) => floor - FULL_LAP;
export const plateOf = ({ floor, height }: Body) => floor + height;

/** Siding on a peaked end between two heights along it, notched at the top for the ridge board. */
export function peakedOutline(body: Body, [a, b]: Span): Point[] {
  const { W, ridge } = body;
  const plate = plateOf(body);
  const under = steepUnder(W, plate);
  const roof = (x: number) => under(x) + RAFTER_V;
  const [r0, r1] = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  const notch = ridgeHeights(W, plate, ridge)[0];
  const peak: Point[] = [
    [r1, roof(r1)],
    [r1, notch],
    [r0, notch],
    [r0, roof(r0)],
  ];
  const bottom = bottomOf(body);
  return [[a, bottom], [b, bottom], [b, roof(b)], ...(a < r0 && b > r1 ? peak : []), [a, roof(a)]];
}

/** Tallest edge of a piece of that siding. */
export function peakedHeight(body: Body, [a, b]: Span): number {
  const top = (W: number) => (W - LUMBER_T) / 2;
  const { W } = body;
  const x = Math.min(top(W), a < W / 2 ? b : W - a);
  return steepUnder(W, plateOf(body))(x) + RAFTER_V - bottomOf(body);
}

/** A pair of strap hinges, long arm toward the door or gate. */
export function strapHinges(
  kit: Kit,
  w: Wall,
  tag: string,
  assembly: 'doors' | 'gate',
  edge: number,
  heights: readonly number[],
  toward: 1 | -1,
  v = OUT,
) {
  heights.forEach((z, i) => {
    const [a, b] = [edge - 1.5 * toward, edge + 9 * toward];
    hardware(kit, w, `${tag}-HINGE-${i + 1}`, 'Strap hinge', assembly, {
      u: [Math.min(a, b), Math.max(a, b)],
      z: [z - 0.8, z + 0.8],
      v,
    });
  });
}

interface BarnFace {
  /** Edges of the door. */
  u: Span;
  z: Span;
  /** Top of the skirt boards, where the casing starts. */
  skirt: number;
  /** Bottom of a middle rail. The X then goes below it, not over the whole door. */
  middle?: number;
  /** Default: with an X. */
  x?: boolean;
  hinges: readonly number[];
  latches: readonly number[];
}

/** 1x4s in a frame and an X on the face of a door, casing around it, and its hardware. */
export function barnFace(kit: Kit, w: Wall, spec: BarnFace) {
  const { u, z, skirt, middle, x = true, hinges, latches } = spec;
  const [u0, u1] = u;
  const [z0, z1] = z;
  const face = (tag: string, name: string, length: number, outline: readonly Point[], note = '') =>
    kit.add(
      tag,
      name,
      'doors',
      'PINE-1x4',
      cut(length),
      wallSheet(w, FACE, outline),
      'siding',
      note ? { note } : {},
    );
  const [a0, a1] = [u0 + D2X4, u1 - D2X4];
  const rails = [z0, ...(middle === undefined ? [] : [middle]), z1 - D2X4];
  face('DOOR-STILE-1', 'Barn door stile', z1 - z0, rect(u0, a0, z0, z1));
  face('DOOR-STILE-2', 'Barn door stile', z1 - z0, rect(a1, u1, z0, z1));
  rails.forEach((at, i) =>
    face(`DOOR-RAIL-${i + 1}`, 'Barn door rail', a1 - a0, rect(a0, a1, at, at + D2X4)),
  );
  const crossed = x ? braces([a0, a1], [z0 + D2X4, rails[1]!], D2X4, true) : [];
  crossed.forEach(({ outline, length }, i) =>
    face(
      `DOOR-X-${i + 1}`,
      i ? 'Barn door short brace' : 'Barn door brace',
      length,
      outline,
      i ? 'cut to meet the long brace' : 'from the bottom hinge up to the latch side',
    ),
  );

  // Casing on the wall around it, down to the skirt boards.
  const casing = (tag: string, length: number, outline: readonly Point[]) =>
    kit.add(
      `DOOR-TRIM-${tag}`,
      'Door trim',
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(length),
      wallSheet(w, FACE, outline),
      'siding',
    );
  casing('L', z1 - skirt, rect(u0 - D2X4, u0, skirt, z1));
  casing('R', z1 - skirt, rect(u1, u1 + D2X4, skirt, z1));
  casing('TOP', u1 - u0 + 2 * D2X4, rect(u0 - D2X4, u1 + D2X4, z1, z1 + D2X4));

  strapHinges(kit, w, 'DOOR', 'doors', u0, hinges, 1);
  for (const [i, at] of latches.entries())
    hardware(kit, w, `DOOR-LATCH-${i + 1}`, 'Latch', 'doors', {
      u: [u1 - 2.5, u1 + 1.5],
      z: [at - 1, at + 1],
      v: OUT,
    });
}

export function popTrim({ add }: Kit, w: Wall, middle: number, floor: number) {
  const [u0, u1] = [middle - POP.width / 2, middle + POP.width / 2];
  const [z0, z1] = [floor + POP.sill, floor + POP.sill + POP.height];
  const strip = (tag: string, length: number, u: Span, z: Span) =>
    add(
      `POP-TRIM-${tag}`,
      'Pop door trim',
      `trim-${w.faces}`,
      'PINE-1x2',
      cut(length),
      wallBox(w, u, FACE, z),
      'siding',
    );
  strip('L', POP.height, [u0 - TRIM_1X2, u0], [z0, z1]);
  strip('R', POP.height, [u1, u1 + TRIM_1X2], [z0, z1]);
  strip('TOP', POP.width + 2 * TRIM_1X2, [u0 - TRIM_1X2, u1 + TRIM_1X2], [z1, z1 + TRIM_1X2]);
}

interface Walls {
  front: Wall;
  back: Wall;
  left: Wall;
  right: Wall;
}

/** Corner boards, and skirt boards between them around the bottom. The nest box is on the right. */
export function peakedTrim(
  { add }: Kit,
  { front, back, left, right }: Walls,
  body: Body,
  nests: { middle: number; count: number },
) {
  const { W, D, height } = body;
  const bottom = bottomOf(body);
  // Those on the sides stop under the rafters. The ones on the ends go up to the roof.
  const lengths = { sides: height + FULL_LAP - 2.125, ends: height + FULL_LAP + 2 };
  const board = (tag: string, name: string, w: Wall, length: number, u: Span, tall: number) =>
    add(
      tag,
      name,
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(length),
      wallBox(w, u, FACE, [bottom, bottom + tall]),
      'siding',
    );
  const corner = (w: Wall, tag: string, u: number, length: number) =>
    board(`TRIM-${tag}`, 'Corner trim', w, length, [u, u + D2X4], length);
  const skirt = (w: Wall, tag: string, u: Span) =>
    board(`SKIRT-${tag}`, 'Skirt board', w, u[1] - u[0], u, SKIRT);
  // The boards on the ends cover the edges of the boards on the sides.
  const ends: Span = [-OUT, W + OUT - D2X4];
  for (const [tag, w] of [
    ['F', front],
    ['B', back],
  ] as const) {
    corner(w, `${tag}L`, ends[0], lengths.ends);
    corner(w, `${tag}R`, ends[1], lengths.ends);
    skirt(w, tag, [ends[0] + D2X4, ends[1]]);
  }
  const sides: Span = [-SIDING_T, D + SIDING_T - D2X4];
  for (const [tag, w] of [
    ['L', left],
    ['R', right],
  ] as const) {
    corner(w, `${tag}F`, sides[0], lengths.sides);
    corner(w, `${tag}B`, sides[1], lengths.sides);
  }
  const clear: Span = [sides[0] + D2X4, sides[1]];
  skirt(left, 'L', clear);
  const half = nestOpening(nests.count) / 2 + SIDING_T;
  skirt(right, 'R1', [clear[0], nests.middle - half]);
  skirt(right, 'R2', [nests.middle + half, clear[1]]);
}

/** One board in the framing of a wall, along it or standing in it. */
export const framer =
  ({ add }: Kit, w: Wall) =>
  (tag: string, name: string, u: Span, z: Span, v: Span = THICK, material: Material = 'SPF-2x4') =>
    add(
      tag,
      name,
      w.assembly,
      material,
      cut(Math.max(u[1] - u[0], z[1] - z[0])),
      wallBox(w, u, v, z),
      'frame',
    );
