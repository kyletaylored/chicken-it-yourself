import type { Design } from '../design';
import { D2X4, D2X6, DECK_PLY_T, LUMBER_T, OUT, SIDING_T } from '../constants';
import { box, rect } from '../geometry';
import type { CoopFacts, Layout, Point } from '../types';
import { deck, paver, vinyl } from './base';
import { baysBetween, center, cut, startKit, wall, wallBox, wallSheet } from './kit';
import type { Kit, Wall } from './kit';
import { DOOR, nestBank, nestNotch, popDoor, roost, windowMeshFt, windows } from './openings';
import type { WindowSlot } from './openings';
import { eaveMeshFt, roof, roofSize } from './roof';
import { addOnInside, addOnRun, addOnRunMeshFt, addOnRunSqFt, underMesh, runStart } from './run';
import { cornerTrim, endBayCenter, longSiding, longWall, slopedWall, wallShell } from './walls';

/** The 8x8 walk-in coop, on skids. */
const [W, D] = [96, 96] as const;
const HI = 94.5;
const DECK_TOP = 2 * D2X4;
const FLOOR = DECK_TOP + DECK_PLY_T;
const TOP = FLOOR + HI;
const LAP = 1.5;

const STUDS_X = [0, 23.25, 47.25, 71.25, 94.5] as const;
const STUDS_Y = [3.5, 23.25, 47.25, 71.25, 91] as const;
const BAYS_X = baysBetween(STUDS_X);
const BAYS_Y = baysBetween(STUDS_Y);
const WINDOW_HEAD = { front: 72, side: 66 };
/** B2, B3, B1, B4: PRD section 7.4. */
const NEST_BAYS = [1, 2, 0, 3] as const;
const ROOSTS_X = [12, 28] as const;

export function layoutHomestead(design: Design): Layout {
  const kit = startKit('HOM');
  const { add } = kit;
  const walls = wallShell(design.roofShape, { D, floor: FLOOR, high: HI, lap: LAP });
  const { slope, frame, siding, bottom, ridge } = walls;
  const half = (u: number) => (u < 48 ? 1 : 2);
  const front = wall('front', 0, 'wall-front', (u) => `FRONT-SIDING-${half(u)}`);
  const back = wall('back', D, 'wall-back', (u) => `BACK-SIDING-${half(u)}`);
  const left = wall('left', 0, 'wall-left', (u) => `SIDE-L-SIDING-${half(u)}`);
  const right = wall('right', W, 'wall-right', (u) => `SIDE-R-SIDING-${half(u)}`);

  for (const [i, y] of [0, 46.25, D - D2X4].entries()) {
    const shape = box(0, W, y, y + D2X4, 0, D2X4);
    add(`SKID-${i + 1}`, 'Skid', 'base', 'PT-4x4', cut(W), shape, 'frame');
    for (const [k, x] of [6, 48, 90].entries())
      paver(kit, `${'FMB'[i]}${k + 1}`, x, y + D2X4 / 2, 'base');
  }
  deck(kit, {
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
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, W - D2X4], [D2X4, D - D2X4], FLOOR);

  longWall(kit, front, { length: W, height: frame.front, floor: FLOOR, studs: STUDS_X, skip: 3 });
  longWall(kit, back, { length: W, height: frame.back, floor: FLOOR, studs: STUDS_X });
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

  walkInDoor(kit, front, frame.front);
  const side = (w: Wall, bay: number): WindowSlot => ({
    wall: w,
    label: `${w === left ? 'L' : 'R'}${bay + 1}`,
    bay: BAYS_Y[bay]!,
    at: center(BAYS_Y[bay]!),
    head: WINDOW_HEAD.side,
  });
  const slots: WindowSlot[] = [
    side(left, 1),
    side(right, 1),
    side(left, 2),
    side(right, 2),
    ...[0, 1].map((b) => ({
      wall: front,
      label: `F${b + 1}`,
      bay: BAYS_X[b]!,
      at: b ? center(BAYS_X[b]!) : endBayCenter(W, 'near'),
      head: WINDOW_HEAD.front,
    })),
  ];
  windows(kit, slots, design.windows, FLOOR);
  popDoor(kit, right, BAYS_Y[3]!, FLOOR);
  const nests = NEST_BAYS.slice(0, design.nestBanks);
  for (const b of nests) nestBank(kit, back, `B${b + 1}`, BAYS_X[b]!, FLOOR);

  longSiding(kit, front, 'Front siding', 'FRONT-SIDING', 2, bottom.front, siding.front);
  longSiding(kit, back, 'Back siding', 'BACK-SIDING', 2, bottom.back, siding.back);
  for (const w of [left, right])
    for (const i of [0, 1]) {
      const [y0, y1] = [i * 48, (i + 1) * 48];
      const height = (y: number) => slope(y) - FLOOR + LAP;
      const [high, low] = [height(y0), height(y1)].sort((a, b) => b - a) as [number, number];
      const outline: Point[] = [
        [y0, bottom.sides],
        [y1, bottom.sides],
        [y1, bottom.sides + height(y1)],
        [y0, bottom.sides + height(y0)],
      ];
      const name = ridge === undefined ? `Side ${i ? 'back' : 'front'} siding` : 'Side siding';
      const holes = w.holes.filter((h) => h.every(([u]) => u >= y0 && u <= y1));
      add(
        w.sheetAt(y0),
        name,
        w.assembly,
        'T111-19/32',
        cut(high),
        wallSheet(w, [0, SIDING_T], outline, holes),
        'siding',
        { note: `tapers to ${low}` },
      );
    }
  const notch = nestNotch(FLOOR);
  cornerTrim(kit, {
    W,
    D,
    shell: walls,
    notch: {
      ...(nests.includes(0) ? { L: notch } : {}),
      ...(nests.includes(3) ? { R: notch } : {}),
    },
  });

  const roostLength = D - 7;
  for (const [i, x] of ROOSTS_X.entries())
    roost(
      kit,
      `ROOST-${i + 1}`,
      box(x, x + D2X4, D2X4, D - D2X4, FLOOR + 36, FLOOR + 37.5),
      roostLength,
    );
  roof(kit, { ...design, W, D, top: TOP, rafters: STUDS_X });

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
      underMesh(kit, under, 'UNDER-MESH-R', [0, D], [0, bottom.sides]);
      meshFt += 1;
    }
  }

  return {
    design,
    parts: kit.parts,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt: coopSqFt + runSqFt,
      runSqFt,
      ...roofSize(W, D),
      sidingSqFt: ridge === undefined ? 216 : 232,
      roostInches: 2 * roostLength,
      hardwareClothFt: meshFt,
      ...(runInside ? { runInside } : {}),
    },
  };
}

