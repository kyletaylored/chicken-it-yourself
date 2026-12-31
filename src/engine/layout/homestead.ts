import type { Design } from '../design';
import { D2X4, D2X6, DECK_PLY_T, FULL_LAP, LUMBER_T, OUT, SIDING_T } from '../constants';
import { box, rect } from '../geometry';
import type { CoopFacts, Layout, Point } from '../types';
import { deck, paver, vinyl } from './base';
import { baysBetween, cut, startKit, turned, wall, wallBox, wallSheet, swings } from './kit';
import type { Kit, Wall } from './kit';
import {
  DOOR,
  endWindow,
  innerWindow,
  nestBank,
  nestNotch,
  popDoor,
  roost,
  roostCleats,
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
  runAnchors,
  runStart,
  underMesh,
} from './run';
import { cornerTrim, longSiding, longWall, slopedWall, wallShell } from './walls';

/**
 * The 8x8 walk-in coop, on skids. Under a slanted roof its door is in the tall front wall. With a
 * gable it is laid out with the ridge side to side, like every other roof, then turned a quarter so
 * that a peaked end with the doors and a window faces front.
 */
const [W, D] = [96, 96] as const;
const HI = 91.75;
const DECK_TOP = 2 * D2X4;
const FLOOR = DECK_TOP + DECK_PLY_T;
const TOP = FLOOR + HI;

const STUDS_X = [0, 23.25, 47.25, 71.25, 94.5] as const;
const STUDS_Y = [3.5, 23.25, 47.25, 71.25, 91] as const;
const BAYS_X = baysBetween(STUDS_X);
const BAYS_Y = baysBetween(STUDS_Y);
const WINDOW_HEAD = { front: 72, side: 66 };
/** B2, B3, B1, B4: PRD section 7.4. */
const NEST_BAYS = [1, 2, 0, 3] as const;

/** Where the door goes in its wall, and what holds up the header. */
interface DoorSpot {
  /** Height of the opening, and so of the jacks. */
  jack: number;
  /** Near faces of the jacks, and of a filler beside the last one if there is room for it. */
  jacks: readonly number[];
  header: readonly [number, number];
}

