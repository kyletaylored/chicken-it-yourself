import { D2X3, D2X4, FULL_LAP, LUMBER_T, OUT, SIDING_T } from '../constants';
import { braces, rect } from '../geometry';
import type { Material, Point } from '../types';
import { cut, hardware, swings, wallBox, wallSheet, type Kit, type Wall } from './kit';
import { nestOpening } from './nestbox';
import { rafterV, ridgeHeights, steepUnder, type Pitch } from './steep';

/** Parts shared by the coops with a steep roof and a peaked end that faces front. */

export type Span = readonly [number, number];
export const THICK = [-D2X4, 0] as const;
const FACE = [SIDING_T, OUT] as const;
/** How far a cut-out door laps its opening. */
const DOOR_LAP = 0.75;

export interface Body {
  W: number;
  D: number;
  /** Top of the coop's floor, above the ground. */
  floor: number;
  /** Framed height of the side walls. */
  height: number;
  /** Depth of the ridge board. */
  ridge?: number;
  pitch?: Pitch;
}

/** Top of the skirt boards, above the bottom edge of the siding. */
export const SKIRT = D2X4;
export const bottomOf = ({ floor }: Body) => floor - FULL_LAP;
export const plateOf = ({ floor, height }: Body) => floor + height;
/** Top of the rafters at a distance from the left face, above the ground. */
export const roofOf = (body: Body) => (x: number) =>
  steepUnder(body.W, plateOf(body), body.pitch)(x) + rafterV(body.pitch);

/**
 * Siding on a peaked end between two heights along it, notched at the top for the ridge board. It
 * starts at the bottom of the walls, or higher where the peak is a piece of its own.
 */
export function peakedOutline(body: Body, [a, b]: Span, bottom = bottomOf(body)): Point[] {
  const { W, ridge, pitch } = body;
  const roof = roofOf(body);
  const [r0, r1] = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  const notch = ridgeHeights(W, plateOf(body), ridge, pitch)[0];
  const peak: Point[] = [
    [r1, roof(r1)],
    [r1, notch],
    [r0, notch],
    [r0, roof(r0)],
  ];
  return [[a, bottom], [b, bottom], [b, roof(b)], ...(a < r0 && b > r1 ? peak : []), [a, roof(a)]];
}

/** Tallest edge of a piece of that siding. */
export function peakedHeight(body: Body, [a, b]: Span, bottom = bottomOf(body)): number {
  const top = (W: number) => (W - LUMBER_T) / 2;
  const { W } = body;
  const x = Math.min(top(W), a < W / 2 ? b : W - a);
  return roofOf(body)(x) - bottom;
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

/** Everything that swings with a barn door. The casing around it stays. */
export const BARN_DOOR = /^(WALK-IN-|DOOR-(LEAF|BATTEN|STILE|RAIL|X|HINGE|LATCH)-?)/;

interface BarnLeaf {
  /** Start of its part ids. */
  tag: string;
  u: Span;
  z: Span;
  /** Bottom of a middle rail. The X then goes below it, not over the whole door. */
  middle?: number | undefined;
  /** Default: with an X. */
  x?: boolean;
  /** Edge the hinges are on. Default: the left one. */
  hinged?: 'right';
}

/** 1x4s in a frame and an X on the face of one door. */
export function barnLeaf(kit: Kit, w: Wall, { tag, u, z, middle, x = true, hinged }: BarnLeaf) {
  const [u0, u1] = u;
  const [z0, z1] = z;
  const face = (id: string, name: string, length: number, outline: readonly Point[], note = '') =>
    kit.add(
      `${tag}-${id}`,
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
  face('STILE-1', 'Barn door stile', z1 - z0, rect(u0, a0, z0, z1));
  face('STILE-2', 'Barn door stile', z1 - z0, rect(a1, u1, z0, z1));
  rails.forEach((at, i) =>
    face(`RAIL-${i + 1}`, 'Barn door rail', a1 - a0, rect(a0, a1, at, at + D2X4)),
  );
  const crossed = x ? braces([a0, a1], [z0 + D2X4, rails[1]!], D2X4, true) : [];
  crossed.forEach(({ outline, length }, i) =>
    face(
      `X-${i + 1}`,
      i ? 'Barn door short brace' : 'Barn door brace',
      length,
      hinged ? outline.map(([a, b]) => [a0 + a1 - a, b] as const) : outline,
      i ? 'cut to meet the long brace' : 'from the bottom hinge up to the latch side',
    ),
  );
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
  const z1 = z[1];
  barnLeaf(kit, w, { tag: 'DOOR', u, z, middle, x });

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

interface CutDoor {
  opening: Span;
  /** Bottom and top of the opening, above the ground. */
  z: Span;
  /** Id of the siding it is cut from. */
  from: string;
  skirt: number;
}

/** A barn door that is the piece cut out of the siding, with battens on the inside. */
export function cutBarnDoor(kit: Kit, w: Wall, { opening, z, from, skirt }: CutDoor) {
  const [u0, u1] = [opening[0] - DOOR_LAP, opening[1] + DOOR_LAP];
  const [z0, z1] = [z[0] - DOOR_LAP, z[1] + DOOR_LAP];
  w.holes.push(rect(u0, u1, z0, z1));
  kit.add(
    'DOOR-LEAF',
    'Access door',
    'doors',
    'T111-19/32',
    { kind: 'cut-out', from: kit.id(from) },
    wallBox(w, [u0, u1], [0, SIDING_T], [z0, z1]),
    'siding',
  );
  const inside = [opening[0] + 0.75, opening[1] - 0.75] as const;
  for (const [i, at] of [z0 + 3, z1 - 3 - D2X3].entries())
    kit.add(
      `DOOR-BATTEN-${i + 1}`,
      'Access door batten',
      'doors',
      'SPF-2x3',
      cut(inside[1] - inside[0]),
      wallBox(w, inside, [-LUMBER_T, 0], [at, at + D2X3]),
      'frame',
      { note: 'on the inside, for the hinge screws' },
    );

  barnFace(kit, w, {
    u: [u0, u1],
    z: [z0, z1],
    skirt,
    hinges: [z0 + D2X4 / 2, z1 - D2X4 / 2],
    latches: z1 - z0 > 40 ? [z0 + 22, z0 + 34] : [z0 + 10, z0 + 22],
  });
  swings(kit, w, { id: 'door', name: 'Door', parts: BARN_DOOR }, u0, 1, OUT);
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
  const clear = body.pitch === 1 ? 2.875 : 2.125;
  const lengths = { sides: height + FULL_LAP - clear, ends: height + FULL_LAP + 2 };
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
  const between: Span = [sides[0] + D2X4, sides[1]];
  skirt(left, 'L', between);
  const half = nestOpening(nests.count) / 2 + SIDING_T;
  skirt(right, 'R1', [between[0], nests.middle - half]);
  skirt(right, 'R2', [nests.middle + half, between[1]]);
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
