import type { Design } from '../design';
import { D2X4, DECK_PLY_T, LUMBER_T, OUT, SIDING_T } from '../constants';
import { box, rect } from '../geometry';
import type { Layout } from '../types';
import { baseFrame, deck, legBraces, legs, vinyl } from './base';
import { baysBetween, cut, startKit, wall, wallSheet, type Kit, type Wall } from './kit';
import { LID_ROOF_IN, nestBox, nestFrame, type NestBox } from './nestbox';
import { innerWindow, popDoor, ramp, roost, roostCleats, windowMeshFt, windows } from './openings';
import {
  bottomOf,
  cutBarnDoor,
  framer,
  peakedHeight,
  peakedOutline,
  peakedTrim,
  plateOf,
  SKIRT,
  THICK,
  type Body,
  type Span,
} from './peaked';
import { runEnd, runPeak, runSides } from './peakedrun';
import { apron, underMesh } from './run';
import { paneWindow, squareVent } from './square';
import { ridgeHeights, steepEaveMeshFt, steepRoof, steepRoofSize, steepUnder } from './steep';
import { longWall } from './walls';

/**
 * A 4x4 coop on tall legs under a 45° roof, which carries on over the run behind it. Hens have the
 * space below the coop too. The whole thing is 4x8, so full sheets cover it.
 */
const W = 48;
const D = 48;
const LENGTH = 96;
const LEG = 30;
const FLOOR = LEG + DECK_PLY_T;
const HEIGHT = 42;
const BODY: Body = { W, D, floor: FLOOR, height: HEIGHT, pitch: 1 };
const PLATE = plateOf(BODY);
const BOTTOM = bottomOf(BODY);
const INNER: Span = [D2X4, W - D2X4];
const STUDS = [0, 23.25, 46.5] as const;
const RAFTERS = [...STUDS, 70.5, 94.5] as const;
/** Middle of the rafter in the run, where roof plywood and fascia boards meet. */
const ROOF_JOINT = 71.25;
/** Half of an 8 ft panel down each side. */
const SLOPE = 48;

const OPENING: Span = [11, 37];
const SILL = LUMBER_T + D2X4;
const HEAD = HEIGHT - D2X4;
/** The left wall has one window in the middle, so its studs stand to each side. */
const LEFT_STUDS = [0, 11.75, 34.75, 46.5] as const;
const WINDOW_HEAD = 37;
/** Opening of the window and the vent in the peaks, above the floor. */
const PEAK: Span = [45, 57];
const BETWEEN: Span = [W / 2 - 6, W / 2 + 6];
const NESTS = { middle: D / 2, count: 2, z: FLOOR + 7.5, bottom: BOTTOM };
const ROOST_X = 13;
const RAMP = 54;
/** The run starts at the outside of the coop's corner trim. */
const RUN = D + OUT;
/** Reaches an inch up onto the floor frame. */
const UNDER_MESH = LEG - D2X4 + 1;

