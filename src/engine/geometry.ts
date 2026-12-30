import type { Axis, Point, Prism } from './types';

export type Vec3 = readonly [number, number, number];
export interface Bounds {
  min: Vec3;
  max: Vec3;
}

export const rect = (a0: number, a1: number, b0: number, b1: number): Point[] => [
  [a0, b0],
  [a1, b0],
  [a1, b1],
  [a0, b1],
];

/** Axis-aligned box from its corner coordinates. */
export const box = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): Prism => ({ axis: 'x', from: x0, to: x1, profile: rect(y0, y1, z0, z1) });

export const prism = (
  axis: Axis,
  from: number,
  to: number,
  profile: readonly Point[],
  holes: readonly (readonly Point[])[] = [],
): Prism => (holes.length ? { axis, from, to, profile, holes } : { axis, from, to, profile });

export function bounds(shape: Prism): Bounds {
  const a = shape.profile.map((p) => p[0]);
  const b = shape.profile.map((p) => p[1]);
  const lo = [Math.min(...a), Math.min(...b)] as const;
  const hi = [Math.max(...a), Math.max(...b)] as const;
  switch (shape.axis) {
    case 'x':
      return { min: [shape.from, lo[0], lo[1]], max: [shape.to, hi[0], hi[1]] };
    case 'y':
      return { min: [lo[0], shape.from, lo[1]], max: [hi[0], shape.to, hi[1]] };
    case 'z':
      return { min: [lo[0], lo[1], shape.from], max: [hi[0], hi[1], shape.to] };
  }
}

export function polygonArea(points: readonly Point[]): number {
  let twice = 0;
  points.forEach(([x0, y0], i) => {
    const [x1, y1] = points[(i + 1) % points.length]!;
    twice += x0 * y1 - x1 * y0;
  });
  return Math.abs(twice) / 2;
}

/** The part of a convex outline where `distance`, a straight-line function, is not negative. */
function keep(outline: readonly Point[], distance: (p: Point) => number): Point[] {
  return outline.flatMap((p, i) => {
    const q = outline[(i + 1) % outline.length]!;
    const [dp, dq] = [distance(p), distance(q)];
    const crossing: Point[] =
      dp * dq < 0
        ? [[p[0] + ((q[0] - p[0]) * dp) / (dp - dq), p[1] + ((q[1] - p[1]) * dp) / (dp - dq)]]
        : [];
    return dp >= 0 ? [p, ...crossing] : crossing;
  });
}

export interface Brace {
  outline: Point[];
  /** Long point to long point. */
  length: number;
}

/**
 * Boards that fill a rectangle from corner to corner, with their ends cut to fit. The first rises
 * from the low corner of the first coordinate. A cross adds the other two arms, cut to meet it.
 */
export function braces(
  [a0, a1]: readonly [number, number],
  [b0, b1]: readonly [number, number],
  width: number,
  cross: boolean,
): Brace[] {
  const [w, h] = [a1 - a0, b1 - b0];
  const size = Math.hypot(w, h);
  const middle: Point = [(a0 + a1) / 2, (b0 + b1) / 2];
  /** Distance from the center line that rises (1) or falls (-1). */
  const off =
    (way: 1 | -1) =>
    ([a, b]: Point) =>
      ((b - middle[1]) * w - way * (a - middle[0]) * h) / size;
  const board = (way: 1 | -1) => {
    const inside = keep(rect(a0, a1, b0, b1), (p) => width / 2 - off(way)(p));
    return keep(inside, (p) => width / 2 + off(way)(p));
  };
  const measured = (outline: Point[], way: 1 | -1): Brace => {
    const along = outline.map(([a, b]) => (a * w + way * b * h) / size);
    return { outline, length: Math.max(...along) - Math.min(...along) };
  };
  const arms = [1, -1].map((side) =>
    measured(
      keep(board(-1), (p) => side * off(1)(p) - width / 2),
      -1,
    ),
  );
  return [measured(board(1), 1), ...(cross ? arms : [])];
}
