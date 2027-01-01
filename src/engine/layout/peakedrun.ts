import { D2X4, LUMBER_T } from '../constants';
import { braces, rect } from '../geometry';
import type { Point } from '../types';
import { paver } from './base';
import { cut, hardware, ITEM, swings, wall, wallBox, wallSheet, type Kit, type Wall } from './kit';
import { plateOf, roofOf, strapHinges, THICK, type Body, type Span } from './peaked';
import { apron, panel } from './run';
import { ridgeHeights } from './steep';

/** Runs that carry on behind a coop under the same roof, as wide as the coop. */

const MESH = [0, 0.1] as const;
const LOOSE = { solid: false };
const GATE_GAP = 0.25;
/** Longest pressure-treated 2x4. */
const STOCK = 96;

export const runPanels = (length: number) => Math.ceil(length / 48);

interface RunSides {
  /** Outside width. */
  W: number;
  /** Tops of the left and right plates. */
  plates: Span;
  /** Front and back of the run. */
  y: Span;
  panels: number;
  /** Where the apron along the sides starts. */
  apronFrom: number;
}

/** Mesh panels along both sides under a plate that carries the rafters, with pavers and an apron. */
export function runSides(kit: Kit, { W, plates, y, panels, apronFrom }: RunSides) {
  const [from, end] = y;
  const width = (end - from) / panels;
  for (const [tag, faces, at, x, plate] of [
    ['L', 'left', 0, D2X4 / 2, plates[0]],
    ['R', 'right', W, W - D2X4 / 2, plates[1]],
  ] as const) {
    const w = wall(faces, at, `run-${faces}`);
    for (let i = 0; i < panels; i++)
      panel(kit, w, {
        tag: `RUN-${tag}${i + 1}`,
        name: 'Run side',
        u: from + i * width,
        width,
        height: plate - LUMBER_T,
      });
    // Ties the panels together. Long ones meet in the middle of a panel, away from its joints.
    const joints: number[] = [];
    if (end - from > STOCK) for (let i = 1.5; i < panels; i += 2) joints.push(from + i * width);
    const points = [from, ...joints, end];
    for (let k = 0; k + 1 < points.length; k++) {
      const span = [points[k]!, points[k + 1]!] as const;
      const shape = wallBox(w, span, THICK, [plate - LUMBER_T, plate]);
      const id = `RUN-PLATE-${tag}${joints.length ? `-${k + 1}` : ''}`;
      const length = cut(span[1] - span[0]);
      kit.add(id, 'Run top plate', w.assembly, 'PT-2x4', length, shape, 'frame');
    }
    // Clear of the ones under the back of the coop.
    paver(kit, `RUN-${tag}0`, x, from + 8, 'run');
    for (let i = 1; i <= panels; i++)
      paver(kit, `RUN-${tag}${i}`, x, from + i * width - (i === panels ? 4 : 0), 'run');
    apron(kit, w, faces.toUpperCase(), [apronFrom, end]);
  }
}

/** Outline of the peaked end of a run, up to the roof. */
export function peakedEnd(body: Body): Point[] {
  const { W } = body;
  const roof = roofOf(body);
  return [
    [0, 0],
    [W, 0],
    [W, roof(W)],
    [W / 2, roof(W / 2)],
    [0, roof(0)],
  ];
}

/** Mesh on the end of a run, around the gate's opening. */
export function runEndMesh(
  { add }: Kit,
  w: Wall,
  outline: readonly Point[],
  opening: Span,
  head: number,
) {
  const hole = rect(...opening, LUMBER_T, head);
  const face = wallSheet(w, MESH, outline, [hole]);
  add('RUN-END-MESH', 'Run end mesh', w.assembly, 'HC', ITEM, face, 'mesh', LOOSE);
}

/** Top of that mesh, at its peak. */
export const runPeak = (body: Body) => roofOf(body)(body.W / 2);

