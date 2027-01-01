import { D2X4, LUMBER_T } from '../constants';
import { rect } from '../geometry';
import type { Kit, Wall } from './kit';
import { nestOpening, type NestBox } from './nestbox';
import { BAND_OPENING, bandWindow } from './openings';
import { framer, type Span } from './peaked';

/** An opening on both sheets of siding, as one hole in each. */
export const acrossSeam = ([a, b]: Span) => [[a, 48] as const, [48, b] as const];

/** The fixed window over a nest box, right below the wall's top plate. */
export function longWindow(
  kit: Kit,
  w: Wall,
  { middle, count }: Pick<NestBox, 'middle' | 'count'>,
  /** Top of the nest header, where its jacks stand. */
  from: number,
  /** Underside of the top plate. */
  plate: number,
) {
  const wood = framer(kit, w);
  const half = nestOpening(count) / 2;
  const [j0, j1] = [middle - half, middle + half];
  const [length, height] = BAND_OPENING;
  const [u0, u1] = [middle - length / 2, middle + length / 2];
  const head = plate - D2X4;
  const sill = head - height;
  const over: Span = [j0 - LUMBER_T, j1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`BAND-HEADER-${i + 1}`, 'Long window header', over, [head, plate], [v, v + LUMBER_T]);
  for (const [i, u] of [j0 - LUMBER_T, j1].entries())
    wood(`BAND-JACK-${i + 1}`, 'Long window jack', [u, u + LUMBER_T], [from, head]);
  wood('BAND-SILL', 'Long window sill', [j0, j1], [sill - LUMBER_T, sill]);
  const center: Span = [middle - LUMBER_T / 2, middle + LUMBER_T / 2];
  wood('BAND-CRIPPLE', 'Long window cripple', center, [from, sill - LUMBER_T]);
  for (const [i, u] of [u0 - LUMBER_T, u1].entries())
    wood(`BAND-SIDE-${i + 1}`, 'Long window side', [u, u + LUMBER_T], [sill, head]);
  for (const [a, b] of acrossSeam([u0, u1])) w.holes.push(rect(a, b, sill, head));
  bandWindow(kit, w, 'BAND', [u0, u1], [sill, head]);
}
