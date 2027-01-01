import type { Design } from '../design';
import { prism } from '../geometry';
import type { Point } from '../types';
import { ITEM, type Kit } from './kit';

/** How far shingles hang past the edge boards, on the low edges and the sloping ends. */
export const SHINGLE_REACH = 0.5;
/** Bent metal is much thinner than this; it is drawn thick enough to see. */
const METAL = 0.08;
/** Height of the ribs, and of one lapped panel on another, that trim has to clear. */
const OVER_ROOFING = { metal: 0.22, shingle: 0.27 };

/** One flat side of a roof, seen from the end of the ridge. */
export interface EdgePlane {
  tag: string;
  /** s runs down the slope, t is height above the rafters' underside. */
  at(s: number, t: number): Point;
  /** Outer faces of the edge boards: low, and high unless the plane ends at a ridge. */
  low: number;
  high?: number | undefined;
  /** Upper end of the roofing's sloping edge at height t, plumb at a ridge. */
  top(t: number): Point;
  /** Lower end of the roofing. */
  end: number;
  /** It ends at a bend in the roof, which has its own flashing. */
  bend?: boolean;
}

export interface EdgeSpec {
  roof: Design['roof'];
  /** Which way the ridge and the low edges run, and where the edge boards' outer faces are. */
  along: 'x' | 'y';
  ends: readonly [number, number];
  /** Top of the plywood, or of the purlins on an open roof. */
  deck: number;
}

/**
 * The bent metal that keeps rain off the edge boards (PRD section 6.5). Drip edge goes under the
 * roofing along the low edges, and under shingles at the sloping ends. Metal roofing has a trim
 * over its sloping ends instead. The high edge of a one-slope roof gets a cap over the roofing
 * that covers the whole board, because the board leans out at the bottom.
 */
export function edgeMetal({ add }: Kit, spec: EdgeSpec, planes: readonly EdgePlane[]) {
  const { roof, along, ends, deck } = spec;
  const [from, to] = ends;
  const loose = { solid: false };
  for (const { tag, at, low, high, top, end, bend } of planes) {
    const id = (name: string) => `${name}${tag && `-${tag}`}`;
    const drip = [
      at(low - 2.5, deck),
      at(low, deck),
      at(low, deck - 1.6),
      at(low + 0.35, deck - 2),
      at(low + 0.35 + METAL, deck - 1.95),
      at(low + METAL, deck - 1.55),
      at(low + METAL, deck + METAL),
      at(low - 2.5, deck + METAL),
    ];
    const lowEdge = prism(along, from, to, drip);
    if (!bend) add(id('DRIP-EDGE'), 'Drip edge', 'roof', 'FLASHING', ITEM, lowEdge, 'roof', loose);

    // At the sloping ends, a face on the rake board and, over metal roofing, a lip on top.
    const upper = roof === 'metal' ? deck + OVER_ROOFING.metal : deck + METAL;
    const lower = roof === 'metal' ? deck - 2.5 : deck - 1.6;
    const last = roof === 'metal' ? end : low + METAL;
    const strip = (t0: number, t1: number) => [at(last, t0), at(last, t1), top(t1), top(t0)];
    const name = roof === 'metal' ? 'Side trim' : 'Drip edge';
    for (const [i, x] of ends.entries()) {
      const face = i ? ([x, x + METAL] as const) : ([x - METAL, x] as const);
      const faceId = `${id('SIDE-TRIM')}-${i + 1}`;
      const outline = strip(lower, upper);
      add(faceId, name, 'roof', 'FLASHING', ITEM, prism(along, ...face, outline), 'roof', loose);
      if (roof !== 'metal') continue;
      const lip = i ? ([x - 2.5, x + METAL] as const) : ([x - METAL, x + 2.5] as const);
      const flat = prism(along, ...lip, strip(upper, upper + METAL));
      const unit = { solid: false, unit: faceId };
      add(`${faceId}-LIP`, name, 'roof', 'FLASHING', ITEM, flat, 'roof', unit);
    }

    if (high === undefined) continue;
    const t = deck + OVER_ROOFING[roof] + (roof === 'metal' ? METAL : 0);
    const cap = [
      at(high - METAL, t + METAL),
      at(high + 4, t + METAL),
      at(high + 4, t),
      at(high, t),
      at(high, deck - 4),
      at(high - 0.35, deck - 4.35),
      at(high - 0.35 - METAL, deck - 4.3),
      at(high - METAL, deck - 3.95),
    ];
    const reach = METAL + (roof === 'shingle' ? SHINGLE_REACH : 0);
    const shape = prism(along, from - reach, to + reach, cap);
    add('HIGH-EDGE-CAP', 'High edge cap', 'roof', 'FLASHING', ITEM, shape, 'roof', loose);
  }
}
