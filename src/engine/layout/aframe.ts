import type { Design } from '../design';
import {
  D2X3,
  D2X4,
  D2X6,
  DECK_PLY_T,
  FULL_LAP,
  GRID,
  LUMBER_T,
  OUT,
  PLY_T,
  SIDING_T,
  TRIM_1X2,
  TRIM_T,
} from '../constants';
import { box, prism, rect } from '../geometry';
import type { Layout, Point } from '../types';
import { deck, legBraces, legs, paver, vinyl } from './base';
import { edgeMetal, type EdgePlane } from './edges';
import { hatch } from './hatch';
import { baysBetween, cut, ITEM, startKit, wall, wallBox, wallSheet } from './kit';
import type { Add, Kit, Wall } from './kit';
import { LID_ROOF_IN, nestBox, nestOpening, type NestBox } from './nestbox';
import { POP, ramp, roost } from './openings';
import { framer, popTrim, type Span } from './peaked';
import { DECK, plane, RISE_A, ROOF, SLOPE, TAIL, under, V, W } from './slopes';

/**
 * A small raised coop that is all roof: two slopes from the ridge to just past the floor, 2 up for
 * every 1 across. Whole 8 ft panels cover them. Part of the right slope lifts up for cleaning. The
 * end walls hold up nothing, so they are framed with 2x3s.
 */
const D = 60;
const LEG = 18.5;
const FLOOR = LEG + DECK_PLY_T;
const BOTTOM = FLOOR - FULL_LAP;
const MIDDLE = W / 2;
/** Beside the middle legs, not over them. */
const JOISTS = [0, 16.25, 32.75, 52, 70.5] as const;
const LEFT = [0, 19.5, 39, D - LUMBER_T] as const;
/** Clear width of the hatch's opening. With the frame around it, one sheet of plywood covers it. */
const OPENING: Span = [D / 2 - 22.125, D / 2 + 22.125];
/** The inner two stand on both sides of the opening. */
const RIGHT = [0, OPENING[0] - LUMBER_T, OPENING[1], D - LUMBER_T] as const;

const LIGHT: Span = [-D2X3, 0];
/** Joints between the full sheet of siding in the middle of an end and the pieces beside it. */
const SEAMS = [12, 60] as const;
/** Studs on both sides of the chicken door, the square window and the vent. */
const POSTS = [28.5, 42] as const;
const BETWEEN: Span = [POSTS[0] + LUMBER_T, POSTS[1]];
/** Above twice the height of the chicken door, so its trim clears the open door. */
const PANE: Span = [37, 49];
const VENT: Span = [40, 52];
const NESTS = { middle: MIDDLE, count: 2, z: FLOOR + 4.5, bottom: BOTTOM, wall: D2X3 };
const NEST_TOP = 16.5;

const PORCH = { x: [6, 66], boards: 5, gap: 0.25 } as const;
const RAMP = 42;
/** Far enough from the ends for tails, and as long as the slopes allow. */
const ROOST = { ys: [12.5, 44], x: [13, 59], z: 21 } as const;
/** Headroom that makes floor count toward the size of the flock. */
const HEADROOM = 9;

