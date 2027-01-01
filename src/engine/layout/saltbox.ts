import type { Design } from '../design';
import { D2X4, D2X6, DECK_PLY_T, FULL_LAP, LUMBER_T, OUT, SIDING_T, TRIM_T } from '../constants';
import { box, rect } from '../geometry';
import type { Layout, Point } from '../types';
import { baseFrame, deck, legBraces, legs, vinyl } from './base';
import { cut, startKit, turned, wall, wallBox, wallSheet, type Kit, type Wall } from './kit';
import { LID_ROOF_IN, nestBox, nestFrame, nestOpening, type NestBox } from './nestbox';
import {
  doubleDoors,
  endWindow,
  popDoor,
  ramp,
  roost,
  roostCleats,
  windowMeshFt,
  windows,
  type WindowSlot,
} from './openings';
import { framer, type Span } from './peaked';
import {
  addOnInside,
  addOnRun,
  addOnRunMeshFt,
  addOnRunSqFt,
  runAnchors,
  runStart,
  underMesh,
} from './run';
import { RAFTER_V, ridgeHeights, STEEP, steepEaveMeshFt, steepRoof, steepRoofSize } from './steep';
import { longSiding, longWall } from './walls';

/**
 * A raised 4x8 coop with a saltbox roof: its ridge runs side to side, closer to the front, so the
 * back slope is longer and ends lower. Both slopes are 9:12.
 */
const W = 96;
const D = 48;
/** Long enough that the low back wall clears an attached run. */
const LEG = 35.25;
const FLOOR = LEG + DECK_PLY_T;
const BOTTOM = FLOOR - FULL_LAP;
/** The ridge, from the front of the framing. */
const RIDGE = 17;
/** Framed heights. The difference is what the back slope falls past the front one. */
const FRONT = 51;
const BACK = FRONT - STEEP.rise * (D - 2 * RIDGE);
/** Roofing down the front and back slopes. */
const SLOPES = [30, 49.5] as const;
/** Spread over both slopes, for the roof's size. */
const SLOPE = (SLOPES[0] + SLOPES[1]) / 2;
const ROOF_JOINT = 72;
const STUDS = [0, 23.25, 47.25, 71.25, 94.5] as const;
const INNER: Span = [D2X4, D - D2X4];
/** The end walls' corner studs stand against the front and back walls. */
const CORNERS = [INNER[0], INNER[1] - LUMBER_T] as const;
/** Between the window and the chicken door on the right. */
const RIGHT_STUD = 28.25;
/** Underside of the right wall's header, above the floor. */
const RIGHT_HEAD = BACK - D2X4;
/** Trim of the front windows ends level with the strip above the doors, clear of the rafters. */
const WINDOW_HEAD = { front: 46.625, back: 33, right: 33 };
const NESTS = { middle: D / 2, count: 2, z: FLOOR + 7.5, bottom: BOTTOM };
const ROOST: Span = [29.75, 33.25];
const CLEAT: Span = [RIGHT_STUD, INNER[1]];
const RAMP = 66;
const UNDER_MESH = LEG - D2X4 + 1;
const FACE = [SIDING_T, OUT] as const;

/** Top of the rafters, from the front of the framing. */
const roofAt = (y: number) =>
  FLOOR + FRONT + STEEP.rise * (RIDGE - LUMBER_T - Math.abs(y - RIDGE)) + RAFTER_V;

