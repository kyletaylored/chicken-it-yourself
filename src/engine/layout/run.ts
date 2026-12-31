import type { Design } from '../design';
import { COS, D2X4, LUMBER_T, OUT } from '../constants';
import { box, braces, prism, rect } from '../geometry';
import type { Point } from '../types';
import { paver } from './base';
import { cut, ITEM, swings, wall, wallBox, wallSheet, type Kit, type Wall } from './kit';
import type { Slope } from './walls';

const MESH = [0, 0.1] as const;
const THICK = [-D2X4, 0] as const;
const GATE_GAP = 0.25;

export interface Gate {
  width: number;
  height: number;
}

interface Panel {
  tag: string;
  /** Prefix for the cut list, such as "Run panel". */
  name: string;
  u: number;
  width: number;
  height: number;
  /** Underside of the mid rail. A gate panel's mid rail goes over the gate instead. */
  mid?: number;
  gate?: Gate;
  /** Top of the mesh, where siding takes over. Default: the whole panel. */
  meshTop?: number;
}

/** A square panel: two rails, two uprights, a mid rail and mesh on the outside. */
export function panel(kit: Kit, w: Wall, spec: Panel) {
  const { add } = kit;
  const { tag, name, u, width, height, gate, meshTop = spec.height } = spec;
  const wood = (id: string, part: string, length: number, shape: ReturnType<typeof wallBox>) =>
    add(`${tag}-${id}`, `${name} ${part}`, w.assembly, 'PT-2x4', cut(length), shape, 'frame');
  for (const [i, z] of [0, height - LUMBER_T].entries())
    wood(i ? 'TOP' : 'BOTTOM', 'rail', width, wallBox(w, [u, u + width], THICK, [z, z + LUMBER_T]));
  for (const [i, at] of [u, u + width - LUMBER_T].entries())
    wood(
      `UPRIGHT-${i + 1}`,
      'upright',
      height - 3,
      wallBox(w, [at, at + LUMBER_T], THICK, [LUMBER_T, height - LUMBER_T]),
    );
  const header = LUMBER_T + (gate?.height ?? 0) + 2 * GATE_GAP;
  const mid = gate ? header : (spec.mid ?? (height - LUMBER_T) / 2);
  const inside = [u + LUMBER_T, u + width - LUMBER_T] as const;
  wood('MID', 'mid rail', width - 3, wallBox(w, inside, THICK, [mid, mid + LUMBER_T]));
  const opening = gate && [inside[0], inside[0] + gate.width + 2 * GATE_GAP];
  add(
    `${tag}-MESH`,
    `${name} mesh`,
    w.assembly,
    'HC',
    ITEM,
    wallSheet(
      w,
      MESH,
      rect(u, u + width, 0, meshTop),
      opening ? [rect(opening[0]!, opening[1]!, LUMBER_T, header)] : [],
    ),
    'mesh',
    { solid: false },
  );
  if (gate && opening) swingGate(kit, w, gate, opening[0]!, header);
}

/** A gate with flat 2x4 stiles and rails, hung on a post inside its panel. */
function swingGate(kit: Kit, w: Wall, { width, height }: Gate, u: number, header: number) {
  const { add } = kit;
  const post = u + width + 2 * GATE_GAP;
  add(
    'GATE-POST',
    'Gate post',
    w.assembly,
    'PT-2x4',
    cut(header - LUMBER_T),
    wallBox(w, [post, post + LUMBER_T], THICK, [LUMBER_T, header]),
    'frame',
  );
  const flat = [-LUMBER_T, 0] as const;
  const [u0, u1] = [u + GATE_GAP, u + GATE_GAP + width];
  const [z0, z1] = [LUMBER_T + GATE_GAP, LUMBER_T + GATE_GAP + height];
  for (const [i, at] of [u0, u1 - D2X4].entries())
    add(
      `GATE-STILE-${i + 1}`,
      'Gate stile',
      'gate',
      'PT-2x4',
      cut(height),
      wallBox(w, [at, at + D2X4], flat, [z0, z1]),
      'frame',
    );
  const middle = (z0 + z1 - D2X4) / 2;
  for (const [i, z] of [z0, middle, z1 - D2X4].entries())
    add(
      `GATE-RAIL-${i + 1}`,
      'Gate rail',
      'gate',
      'PT-2x4',
      cut(width - 2 * D2X4),
      wallBox(w, [u0 + D2X4, u1 - D2X4], flat, [z, z + D2X4]),
      'frame',
    );
  // In the lower half, mirrored so it starts at the hinges, which are on the post.
  const [brace] = braces([-(u1 - D2X4), -(u0 + D2X4)], [z0 + D2X4, middle], D2X4, false);
  add(
    'GATE-BRACE',
    'Gate brace',
    'gate',
    'PT-2x4',
    cut(brace!.length),
    wallSheet(
      w,
      flat,
      brace!.outline.map(([at, z]) => [-at, z] as const),
    ),
    'frame',
    { note: 'from the bottom hinge up to the latch side' },
  );
  add('GATE-MESH', 'Gate mesh', 'gate', 'HC', ITEM, wallBox(w, [u0, u1], MESH, [z0, z1]), 'mesh', {
    solid: false,
  });
  const parts = /^GATE-(STILE|RAIL|BRACE|MESH)/;
  swings(kit, w, { id: 'gate', name: 'Gate', parts }, u1, -1, 0);
}