export function layoutAFrame(design: Design): Layout {
  const kit = startKit('AF');
  const front = wall('front', 0, 'wall-front', () => 'FRONT-SIDING-2');
  const back = wall('back', D, 'wall-back', () => 'BACK-SIDING-2');

  legs(kit, [1.5, MIDDLE - D2X4 / 2, W - 5], [1.5, D - 5], LEG);
  legBraces(kit, W, D, LEG, 16);
  const joint = JOISTS[2] + LUMBER_T / 2;
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'x',
    joists: JOISTS,
    top: LEG,
    sheets: [
      [0, W, 0, GRID],
      [0, joint, GRID, D],
      [joint, W, GRID, D],
    ],
  });
  if (design.floor === 'vinyl') vinyl(kit, [LUMBER_T, W - LUMBER_T], [D2X3, D - D2X3], FLOOR);

  frontWall(kit, front);
  backWall(kit, back);
  const nests: NestBox = { ...NESTS, roof: design.roof };
  nestBox(kit, back, nests);
  endSiding(kit, front, 'FRONT');
  endSiding(kit, back, 'BACK');
  const edge = porch(kit);
  // The ramp starts at the edge of the porch, level with its boards.
  const step = wall('front', edge + OUT, 'wall-front');
  ramp(kit, step, { from: BETWEEN[0], to: BETWEEN[1] }, FLOOR - POP.sill, RAMP);

  const [r0, r1] = ROOST.x;
  ROOST.ys.forEach((y, i) => {
    const bar = box(r0, r1, y, y + D2X4, FLOOR + ROOST.z, FLOOR + ROOST.z + LUMBER_T);
    roost(kit, `ROOST-${i + 1}`, bar, r1 - r0);
    for (const [k, x] of [r0 + 2, r1 - 2 - D2X3].entries()) {
      const shape = box(x, x + D2X3, y + 1, y + 1 + LUMBER_T, FLOOR, FLOOR + ROOST.z);
      const tag = `ROOST-LEG-${2 * i + k + 1}`;
      const note = 'stands on the floor, so the whole roost lifts out through the hatch';
      const source = cut(ROOST.z);
      kit.add(tag, 'Roost leg', 'roost', 'SPF-2x3', source, shape, 'fixture', { note });
    }
  });

  roof(kit);

  const usable = W - 2 * (LUMBER_T + HEADROOM / RISE_A);
  const width = ROOF.back - ROOF.front;
  return {
    design,
    parts: kit.parts,
    facts: {
      model: design.model,
      coopFloorSqFt: (W * D) / 144,
      flockFloorSqFt: (usable * D) / 144,
      floorSheets: 1.5,
      footprintSqFt: (W * D) / 144,
      runSqFt: 0,
      roofLengthIn: 2 * SLOPE,
      roofWidthIn: width,
      roofRise: 24,
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 55,
      roostInches: 2 * (r1 - r0),
      nestBoxes: NESTS.count,
      anchors: 4,
      // 6 in strips along both sides of the floor, and the back of the vent.
      hardwareClothFt: (2 * (D / 12) * 6) / 48 + 1.5,
    },
  };
}

/** A stud whose top follows the underside of the rafters. */
function slopedStud({ add }: Kit, w: Wall, tag: string, name: string, u: number, from: number) {
  const [a, b] = [FLOOR + under(u), FLOOR + under(u + LUMBER_T)];
  const outline: Point[] = [
    [u, from],
    [u + LUMBER_T, from],
    [u + LUMBER_T, b],
    [u, a],
  ];
  const note = { note: '63° top, along the rafter' };
  const source = cut(Math.max(a, b) - from);
  add(tag, name, w.assembly, 'SPF-2x3', source, wallSheet(w, LIGHT, outline), 'frame', note);
}

/** What both ends share: a plate, and a stud behind each joint in the siding. */
function endFrame(kit: Kit, w: Wall, tag: string) {
  const plate: Span = [2.25, W - 2.25];
  const wood = framer(kit, w);
  wood(`${tag}-PLATE`, 'End plate', plate, [FLOOR, FLOOR + LUMBER_T], LIGHT, 'SPF-2x3');
  SEAMS.forEach((u, i) =>
    slopedStud(
      kit,
      w,
      `${tag}-STUD-${i + 1}`,
      'End stud, at the siding joint',
      u - 0.75,
      FLOOR + LUMBER_T,
    ),
  );
  /** A crosspiece whose lower face is `z` above the floor. */
  return (id: string, name: string, u: Span, z: number) =>
    wood(`${tag}-${id}`, name, u, [FLOOR + z, FLOOR + z + LUMBER_T], LIGHT, 'SPF-2x3');
}