export function layoutHomestead(design: Design): Layout {
  const kit = startKit('HOM');
  const walls = wallShell(design.roofShape, { D, floor: FLOOR, high: HI, lap: FULL_LAP });
  const { slope, frame, siding, bottom, ridge } = walls;
  const gable = ridge !== undefined;
  // Everything but an add-on run is placed as if the ridge ran side to side. `names` says which
  // way each wall faces in the end.
  const coop = gable ? turned(kit, W) : kit;
  const names = gable
    ? { front: 'Right', back: 'Left', left: 'End', right: 'End' }
    : { front: 'Front', back: 'Back', left: 'Side', right: 'Side' };
  const tags = gable
    ? { front: 'RIGHT', back: 'LEFT', left: 'END-F', right: 'END-B' }
    : { front: 'FRONT', back: 'BACK', left: 'SIDE-L', right: 'SIDE-R' };
  const half = (u: number) => (u < 48 ? 1 : 2);
  const [front, back, left, right] = (['front', 'back', 'left', 'right'] as const).map((side) =>
    wall(
      side,
      { front: 0, back: D, left: 0, right: W }[side],
      `wall-${side}`,
      (u) => `${tags[side]}-SIDING-${half(u)}`,
    ),
  ) as [Wall, Wall, Wall, Wall];

  for (const [i, y] of [0, 46.25, D - D2X4].entries()) {
    const shape = box(0, W, y, y + D2X4, 0, D2X4);
    coop.add(`SKID-${i + 1}`, 'Skid', 'base', 'PT-4x4', cut(W), shape, 'frame');
    // The outer pavers sit a little inward, clear of those under an attached run.
    for (const [k, x] of [6, 48, 90].entries())
      paver(coop, `${'FMB'[i]}${k + 1}`, x, [3, 48, D - 3][i]!, 'base');
  }
  deck(coop, {
    x: [0, W],
    y: [0, D],
    rims: 'x',
    joists: STUDS_X,
    top: DECK_TOP,
    sheets: [
      [0, W, 0, 48],
      [0, W, 48, D],
    ],
  });
  if (design.floor === 'vinyl') vinyl(coop, [D2X4, W - D2X4], [D2X4, D - D2X4], FLOOR);

  // A 2x6 header goes on the jacks. In the peaked end it has to stay under the sloping plate.
  const spot: DoorSpot = gable
    ? { jack: 72, jacks: [48.75, OPENING[1]], header: [48.75, 91] }
    : { jack: 74.5, jacks: [48.75, OPENING[1], 93], header: [48.75, 94.5] };
  const overDoor = FLOOR + LUMBER_T + spot.jack + D2X6;
  const doorWall = gable ? left : front;

  longWall(coop, front, {
    name: names.front,
    length: W,
    height: frame.front,
    floor: FLOOR,
    studs: STUDS_X,
    ...(gable ? {} : { skip: [3] }),
  });
  const backWall = { length: W, height: frame.back, floor: FLOOR, studs: STUDS_X };
  longWall(coop, back, { name: names.back, ...backWall });
  for (const w of [left, right])
    slopedWall(coop, {
      tag: tags[w.faces],
      name: names[w.faces],
      assembly: w.assembly,
      x: w === left ? 0 : W - D2X4,
      y: [D2X4, D - D2X4],
      studs: STUDS_Y,
      floor: FLOOR,
      slope,
      ridge,
      cripple: w === doorWall ? { stud: 3, from: overDoor } : undefined,
    });

  walkInDoor(coop, doorWall, spot);
  if (!gable) {
    const above = FLOOR + frame.front - LUMBER_T;
    coop.add(
      'WALK-IN-CRIPPLE',
      'Door cripple',
      front.assembly,
      'SPF-2x4',
      cut(above - overDoor),
      wallBox(front, [71.25, 71.25 + LUMBER_T], [-D2X4, 0], [overDoor, above]),
      'frame',
    );
  }

  const inner = (w: Wall, bay: number): WindowSlot => {
    const sloping = w === left || w === right;
    return innerWindow({
      wall: w,
      label: `${tags[w.faces]}-${bay + 1}`,
      bay: (sloping ? BAYS_Y : BAYS_X)[bay]!,
      head: w === front || (gable && w === left) ? WINDOW_HEAD.front : WINDOW_HEAD.side,
    });
  };
  const corner = (end: 'near' | 'far', bay: number) => endWindow({ ...inner(front, bay) }, end, W);
  // With an attached run, the chicken door moves to the wall that faces it.
  const popInRun = gable && design.run.kind === 'attached';
  const slots: WindowSlot[] = gable
    ? [
        inner(left, 1),
        inner(front, 1),
        inner(right, 1),
        inner(right, 2),
        inner(front, 2),
        corner('far', 3),
      ]
    : [
        inner(left, 1),
        inner(right, 1),
        inner(left, 2),
        inner(right, 2),
        corner('near', 0),
        inner(front, 1),
      ];
  windows(coop, slots, design.windows, FLOOR);
  if (!gable) popDoor(coop, right, BAYS_Y[3]!, FLOOR);
  else if (popInRun) popDoor(coop, front, BAYS_X[0]!, FLOOR);
  else popDoor(coop, left, BAYS_Y[0]!, FLOOR);
  const nests = NEST_BAYS.slice(0, design.nestBanks);
  for (const b of nests) nestBank(coop, back, `${b + 1}`, BAYS_X[b]!, FLOOR);

  for (const w of [front, back])
    longSiding(
      coop,
      w,
      `${names[w.faces]} siding`,
      `${tags[w.faces]}-SIDING`,
      2,
      w === front ? bottom.front : bottom.back,
      w === front ? siding.front : siding.back,
    );
  for (const w of [left, right])
    for (const i of [0, 1]) {
      const [y0, y1] = [i * 48, (i + 1) * 48];
      const height = (y: number) => slope(y) - FLOOR + FULL_LAP;
      const [high, low] = [height(y0), height(y1)].sort((a, b) => b - a) as [number, number];
      const outline: Point[] = [
        [y0, bottom.sides],
        [y1, bottom.sides],
        [y1, bottom.sides + height(y1)],
        [y0, bottom.sides + height(y0)],
      ];
      const holes = w.holes.filter((h) => h.every(([u]) => u >= y0 && u <= y1));
      coop.add(
        w.sheetAt(y0),
        gable ? 'End siding' : `Side ${i ? 'back' : 'front'} siding`,
        w.assembly,
        'T111-19/32',
        cut(high),
        wallSheet(w, [0, SIDING_T], outline, holes),
        'siding',
        { note: `tapers to ${low}` },
      );
    }
  const notch = nestNotch(FLOOR);
  cornerTrim(coop, {
    W,
    D,
    shell: walls,
    notch: {
      ...(nests.includes(0) ? { L: notch } : {}),
      ...(nests.includes(3) ? { R: notch } : {}),
    },
  });

  // Across the end that is away from the door.
  const roostLength = D - 7;
  for (const [i, x] of (gable ? [64.5, 80.5] : [12, 28]).entries())
    roost(
      coop,
      `ROOST-${i + 1}`,
      box(x, x + D2X4, D2X4, D - D2X4, FLOOR + 36, FLOOR + 37.5),
      roostLength,
    );
  // From the corner to the stud in the middle.
  const cleat = gable
    ? ([(W - LUMBER_T) / 2, W - D2X4] as const)
    : ([D2X4, (W + LUMBER_T) / 2] as const);
  roostCleats(
    coop,
    [
      [wall('front', 0, 'wall-front'), cleat],
      [wall('back', D, 'wall-back'), cleat],
    ],
    FLOOR + 36,
  );
  roof(coop, { ...design, W, D, top: TOP, rafters: STUDS_X });

  const coopSqFt = (W * D) / 144;
  const { run } = design;
  let meshFt = eaveMeshFt(W, D) + windowMeshFt(design.windows) + 1;
  let runSqFt = 0;
  let runInside: CoopFacts['runInside'];
  if (run.kind !== 'none') {
    const attached = run.kind === 'attached';
    const shared = attached ? D : 0;
    const x = runStart(run.kind, W);
    addOnRun(kit, { length: run.length, x, y: 0, shared });
    runInside = addOnInside(run.length, x, 0);
    meshFt += addOnRunMeshFt(run, shared);
    if (attached) {
      runSqFt = addOnRunSqFt(run);
      // Keeps the flock, and anything that digs, out of the space between the skids.
      const under = wall('right', W, 'base');
      underMesh(kit, under, 'UNDER-MESH-R', [0, D], [0, bottom.sides + 1.5]);
      meshFt += 1;
    }
  }

  return {
    design,
    parts: kit.parts,
    moves: kit.moves,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt: coopSqFt + runSqFt,
      runSqFt,
      ...roofSize(W, D),
      sidingSqFt: ridge === undefined ? 216 : 232,
      roostInches: 2 * roostLength,
      nestBoxes: 2 * design.nestBanks,
      anchors: 4 + runAnchors(run),
      hardwareClothFt: meshFt,
      ...(runInside ? { runInside } : {}),
    },
  };
}