export function layoutSaltbox(design: Design): Layout {
  const kit = startKit('SALT');
  const sheet = (tag: string) => (u: number) => `${tag}-SIDING-${u < 48 ? 1 : 2}`;
  const front = wall('front', 0, 'wall-front', sheet('FRONT'));
  const back = wall('back', D, 'wall-back', sheet('BACK'));
  const left = wall('left', 0, 'wall-left', () => 'SIDE-L-SIDING');
  const right = wall('right', W, 'wall-right', () => 'SIDE-R-SIDING');

  legs(kit, [1.5, 48.75, 91], [1.5, 43], LEG);
  baseFrame(kit, W, D, [0, 47.25, 94.5]);
  legBraces(kit, W, D, LEG);
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'x',
    joists: STUDS,
    top: LEG,
    sheets: [[0, W, 0, D]],
  });
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, W - D2X4], INNER, FLOOR);

  longWall(kit, front, { length: W, height: FRONT, floor: FLOOR, studs: STUDS, skip: [2] });
  longWall(kit, back, { length: W, height: BACK, floor: FLOOR, studs: STUDS });
  const nests: NestBox = { ...NESTS, roof: design.roof };
  leftWall(kit, left, nests);
  rightWall(kit, right);

  doubleDoors(kit, front, { floor: FLOOR, head: FRONT - LUMBER_T - D2X4, drip: 2, barn: true });
  const bay = (i: number) => ({ from: STUDS[i]! + LUMBER_T, to: STUDS[i + 1]! });
  const frontSlot = { wall: front, head: WINDOW_HEAD.front };
  const backSlot = { wall: back, head: WINDOW_HEAD.back };
  const beside = { from: CORNERS[0] + LUMBER_T, to: RIGHT_STUD };
  const slots: WindowSlot[] = [
    endWindow({ ...frontSlot, label: 'F1', bay: bay(0) }, 'near', W),
    endWindow({ ...frontSlot, label: 'F4', bay: bay(3) }, 'far', W),
    {
      wall: right,
      label: 'R',
      bay: beside,
      at: (beside.from + beside.to) / 2,
      head: WINDOW_HEAD.right,
      room: [-Infinity, Infinity],
    },
    endWindow({ ...backSlot, label: 'B1', bay: bay(0) }, 'near', W),
    endWindow({ ...backSlot, label: 'B4', bay: bay(3) }, 'far', W),
  ];
  windows(kit, slots, design.windows, FLOOR);
  for (const { label, at } of slots.slice(0, Math.min(2, design.windows.count)))
    flowerBox(kit, front, label, at);
  const popBay = { from: RIGHT_STUD + LUMBER_T, to: CORNERS[1] };
  popDoor(kit, right, popBay, FLOOR);
  ramp(kit, right, popBay, FLOOR, RAMP);

  const sheets = W / 48;
  longSiding(kit, front, 'Front siding', 'FRONT-SIDING', sheets, BOTTOM, FRONT + FULL_LAP);
  longSiding(kit, back, 'Back siding', 'BACK-SIDING', sheets, BOTTOM, BACK + FULL_LAP);
  endSiding(kit, left, 'SIDE-L-SIDING');
  endSiding(kit, right, 'SIDE-R-SIDING');
  trim(kit, { front, back, left, right });

  const roostLength = W - 2 * D2X4;
  const bar = box(D2X4, W - D2X4, ...ROOST, FLOOR + 24, FLOOR + 25.5);
  roost(kit, 'ROOST', bar, roostLength);
  roostCleats(
    kit,
    [
      [left, CLEAT],
      [right, CLEAT],
    ],
    FLOOR + 24,
  );

  // Drawn with its ridge front to back, then turned so the left slope faces front.
  steepRoof(turned(kit, W), {
    roof: design.roof,
    W: D,
    D: W,
    plate: FLOOR + FRONT,
    ridgeAt: RIDGE,
    length: SLOPES,
    ridge: 'SPF-2x6',
    rafters: STUDS,
    // The ridge is a beam on two posts, so nothing has to tie the walls together.
    tied: [],
    joints: [ROOF_JOINT],
  });

  const coopSqFt = (W * D) / 144;
  const { run } = design;
  let meshFt = steepEaveMeshFt(W) + windowMeshFt(design.windows) + 1;
  let runSqFt = 0;
  let runInside;
  if (run.kind !== 'none') {
    const attached = run.kind === 'attached';
    const x = runStart(run.kind, W);
    const shared = attached ? D : 0;
    // The panel in front of the coop butts against the front of its corner trim.
    const y = attached ? -OUT - 48 : D - 96;
    addOnRun(kit, { length: run.length, x, y, shared });
    runInside = addOnInside(run.length, x, y);
    meshFt += addOnRunMeshFt(run, shared);
    if (attached) {
      runSqFt = addOnRunSqFt(run);
      // Closes the space under the coop where it faces the run.
      underMesh(kit, wall('right', W, 'base'), 'UNDER-MESH-R', [0, D], [0, UNDER_MESH]);
      meshFt += UNDER_MESH / 12;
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
      ...steepRoofSize(W, SLOPE),
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 115,
      roostInches: roostLength,
      nestBoxes: NESTS.count,
      anchors: 4 + runAnchors(run),
      hardwareClothFt: meshFt,
      ...(runInside ? { runInside } : {}),
    },
  };
}

/** Plates, corner studs and the post that holds up one end of the ridge. */
function endWall(kit: Kit, w: Wall, tag: string) {
  const wood = framer(kit, w);
  wood(`${tag}-PLATE-BOTTOM`, 'End plate', INNER, [FLOOR, FLOOR + LUMBER_T]);
  const post: Span = [RIDGE - LUMBER_T / 2, RIDGE + LUMBER_T / 2];
  const ridge = ridgeHeights(2 * RIDGE, FLOOR + FRONT, D2X6)[0];
  wood(`${tag}-POST`, 'Ridge post', post, [FLOOR + BACK, ridge]);
  return wood;
}

function leftWall(kit: Kit, w: Wall, nests: NestBox) {
  const wood = endWall(kit, w, 'LEFT');
  const top = FLOOR + BACK - LUMBER_T;
  wood('LEFT-PLATE-TOP', 'End plate', INNER, [top, FLOOR + BACK]);
  CORNERS.forEach((u, i) =>
    wood(`LEFT-STUD-${i + 1}`, 'End stud', [u, u + LUMBER_T], [FLOOR + LUMBER_T, top]),
  );
  const nest = nestFrame(kit, w, FLOOR, BACK, nests);
  w.holes.push(rect(...nest.opening, nests.z, nest.top));
  nestBox(kit, w, nests);
  // Carries the ridge post down to the header over the nests.
  const u: Span = [RIDGE - LUMBER_T / 2, RIDGE + LUMBER_T / 2];
  wood('LEFT-CRIPPLE', 'End cripple', u, [nest.header, top]);
}