interface SlopedPanel {
  tag: string;
  name: string;
  y: readonly [number, number];
  slope: Slope;
  /** Underside of the mid rail. */
  mid: number;
  /** The mesh also covers the ends of the front and back panels. */
  mesh: readonly [number, number];
  /** Top of the mesh, where siding takes over. Default: up to the roof. */
  meshTop?: number;
}

/** A panel under the end of a roof, with a top rail that follows the slope. */
export function slopedPanel({ add }: Kit, w: Wall, spec: SlopedPanel) {
  const { tag, name, y, slope, mid, mesh, meshTop } = spec;
  const [y0, y1] = y;
  const railV = LUMBER_T / COS;
  const wood = (
    id: string,
    part: string,
    length: number,
    shape: ReturnType<typeof wallBox>,
    note?: string,
  ) =>
    add(
      `${tag}-${id}`,
      `${name} ${part}`,
      w.assembly,
      'PT-2x4',
      cut(length),
      shape,
      'frame',
      note ? { note } : {},
    );
  wood('BOTTOM', 'rail', y1 - y0, wallBox(w, y, THICK, [0, LUMBER_T]));
  const top: Point[] = [
    [y0, slope(y0) - railV],
    [y1, slope(y1) - railV],
    [y1, slope(y1)],
    [y0, slope(y0)],
  ];
  wood('TOP', 'top rail', (y1 - y0) / COS, wallSheet(w, THICK, top), '14° ends');
  for (const [i, at] of [y0, y1 - LUMBER_T].entries()) {
    const [a, b] = [slope(at) - railV, slope(at + LUMBER_T) - railV];
    const outline: Point[] = [
      [at, LUMBER_T],
      [at + LUMBER_T, LUMBER_T],
      [at + LUMBER_T, b],
      [at, a],
    ];
    wood(
      `UPRIGHT-${i + 1}`,
      `upright ${'AB'[i]}`,
      a - LUMBER_T,
      wallSheet(w, THICK, outline),
      '14° top',
    );
  }
  const inside = [y0 + LUMBER_T, y1 - LUMBER_T] as const;
  wood('MID', 'mid rail', y1 - y0 - 3, wallBox(w, inside, THICK, [mid, mid + LUMBER_T]));
  const outline: Point[] = [
    [mesh[0], 0],
    [mesh[1], 0],
    [mesh[1], meshTop ?? slope(mesh[1])],
    [mesh[0], meshTop ?? slope(mesh[0])],
  ];
  add(`${tag}-MESH`, `${name} mesh`, w.assembly, 'HC', ITEM, wallSheet(w, MESH, outline), 'mesh', {
    solid: false,
  });
}

/** Closes the space under a coop. */
export function underMesh(
  { add }: Kit,
  w: Wall,
  tag: string,
  u: readonly [number, number],
  z: readonly [number, number],
) {
  const shape = wallBox(w, u, MESH, z);
  add(tag, 'Under-coop mesh', 'base', 'HC', ITEM, shape, 'mesh', { solid: false });
}

/** A 24 in strip lying on the ground outside a wall, against digging. */
export function apron({ add }: Kit, w: Wall, tag: string, u: readonly [number, number]) {
  const shape = wallBox(w, u, [0, 24], [0, 0.1]);
  add(`APRON-${tag}`, 'Apron mesh', 'apron', 'HC', ITEM, shape, 'mesh', { solid: false });
}

