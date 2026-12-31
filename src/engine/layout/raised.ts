import type { Design } from '../design';
import {
  BACK_PLATE_LIFT,
  D2X4,
  DECK_PLY_T,
  FULL_LAP,
  LUMBER_T,
  OUT,
  RISE,
  SIDING_T,
} from '../constants';
import { box, prism } from '../geometry';
import type { CoopFacts, Layout, Point, Source } from '../types';
import { baseFrame, deck, legBraces, legs, paver, vinyl } from './base';
import { baysBetween, cut, startKit, wall, type Bay, type Kit } from './kit';
import {
  accessDoor,
  doubleDoors,
  endWindow,
  nestBank,
  nestNotch,
  popDoor,
  ramp,
  roost,
  roostCleats,
  splitNestBank,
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
  runAnchors,
  runStart,
  slopedPanel,
} from './run';
import {
  cornerTrim,
  longSiding,
  longWall,
  slopedWall,
  wallShell,
  type Shell,
  type Slope,
} from './walls';

/**
 * The raised 4 ft deep coops. Bantam and Cottage share every wall; Bantam is half as wide, and
 * its roof continues over a built-in run.
 */
const D = 48;
const HI = 49.6875;
const LO = HI - RISE * D;
/** Long enough that a low back wall still clears an attached run. */
const LEG = 34.6875;
const FLOOR = LEG + DECK_PLY_T;
const TOP = FLOOR + HI;
/** Tops of the window openings above the floor. In front, their trim lines up with the doors. */
const HEAD = { slant: { front: 43.25, back: 34.5 }, gable: { front: 38.25, back: 38.25 } };
/** Mesh under the coop is fixed to the floor frame before the siding covers its top edge. */
const TUCK = 1.5;
const UNDER_STRIP = 33;
const STUDS_Y = [3.5, 23.25, 43] as const;
interface Shape {
  prefix: string;
  W: 48 | 96;
  studs: readonly number[];
  legs: readonly number[];
  /** Boards between the feet, from front to back. */
  ties: readonly number[];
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
  ties: [0, 47.25, 94.5],
  windows: [
    ['front', 0],
    ['front', 3],
    ['back', 0],
    ['back', 3],
  ],
  rampLength: 66,
  roofW: 96,
  rafters: [0, 23.25, 47.25, 71.25, 94.5],
};

