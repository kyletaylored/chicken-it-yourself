import { D2X3, D2X4, LUMBER_T, PLY_T, TRIM_T } from '../constants';
import { prism } from '../geometry';
import type { Point } from '../types';
import { cut, ITEM, type Kit } from './kit';
import type { Span } from './peaked';
import { DECK, plane, RISE_A, ROOF, SLOPE, TAIL, W } from './slopes';

/**
 * The right slope of the A-frame, with a hatch hinged at its top. Rain is kept out the way a
 * shoebox lid does it (PRD section 6.5): a raised frame stands around the opening, and the hatch
 * covers it and hangs down outside it. Above the hatch, rubber runs from under the roof panels,
 * over a small ramp, and onto the hatch.
 */

/** Roofing above the hatch: a third of an 8 ft panel. */
const UPPER = 32;
/** Panels beside the hatch run this far up under the ones above. */
const LAP = 4;
/** Width of the ramp's plywood, and how far it covers down the slope. */
const RAMP = 6;
const COVERS = Math.sqrt(RAMP ** 2 - D2X4 ** 2);
/** Top of the raised frame, and the hatch's plywood on a foam strip above it. */
const CURB = DECK + D2X4;
const FOAM = 0.375;
const LID = CURB + FOAM;
/** Gap between the raised frame and the boards that hang down around it. */
const CLEAR = 0.375;
const HANG = 1.375;

