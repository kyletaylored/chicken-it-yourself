import type { Design } from '../design';
import { D2X4, DECK_PLY_T, FULL_LAP, KERF, LUMBER_T, OUT, SIDING_T } from '../constants';
import { box, rect } from '../geometry';
import type { Layout, Point, Source } from '../types';
import { deck, paver, vinyl } from './base';
import { baysBetween, center, cut, startKit, wall, wallBox, wallSheet } from './kit';
import type { Kit, Wall } from './kit';
import { LEAN, leanEaveMeshFt, leanRoof, leanRoofSize, leanUnder } from './lean';
import { LID_ROOF_IN, nestBox, nestFrame, nestOpening, type NestBox } from './nestbox';
import {
  bandWindow,
  BAND_OPENING,
  innerWindow,
  popDoor,
  ramp,
  roost,
  roostCleats,
  windowMeshFt,
  windows,
} from './openings';
import { framer, popTrim, THICK, type Span } from './peaked';
import { walkInDoor } from './walkin';
import { longSiding, longWall } from './walls';

/**
 * A walk-in coop on skids with one roof slope, falling from the tall right wall to the left one. It
 * is 6 ft wide, so whole 8 ft panels cover it. The door is at the tall end of the front, and one
 * long window sits high on the right, over the nest box.
 */
const [W, D] = [72, 96] as const;
const DECK_TOP = 2 * D2X4;
const FLOOR = DECK_TOP + DECK_PLY_T;
const BOTTOM = FLOOR - FULL_LAP;
const HEAD = 72;
/** Rafters' underside at the left face, above the floor: just clears the door's header. */
const EAVE = 65.25;
const under = leanUnder(FLOOR + EAVE);
/** Framed heights. The low wall's plate is level with the far edge of the rafters' notch. */
const HIGH = EAVE + W * LEAN.rise;
const LOW = EAVE + D2X4 * LEAN.rise;
/** Tops of the siding and corner boards on the low side, clear of the rafters outside the wall. */
const LOW_SIDING = EAVE - 0.25;
const LOW_BOARD = EAVE - 0.5;
const PLATE_V = LUMBER_T / LEAN.cos;

const STUDS = [0, 23.25, 47.25, 71.25, 94.5] as const;
const BAYS = baysBetween(STUDS);
const INNER: Span = [D2X4, W - D2X4];
/** The last jack stands against the corner stud. */
const OPENING: Span = [37, 65.5];
/** Where a narrow and a full sheet of siding meet on the ends, over a stud. */
const SEAM = 24;
const BACK_STUDS = [INNER[0], 23.25, 47.25, INNER[1] - LUMBER_T] as const;
const WINDOW_HEAD = { side: 60, back: 66 } as const;
const NESTS = { middle: D / 2, count: 3, z: FLOOR + 7.5, bottom: BOTTOM };
const RAMP = 30;
const ROOSTS = [62.75, 78.75] as const;