export function layoutLoft(design: Design): Layout {
  const kit = startKit('LOFT');
  const front = wall('front', 0, 'wall-front', () => 'FRONT-SIDING');
  const back = wall('back', D, 'wall-back', () => 'BACK-SIDING');
  const left = wall('left', 0, 'wall-left', () => 'SIDE-L-SIDING');
  const right = wall('right', W, 'wall-right', () => 'SIDE-R-SIDING');

  legs(kit, [1.5, 43], [1.5, 43], LEG);
  baseFrame(kit, W, D, [0, W - LUMBER_T]);
  legBraces(kit, W, D, LEG, 16);
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'y',
    joists: STUDS,
    top: LEG,
    sheets: [[0, W, 0, D]],
  });
  if (design.floor === 'vinyl') vinyl(kit, INNER, [D2X4, D - D2X4], FLOOR);

  leftWall(kit, left);
  windows(
    kit,
    [
      innerWindow({
        wall: left,
        label: 'L',
        bay: baysBetween(LEFT_STUDS)[1]!,
        head: WINDOW_HEAD,
      }),
    ],
    design.windows,
    FLOOR,
  );
  const side = { name: 'Side', length: D, height: HEIGHT, floor: FLOOR, studs: STUDS };
  longWall(kit, right, { ...side, tag: 'RIGHT', skip: [1] });
  const nests: NestBox = { ...NESTS, roof: design.roof };
  const nest = nestFrame(kit, right, FLOOR, HEIGHT, nests);
  framer(kit, right)(
    'RIGHT-CRIPPLE',
    'Side cripple',
    [STUDS[1], STUDS[1] + LUMBER_T],
    [nest.header, PLATE - LUMBER_T],
  );
  right.holes.push(rect(...nest.opening, nests.z, nest.top));
  nestBox(kit, right, nests);

  const studs = [INNER[0], OPENING[0] - LUMBER_T, OPENING[1], INNER[1] - LUMBER_T];
  endFrame(kit, front, 'Front', studs, true);
  framer(kit, front)(
    'DOOR-CURB',
    'Door curb',
    OPENING,
    [FLOOR + LUMBER_T, FLOOR + SILL],
    [-LUMBER_T, 0],
  );
  cutBarnDoor(kit, front, {
    opening: OPENING,
    z: [FLOOR + SILL, FLOOR + HEAD],
    from: 'FRONT-SIDING',
    skirt: BOTTOM + SKIRT,
  });
  const up: Span = [FLOOR + PEAK[0], FLOOR + PEAK[1]];
  paneWindow(kit, front, BETWEEN, up);
  const backStuds = [INNER[0], (W - LUMBER_T) / 2, INNER[1] - LUMBER_T] as const;
  endFrame(kit, back, 'Back', backStuds, false);
  const popBay = baysBetween(backStuds)[1]!;
  popDoor(kit, back, popBay, FLOOR);
  ramp(kit, back, popBay, FLOOR, RAMP);
  squareVent(kit, back, BETWEEN, up, D2X4);

  for (const [w, tag] of [
    [left, 'SIDE-L'],
    [right, 'SIDE-R'],
  ] as const)
    siding(kit, w, `${tag}-SIDING`, 'Side siding', rect(0, D, BOTTOM, PLATE), PLATE - BOTTOM);
  const peaked = [peakedOutline(BODY, [0, W]), peakedHeight(BODY, [0, W])] as const;
  const note = 'comes to a point, 49-11/16 in at both edges, notched for the ridge board';
  siding(kit, front, 'FRONT-SIDING', 'End siding', ...peaked, note);
  siding(kit, back, 'BACK-SIDING', 'End siding', ...peaked, note);
  peakedTrim(kit, { front, back, left, right }, BODY, NESTS);

  const roostLength = D - 2 * D2X4;
  const bar = box(ROOST_X, ROOST_X + D2X4, D2X4, D - D2X4, FLOOR + 24, FLOOR + 25.5);
  roost(kit, 'ROOST', bar, roostLength);
  const cleats = [
    [front, [D2X4, ROOST_X + D2X4]],
    [back, [D2X4, (W + LUMBER_T) / 2]],
  ] as const;
  roostCleats(kit, cleats, FLOOR + 24);

  steepRoof(kit, {
    roof: design.roof,
    W,
    D: LENGTH,
    plate: PLATE,
    pitch: 1,
    length: SLOPE,
    rafters: RAFTERS,
    // The end walls and the end of the run tie the others.
    tied: [STUDS[1], RAFTERS[3]],
    joints: [ROOF_JOINT],
  });

  // The run, and mesh around the three open sides of the space under the coop.
  const end = wall('back', LENGTH, 'run-back');
  runSides(kit, { W, plates: [PLATE, PLATE], y: [RUN, LENGTH], panels: 1, apronFrom: 0 });
  runEnd(kit, end, BODY);
  apron(kit, front, 'FRONT', [0, W]);
  apron(kit, end, 'BACK', [0, W]);
  underMesh(kit, front, 'UNDER-MESH-F', [0, W], [0, UNDER_MESH]);
  underMesh(kit, left, 'UNDER-MESH-L', [0, RUN], [0, UNDER_MESH]);
  underMesh(kit, right, 'UNDER-MESH-R', [0, RUN], [0, UNDER_MESH]);

  const footprint = (W * LENGTH) / 144;
  const mesh =
    2 * (PLATE - LUMBER_T) + runPeak(BODY) + ((W + 2 * RUN) * UNDER_MESH) / 48 + W + LENGTH;
  return {
    design,
    parts: kit.parts,
    moves: kit.moves,
    facts: {
      model: design.model,
      coopFloorSqFt: (W * D) / 144,
      footprintSqFt: footprint,
      runSqFt: footprint,
      ...steepRoofSize(LENGTH, SLOPE),
      roofRise: 12,
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 75,
      roostInches: roostLength,
      nestBoxes: NESTS.count,
      anchors: 6,
      // One foot for the chicken door and half of one for the vent.
      hardwareClothFt: steepEaveMeshFt(LENGTH) + windowMeshFt(design.windows) + 1.5 + mesh / 12,
      runInside: [D2X4, W - D2X4, RUN, LENGTH - D2X4],
    },
  };
}