const RUN_WIDTH = 96;
const RUN_HEIGHT = 72;
const RUN_GATE: Gate = { width: 36, height: 66 };

export interface AddOnRun {
  length: number;
  /** Left end: where the front and back panels start. */
  x: number;
  /** Front of the run. */
  y: number;
  /** How much of the left end the coop's own wall closes, at the back. The rest gets panels. */
  shared: number;
}

/**
 * An 8 ft wide run built from 4x6 ft panels. The end panels cover the ends of the front and back
 * panels, so the width is exactly 8 ft.
 */
export function addOnRun(kit: Kit, { length, x, y, shared }: AddOnRun) {
  const { add } = kit;
  const [x1, y1] = [x + length, y + RUN_WIDTH];
  let n = 0;
  const line = (
    w: Wall,
    from: number,
    count: number,
    pavers: (u: number) => readonly [number, number],
    gateAt = -1,
  ) => {
    for (let i = 0; i < count; i++) {
      const u = from + i * 48;
      n += 1;
      const gate = i === gateAt ? { gate: RUN_GATE } : {};
      panel(kit, w, {
        tag: `RUN-${n}`,
        name: 'Run panel',
        u,
        width: 48,
        height: RUN_HEIGHT,
        ...gate,
      });
      paver(kit, `RUN-${n}`, ...pavers(u), 'run');
    }
    if (count) apron(kit, w, w.faces.toUpperCase(), [from, from + count * 48]);
  };
  // Each paver sits near the start of its panel, going around the run, so every joint has one.
  const inset = 8;
  const across = length / 48;
  line(wall('front', y, 'run-front'), x, across, (u) => [u + inset, y + 1.75], 0);
  line(wall('right', x1 + D2X4, 'run-right'), y, 2, (u) => [x1 + 1.75, u + inset]);
  line(wall('back', y1, 'run-back'), x, across, (u) => [u + 48 - inset, y1 - 1.75]);
  const open = (RUN_WIDTH - shared) / 48;
  line(wall('left', x - D2X4, 'run-left'), y, open, (u) => [x - 1.75, u + 48 - inset]);

  for (let i = 0; i < across; i++)
    add(
      `RUN-TOP-${i + 1}`,
      'Run top mesh',
      'run-top',
      'HC',
      ITEM,
      box(x + i * 48, x + (i + 1) * 48, y, y1, RUN_HEIGHT, RUN_HEIGHT + 0.1),
      'mesh',
      { solid: false },
    );
  // The joists clamp the top mesh down where its strips meet.
  for (let i = 0; i <= across; i++) {
    const at = x + Math.max(0, Math.min(i * 48 - LUMBER_T / 2, length - LUMBER_T));
    add(
      `RUN-JOIST-${i + 1}`,
      'Top joist',
      'run-top',
      'PT-2x4',
      cut(RUN_WIDTH),
      prism('x', at, at + LUMBER_T, rect(y, y1, RUN_HEIGHT, RUN_HEIGHT + D2X4)),
      'frame',
    );
  }
}

/** Inside of an add-on run whose left end is at `x`. */
export const addOnInside = (length: number, x: number, y: number) =>
  [x, x + length, y + D2X4, y + RUN_WIDTH - D2X4] as const;

/** PRD section 8.3. Panels, top and apron, in feet of 48 in roll. */
export function addOnRunMeshFt(run: Design['run'], shared: number): number {
  if (run.kind === 'none') return 0;
  const outside = 2 * run.length + 2 * RUN_WIDTH - shared;
  return (outside / 48) * 6 + (run.length / 48) * (RUN_WIDTH / 12) + outside / 12 / 2;
}

export const addOnRunSqFt = (run: Design['run']) =>
  run.kind === 'none' ? 0 : (run.length * RUN_WIDTH) / 144;

/** Space between a coop and a run that stands on its own, so there is a path past the coop's ramp. */
const DETACHED_GAP = 96;

/** Left end of an add-on run: against the coop's corner trim, or a path away. */
export const runStart = (kind: 'attached' | 'detached', W: number) =>
  W + OUT + (kind === 'attached' ? 0 : DETACHED_GAP + D2X4);

/** Ground anchors for an add-on run: two for every 8 ft. */
export const runAnchors = (run: Design['run']) =>
  run.kind === 'none' ? 0 : 2 * Math.ceil(run.length / 96);
