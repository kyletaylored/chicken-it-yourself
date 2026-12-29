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
