import type { Layout, Part } from '../engine';
import { bounds, type Bounds, type Vec3 } from '../engine/geometry';
import type { View } from './elevation';

/** The sizes worth writing on a drawing, measured from the parts themselves. */
export interface Measured {
  /** Outside of the coop's framing, or of the whole frame when the coop is inside its run. */
  coop: Bounds;
  /** Outside of a run that stands beside the coop. */
  run?: Bounds;
  roof: Bounds;
  /** Highest point above the ground. */
  top: number;
  /** Top of the coop floor above the ground. */
  floor: number;
  /** Mesh lies on the ground around the run. */
  apron: boolean;
}

const together = (parts: readonly Part[]): Bounds => {
  const all = parts.map((p) => bounds(p.shape));
  const pick = (end: 'min' | 'max') =>
    [0, 1, 2].map((i) => Math[end](...all.map((b) => b[end][i]!))) as unknown as Vec3;
  return { min: pick('min'), max: pick('max') };
};

export function measure({ parts }: Layout): Measured {
  const frame = parts.filter((p) => p.layer === 'frame');
  const run = frame.filter((p) => /^run-(front|back|left|right|top)$/.test(p.assembly));
  return {
    coop: together(frame.filter((p) => /^(deck|partition|wall-)/.test(p.assembly))),
    ...(run.length ? { run: together(run) } : {}),
    roof: together(parts.filter((p) => p.assembly === 'roof')),
    top: together(parts).max[2],
    floor: together(parts.filter((p) => p.material === 'PLY-23/32')).max[2],
    apron: parts.some((p) => p.assembly === 'apron'),
  };
}

type Span = readonly [number, number];
const same = (a: Span, b: Span) => Math.abs(a[0] - b[0]) < 0.1 && Math.abs(a[1] - b[1]) < 0.1;
const apart = (a: Span, b: Span) => a[1] <= b[0] || b[1] <= a[0];
const both = (a: Span, b: Span): Span => [Math.min(a[0], b[0]), Math.max(a[1], b[1])];

/** Lengths to write along one direction, in rows from the coop outward. */
export function rowsAlong({ coop, run }: Measured, axis: 0 | 1): Span[][] {
  const span = (b: Bounds): Span => [b.min[axis], b.max[axis]];
  if (!run || same(span(coop), span(run))) return [[span(coop)]];
  if (apart(span(coop), span(run))) return [[span(coop), span(run)], [both(span(coop), span(run))]];
  return [[span(coop)], [span(run)]];
}

/** A floor this low, on skids, is not worth its own size. */
export const isRaised = ({ floor }: Measured) => floor > 12;

export interface Line {
  from: Vec3;
  to: Vec3;
  /** Direction of the short marks at its ends. */
  tick: Vec3;
}

/** Size lines lying on the ground around the coop and standing at its corners. */
export function linesAround(m: Measured): Line[] {
  const { coop, run, top, floor } = m;
  const gap = m.apron ? 31 : 20;
  const step = 14;
  const ground = 0.5;
  const lines: Line[] = [];

  const front = Math.min(coop.min[1], run?.min[1] ?? Infinity) - gap;
  rowsAlong(m, 0).forEach((row, i) =>
    row.forEach(([a, b]) => {
      const y = front - i * step;
      lines.push({ from: [a, y, ground], to: [b, y, ground], tick: [0, 1, 0] });
    }),
  );
  const depth = ({ min, max }: Bounds, x: number) =>
    lines.push({ from: [x, min[1], ground], to: [x, max[1], ground], tick: [1, 0, 0] });
  const left = coop.min[0] - gap;
  depth(run ?? coop, (run ?? coop).max[0] + gap);
  const twoDepths = rowsAlong(m, 1).length > 1;
  if (twoDepths) depth(coop, left);

  const height = (x: number, y: number, h: number) =>
    lines.push({ from: [x, y, 0], to: [x, y, h], tick: [1, 0, 0] });
  // Clear of the depth line, so the labels don't cover each other.
  const side = left - (twoDepths ? 2 * step : 0);
  if (isRaised(m)) height(side, coop.min[1], floor);
  height(side - (isRaised(m) ? step : 0), coop.min[1], top);
  if (run && run.max[2] < coop.max[2]) height(run.max[0] + gap, run.min[1], run.max[2]);
  return lines;
}

/** How far nest boxes stick out from the coop, when they do so along this direction. */
export function nestSpan({ parts }: Layout, { coop }: Measured, axis: 0 | 1): Span | undefined {
  const nests = parts.filter((p) => p.assembly.startsWith('nests-') && p.material !== 'STEEL');
  if (!nests.length) return undefined;
  const { min, max } = together(nests);
  if (min[axis] < coop.min[axis] - 6) return [min[axis], coop.min[axis]];
  if (max[axis] > coop.max[axis] + 6) return [coop.max[axis], max[axis]];
  return undefined;
}

/** People doors and gates that open toward this side. A pair counts as one. */
export function doorsFacing({ parts }: Layout, view: View): Bounds[] {
  const away = view === 'front' || view === 'back' ? 1 : 0;
  return ['Access door', 'Walk-in door', 'Gate mesh'].flatMap((name) => {
    const leaves = parts.filter((p) => p.name === name);
    if (!leaves.length) return [];
    const box = together(leaves);
    if (box.max[away] - box.min[away] > 2) return [];
    // Doors hang on the outside of the framing, so their middle tells which way they face.
    const batten = parts.filter((p) => /^(Access door batten|Door rail|Gate rail)$/.test(p.name));
    const inside = together(batten.filter((p) => p.assembly === leaves[0]!.assembly));
    const middle = (b: Bounds) => (b.min[away] + b.max[away]) / 2;
    const outward = middle(box) > middle(inside) ? 1 : -1;
    return outward === (view === 'back' || view === 'right' ? 1 : -1) ? [box] : [];
  });
}

/** Outside size in whole feet, short side first. The roof and nest boxes count, the apron doesn't. */
export function groundNeeded({ parts }: Layout): [number, number] {
  const boxes = parts.filter((p) => p.assembly !== 'apron').map((p) => bounds(p.shape));
  const [a, b] = ([0, 1] as const).map((k) => {
    const [low, high] = [boxes.map((c) => c.min[k]), boxes.map((c) => c.max[k])];
    return Math.ceil((Math.max(...high) - Math.min(...low)) / 12);
  });
  return [Math.min(a!, b!), Math.max(a!, b!)];
}