export function layoutModern(design: Design): Layout {
  const kit = startKit('MOD');
  const end = (tag: string) => (u: number) => `${tag}-SIDING-${u < SEAM ? 1 : 2}`;
  const front = wall('front', 0, 'wall-front', end('FRONT'));
  const back = wall('back', D, 'wall-back', end('BACK'));
  const left = wall('left', 0, 'wall-left', (u) => `LEFT-SIDING-${u < 48 ? 1 : 2}`);
  const right = wall('right', W, 'wall-right');

  for (const [i, x] of [0, (W - D2X4) / 2, W - D2X4].entries()) {
    const shape = box(x, x + D2X4, 0, D, 0, D2X4);
    kit.add(`SKID-${i + 1}`, 'Skid', 'base', 'PT-4x4', cut(D), shape, 'frame');
    for (const [k, y] of [6, D / 2, D - 6].entries())
      paver(kit, `${'LMR'[i]}${k + 1}`, x + D2X4 / 2, y, 'base');
  }
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'y',
    joists: STUDS,
    top: DECK_TOP,
    sheets: [
      [0, 48, 0, D],
      [48, W, 0, D],
    ],
  });
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, W - D2X4], [D2X4, D - D2X4], FLOOR);

  const side = { length: D, floor: FLOOR, studs: STUDS };
  longWall(kit, left, { ...side, name: 'Low wall', tag: 'LEFT', height: LOW });
  // The pair of studs beside the nests takes the place of three others.
  const tall = { ...side, name: 'High wall', tag: 'RIGHT', height: HIGH };
  longWall(kit, right, { ...tall, skip: [1, 2, 3] });
  const nests: NestBox = { ...NESTS, roof: design.roof };
  const nest = nestFrame(kit, right, FLOOR, HIGH, nests);
  for (const [a, b] of acrossSeam(nest.opening)) right.holes.push(rect(a, b, nests.z, nest.top));
  nestBox(kit, right, nests);
  longWindow(kit, right, nest.header);

  frontWall(kit, front);
  backWall(kit, back);
  windows(
    kit,
    [
      innerWindow({ wall: left, label: 'L', bay: BAYS[1]!, head: WINDOW_HEAD.side }),
      innerWindow({
        wall: back,
        label: 'B',
        bay: baysBetween(BACK_STUDS)[1]!,
        head: WINDOW_HEAD.back,
      }),
    ],
    design.windows,
    FLOOR,
  );
  const popBay = BAYS[3]!;
  popDoor(kit, left, popBay, FLOOR);
  popTrim(kit, left, center(popBay), FLOOR);
  ramp(kit, left, popBay, FLOOR, RAMP);
  walkInDoor(kit, front, { opening: OPENING, floor: FLOOR, head: HEAD, skirt: BOTTOM, x: false });

  const lap = FLOOR - BOTTOM;
  longSiding(kit, left, 'Low side siding', 'LEFT-SIDING', 2, BOTTOM, LOW_SIDING + lap);
  longSiding(kit, right, 'High side siding', 'RIGHT-SIDING', 2, BOTTOM, HIGH + lap);
  endSiding(kit, front);
  endSiding(kit, back);
  cornerBoards(kit, { front, back, left, right });

  const roostLength = W - 2 * D2X4;
  for (const [i, y] of ROOSTS.entries()) {
    const bar = box(D2X4, W - D2X4, y, y + D2X4, FLOOR + 30, FLOOR + 31.5);
    roost(kit, `ROOST-${i + 1}`, bar, roostLength);
  }
  // Both roosts share a cleat at each end, across the studs in the middle and beside them.
  const cleat = [(D - LUMBER_T) / 2, ROOSTS[1] + D2X4] as const;
  roostCleats(
    kit,
    [
      [left, cleat],
      [right, cleat],
    ],
    FLOOR + 30,
  );
  leanRoof(kit, {
    roof: design.roof,
    W,
    D,
    low: FLOOR + EAVE,
    rafters: STUDS,
    rows: [72, 48],
    joint: 48,
  });

  const coopSqFt = (W * D) / 144;
  return {
    design,
    parts: kit.parts,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt: coopSqFt,
      runSqFt: 0,
      ...leanRoofSize(D),
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 190,
      roostInches: 2 * roostLength,
      nestBoxes: NESTS.count,
      anchors: 4,
      hardwareClothFt: leanEaveMeshFt(D) + windowMeshFt(design.windows) + 1,
    },
  };
}

/** An opening on both sheets of siding, as one hole in each. */
const acrossSeam = ([a, b]: Span) => [[a, 48] as const, [48, b] as const];

/** The long window under the top plate. Its header stands on jacks on top of the nest header. */
function longWindow(kit: Kit, w: Wall, from: number) {
  const wood = framer(kit, w);
  const half = nestOpening(NESTS.count) / 2;
  const [j0, j1] = [NESTS.middle - half, NESTS.middle + half];
  const [length, height] = BAND_OPENING;
  const [u0, u1] = [NESTS.middle - length / 2, NESTS.middle + length / 2];
  const plate = FLOOR + HIGH - LUMBER_T;
  const head = plate - D2X4;
  const sill = head - height;
  const over: Span = [j0 - LUMBER_T, j1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`BAND-HEADER-${i + 1}`, 'Long window header', over, [head, plate], [v, v + LUMBER_T]);
  for (const [i, u] of [j0 - LUMBER_T, j1].entries())
    wood(`BAND-JACK-${i + 1}`, 'Long window jack', [u, u + LUMBER_T], [from, head]);
  wood('BAND-SILL', 'Long window sill', [j0, j1], [sill - LUMBER_T, sill]);
  const middle: Span = [NESTS.middle - LUMBER_T / 2, NESTS.middle + LUMBER_T / 2];
  wood('BAND-CRIPPLE', 'Long window cripple', middle, [from, sill - LUMBER_T]);
  for (const [i, u] of [u0 - LUMBER_T, u1].entries())
    wood(`BAND-SIDE-${i + 1}`, 'Long window side', [u, u + LUMBER_T], [sill, head]);
  for (const [a, b] of acrossSeam([u0, u1])) w.holes.push(rect(a, b, sill, head));
  bandWindow(kit, w, 'BAND', [u0, u1], [sill, head]);
}

/** A stud that reaches the sloping top plate. */
function slopedStud({ add }: Kit, w: Wall, tag: string, name: string, u: number, from: number) {
  const top = (x: number) => under(x) - PLATE_V;
  const shape = wallSheet(w, THICK, [
    [u, from],
    [u + LUMBER_T, from],
    [u + LUMBER_T, top(u + LUMBER_T)],
    [u, top(u)],
  ]);
  const extra = { note: '18° top' };
  add(tag, name, w.assembly, 'SPF-2x4', cut(top(u + LUMBER_T) - from), shape, 'frame', extra);
}