/** Its doubled header takes the place of a top plate, because one rafter sits over the window. */
function leftWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  wood('LEFT-PLATE-BOTTOM', 'Side plate', [0, D], [FLOOR, FLOOR + LUMBER_T]);
  LEFT_STUDS.forEach((u, i) =>
    wood(
      `LEFT-STUD-${i + 1}`,
      'Window wall stud',
      [u, u + LUMBER_T],
      [FLOOR + LUMBER_T, FLOOR + HEAD],
    ),
  );
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`LEFT-HEADER-${i + 1}`, 'Side header', [0, D], [FLOOR + HEAD, PLATE], [v, v + LUMBER_T]);
}

/** A peaked wall with a square opening in its peak, under a short post that holds up the ridge. */
function endFrame(
  kit: Kit,
  w: Wall,
  name: 'Front' | 'Back',
  studs: readonly number[],
  header: boolean,
) {
  const wood = framer(kit, w);
  const tag = name.toUpperCase();
  wood(`${tag}-PLATE-BOTTOM`, `${name} plate`, INNER, [FLOOR, FLOOR + LUMBER_T]);
  const top = header ? FLOOR + HEAD : PLATE - LUMBER_T;
  studs.forEach((u, i) =>
    wood(`${tag}-STUD-${i + 1}`, `${name} stud`, [u, u + LUMBER_T], [FLOOR + LUMBER_T, top]),
  );
  if (header)
    for (const [i, v] of [-LUMBER_T, -D2X4].entries())
      wood(`DOOR-HEADER-${i + 1}`, 'Door header', INNER, [top, PLATE], [v, v + LUMBER_T]);
  else wood(`${tag}-PLATE-TOP`, `${name} plate`, INNER, [top, PLATE]);

  const under = steepUnder(W, PLATE, 1);
  const [u0, u1] = BETWEEN;
  for (const [i, [a, b]] of [
    [u0 - LUMBER_T, u0],
    [u1, u1 + LUMBER_T],
  ].entries()) {
    const shape = wallSheet(w, THICK, [
      [a!, PLATE],
      [b!, PLATE],
      [b!, under(b!)],
      [a!, under(a!)],
    ]);
    const long = Math.max(under(a!), under(b!)) - PLATE;
    const note = { note: '45° top' };
    const id = `${tag}-PEAK-STUD-${i + 1}`;
    kit.add(id, 'Peak stud', w.assembly, 'SPF-2x4', cut(long), shape, 'frame', note);
  }
  const [sill, head] = [FLOOR + PEAK[0], FLOOR + PEAK[1]];
  wood(`${tag}-PEAK-SILL`, 'Peak crosspiece', BETWEEN, [sill - LUMBER_T, sill]);
  wood(`${tag}-PEAK-HEAD`, 'Peak crosspiece', BETWEEN, [head, head + LUMBER_T]);
  const post: Span = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  const ridge = ridgeHeights(W, PLATE, D2X4, 1)[0];
  wood(`${tag}-POST`, 'Ridge post', post, [head + LUMBER_T, ridge]);
}

function siding(
  kit: Kit,
  w: Wall,
  tag: string,
  name: string,
  outline: readonly (readonly [number, number])[],
  height: number,
  note = '',
) {
  const shape = wallSheet(w, [0, SIDING_T], outline, w.holes);
  kit.add(tag, name, w.assembly, 'T111-19/32', cut(height), shape, 'siding', note ? { note } : {});
}
