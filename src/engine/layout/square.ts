import { OUT, SIDING_T, TRIM_1X2 } from '../constants';
import { rect } from '../geometry';
import { cut, ITEM, wallBox, wallSheet, type Kit, type Wall } from './kit';
import type { Span } from './peaked';

/** The 12 x 12 in window and vent that go in the peaks of a coop. */

/** Clear acrylic screwed to the face of the siding, lapping the opening, with trim around it. */
export function paneWindow(kit: Kit, w: Wall, [u0, u1]: Span, [z0, z1]: Span) {
  w.holes.push(rect(u0, u1, z0, z1));
  const lap = 0.75;
  const pane = wallBox(w, [u0 - lap, u1 + lap], [SIDING_T, SIDING_T + 0.25], [z0 - lap, z1 + lap]);
  const title = 'Acrylic window, 13-1/2 x 13-1/2';
  kit.add('PANE', title, `windows-${w.faces}`, 'ACRYLIC', ITEM, pane, 'fixture');
  square(kit, w, 'PANE-TRIM', 'Window trim', [u0 - lap, u1 + lap], [z0 - lap, z1 + lap]);
}

/** 1x2s around a square. */
function square({ add }: Kit, w: Wall, tag: string, name: string, [a0, a1]: Span, [b0, b1]: Span) {
  const strip = (id: string, u: Span, z: Span) =>
    add(
      `${tag}-${id}`,
      name,
      `trim-${w.faces}`,
      'PINE-1x2',
      cut(Math.max(u[1] - u[0], z[1] - z[0])),
      wallBox(w, u, [SIDING_T, OUT], z),
      'siding',
    );
  const wide: Span = [a0 - TRIM_1X2, a1 + TRIM_1X2];
  strip('L', [wide[0], a0], [b0, b1]);
  strip('R', [a1, wide[1]], [b0, b1]);
  strip('BOTTOM', wide, [b0 - TRIM_1X2, b0]);
  strip('TOP', wide, [b1, b1 + TRIM_1X2]);
}

/** A bought vent: a flange on the siding, slats that shed rain, and mesh behind `depth` of studs. */
export function squareVent({ add }: Kit, w: Wall, [u0, u1]: Span, [z0, z1]: Span, depth: number) {
  w.holes.push(rect(u0, u1, z0, z1));
  const mesh = wallBox(w, [u0 - 1, u1 + 1], [-depth - 0.1, -depth], [z0 - 1, z1 + 1]);
  add('VENT-MESH', 'Vent mesh', w.assembly, 'HC', ITEM, mesh, 'mesh', { solid: false });
  const title = 'Louvered vent, 12 x 12';
  const assembly = `windows-${w.faces}` as const;
  const flange = wallSheet(w, [SIDING_T, SIDING_T + 0.4], rect(u0 - 1, u1 + 1, z0 - 1, z1 + 1), [
    rect(u0 + 0.5, u1 - 0.5, z0 + 0.5, z1 - 0.5),
  ]);
  add('VENT', title, assembly, 'VENT', ITEM, flange, 'fixture');
  for (let i = 0; i < 5; i++) {
    const low = z0 + 0.6 + i * 2.2;
    const slat = wallBox(w, [u0 + 0.5, u1 - 0.5], [0.2, 0.7], [low, low + 1.4]);
    const extra = { unit: 'VENT', solid: false };
    add(`VENT-SLAT-${i + 1}`, title, assembly, 'VENT', ITEM, slat, 'fixture', extra);
  }
}
