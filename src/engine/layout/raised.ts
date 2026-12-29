import type { Design } from '../design';
import {
  BACK_DROP,
  BACK_PLATE_LIFT,
  D2X4,
  LEG_LENGTH,
  LUMBER_T,
  OUT,
  RAISED_FLOOR,
  SIDING_LAP,
  SIDING_T,
} from '../constants';
import { box, prism } from '../geometry';
import type { CoopFacts, Layout, Point } from '../types';
import { deck, legBraces, legs, paver, vinyl } from './base';
import { baysBetween, startKit, wall, type Kit } from './kit';
import {
  accessDoor,
  nestBank,
  nestNotch,
  popDoor,
  ramp,
  roost,
  windowMeshFt,
  windows,
} from './openings';
import type { WindowSlot } from './openings';
import { eaveMeshFt, roof, roofSize } from './roof';
import {
  addOnInside,
  addOnRun,
  addOnRunMeshFt,
  addOnRunSqFt,
  apron,
  underMesh,
  panel,
  runStart,
  sill,
  slopedPanel,
} from './run';
import { cornerTrim, endBayCenter, longSiding, longWall, slopedWall, slopeFrom } from './walls';

/**
 * The raised 4 ft deep coops. Bantam and Cottage share every wall; Bantam is half as wide, and
 * its roof continues over a built-in run.
 */
const D = 48;
const HI = 52.5;
const LO = 40.5;
const FLOOR = RAISED_FLOOR;
const TOP = FLOOR + HI;
const SIDING = { front: 53.9375, back: 41.9375 };
const WINDOW_HEAD = { front: 42, back: 34.5 };
const STUDS_Y = [3.5, 23.25, 43] as const;
const slope = slopeFrom(TOP);

interface Shape {
  prefix: string;
  W: 48 | 96;
  studs: readonly number[];
  legs: readonly number[];
  doors: readonly number[];
  nests: readonly number[];
  windows: readonly ['front' | 'back', number][];
  rampLength: number;
  roofW: number;
  rafters: readonly number[];
}

/** Bays are counted from 0 here and from 1 in PRD section 7.4. */
const COTTAGE: Shape = {
  prefix: 'COT',
  W: 96,
  studs: [0, 23.25, 47.25, 71.25, 94.5],
  legs: [1.5, 48.75, 91],
  doors: [1, 2],
  nests: [1, 2],
  windows: [
    ['front', 0],
    ['front', 3],
    ['back', 0],
    ['back', 3],
  ],
  rampLength: 60,
  roofW: 96,
  rafters: [0, 23.25, 47.25, 71.25, 94.5],
};

const BANTAM: Shape = {
  prefix: 'BAN',
  W: 48,
  studs: [0, 23.25, 46.5],
  legs: [1.5, 43],
  doors: [0],
  nests: [0],
  windows: [
    ['front', 1],
    ['back', 1],
  ],
  // Steeper than Cottage's, so it ends inside the 4 ft run.
  rampLength: 54,
  roofW: 96,
  // The middle rafter is flush with the outside of the siding, so it clears the corner trim.
  rafters: [0, 23.25, 48 + SIDING_T - LUMBER_T, 71.25, 94.5],
};

export const layoutCottage = (design: Design): Layout => layoutRaised(design, COTTAGE);
export const layoutBantam = (design: Design): Layout => layoutRaised(design, BANTAM);

