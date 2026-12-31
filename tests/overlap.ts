import { bounds } from '../src/engine/geometry';
import type { Part } from '../src/engine';
import type { Point, Prism } from '../src/engine/types';

export const TOLERANCE = 1 / 8;

/** Distance from p to the nearest edge: positive inside the polygon, negative outside. */
function signedDistance([x, y]: Point, polygon: readonly Point[]): number {
  let inside = false;
  let nearest = Infinity;
  polygon.forEach(([x0, y0], i) => {
    const [x1, y1] = polygon[(i + 1) % polygon.length]!;
    const [dx, dy] = [x1 - x0, y1 - y0];
    if (y0 > y !== y1 > y && x < (dx * (y - y0)) / dy + x0) inside = !inside;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    nearest = Math.min(nearest, Math.hypot(x - x0 - t * dx, y - y0 - t * dy));
  });
  return inside ? nearest : -nearest;
}

/** How far a point is inside a part. Changes by at most 1 per inch moved. */
export function depth(shape: Prism, p: readonly number[]): number {
  const k = 'xyz'.indexOf(shape.axis);
  const flat = p.filter((_, i) => i !== k) as unknown as Point;
  return Math.min(
    p[k]! - shape.from,
    shape.to - p[k]!,
    signedDistance(flat, shape.profile),
    ...(shape.holes ?? []).map((hole) => -signedDistance(flat, hole)),
  );
}

/**
 * True if the parts share a region thicker than TOLERANCE. Because `depth` changes by at most 1
 * per inch, a box whose center is too shallow for its size can be skipped with certainty, so this
 * cannot miss an overlap the way a fixed sampling grid can.
 */
export function overlap(a: Prism, b: Prism): boolean {
  const [ba, bb] = [bounds(a), bounds(b)];
  const lo = ba.min.map((v, i) => Math.max(v, bb.min[i]!));
  const half = ba.max.map((v, i) => (Math.min(v, bb.max[i]!) - lo[i]!) / 2);
  if (half.some((h) => 2 * h <= TOLERANCE)) return false;
  const need = TOLERANCE / 2;
  // Parts pushed along the same axis only differ in profile, so one slice settles it.
  const flat = a.axis === b.axis ? 'xyz'.indexOf(a.axis) : -1;
  const stack = [{ center: lo.map((v, i) => v + half[i]!), half }];
  while (stack.length) {
    const cell = stack.pop()!;
    const d = Math.min(depth(a, cell.center), depth(b, cell.center));
    if (d > need + 1e-9) return true;
    const spread = cell.half.map((h, i) => (i === flat ? 0 : h));
    if (d + Math.hypot(...spread) <= need + 1e-3) continue;
    const axis = spread.indexOf(Math.max(...spread));
    const quarter = cell.half[axis]! / 2;
    for (const sign of [-1, 1])
      stack.push({
        center: cell.center.map((v, i) => (i === axis ? v + sign * quarter : v)),
        half: cell.half.map((h, i) => (i === axis ? quarter : h)),
      });
  }
  return false;
}

export function overlappingParts(parts: readonly Part[]): string[] {
  const solid = parts.filter((p) => p.solid);
  return solid.flatMap((a, i) =>
    solid
      .slice(i + 1)
      .filter((b) => overlap(a.shape, b.shape))
      .map((b) => `${a.id} x ${b.id}`),
  );
}
