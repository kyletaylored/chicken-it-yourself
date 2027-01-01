import { hatchBolts } from './fittings';
import { D2X3, D2X4, LUMBER_T, TRIM_1X2, TRIM_T } from '../constants';
import { prism } from '../geometry';
import type { Point } from '../types';
import { cut, ITEM, type Kit } from './kit';
import type { Span } from './peaked';
import { DECK, plane, RISE_A, ROOF, SLOPE, TAIL, W } from './slopes';

/**
 * The right slope of the A-frame, with a hatch hinged at its top. The hatch lies in the roof, level
 * with it (PRD section 6.6). Its panels lap over the ones beside it, like any other joint in the
 * roof, and above it a rubber strip runs from under the roof panels onto the hatch's own.
 */

/** Roofing above the hatch: a third of an 8 ft panel. */
const UPPER = 32;
/** Panels beside the hatch run this far up under the ones above. */
const LAP = 4;
/** Room for the hinges between the panels above and the hatch. */
const HINGE = 1.5;
/** Around the hatch, so it swings freely. */
const GAP = 0.125;
/** Foam strip between the hatch and the boards it closes on. */
const FOAM = 0.375;
/** Side panels stop this far short of the opening, so one makes both. */
const SHORT = 0.875;
/** Width of the hatch's two panels, lapped like the rest. */
const COVER = 50;
const HANG = 1.375;

export function hatch(kit: Kit, { opening, floor }: { opening: Span; floor: number }) {
  const { add } = kit;
  const { front, back } = ROOF;
  const { at, start, slab, point, peak, cos, sin } = plane('R', floor);
  const loose = { solid: false };
  const [y0, y1] = opening;
  const middle = (y0 + y1) / 2;
  const from = start(DECK);
  /** Down the slope: end of the upper panels, which is over the top of the header. */
  const head = from + UPPER;
  const s0 = head + HINGE;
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
    metal(`ROOF-PANEL-R${i + 1}`, 'Roof panel above the hatch', [y, y + 26], [from, head], lift);
  }
  const beside: Span = [head - LAP, from + SLOPE];
  metal('ROOF-PANEL-R4', 'Roof panel beside the hatch', [front, y0 - SHORT], beside, DECK);
  metal('ROOF-PANEL-R5', 'Roof panel beside the hatch', [y1 + SHORT, back], beside, DECK);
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

  // Clear of the litter board below.
  const end = s1 - 7;
  // The hatch closes on foam on these, screwed to the inside of the rafters beside it.
  for (const [i, y] of [[y0, y0 + TRIM_T] as const, [y1 - TRIM_T, y1] as const].entries()) {
    const shape = prism('y', ...y, slab(s0, end, D2X4 - FOAM - TRIM_1X2, D2X4 - FOAM));
    const tag = `HATCH-STOP-${i + 1}`;
    add(tag, 'Hatch stop', 'roof-frame', 'PINE-1x2', cut(end - s0), shape, 'frame');
  }

  // The hatch itself.
  const lid: Span = [y0 + GAP, y1 - GAP];
  const top = s0 + GAP;
  const panel = prism('y', ...lid, slab(top, low, D2X4, DECK));
  add('HATCH', 'Hatch plywood', 'hatch', 'CDX-15/32', ITEM, panel, 'roof');
  const inside: Span = [y0 + 1.5, y1 - 1.5];
  // The last one backs the board on the low edge.
  const ribs = [s0 + 0.5, (s0 + s1 - LUMBER_T) / 2, s1 - 0.5 - LUMBER_T, TAIL - LUMBER_T];
  for (const [i, s] of ribs.entries())
    add(
      `HATCH-RIB-${i + 1}`,
      'Hatch rib',
      'hatch',
      'SPF-2x3',
      cut(inside[1] - inside[0]),
      prism('y', ...inside, slab(s, s + LUMBER_T, D2X4 - D2X3, D2X4)),
      'frame',
    );
  const board = prism('y', ...lid, slab(TAIL, low, 0, D2X4));
  add('HATCH-EDGE', 'Hatch edge board', 'hatch', 'PINE-1x4', cut(lid[1] - lid[0]), board, 'roof');
  for (const [i, y] of [middle - COVER / 2, middle + COVER / 2 - 26].entries()) {
    const t = DECK + 0.1 + i * 0.1;
    const shape = prism('y', y, y + 26, slab(top, low + HANG, t, t + 0.1));
    add(`HATCH-PANEL-${i + 1}`, 'Hatch panel', 'hatch', 'METAL', ITEM, shape, 'roof', loose);
  }

  // From under the panels above, over the hinges, and onto the hatch's own panels.
  const over = (t: number): Point[] => [
    at(head - 4, DECK + t),
    at(head, DECK + t),
    at(top, DECK + 0.3 + t),
    at(top + 5, DECK + 0.3 + t),
  ];
  const strip = [...over(0), ...over(0.1).toReversed()];
  const rubber = prism('y', middle - COVER / 2, middle + COVER / 2, strip);
  add('HATCH-RUBBER', 'Rubber over the hatch hinge', 'roof', 'RUBBER', ITEM, rubber, 'roof', loose);

  const steel = (tag: string, name: string, y: Span, s: Span, t: Span) =>
    add(tag, name, 'hatch', 'STEEL', ITEM, prism('y', ...y, slab(...s, ...t)), 'fixture', loose);
  // Each one ties the hatch's edge board to the fascia beside it.
  const along = (from: number, to: number, outline: readonly Point[]) =>
    prism(
      'y',
      from,
      to,
      outline.map(([out, side]) => at(low + out, 1.5 - side)),
    );
  hatchBolts(kit, along, [
    [lid[0], -1],
    [lid[1], 1],
  ]);
  for (const [i, y] of [y0 + 0.9, y1 - 1.4].entries())
    steel(`HATCH-STRUT-${i + 1}`, 'Gas strut', [y, y + 0.5], [s0 + 12, s0 + 32], [1, 1.5]);

  // Hinged on top of the plywood. Turning the other way from +y lifts its low edge.
  const [x, z] = at(s0, DECK);
  const parts = /^HATCH(-(RIB|EDGE|PANEL|LATCH|STRUT)|$)/;
  const turn = { at: [x, 0, z], about: [0, -1, 0], degrees: 80 } as const;
  kit.move({ id: 'hatch', name: 'Roof hatch', parts }, { turn });
}