export function hatch(kit: Kit, { opening, floor }: { opening: Span; floor: number }) {
  const { add } = kit;
  const { front, back } = ROOF;
  const { at, start, slab, point, peak, cos, sin } = plane('R', floor);
  const loose = { solid: false };
  const [y0, y1] = opening;
  const [c0, c1] = [y0 - LUMBER_T, y1 + LUMBER_T];
  const [l0, l1] = [c0 - CLEAR, c1 + CLEAR];
  const middle = (y0 + y1) / 2;
  const from = start(DECK);
  /** Down the slope: end of the upper panels, the top of the raised frame, and the opening. */
  const ramp = from + UPPER;
  const head = ramp + COVERS;
  const s0 = head + LUMBER_T;
  // Just far enough down for the sill to close the gap at the edge of the floor.
  const s1 = W / 2 / cos;
  const low = TAIL + TRIM_T;

  const wood = (tag: string, name: string, length: number, y: Span, s: Span, t: Span) =>
    add(
      tag,
      name,
      'roof-frame',
      'SPF-2x4',
      cut(length),
      prism('y', ...y, slab(...s, ...t)),
      'frame',
    );
  const half = LUMBER_T / 2;
  const crest = peak - RISE_A * half;
  const short: Point[] = [
    point(half, crest + D2X4 / cos),
    point(half, crest),
    at(head, 0),
    at(head, D2X4),
  ];
  add(
    'RAFTER-SHORT',
    'Short rafter',
    'roof-frame',
    'SPF-2x4',
    cut(head - (half - D2X4 * sin) / cos),
    prism('y', middle - half, middle + half, short),
    'frame',
    { note: '63° at the ridge, square where it meets the hatch header' },
  );
  wood('HATCH-HEADER', 'Hatch crosspiece', y1 - y0, opening, [head, s0], [0, D2X4]);
  wood('HATCH-SILL', 'Hatch crosspiece', y1 - y0, opening, [s1, s1 + LUMBER_T], [0, D2X4]);

  // The roof around it.
  const ply = (tag: string, name: string, y: Span, s: Span) =>
    add(tag, name, 'roof', 'CDX-15/32', ITEM, prism('y', ...y, slab(...s, D2X4, DECK)), 'roof');
  ply('SHEATHING-R1', 'Roof sheathing', [front, back], [start(D2X4), s0]);
  ply('SHEATHING-R2', 'Sheathing beside the hatch', [front, y0], [s0, low]);
  ply('SHEATHING-R3', 'Sheathing beside the hatch', [y1, back], [s0, low]);
  const metal = (tag: string, name: string, y: Span, s: Span, t: number) =>
    add(tag, name, 'roof', 'METAL', ITEM, prism('y', ...y, slab(...s, t, t + 0.1)), 'roof', loose);
  for (let i = 0; i < 3; i++) {
    const y = front + i * 23;
    const lift = DECK + 0.1 + (i % 2) * 0.1;
    metal(`ROOF-PANEL-R${i + 1}`, 'Roof panel above the hatch', [y, y + 26], [from, ramp], lift);
  }
  const beside: Span = [ramp - LAP, from + SLOPE];
  metal('ROOF-PANEL-R4', 'Roof panel beside the hatch', [front, c0], beside, DECK);
  metal('ROOF-PANEL-R5', 'Roof panel beside the hatch', [c1, back], beside, DECK);
  const boards: Span[] = [
    [front, y0],
    [y1, back],
  ];
  for (const [i, y] of boards.entries())
    add(
      `FASCIA-R${i + 1}`,
      'Fascia',
      'roof',
      'PINE-1x4',
      cut(y[1] - y[0]),
      prism('y', ...y, slab(TAIL, low, 0, D2X4)),
      'roof',
    );

  // The raised frame. Its sides are screwed down along the rafters beside the opening.
  const curb = (tag: string, length: number, y: Span, s: Span, t0 = DECK) =>
    wood(tag, 'Raised hatch frame', length, y, s, [t0, t0 + D2X4]);
  const sides: Span = [s0, s1 + LUMBER_T];
  curb('HATCH-CURB-TOP', c1 - c0, [c0, c1], [head, s0]);
  curb('HATCH-CURB-L', sides[1] - sides[0], [c0, y0], sides);
  curb('HATCH-CURB-R', sides[1] - sides[0], [y1, c1], sides);
  curb('HATCH-CURB-LOW', y1 - y0, opening, [s1, s1 + LUMBER_T], D2X4);
  const strip: Span = [s0, low];
  for (const [i, y] of [c0, c1].entries()) {
    const span = (a: number, b: number): Span => (i ? [y + a, y + b] : [y - b, y - a]);
    const tag = `HATCH-FLASHING-${i + 1}`;
    const flat = prism('y', ...span(0, 3), slab(...strip, DECK + 0.12, DECK + 0.2));
    const name = 'Hatch side flashing';
    add(tag, name, 'roof', 'FLASHING', ITEM, flat, 'roof', loose);
    const up = prism('y', ...span(0, 0.08), slab(...sides, DECK + 0.12, CURB - 0.5));
    add(`${tag}-UP`, name, 'roof', 'FLASHING', ITEM, up, 'roof', { ...loose, unit: tag });
  }

  // The ramp over the step up to the hatch, closed at both ends.
  const [rc, rs] = [COVERS / RAMP, D2X4 / RAMP];
  const board: Point[] = [
    at(ramp, DECK),
    at(ramp + PLY_T / rs, DECK),
    at(head, CURB - PLY_T / rc),
    at(head, CURB),
  ];
  add(
    'HATCH-RAMP',
    'Rain ramp above the hatch',
    'roof',
    'CDX-15/32',
    ITEM,
    prism('y', c0, c1, board),
    'roof',
    { note: 'its long edges are cut on a slant to lie flat' },
  );
  const [g0, g1] = [ramp - 5, LID + PLY_T + 0.15];
  const over: Point[] = [
    at(g0, DECK + 0.02),
    at(ramp, DECK + 0.02),
    at(head, CURB + 0.02),
    at(head + 0.2, g1),
    at(head + 5, g1),
    at(head + 5, g1 + 0.1),
    at(head - 0.1, g1 + 0.1),
    at(head - 0.3, CURB + 0.12),
    at(ramp, DECK + 0.12),
    at(g0, DECK + 0.12),
  ];
  const rubber = prism('y', l0 - TRIM_T, l1 + TRIM_T, over);
  add('HATCH-RUBBER', 'Rubber over the hatch hinge', 'roof', 'RUBBER', ITEM, rubber, 'roof', loose);

  // The hatch itself.
  const top = head + 0.25;
  const lid = [l0, l1] as const;
  const panel = prism('y', ...lid, slab(top, low, LID, LID + PLY_T));
  add('HATCH', 'Hatch plywood', 'hatch', 'CDX-15/32', ITEM, panel, 'roof');
  const inside: Span = [y0 + 0.5, y1 - 0.5];
  for (const [i, s] of [s0 + 0.5, (s0 + s1 - LUMBER_T) / 2, s1 - 0.5 - LUMBER_T].entries())
    add(
      `HATCH-RIB-${i + 1}`,
      'Hatch rib',
      'hatch',
      'SPF-2x3',
      cut(inside[1] - inside[0]),
      prism('y', ...inside, slab(s, s + LUMBER_T, LID - D2X3, LID)),
      'frame',
    );
  const hung: Span = [LID + PLY_T - D2X4, LID + PLY_T];
  const face = (tag: string, length: number, y: Span, s: Span) =>
    add(
      tag,
      'Hatch edge board',
      'hatch',
      'PINE-1x4',
      cut(length),
      prism('y', ...y, slab(...s, ...hung)),
      'roof',
    );
  face('HATCH-EDGE-L', low - top, [l0 - TRIM_T, l0], [top, low]);
  face('HATCH-EDGE-R', low - top, [l1, l1 + TRIM_T], [top, low]);
  face('HATCH-EDGE-LOW', l1 - l0 + 2 * TRIM_T, [l0 - TRIM_T, l1 + TRIM_T], [low, low + TRIM_T]);
  const end = low + TRIM_T + HANG;
  for (const [i, y] of [l0 - TRIM_T, l1 + TRIM_T - 26].entries()) {
    const t = LID + PLY_T + i * 0.1;
    const shape = prism('y', y, y + 26, slab(top, end, t, t + 0.1));
    add(`HATCH-PANEL-${i + 1}`, 'Hatch panel', 'hatch', 'METAL', ITEM, shape, 'roof', loose);
  }

  const steel = (tag: string, name: string, y: Span, s: Span, t: Span) =>
    add(tag, name, 'hatch', 'STEEL', ITEM, prism('y', ...y, slab(...s, ...t)), 'fixture', loose);
  for (const [i, y] of [middle - 12, middle + 12].entries())
    steel(
      `HATCH-LATCH-${i + 1}`,
      'Latch',
      [y - 1, y + 1],
      [low + TRIM_T, low + TRIM_T + 0.2],
      [hung[0] - 0.75, hung[0] + 2.5],
    );
  for (const [i, y] of [y0 + 0.1, y1 - 0.6].entries())
    steel(`HATCH-STRUT-${i + 1}`, 'Gas strut', [y, y + 0.5], [s0 + 12, s0 + 32], [1.5, 2]);
}
