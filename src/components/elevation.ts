import type { Part } from '../engine';
import { bounds, polygonArea } from '../engine/geometry';
import type { Point } from '../engine/types';

export type View = 'front' | 'back' | 'left' | 'right';

export interface Outline {
  id: string;
  part: Part;
  path: string;
}

/**
 * Flat drawing of a coop from one side: every part's outline, farthest first, ready for SVG.
 * Parts pushed along the viewing direction keep their true profile; the rest draw as boxes.
 */
export function elevation(parts: readonly Part[], view: View) {
  const frontal = view === 'front' || view === 'back';
  const [across, away] = frontal ? [0, 1] : [1, 0];
  const nearIsLow = view === 'front' || view === 'left';
  const mirror = view === 'back' || view === 'left' ? -1 : 1;

  const facingAxis = frontal ? 'y' : 'x';
  /**
   * A slope that falls toward the viewer hides what is behind it, so it is placed by its near edge.
   * One that falls away is placed by its middle, since it runs much of the depth of the coop.
   */
  const isPanel = (p: Part) => p.name.startsWith('Roof panel');
  /** Panels above a hatch belong to the same slope as the ones that reach its low edge. */
  const edges = parts.filter(isPanel).map((p) => {
    const { min, max } = bounds(p.shape);
    return nearIsLow ? -min[away]! : max[away]!;
  });
  const roofEdge = edges.length ? Math.max(...edges) : undefined;
  const near = (p: Part) => {
    const b = bounds(p.shape);
    const [lo, hi] = [b.min[away]!, b.max[away]!];
    const box = b.max.reduce((v, m, i) => v * (m - b.min[i]!), 1);
    const volume = polygonArea(p.shape.profile) * (p.shape.to - p.shape.from);
    const sloped = p.shape.axis !== facingAxis && volume < box * 0.99;
    const edge = nearIsLow ? lo : hi;
    // Roof plywood goes over the framing it lies on, and roofing over the plywood.
    const over = sloped && p.layer === 'roof' ? (p.solid ? 0.5 : 1) : 0;
    if (sloped && roofEdge !== undefined && isPanel(p) && fallsToward(p.shape.profile, edge))
      return roofEdge + over;
    const place = sloped && !fallsToward(p.shape.profile, edge) ? (lo + hi) / 2 : edge;
    return (nearIsLow ? -1 : 1) * place + over;
  };
  /** Whether the part's near edge is lower than its middle. */
  const fallsToward = (profile: readonly Point[], edge: number) => {
    const heights = profile.map(([, z]) => z);
    const atEdge = profile.find(([depth]) => depth === edge);
    return !!atEdge && atEdge[1] < (Math.min(...heights) + Math.max(...heights)) / 2;
  };
  const draw = (points: readonly Point[]) =>
    `M${points.map(([a, z]) => `${(a * mirror).toFixed(2)} ${(-z).toFixed(2)}`).join('L')}Z`;

  const outlines: Outline[] = [...parts]
    .sort((a, b) => near(a) - near(b))
    .map((part) => {
      const { shape } = part;
      const b = bounds(shape);
      const facing = shape.axis === facingAxis;
      const outer: readonly Point[] = facing
        ? shape.profile
        : [
            [b.min[across]!, b.min[2]],
            [b.max[across]!, b.min[2]],
            [b.max[across]!, b.max[2]],
            [b.min[across]!, b.max[2]],
          ];
      const holes = facing ? (shape.holes ?? []) : [];
      return { id: part.id, part, path: [outer, ...holes].map(draw).join('') };
    });

  const all = parts.map((p) => bounds(p.shape));
  const lo = Math.min(...all.map((b) => b.min[across]!));
  const hi = Math.max(...all.map((b) => b.max[across]!));
  const top = Math.max(...all.map((b) => b.max[2]));
  const bottom = Math.min(...all.map((b) => b.min[2]));
  const pad = 4;
  const left = mirror === 1 ? lo : -hi;
  /** The drawing without its margin, in the drawing's own coordinates (y points down). */
  const frame = { x: left, y: -top, width: hi - lo, height: top - bottom };
  const viewBox = [left - pad, -top - pad, frame.width + 2 * pad, frame.height + 2 * pad]
    .map((n) => n.toFixed(1))
    .join(' ');
  return { outlines, viewBox, frame, mirror };
}