const JACK = 74.5;
const OPENING = [50.25, 86.5] as const;
const LEAF_FRAME = { width: 35.75, brace: 43.5 };

/** The door fills bays F3 and F4. Its skin is cut out of the right-hand siding sheet. */
function walkInDoor({ add, id }: Kit, w: Wall, wallHeight: number) {
  const wood = (
    tag: string,
    name: string,
    material: 'SPF-2x4' | 'SPF-2x6',
    length: number,
    shape: ReturnType<typeof wallBox>,
    door = false,
  ) => add(tag, name, door ? 'doors' : w.assembly, material, cut(length), shape, 'frame');
  const thick = [-D2X4, 0] as const;
  // Under a gable's lower eaves the header goes right up against the top plate.
  const room = wallHeight - 2 * LUMBER_T - D2X6;
  const jack = room - JACK < LUMBER_T ? room : JACK;
  const base = FLOOR + LUMBER_T;
  const [x0, x1] = [48.75, 94.5];

  for (const [i, x] of [x0, OPENING[1], x1 - LUMBER_T].entries()) {
    const shape = wallBox(w, [x, x + LUMBER_T], thick, [base, base + jack]);
    wood(`WALK-IN-JACK-${i + 1}`, 'Door jack and filler', 'SPF-2x4', jack, shape);
  }
  const head = base + jack;
  // Two 2x6s, flush with the inside and outside of the studs.
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(
      `WALK-IN-HEADER-${i + 1}`,
      'Door header',
      'SPF-2x6',
      x1 - x0,
      wallBox(w, [x0, x1], [v, v + LUMBER_T], [head, head + D2X6]),
    );
  const above = FLOOR + wallHeight - LUMBER_T;
  if (jack < room)
    wood(
      'WALK-IN-CRIPPLE',
      'Door cripple',
      'SPF-2x4',
      room - jack,
      wallBox(w, [71.25, 71.25 + LUMBER_T], thick, [head + D2X6, above]),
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
  const middle = (u0 + u1) / 2;
  add(
    'WALK-IN-TRIM-TOP',
    'Door trim',
    'trim-front',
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
