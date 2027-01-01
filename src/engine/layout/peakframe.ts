import { D2X4, D2X6, LUMBER_T } from '../constants';
import { cut, wallSheet, type Kit, type Wall } from './kit';
import { framer, plateOf, THICK, type Body, type Span } from './peaked';
import { squareVent } from './square';
import { ridgeHeights, steepUnder } from './steep';

/** Framing above the side walls of the walk-in coops, whose ridge is a beam on posts. */

/** A stud that reaches the end rafter, cut to its slope. */
export function peakedStud(
  { add }: Kit,
  w: Wall,
  body: Body,
  tag: string,
  name: string,
  u: number,
  from: number,
  material: 'SPF-2x4' | 'PT-2x4' = 'SPF-2x4',
) {
  const under = steepUnder(body.W, plateOf(body));
  const [a, b] = [under(u), under(u + LUMBER_T)];
  const shape = wallSheet(w, THICK, [
    [u, from],
    [u + LUMBER_T, from],
    [u + LUMBER_T, b],
    [u, a],
  ]);
  const extra = { note: '37° top' };
  add(tag, name, w.assembly, material, cut(Math.max(a, b) - from), shape, 'frame', extra);
}

export function ridgePost(kit: Kit, w: Wall, body: Body, tag: string, from: number) {
  const { W } = body;
  const u: Span = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  framer(kit, w)(tag, 'Ridge post', u, [from, ridgeHeights(W, plateOf(body), D2X6)[0]]);
}

/** Opening of the vent in the back peak, and how far it is above the side walls. */
const VENT = { width: 12, height: 12, up: 7.5 };
/** Studs on both sides of the vent's opening. */
export const ventJacks = (W: number) =>
  [(W - VENT.width) / 2 - LUMBER_T, (W + VENT.width) / 2] as const;

/** A vent above the top plate, under a doubled header that holds up the ridge post. */
export function peakVent(kit: Kit, w: Wall, body: Body, up = VENT.up): number {
  const wood = framer(kit, w);
  const plate = plateOf(body);
  const jacks = ventJacks(body.W);
  const [j0, j1] = jacks;
  const inside: Span = [j0 + LUMBER_T, j1];
  const sill = plate + up;
  const head = sill + VENT.height;
  for (const [i, u] of jacks.entries())
    wood(`VENT-JACK-${i + 1}`, 'Vent jack', [u, u + LUMBER_T], [plate, head]);
  wood('VENT-SILL', 'Vent sill', inside, [sill - LUMBER_T, sill]);
  const over: Span = [j0, j1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`VENT-HEADER-${i + 1}`, 'Vent header', over, [head, head + D2X4], [v, v + LUMBER_T]);
  squareVent(kit, w, inside, [sill, head], D2X4);
  return head + D2X4;
}
