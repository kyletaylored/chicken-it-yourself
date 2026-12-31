import { D2X4, LUMBER_T, PLY_T } from '../constants';
import type { Point } from '../types';

/** The A-frame's two slopes, which its walls, roof and hatch all measure from. */

/** Width of the floor. */
export const W = 72;
/** Up for every 1 across. */
export const RISE_A = 2;
const COS = 1 / Math.sqrt(1 + RISE_A ** 2);
const SIN = RISE_A * COS;
/** Vertical thickness of a rafter. */
export const V = D2X4 / COS;
/** Roofing down each side: a whole panel. */
export const SLOPE = 96;
/** Edges of the roof, front to back. Three panels cover it. */
export const ROOF = { front: -7.5, back: 64.5 } as const;
/** Top of the roof plywood above the rafters' underside. */
export const DECK = D2X4 + PLY_T;
/** Lower ends of the rafters. The fascia goes on them, and panels hang 1-3/8 in past that. */
export const TAIL = -RISE_A * D2X4 + SLOPE - 3.0625;

/** Underside of the rafters above the floor. They sit on the outer 1-1/2 in of it. */
export const under = (x: number) => RISE_A * (Math.min(x, W - x) - LUMBER_T);

/** One slope. s runs down it from the ridge, t is height above the rafters' underside. */
export function plane(side: 'L' | 'R', floor: number) {
  const toward = side === 'L' ? -1 : 1;
  const peak = floor + under(W / 2);
  const point = (out: number, z: number): Point => [W / 2 + toward * out, z];
  const at = (s: number, t: number) => point(s * COS + t * SIN, peak - s * SIN + t * COS);
  return {
    peak,
    cos: COS,
    sin: SIN,
    point,
    at,
    /** Where a layer's face meets the other side's. */
    start: (t: number) => -RISE_A * t,
    slab: (s0: number, s1: number, t0: number, t1: number) => [
      at(s0, t0),
      at(s1, t0),
      at(s1, t1),
      at(s0, t1),
    ],
  };
}