/** A gate with a brace, a mesh face and its hardware. */
export function runGate(kit: Kit, w: Wall, [u0, u1]: Span, [z0, z1]: Span) {
  const flat = [-LUMBER_T, 0] as const;
  const piece = (tag: string, name: string, length: number, outline: readonly Point[], note = '') =>
    kit.add(
      `GATE-${tag}`,
      name,
      'gate',
      'PT-2x4',
      cut(length),
      wallSheet(w, flat, outline),
      'frame',
      note ? { note } : {},
    );
  const [a0, a1] = [u0 + D2X4, u1 - D2X4];
  piece('STILE-1', 'Gate stile', z1 - z0, rect(u0, a0, z0, z1));
  piece('STILE-2', 'Gate stile', z1 - z0, rect(a1, u1, z0, z1));
  piece('RAIL-1', 'Gate rail', a1 - a0, rect(a0, a1, z0, z0 + D2X4));
  piece('RAIL-2', 'Gate rail', a1 - a0, rect(a0, a1, z1 - D2X4, z1));
  const [brace] = braces([a0, a1], [z0 + D2X4, z1 - D2X4], D2X4, false);
  const note = 'from the bottom hinge up to the latch side';
  piece('BRACE', 'Gate brace', brace!.length, brace!.outline, note);
  const face = wallBox(w, [u0, u1], MESH, [z0, z1]);
  kit.add('GATE-MESH', 'Gate mesh', 'gate', 'HC', ITEM, face, 'mesh', LOOSE);

  strapHinges(kit, w, 'GATE', 'gate', u0, [z0 + 1.75, z1 - 1.75], 1, 0.1);
  for (const [i, z] of [z0 + 30, z0 + 42].entries())
    hardware(kit, w, `GATE-LATCH-${i + 1}`, 'Latch', 'gate', {
      u: [u1 - 2.5, u1 + 1.75],
      z: [z - 1, z + 1],
      v: 0.1,
    });
  swings(
    kit,
    w,
    { id: 'gate', name: 'Gate', parts: /^GATE-(STILE|RAIL|BRACE|MESH|HINGE|LATCH)/ },
    u0,
    1,
    0,
  );
}

/** The far end of a run whose gate fills the space between its sides, with a post under the ridge. */
export function runEnd(kit: Kit, w: Wall, body: Body) {
  const [W, PLATE] = [body.W, plateOf(body)];
  const { add } = kit;
  const wood = (tag: string, name: string, length: number, u: Span, z: Span, v: Span = THICK) =>
    add(`RUN-END-${tag}`, name, w.assembly, 'PT-2x4', cut(length), wallBox(w, u, v, z), 'frame');
  const head = PLATE - D2X4;
  const [i0, i1] = [D2X4, W - D2X4] as const;
  wood('BOTTOM', 'Run end rail', i1 - i0, [i0, i1], [0, LUMBER_T]);
  wood('UPRIGHT-1', 'Run end upright', head - LUMBER_T, [i0, i0 + LUMBER_T], [LUMBER_T, head]);
  wood('UPRIGHT-2', 'Run end upright', head - LUMBER_T, [i1 - LUMBER_T, i1], [LUMBER_T, head]);
  wood('HEADER', 'Run end header', i1 - i0, [i0, i1], [head, PLATE], [-LUMBER_T, 0]);
  const ridge = ridgeHeights(W, PLATE, body.ridge, body.pitch)[0];
  const post = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2] as const;
  wood('POST', 'Ridge post', ridge - PLATE, post, [PLATE, ridge]);

  // The gate fills the space between the uprights.
  const opening = [i0 + LUMBER_T, i1 - LUMBER_T] as const;
  runGate(
    kit,
    w,
    [opening[0] + GATE_GAP, opening[1] - GATE_GAP],
    [LUMBER_T + GATE_GAP, head - GATE_GAP],
  );
  runEndMesh(kit, w, peakedEnd(body), opening, head);
}