function frontWall(kit: Kit, w: Wall) {
  const { add } = kit;
  const across = endFrame(kit, w, 'FRONT');
  POSTS.forEach((u, i) =>
    slopedStud(kit, w, `FRONT-POST-${i + 1}`, 'End stud, long', u, FLOOR + LUMBER_T),
  );
  const [u0, u1] = BETWEEN;
  const door: Span = [POP.sill, POP.sill + POP.height];
  across('DOOR-SILL', 'End crosspiece', BETWEEN, door[0] - LUMBER_T);
  across('DOOR-HEAD', 'End crosspiece', BETWEEN, door[1]);
  across('PANE-SILL', 'End crosspiece', BETWEEN, PANE[0] - LUMBER_T);
  across('PANE-HEAD', 'End crosspiece', BETWEEN, PANE[1]);

  w.holes.push(rect(u0, u1, FLOOR + door[0], FLOOR + door[1]));
  const slider = wallBox(
    w,
    [u0 - 1, u1 + 1],
    [-D2X3 - PLY_T, -D2X3],
    [FLOOR + door[0] - 1, FLOOR + door[1] + 1],
  );
  const loose = 'pop-door-front' as const;
  add('POP-SLIDER', 'Pop door slider', loose, 'CDX-15/32', ITEM, slider, 'fixture');
  popTrim(kit, w, MIDDLE, FLOOR);

  // Clear acrylic screwed to the face of the siding, lapping the opening, with trim around it.
  const [z0, z1] = [FLOOR + PANE[0], FLOOR + PANE[1]];
  w.holes.push(rect(u0, u1, z0, z1));
  const lap = 0.75;
  const pane = wallBox(w, [u0 - lap, u1 + lap], [SIDING_T, SIDING_T + 0.25], [z0 - lap, z1 + lap]);
  add('PANE', 'Acrylic window, 13-1/2 x 13-1/2', 'windows-front', 'ACRYLIC', ITEM, pane, 'fixture');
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

function backWall(kit: Kit, w: Wall) {
  const { add } = kit;
  const across = endFrame(kit, w, 'BACK');
  const half = nestOpening(NESTS.count) / 2;
  const hole: Span = [MIDDLE - half, MIDDLE + half];
  for (const [i, u] of [hole[0] - LUMBER_T, hole[1]].entries())
    slopedStud(kit, w, `NEST-STUD-${i + 1}`, 'End stud, beside the nests', u, FLOOR + LUMBER_T);
  const sill = NESTS.z - FLOOR;
  across('NEST-SILL', 'Nest crosspiece', hole, sill - LUMBER_T);
  across('NEST-HEAD', 'Nest crosspiece', hole, NEST_TOP);
  w.holes.push(rect(...hole, NESTS.z, FLOOR + NEST_TOP));
  // Keeps the bedding in the boxes.
  const lip = wallBox(w, hole, [-D2X3, TRIM_T - D2X3], [NESTS.z, NESTS.z + D2X4]);
  add('NEST-LIP', 'Nest lip', 'nests-back', 'PINE-1x4', cut(hole[1] - hole[0]), lip, 'fixture');

  POSTS.forEach((u, i) =>
    slopedStud(
      kit,
      w,
      `BACK-POST-${i + 1}`,
      'End stud, over the nests',
      u,
      FLOOR + NEST_TOP + LUMBER_T,
    ),
  );
  across('VENT-SILL', 'End crosspiece', BETWEEN, VENT[0] - LUMBER_T);
  across('VENT-HEAD', 'End crosspiece', BETWEEN, VENT[1]);
  const z: Span = [FLOOR + VENT[0], FLOOR + VENT[1]];
  w.holes.push(rect(...BETWEEN, ...z));
  const mesh = wallBox(
    w,
    [BETWEEN[0] - 1, BETWEEN[1] + 1],
    [-D2X3 - 0.1, -D2X3],
    [z[0] - 1, z[1] + 1],
  );
  add('VENT-MESH', 'Vent mesh', 'wall-back', 'HC', ITEM, mesh, 'mesh', { solid: false });

  // A bought vent: a flange on the siding, and slats that shed rain.
  const title = 'Louvered vent, 12 x 12';
  const [f0, f1] = [BETWEEN[0] - 1, BETWEEN[1] + 1];
  const flange = wallSheet(w, [SIDING_T, SIDING_T + 0.4], rect(f0, f1, z[0] - 1, z[1] + 1), [
    rect(BETWEEN[0] + 0.5, BETWEEN[1] - 0.5, z[0] + 0.5, z[1] - 0.5),
  ]);
  add('VENT', title, 'windows-back', 'VENT', ITEM, flange, 'fixture');
  for (let i = 0; i < 5; i++) {
    const low = z[0] + 0.6 + i * 2.2;
    const slat = wallBox(w, [BETWEEN[0] + 0.5, BETWEEN[1] - 0.5], [0.2, 0.7], [low, low + 1.4]);
    const extra = { unit: 'VENT', solid: false };
    add(`VENT-SLAT-${i + 1}`, title, 'windows-back', 'VENT', ITEM, slat, 'fixture', extra);
  }
}

/** A full sheet with a point, notched for the ridge, and a triangle on each side of it. */
function endSiding({ add }: Kit, w: Wall, tag: string) {
  const top = (x: number) => FLOOR + under(x) + V;
  const [r0, r1] = [MIDDLE - LUMBER_T / 2, MIDDLE + LUMBER_T / 2];
  const notch = top(r0) - D2X6;
  /** Where the bottom edge of the siding meets the roof. */
  const corner = LUMBER_T + (BOTTOM - FLOOR - V) / RISE_A;
  const [s0, s1] = SEAMS;
  const middle: Point[] = [
    [s0, BOTTOM],
    [s1, BOTTOM],
    [s1, top(s1)],
    [r1, top(r1)],
    [r1, notch],
    [r0, notch],
    [r0, top(r0)],
    [s0, top(s0)],
  ];
  const sheet = wallSheet(w, [0, SIDING_T], middle, w.holes);
  add(
    `${tag}-SIDING-2`,
    'End siding',
    w.assembly,
    'T111-19/32',
    cut(top(r0) - BOTTOM),
    sheet,
    'siding',
    { note: 'comes to a point, 33-1/16 in at both edges, notched for the ridge board' },
  );
  const sides: Point[][] = [
    [
      [corner, BOTTOM],
      [s0, BOTTOM],
      [s0, top(s0)],
    ],
    [
      [s1, BOTTOM],
      [W - corner, BOTTOM],
      [s1, top(s1)],
    ],
  ];
  sides.forEach((outline, i) =>
    add(
      `${tag}-SIDING-${i ? 3 : 1}`,
      'End siding, corner',
      w.assembly,
      'T111-19/32',
      {
        kind: 'blank',
        id: 'corners',
        name: 'End siding corners',
        length: top(s0) - BOTTOM,
      },
      wallSheet(w, [0, SIDING_T], outline),
      'siding',
      { note: 'all four from one piece: two for the left sides, two for the right' },
    ),
  );
}

/** Boards on their flat sides in front of the door, on two legs and the coop's own frame. */
function porch(kit: Kit): number {
  const { add } = kit;
  const [x0, x1] = PORCH.x;
  const top = FLOOR - LUMBER_T;
  const start = -SIDING_T;
  const depth = PORCH.boards * (D2X4 + PORCH.gap);
  const edge = start - depth;
  const wood = (tag: string, name: string, length: number, shape: ReturnType<typeof box>) =>
    add(tag, name, 'porch', 'PT-2x4', cut(length), shape, 'frame');
  const beam = (tag: string, y: number) =>
    wood(tag, 'Porch rim', x1 - x0, box(x0, x1, y, y + LUMBER_T, top - D2X4, top));
  beam('PORCH-LEDGER', start - LUMBER_T);
  beam('PORCH-RIM', edge);
  const inside = [edge + LUMBER_T, start - LUMBER_T] as const;
  for (const [i, x] of [x0, MIDDLE - LUMBER_T / 2, x1 - LUMBER_T].entries())
    wood(
      `PORCH-JOIST-${i + 1}`,
      'Porch joist',
      inside[1] - inside[0],
      box(x, x + LUMBER_T, ...inside, top - D2X4, top),
    );
  for (let i = 0; i < PORCH.boards; i++) {
    const y = edge + i * (D2X4 + PORCH.gap);
    wood(`PORCH-BOARD-${i + 1}`, 'Porch board', x1 - x0, box(x0, x1, y, y + D2X4, top, FLOOR));
  }
  for (const [i, x] of [x0 + LUMBER_T, x1 - LUMBER_T - D2X4].entries()) {
    const y = edge + LUMBER_T;
    const shape = box(x, x + D2X4, y, y + D2X4, 0, top);
    add(`PORCH-LEG-${i + 1}`, 'Porch leg', 'porch', 'PT-4x4', cut(top), shape, 'frame');
    paver(kit, `P${i + 1}`, x + D2X4 / 2, y + D2X4 / 2, 'base');
  }
  return edge;
}

const ANGLE = { note: '63° at the ridge, 27° off the edge of the board, with a circular saw' };

function roof(kit: Kit) {
  const { add } = kit;
  const { front, back } = ROOF;
  const width = back - front;
  const half = LUMBER_T / 2;
  const board = (y: number) => [y, y + LUMBER_T] as const;
  const crest = FLOOR + under(MIDDLE - half) + V;
  const ridge = box(
    MIDDLE - half,
    MIDDLE + half,
    front + TRIM_T,
    back - TRIM_T,
    crest - D2X6,
    crest,
  );
  const long = cut(width - 2 * TRIM_T);
  add('RIDGE', 'Ridge board', 'roof-frame', 'SPF-2x6', long, ridge, 'frame');

  const edges: EdgePlane[] = [];
  for (const side of ['L', 'R'] as const) {
    const p = plane(side, FLOOR);
    const upper = [
      p.point(half, p.peak - RISE_A * half + V),
      p.point(half, p.peak - RISE_A * half),
    ];
    const tails = [p.at(TAIL, 0), p.at(TAIL, D2X4)];
    // Notched to sit on the edge of the floor and hang past it.
    const seat = [
      p.point(MIDDLE, FLOOR - LUMBER_T * RISE_A),
      p.point(MIDDLE, FLOOR),
      p.point(MIDDLE - LUMBER_T, FLOOR),
    ];
    const length = cut(TAIL - (half - D2X4 * p.sin) / p.cos);
    const rafter = (tag: string, name: string, y: number, outline: readonly Point[]) =>
      add(
        tag,
        name,
        'roof-frame',
        'SPF-2x4',
        length,
        prism('y', ...board(y), outline),
        'frame',
        ANGLE,
      );
    const ys = side === 'L' ? LEFT : RIGHT;
    ys.forEach((y, i) =>
      rafter(`RAFTER-${side}-${i + 1}`, 'Rafter', y, [...upper, ...seat.toReversed(), ...tails]),
    );
    for (const [i, y] of [front + TRIM_T, back - TRIM_T - LUMBER_T].entries())
      rafter(`FLY-RAFTER-${side}-${i + 1}`, 'Fly rafter', y, [...upper, ...tails]);

    // Boards on the edge of the floor that keep the bedding in, and mesh over the gap outside them.
    baysBetween(ys).forEach((bay, i) => {
      const x: Span = side === 'L' ? [0, LUMBER_T] : [W - LUMBER_T, W];
      const shape = box(...x, bay.from, bay.to, FLOOR, FLOOR + D2X4);
      add(
        `LITTER-${side}${i + 1}`,
        'Litter board',
        'roof-frame',
        'SPF-2x4',
        cut(bay.to - bay.from),
        shape,
        'frame',
      );
      // The hatch closes its own opening.
      if (side === 'R' && i === 1) return;
      const gap = V / RISE_A - LUMBER_T + 0.5;
      const reach: Span = side === 'L' ? [-gap, 0] : [W, W + gap];
      add(
        `VENT-${side}${i + 1}`,
        'Eave vent mesh',
        'roof-frame',
        'HC',
        ITEM,
        box(...reach, bay.from, bay.to, FLOOR - 1.1, FLOOR - 1),
        'mesh',
        { solid: false },
      );
    });

    const crown = (t: number): Point => [MIDDLE, p.peak + t / p.cos];
    const rake = [p.at(TAIL, 0), p.at(TAIL, D2X4), crown(D2X4), crown(0)];
    for (const [i, y] of [front, back - TRIM_T].entries())
      add(
        `RAKE-${side}${i + 1}`,
        'Rake board',
        'roof',
        'PINE-1x4',
        cut(TAIL - p.start(D2X4)),
        prism('y', y, y + TRIM_T, rake),
        'roof',
        ANGLE,
      );
    edges.push({
      tag: side,
      at: p.at,
      low: TAIL + TRIM_T,
      top: (t) => [MIDDLE, p.peak + t / p.cos],
      end: p.start(DECK) + SLOPE,
    });
  }

  leftSlope(kit);
  hatch(kit, { opening: OPENING, floor: FLOOR });

  // Thin and lapped, so it is drawn just above the roofing.
  const [l, r] = [plane('L', FLOOR), plane('R', FLOOR)];
  const top = (h: number): Point => [MIDDLE, l.peak + (DECK + h) / l.cos];
  const cap = [
    l.at(-1, DECK + 0.3),
    top(0.3),
    r.at(-1, DECK + 0.3),
    r.at(-1, DECK + 0.4),
    top(0.4),
    l.at(-1, DECK + 0.4),
  ];
  const capShape = prism('y', front, back, cap);
  add('RIDGE-CAP', 'Ridge cap', 'roof', 'METAL', ITEM, capShape, 'roof', { solid: false });

  // The hatch hangs past the low edge of its slope, so the drip edge there is in two pieces.
  const split: Add = (tag, name, assembly, material, source, shape, layer, extra) => {
    if (tag !== 'DRIP-EDGE-R')
      return add(tag, name, assembly, material, source, shape, layer, extra);
    for (const [i, [from, to]] of [
      [front, OPENING[0]] as const,
      [OPENING[1], back] as const,
    ].entries())
      add(`${tag}${i + 1}`, name, assembly, material, source, { ...shape, from, to }, layer, extra);
  };
  const spec = { roof: 'metal', along: 'y', ends: [front, back], deck: DECK } as const;
  edgeMetal({ ...kit, add: split }, spec, edges);
}

function leftSlope({ add }: Kit) {
  const { front, back } = ROOF;
  const p = plane('L', FLOOR);
  const [s0, s1] = [p.start(D2X4), TAIL + TRIM_T];
  for (const [i, [a, b]] of [[s1 - GRID, s1] as const, [s0, s1 - GRID] as const].entries()) {
    const shape = prism('y', front, back, p.slab(a, b, D2X4, DECK));
    add(`SHEATHING-L${i + 1}`, 'Roof sheathing', 'roof', 'CDX-15/32', ITEM, shape, 'roof');
  }
  const from = p.start(DECK);
  for (let i = 0; i < 3; i++) {
    const [y, lift] = [front + i * 23, DECK + (i % 2) * 0.1];
    const shape = prism('y', y, y + 26, p.slab(from, from + SLOPE, lift, lift + 0.1));
    const name = 'Roof panel (a whole 8 ft panel)';
    add(`ROOF-PANEL-L${i + 1}`, name, 'roof', 'METAL', ITEM, shape, 'roof', { solid: false });
  }
  const board = prism('y', front, back, p.slab(TAIL, TAIL + TRIM_T, 0, D2X4));
  add('FASCIA-L', 'Fascia', 'roof', 'PINE-1x4', cut(back - front), board, 'roof');
}