function topPlate({ add }: Kit, w: Wall, tag: string, name: string) {
  const [a, b] = INNER;
  const shape = wallSheet(w, THICK, [
    [a, under(a) - PLATE_V],
    [b, under(b) - PLATE_V],
    [b, under(b)],
    [a, under(a)],
  ]);
  const extra = { note: '18° ends' };
  add(tag, name, w.assembly, 'SPF-2x4', cut((b - a) / LEAN.cos), shape, 'frame', extra);
}

function frontWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  const head = FLOOR + HEAD;
  const [o0, o1] = OPENING;
  const [i0, i1] = INNER;
  wood('FRONT-PLATE-BOTTOM-1', 'Front bottom plate', [i0, o0], [FLOOR, base]);
  wood('FRONT-PLATE-BOTTOM-2', 'Front bottom plate', [o1, i1], [FLOOR, base]);
  topPlate(kit, w, 'FRONT-PLATE-TOP', 'End top plate');
  slopedStud(kit, w, 'FRONT-STUD-1', 'End stud, low corner', i0, base);
  slopedStud(kit, w, 'FRONT-STUD-2', 'End stud, at the siding joint', SEAM - 0.75, base);
  slopedStud(kit, w, 'FRONT-KING', 'Door stud', o0 - 2 * LUMBER_T, base);
  slopedStud(kit, w, 'FRONT-STUD-3', 'End stud, high corner', i1 - LUMBER_T, base);
  wood('DOOR-JACK-1', 'Door jack', [o0 - LUMBER_T, o0], [base, head]);
  wood('DOOR-JACK-2', 'Door jack', [o1, o1 + LUMBER_T], [base, head]);
  const over: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`DOOR-HEADER-${i + 1}`, 'Door header', over, [head, head + D2X4], [v, v + LUMBER_T]);
  slopedStud(kit, w, 'DOOR-CRIPPLE', 'Door cripple', (o0 + o1 - LUMBER_T) / 2, head + D2X4);
}

function backWall(kit: Kit, w: Wall) {
  const base = FLOOR + LUMBER_T;
  framer(kit, w)('BACK-PLATE-BOTTOM', 'Back bottom plate', INNER, [FLOOR, base]);
  topPlate(kit, w, 'BACK-PLATE-TOP', 'End top plate');
  const names = ['low corner', 'at the siding joint', 'middle', 'high corner'];
  BACK_STUDS.forEach((u, i) =>
    slopedStud(kit, w, `BACK-STUD-${i + 1}`, `End stud, ${names[i]}`, u, base),
  );
}

/** A narrow piece at the low corner and a full sheet beside it. The narrow ones share a sheet. */
function endSiding({ add }: Kit, w: Wall) {
  const tag = w.faces === 'front' ? 'FRONT' : 'BACK';
  const piece = (id: number, name: string, [a, b]: Span, source: Source, note: string) => {
    const outline: Point[] = [
      [a, BOTTOM],
      [b, BOTTOM],
      [b, under(b)],
      [a, under(a)],
    ];
    const holes = w.holes.filter((h) => h.every(([u]) => u >= a && u <= b));
    const shape = wallSheet(w, [0, SIDING_T], outline, holes);
    add(`${tag}-SIDING-${id}`, name, w.assembly, 'T111-19/32', source, shape, 'siding', { note });
  };
  const tall = (u: number) => under(u) - BOTTOM;
  piece(2, 'End siding', [SEAM, W], cut(tall(W)), 'the top slopes');
  piece(
    1,
    'End siding, half width',
    [KERF / 2, SEAM],
    { kind: 'blank', id: 'end-halves', name: 'End siding halves', length: tall(SEAM) },
    'rip this piece down the middle; the cut edges go at the low corners, and the tops slope',
  );
}

/** Boards on the corners, painted like the siding. */
function cornerBoards({ add }: Kit, walls: Record<'front' | 'back' | 'left' | 'right', Wall>) {
  const { front, back, left, right } = walls;
  const lap = FLOOR - BOTTOM;
  const board = (w: Wall, tag: string, u: number, height: number) =>
    add(
      `TRIM-${tag}`,
      'Corner board',
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(height + lap),
      wallBox(w, [u, u + D2X4], [SIDING_T, OUT], [BOTTOM, FLOOR + height]),
      'siding',
    );
  for (const [w, tag] of [
    [front, 'F'],
    [back, 'B'],
  ] as const) {
    board(w, `${tag}L`, -OUT, EAVE);
    board(w, `${tag}R`, W + OUT - D2X4, HIGH);
  }
  for (const [w, tag, height] of [
    [left, 'L', LOW_BOARD],
    [right, 'R', HIGH],
  ] as const) {
    board(w, `${tag}F`, -SIDING_T, height);
    board(w, `${tag}B`, D + SIDING_T - D2X4, height);
  }
}