const OPENING = [50.25, 86.5] as const;
const LEAF_FRAME = { width: 35.75, brace: 43.5 };

/** The door takes up two bays. Its skin is cut out of one siding sheet. */
function walkInDoor(kit: Kit, w: Wall, { jack, jacks, header }: DoorSpot) {
  const { add, id } = kit;
  const wood = (
    tag: string,
    name: string,
    material: 'SPF-2x4' | 'SPF-2x6',
    length: number,
    shape: ReturnType<typeof wallBox>,
    door = false,
  ) => add(tag, name, door ? 'doors' : w.assembly, material, cut(length), shape, 'frame');
  const thick = [-D2X4, 0] as const;
  const base = FLOOR + LUMBER_T;

  for (const [i, x] of jacks.entries()) {
    const shape = wallBox(w, [x, x + LUMBER_T], thick, [base, base + jack]);
    wood(
      `WALK-IN-JACK-${i + 1}`,
      jacks.length > 2 ? 'Door jack and filler' : 'Door jack',
      'SPF-2x4',
      jack,
      shape,
    );
  }
  const head = base + jack;
  // Two 2x6s, flush with the inside and outside of the studs.
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(
      `WALK-IN-HEADER-${i + 1}`,
      'Door header',
      'SPF-2x6',
      header[1] - header[0],
      wallBox(w, header, [v, v + LUMBER_T], [head, head + D2X6]),
    );
  const lap = DOOR.lap;
  const [u0, u1] = [OPENING[0] - lap, OPENING[1] + lap];
  const [z0, z1] = [base - lap, head + lap];
  w.holes.push(rect(u0, u1, z0, z1));
  add(
    'WALK-IN-LEAF',
    'Walk-in door',
    'doors',
    'T111-19/32',
    { kind: 'cut-out', from: id(w.sheetAt(u0)) },
    wallBox(w, [u0, u1], [0, SIDING_T], [z0, z1]),
    'siding',
  );
  // The frame behind the skin, with 1/4 in of play all around.
  const { width, brace } = LEAF_FRAME;
  const height = jack - 0.5;
  const flat = [-LUMBER_T, 0] as const;
  const [f0, f1] = [OPENING[0] + 0.25, OPENING[0] + 0.25 + width];
  const [b0, b1] = [base + 0.25, base + 0.25 + height];
  for (const [i, x] of [f0, f1 - D2X4].entries()) {
    const shape = wallBox(w, [x, x + D2X4], flat, [b0, b1]);
    wood(`WALK-IN-STILE-${i + 1}`, 'Door stile', 'SPF-2x4', height, shape, true);
  }
  const inside = [f0 + D2X4, f1 - D2X4] as const;
  const { rise, foot, run } = diagonal(brace, inside[1] - inside[0], D2X4);
  const mid = b0 + D2X4 + rise;
  for (const [i, z] of [b0, mid, b1 - D2X4].entries()) {
    const shape = wallBox(w, inside, flat, [z, z + D2X4]);
    wood(`WALK-IN-RAIL-${i + 1}`, 'Door rail', 'SPF-2x4', width - 2 * D2X4, shape, true);
  }
  const outline: Point[] = [
    [inside[0], b0 + D2X4],
    [inside[0] + foot, b0 + D2X4],
    [inside[0] + foot + run, mid],
    [inside[0] + run, mid],
  ];
  wood('WALK-IN-BRACE', 'Door brace', 'SPF-2x4', brace, wallSheet(w, flat, outline), true);

  // Trim: a strip up each edge of the door, and a drip strip on the wall above it.
  const out = [SIDING_T, OUT] as const;
  for (const [i, x] of [u0, u1 - D2X4].entries())
    add(
      `WALK-IN-TRIM-${i + 1}`,
      'Door trim',
      'doors',
      'PINE-1x4',
      cut(z1 - z0),
      wallBox(w, [x, x + D2X4], out, [z0, z1]),
      'siding',
    );
  const parts = /^WALK-IN-(LEAF|STILE|RAIL|BRACE|TRIM-\d)/;
  swings(kit, w, { id: 'door', name: 'Door', parts }, u0, 1, OUT);
  const middle = (u0 + u1) / 2;
  add(
    'WALK-IN-TRIM-TOP',
    'Door trim',
    `trim-${w.faces}`,
    'PINE-1x4',
    cut(40),
    wallBox(w, [middle - 20, middle + 20], out, [z1, z1 + D2X4]),
    'siding',
  );
}

/**
 * A brace of the given width whose ends are cut level with the rails, reaching corner to corner
 * across `width`. Solves for how far up it goes so that its long points are `length` apart.
 */
function diagonal(length: number, width: number, board: number) {
  let low = Math.asin(board / width) + 0.01;
  let high = Math.PI / 2 - 0.01;
  const at = (angle: number) => {
    const [s, c] = [Math.sin(angle), Math.cos(angle)];
    const foot = board / s;
    const run = width - foot;
    const rise = (run * s) / c;
    return { foot, run, rise, long: rise / s + (board * c) / s };
  };
  while (high - low > 1e-12) {
    const middle = (low + high) / 2;
    if (at(middle).long < length) low = middle;
    else high = middle;
  }
  return at(low);
}