function layoutRaised(design: Design, shape: Shape): Layout {
  const kit = startKit(shape.prefix);
  const { W } = shape;
  const bays = baysBetween(shape.studs);
  const sheet = (u: number) => (W === 48 ? '' : `-${u < 48 ? 1 : 2}`);
  const front = wall('front', 0, 'wall-front', (u) => `FRONT-SIDING${sheet(u)}`);
  const back = wall('back', D, 'wall-back', (u) => `BACK-SIDING${sheet(u)}`);
  const right = wall('right', W, 'wall-right');

  legs(kit, shape.legs, [1.5, 43]);
  legBraces(kit, W, D);
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'x',
    joists: shape.studs,
    top: LEG_LENGTH,
    sheets: [[0, W, 0, D]],
  });
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, W - D2X4], [D2X4, D - D2X4], FLOOR);

  longWall(kit, front, { length: W, height: HI, floor: FLOOR, studs: shape.studs });
  const backHeight = LO + BACK_PLATE_LIFT;
  longWall(kit, back, { length: W, height: backHeight, floor: FLOOR, studs: shape.studs });
  for (const side of ['L', 'R'] as const)
    slopedWall(kit, {
      tag: `SIDE-${side}`,
      name: 'Side',
      assembly: side === 'L' ? 'wall-left' : 'wall-right',
      x: side === 'L' ? 0 : W - D2X4,
      y: [D2X4, D - D2X4],
      studs: STUDS_Y,
      floor: FLOOR,
      slope,
    });

  for (const b of shape.doors) accessDoor(kit, front, `F${b + 1}`, bays[b]!, FLOOR);
  const slots = shape.windows.map(([side, b]): WindowSlot => ({
    wall: side === 'front' ? front : back,
    label: `${side === 'front' ? 'F' : 'B'}${b + 1}`,
    bay: bays[b]!,
    at: endBayCenter(W, b === 0 ? 'near' : 'far'),
    head: WINDOW_HEAD[side],
  }));
  windows(kit, slots, design.windows, FLOOR);
  const popBay = baysBetween(STUDS_Y)[1]!;
  popDoor(kit, right, popBay, FLOOR);
  for (const b of shape.nests.slice(0, design.nestBanks))
    nestBank(kit, back, `B${b + 1}`, bays[b]!, FLOOR);

  const bottom = FLOOR - SIDING_LAP;
  const drop = bottom - BACK_DROP;
  longSiding(kit, front, 'Front siding', 'FRONT-SIDING', W / 48, bottom, SIDING.front);
  longSiding(kit, back, 'Back siding', 'BACK-SIDING', W / 48, drop, SIDING.back);
  sideSiding(kit, W, bottom, right.holes);
  cornerTrim(kit, {
    W,
    D,
    bottom,
    ...SIDING,
    ...(shape.nests[0] === 0 ? { notch: { L: nestNotch(FLOOR) } } : {}),
  });

  const roostLength = W - 7;
  roost(kit, 'ROOST', box(D2X4, W - D2X4, 17.5, 21, FLOOR + 24, FLOOR + 25.5), roostLength);
  ramp(kit, popBay, W + OUT, FLOOR, shape.rampLength);
  roof(kit, { roof: design.roof, W: shape.roofW, D, top: TOP, rafters: shape.rafters });

  const coopSqFt = (W * D) / 144;
  const { run } = design;
  let meshFt = eaveMeshFt(shape.roofW, D) + windowMeshFt(design.windows) + 1;
  let [runSqFt, footprintSqFt] = [0, coopSqFt];
  let runInside: CoopFacts['runInside'];
  if (shape === BANTAM) {
    builtInRun(kit);
    runInside = [48 + OUT, 96, D2X4, D - D2X4];
    runSqFt = footprintSqFt = (shape.roofW * D) / 144;
    // Front, back and end panels, three sides under the coop, and the apron.
    meshFt += (85 + 74 + 85 + 3 * FLOOR) / 12 + 12;
  } else if (run.kind !== 'none') {
    const attached = run.kind === 'attached';
    const x = runStart(run.kind, W);
    const shared = attached ? D : 0;
    // Attached, the panel in front of the coop butts against the front of its corner trim.
    const y = attached ? -OUT - 48 : D - 96;
    addOnRun(kit, { length: run.length, x, y, shared });
    runInside = addOnInside(run.length, x, y);
    meshFt += addOnRunMeshFt(run, shared);
    if (attached) {
      runSqFt = addOnRunSqFt(run);
      footprintSqFt += runSqFt;
      // Closes the space under the coop where it faces the run.
      const under = wall('right', W, 'base');
      sill(kit, under, 'SILL-R', [LUMBER_T, D - LUMBER_T]);
      underMesh(kit, under, 'UNDER-MESH-R', [0, D], [0, bottom]);
      meshFt += FLOOR / 12;
    }
  }

  return {
    design,
    parts: kit.parts,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt,
      runSqFt,
      ...roofSize(shape.roofW, D),
      sidingSqFt: W === 96 ? 96 : 64,
      roostInches: roostLength,
      hardwareClothFt: meshFt,
      ...(runInside ? { runInside } : {}),
    },
  };
}

/** Both sloped sides come from one sheet with a single diagonal cut. */
function sideSiding({ add }: Kit, W: number, bottom: number, holes: Point[][]) {
  const outline: Point[] = [
    [0, bottom],
    [D, bottom],
    [D, bottom + SIDING.back],
    [0, bottom + SIDING.front],
  ];
  for (const side of ['L', 'R'] as const)
    add(
      `SIDE-${side}-SIDING`,
      'Side siding',
      side === 'L' ? 'wall-left' : 'wall-right',
      'T111-19/32',
      { kind: 'blank', id: 'side-siding', name: 'Side siding pair', length: 96 },
      side === 'L'
        ? prism('x', -SIDING_T, 0, outline)
        : prism('x', W, W + SIDING_T, outline, holes),
      'siding',
      { note: 'one diagonal cut 53-15/16 → 41-15/16' },
    );
}

/** Bantam's run: beside the coop, open to the space under it, and beneath the same roof. */
function builtInRun(kit: Kit) {
  // The run starts at the outside of the coop's corner trim.
  const x = 48 + OUT;
  const end = x + 48;
  const front = wall('front', 0, 'run-front');
  const back = wall('back', D, 'run-back');
  const right = wall('right', end, 'run-right');
  panel(kit, front, {
    tag: 'RUN-FRONT',
    name: 'Run front',
    u: x,
    width: 48,
    height: TOP,
    gate: { width: 26, height: 66 },
  });
  panel(kit, back, {
    tag: 'RUN-BACK',
    name: 'Run back',
    u: x,
    width: 48,
    height: FLOOR + LO + BACK_PLATE_LIFT,
  });
  slopedPanel(kit, right, {
    tag: 'RUN-END',
    name: 'Run end',
    y: [D2X4, D - D2X4],
    slope,
    mid: 36,
    mesh: [0, D],
  });
  const under = [0, FLOOR - SIDING_LAP] as const;
  const left = wall('left', 0, 'run-left');
  sill(kit, front, 'SILL-F', [LUMBER_T, 48 - LUMBER_T]);
  sill(kit, back, 'SILL-B', [LUMBER_T, 48 - LUMBER_T]);
  sill(kit, left, 'SILL-L', [LUMBER_T, D - LUMBER_T]);
  underMesh(kit, front, 'UNDER-MESH-F', [0, x], under);
  underMesh(kit, back, 'UNDER-MESH-B', [0, x], under);
  underMesh(kit, left, 'UNDER-MESH-L', [0, D], under);
  for (const [i, px] of [x + 24, end - 1.75].entries())
    for (const [j, py] of [1.75, D - 1.75].entries())
      paver(kit, `RUN-${'FB'[j]}${i + 1}`, px, py, 'run');
  apron(kit, front, 'FRONT', [0, end]);
  apron(kit, right, 'RIGHT', [0, D]);
  apron(kit, back, 'BACK', [0, end]);
  apron(kit, left, 'LEFT', [0, D]);
}