const BANTAM: Shape = {
  prefix: 'BAN',
  W: 48,
  studs: [0, 23.25, 46.5],
  legs: [1.5, 43],
  ties: [0, 46.5],
  windows: [
    ['front', 1],
    ['back', 1],
  ],
  // Steeper than Cottage's, so it ends inside the 4 ft run.
  rampLength: 58,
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
  const walls = wallShell(design.roofShape, { D, floor: FLOOR, high: HI, lap: FULL_LAP });
  const { slope, frame, siding, bottom, ridge } = walls;
  const head = HEAD[design.roofShape];
  const sheet = (u: number) => (W === 48 ? '' : `-${u < 48 ? 1 : 2}`);
  const front = wall('front', 0, 'wall-front', (u) => `FRONT-SIDING${sheet(u)}`);
  const back = wall('back', D, 'wall-back', (u) => `BACK-SIDING${sheet(u)}`);
  const left = wall('left', 0, 'wall-left', () => 'SIDE-L-SIDING');
  const right = wall('right', W, 'wall-right', () => 'SIDE-R-SIDING');

  legs(kit, shape.legs, [1.5, 43], LEG);
  baseFrame(kit, W, D, shape.ties);
  legBraces(kit, W, D, LEG);
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'x',
    joists: shape.studs,
    top: LEG,
    sheets: [[0, W, 0, D]],
  });
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, W - D2X4], [D2X4, D - D2X4], FLOOR);

  const pair = shape === COTTAGE;
  longWall(kit, front, {
    length: W,
    height: frame.front,
    floor: FLOOR,
    studs: shape.studs,
    ...(pair ? { skip: [2] } : {}),
  });
  longWall(kit, back, { length: W, height: frame.back, floor: FLOOR, studs: shape.studs });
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
      ridge,
    });

  const doorHead = frame.front - LUMBER_T - D2X4;
  if (pair)
    // A gable's eaves leave room for a slightly narrower strip above the doors.
    doubleDoors(kit, front, { floor: FLOOR, head: doorHead, drip: ridge === undefined ? D2X4 : 3 });
  else accessDoor(kit, front, 'F1', bays[0]!, FLOOR, doorHead);
  const slots = shape.windows.map(([side, b]): WindowSlot =>
    endWindow(
      {
        wall: side === 'front' ? front : back,
        label: `${side === 'front' ? 'F' : 'B'}${b + 1}`,
        bay: bays[b]!,
        head: head[side],
      },
      b === 0 ? 'near' : 'far',
      W,
    ),
  );
  windows(kit, slots, design.windows, FLOOR);
  const sideBays = baysBetween(STUDS_Y) as [Bay, Bay];
  const popBay = sideBays[1];
  popDoor(kit, right, popBay, FLOOR);
  if (pair) {
    // Below the roost, which ends above them, and reached from outside at the left end.
    splitNestBank(kit, left, 'L', sideBays, FLOOR, 10);
    if (design.nestBanks > 1) splitNestBank(kit, back, 'B', [bays[1]!, bays[2]!], FLOOR, 10);
  } else nestBank(kit, back, 'B1', bays[0]!, FLOOR);

  longSiding(kit, front, 'Front siding', 'FRONT-SIDING', W / 48, bottom.front, siding.front);
  longSiding(kit, back, 'Back siding', 'BACK-SIDING', W / 48, bottom.back, siding.back);
  sideSiding(kit, W, walls, left.holes, right.holes);
  cornerTrim(kit, {
    W,
    D,
    shell: walls,
    ...(!pair ? { notch: { L: nestNotch(FLOOR) } } : {}),
  });

  const roostLength = W - 7;
  roost(kit, 'ROOST', box(D2X4, W - D2X4, 17.5, 21, FLOOR + 24, FLOOR + 25.5), roostLength);
  const cleat = [STUDS_Y[0], STUDS_Y[1] + LUMBER_T] as const;
  roostCleats(
    kit,
    [
      [left, cleat],
      [right, cleat],
    ],
    FLOOR + 24,
  );
  ramp(kit, right, popBay, FLOOR, shape.rampLength);
  roof(kit, { ...design, W: shape.roofW, D, top: TOP, rafters: shape.rafters });

  const coopSqFt = (W * D) / 144;
  const { run } = design;
  let meshFt = eaveMeshFt(shape.roofW, D) + windowMeshFt(design.windows) + 1;
  let [runSqFt, footprintSqFt] = [0, coopSqFt];
  let runInside: CoopFacts['runInside'];
  if (shape === BANTAM) {
    builtInRun(kit, slope);
    runInside = [48 + OUT, 96, D2X4, D - D2X4];
    runSqFt = footprintSqFt = (shape.roofW * D) / 144;
    // Front, back and end panels, three sides under the coop, and the apron.
    meshFt += (85 + 74 + 85 + 3 * UNDER_STRIP) / 12 + 12;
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
      underMesh(kit, under, 'UNDER-MESH-R', [0, D], [0, bottom.sides + TUCK]);
      meshFt += UNDER_STRIP / 12;
    }
  }

  return {
    design,
    parts: kit.parts,
    moves: kit.moves,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt,
      runSqFt,
      ...roofSize(shape.roofW, D),
      // Three sheets, or four when the sides are too tall to share one. Bantam uses two.
      sidingSqFt: W === 48 ? 64 : ridge === undefined ? 96 : 128,
      roostInches: roostLength,
      nestBoxes: 2 * design.nestBanks,
      anchors: 4 + runAnchors(run),
      hardwareClothFt: meshFt,
      ...(runInside ? { runInside } : {}),
    },
  };
}

/** The two sides. Under a slanted roof both come from one sheet with a single diagonal cut. */
function sideSiding(
  { add }: Kit,
  W: number,
  shell: Shell,
  leftHoles: Point[][],
  rightHoles: Point[][],
) {
  const { siding, ridge } = shell;
  const bottom = shell.bottom.sides;
  const peak: Point[] = ridge === undefined ? [] : [[D / 2, bottom + HI + FULL_LAP]];
  const outline: Point[] = [
    [0, bottom],
    [D, bottom],
    [D, bottom + siding.back],
    ...peak,
    [0, bottom + siding.front],
  ];
  const source: Source =
    ridge === undefined
      ? { kind: 'blank', id: 'side-siding', name: 'Side siding pair', length: 96 }
      : cut(HI + FULL_LAP);
  const note =
    ridge === undefined
      ? 'one diagonal cut 53-15/16 → 41-15/16'
      : 'comes to a point, 47-15/16 at both edges';
  for (const side of ['L', 'R'] as const)
    add(
      `SIDE-${side}-SIDING`,
      'Side siding',
      side === 'L' ? 'wall-left' : 'wall-right',
      'T111-19/32',
      source,
      side === 'L'
        ? prism('x', -SIDING_T, 0, outline, leftHoles)
        : prism('x', W, W + SIDING_T, outline, rightHoles),
      'siding',
      { note },
    );
}

/** Bantam's run: beside the coop, open to the space under it, and beneath the same roof. */
function builtInRun(kit: Kit, slope: Slope) {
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
  const under = [0, FLOOR - FULL_LAP + TUCK] as const;
  const left = wall('left', 0, 'run-left');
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