/** A doubled header carries the ridge post over the window, in place of a top plate. */
function rightWall(kit: Kit, w: Wall) {
  const wood = endWall(kit, w, 'RIGHT');
  const top = FLOOR + RIGHT_HEAD;
  [CORNERS[0], RIGHT_STUD, CORNERS[1]].forEach((u, i) =>
    wood(
      `RIGHT-STUD-${i + 1}`,
      'End stud, under the header',
      [u, u + LUMBER_T],
      [FLOOR + LUMBER_T, top],
    ),
  );
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`RIGHT-HEADER-${i + 1}`, 'End header', INNER, [top, FLOOR + BACK], [v, v + LUMBER_T]);
}

/** One sheet, cut to the two slopes and notched for the ridge board. */
function endSiding(kit: Kit, w: Wall, tag: string) {
  const [r0, r1] = [RIDGE - LUMBER_T / 2, RIDGE + LUMBER_T / 2];
  const notch = roofAt(r0) - D2X6;
  const outline: Point[] = [
    [0, BOTTOM],
    [D, BOTTOM],
    [D, roofAt(D)],
    [r1, roofAt(r1)],
    [r1, notch],
    [r0, notch],
    [r0, roofAt(r0)],
    [0, roofAt(0)],
  ];
  const shape = wallSheet(w, [0, SIDING_T], outline, w.holes);
  kit.add(tag, 'End siding', w.assembly, 'T111-19/32', cut(roofAt(r0) - BOTTOM), shape, 'siding', {
    note: '58-1/2 in at the front edge and 48 in at the back, notched for the ridge board',
  });
}

/** Corner boards, with skirt boards between them around the bottom. */
function trim(kit: Kit, walls: Record<'front' | 'back' | 'left' | 'right', Wall>) {
  const board = (tag: string, name: string, w: Wall, u: Span, tall: number) =>
    kit.add(
      tag,
      name,
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(Math.max(u[1] - u[0], tall)),
      wallBox(w, u, FACE, [BOTTOM, BOTTOM + tall]),
      'siding',
    );
  const { front, back, left, right } = walls;
  // Those under the eaves stop below the rafters. The ones on the ends go up to the roof.
  for (const [tag, w, height] of [
    ['F', front, FRONT],
    ['B', back, BACK],
  ] as const) {
    const tall = height + FULL_LAP - 2.125;
    board(`TRIM-${tag}L`, 'Corner trim', w, [-OUT, D2X4 - OUT], tall);
    board(`TRIM-${tag}R`, 'Corner trim', w, [W + OUT - D2X4, W + OUT], tall);
    board(`SKIRT-${tag}`, 'Skirt board', w, [D2X4 - OUT, W + OUT - D2X4], D2X4);
  }
  const edge = D2X4 - SIDING_T;
  for (const [tag, w] of [
    ['L', left],
    ['R', right],
  ] as const) {
    board(`TRIM-${tag}F`, 'Corner trim', w, [-SIDING_T, edge], FRONT + FULL_LAP + 2.25);
    board(`TRIM-${tag}B`, 'Corner trim', w, [D - edge, D + SIDING_T], BACK + FULL_LAP + 2.25);
  }
  const half = nestOpening(NESTS.count) / 2 + SIDING_T;
  board('SKIRT-L1', 'Skirt board', left, [edge, NESTS.middle - half], D2X4);
  board('SKIRT-L2', 'Skirt board', left, [NESTS.middle + half, D - edge], D2X4);
  board('SKIRT-R', 'Skirt board', right, [edge, D - edge], D2X4);
}

/** Five pieces of 1x4 under a front window, open at the top. */
function flowerBox(kit: Kit, w: Wall, label: string, at: number) {
  const [u0, u1] = [at - 10, at + 10];
  const top = FLOOR + 21;
  const z: Span = [top - D2X4, top];
  const inside: Span = [OUT, OUT + D2X4];
  const board = (id: string, length: number, u: Span, v: Span, up = z) =>
    kit.add(
      `FLOWERS-${label}-${id}`,
      'Flower box board',
      'trim-front',
      'PINE-1x4',
      cut(length),
      wallBox(w, u, v, up),
      'siding',
    );
  board('BACK', u1 - u0, [u0, u1], FACE);
  board('FRONT', u1 - u0, [u0, u1], [inside[1], inside[1] + TRIM_T]);
  board('END-1', D2X4, [u0, u0 + TRIM_T], inside);
  board('END-2', D2X4, [u1 - TRIM_T, u1], inside);
  const between: Span = [u0 + TRIM_T, u1 - TRIM_T];
  board('BOTTOM', between[1] - between[0], between, inside, [z[0], z[0] + TRIM_T]);
}
