import { D2X4, LUMBER_T, SIDING_T } from '../constants';
import { rect } from '../geometry';
import { cut, wallBox, wallSheet, type Bay, type Kit, type Wall } from './kit';

interface LongWall {
  /** Default: after the way the wall faces. */
  name?: string;
  /** Start of its part ids. Default: the name. */
  tag?: string;
  length: number;
  /** Framed height, plates included. */
  height: number;
  floor: number;
  studs: readonly number[];
  /** Studs left out for an opening, by index. */
  skip?: readonly number[];
}

/** A front or back wall: two plates and studs between them. */
export function longWall({ add }: Kit, w: Wall, spec: LongWall) {
  const { length, height, floor, studs, skip = [] } = spec;
  const { name = w.faces === 'front' ? 'Front' : 'Back' } = spec;
  const { tag = name.toUpperCase() } = spec;
  const thick = [-D2X4, 0] as const;
  for (const [i, z] of [0, height - LUMBER_T].entries())
    add(
      `${tag}-PLATE-${i ? 'TOP' : 'BOTTOM'}`,
      `${name} plate`,
      w.assembly,
      'SPF-2x4',
      cut(length),
      wallBox(w, [0, length], thick, [floor + z, floor + z + LUMBER_T]),
      'frame',
    );
  studs.forEach((u, i) => {
    if (skip.includes(i)) return;
    add(
      `${tag}-STUD-${i + 1}`,
      `${name} stud`,
      w.assembly,
      'SPF-2x4',
      cut(height - 3),
      wallBox(w, [u, u + LUMBER_T], thick, [floor + LUMBER_T, floor + height - LUMBER_T]),
      'frame',
    );
  });
}

/** Blocks under and over an opening. Heights are measured from the ground. */
export function blocks(
  { add }: Kit,
  w: Wall,
  tag: string,
  name: string,
  bay: Bay,
  sill: number,
  head: number,
) {
  for (const [i, z] of [sill - LUMBER_T, head].entries())
    add(
      `${tag}-BLOCK-${i ? 'HEAD' : 'SILL'}`,
      name,
      w.assembly,
      'SPF-2x4',
      cut(bay.to - bay.from),
      wallBox(w, [bay.from, bay.to], [-D2X4, 0], [z, z + LUMBER_T]),
      'frame',
    );
}

/** Full-width siding sheets side by side on a front or back wall. */
export function longSiding(
  { add }: Kit,
  w: Wall,
  name: string,
  tag: string,
  sheets: number,
  bottom: number,
  height: number,
) {
  for (let i = 0; i < sheets; i++)
    add(
      sheets > 1 ? `${tag}-${i + 1}` : tag,
      name,
      w.assembly,
      'T111-19/32',
      cut(height),
      wallSheet(
        w,
        [0, SIDING_T],
        rect(i * 48, (i + 1) * 48, bottom, bottom + height),
        w.holes.filter((h) => h.every(([u]) => u >= i * 48 && u <= (i + 1) * 48)),
      ),
      'siding',
    );
}
