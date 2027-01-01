import type { Design } from '../design';
import { D2X4, DECK_PLY_T, LUMBER_T, OUT, SIDING_T, SPACING } from '../constants';
import { box, braces, rect } from '../geometry';
import type { Layout, Point } from '../types';
import { deck, paver, vinyl } from './base';
import { gambrelBeams, gambrelHeights, gambrelRoof, gambrelSize } from './gambrel';
import { baysBetween, cut, startKit, wall, wallBox, wallSheet, type Kit, type Wall } from './kit';
import { acrossSeam } from './longwindow';
import { LID_ROOF_IN, nestBox, nestFrame, nestOpening, type NestBox } from './nestbox';
import {
  innerWindow,
  popDoor,
  ramp,
  roost,
  roostCleats,
  windowMeshFt,
  windows,
  type WindowSlot,
} from './openings';
import {
  bottomOf,
  framer,
  peakedTrim,
  plateOf,
  SKIRT,
  THICK,
  type Body,
  type Span,
} from './peaked';
import { runEndMesh, runGate, runPanels, runSides } from './peakedrun';
import { peakVent, ventJacks } from './peakframe';
import { apron, underMesh } from './run';
import { steepEaveMeshFt } from './steep';
import { barnDoors } from './walkin';
import { longSiding, longWall } from './walls';

/**
 * A walk-in barn on skids: 8 ft square, so its floor and walls are whole sheets, with a pair of
 * doors in front. The siding stops at the bends in the roof, and the top of each end is a piece of
 * its own.
 */
const [W, D] = [96, 96] as const;
const DECK_TOP = 2 * D2X4;
const FLOOR = DECK_TOP + DECK_PLY_T;
const HEIGHT = 59;
const BODY: Body = { W, D, floor: FLOOR, height: HEIGHT };
const PLATE = plateOf(BODY);
const BOTTOM = bottomOf(BODY);
const ROOF = gambrelHeights(W, PLATE);
const BEAMS = gambrelBeams(W);
/** Where the two pieces of siding meet on each end. */
const JOINT = ROOF.bend;
const SEAM = W / 2;
const STUDS = [0, 23.25, 47.25, 71.25, 94.5] as const;
const BAYS = baysBetween(STUDS);
/** The end walls fit between the side walls. */
const INNER: Span = [D2X4, W - D2X4];
const TOP: Span = [PLATE - LUMBER_T, PLATE];

const OPENING: Span = [25.75, 70.25];
const HEAD = 72;
const KINGS = [OPENING[0] - 2 * LUMBER_T, OPENING[1] + LUMBER_T] as const;
/** Under the beams, the seam and the vent. */
const BACK_STUDS = [
  INNER[0],
  BEAMS[0][0],
  ventJacks(W)[0],
  STUDS[2],
  ventJacks(W)[1],
  BEAMS[2][0],
  INNER[1] - LUMBER_T,
];
const VENT_UP = 13;

const WINDOW_HEAD = 52;
const FRONT_WINDOW = 12.625;
const NESTS = { middle: D / 2, count: 3, z: FLOOR + 7.5, bottom: BOTTOM };
const RAMP = 30;
const ROOSTS = [62.75, 78.75] as const;
const OVERHANG = 12;

/** The run starts at the outside of the coop's corner trim, and its length counts from the wall. */
const RUN = D + OUT;
const BACK_POST = D - D2X4 / 2;
/** Joints in the plywood and the fascia, by length of run. */
const JOINTS: Record<number, readonly number[]> = {
  0: [72],
  96: [72, 167.25],
  144: [72, 167.25],
  192: [72, 167.25, 263.25],
};
const GATE = { width: 36, height: 73, gap: 0.25 };

export function layoutBarn(design: Design): Layout {
  const kit = startKit('BARN');
  const run = design.run.kind === 'none' ? 0 : design.run.length;
  const half = (tag: string) => (u: number) => `${tag}-SIDING-${u < SEAM ? 1 : 2}`;
  const front = wall('front', 0, 'wall-front', half('FRONT'));
  const back = wall('back', D, 'wall-back', half('BACK'));
  const left = wall('left', 0, 'wall-left', half('LEFT'));
  const right = wall('right', W, 'wall-right', half('RIGHT'));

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
  if (design.floor === 'vinyl') vinyl(kit, INNER, [D2X4, D - D2X4], FLOOR);

  for (const [w, tag] of [
    [right, 'RIGHT'],
    [left, 'LEFT'],
  ] as const) {
    const side = { name: 'Side', tag, length: D, height: HEIGHT, floor: FLOOR, studs: STUDS };
    const boxes = w === right || design.nestBanks > 1;
    // The pair of studs beside the nests takes the place of two others.
    longWall(kit, w, boxes ? { ...side, skip: [1, 2, 3] } : side);
    if (boxes) {
      const nests: NestBox = {
        ...NESTS,
        roof: design.roof,
        ...(w === left ? { tag: 'NEST-LEFT' } : {}),
      };
      const nest = nestFrame(kit, w, FLOOR, HEIGHT, nests);
      const middle: Span = [STUDS[2], STUDS[2] + LUMBER_T];
      framer(kit, w)(`${tag}-CRIPPLE`, 'Side cripple', middle, [nest.header, TOP[0]]);
      // The opening crosses the joint between two sheets of siding.
      for (const [a, b] of acrossSeam(nest.opening)) w.holes.push(rect(a, b, nests.z, nest.top));
      nestBox(kit, w, nests);
    }
  }

  frontWall(kit, front);
  backWall(kit, back);
  const slots = windowSlots({ front, left, right }, design.nestBanks > 1);
  windows(kit, slots, design.windows, FLOOR);
  const popBay = baysBetween(BACK_STUDS)[1]!;
  popDoor(kit, back, popBay, FLOOR);
  ramp(kit, back, popBay, FLOOR, RAMP);
  const skirt = BOTTOM + SKIRT;
  barnDoors(kit, front, { opening: OPENING, floor: FLOOR, head: HEAD, skirt });

  for (const [w, tag] of [
    [left, 'LEFT'],
    [right, 'RIGHT'],
  ] as const)
    longSiding(kit, w, 'Side siding', `${tag}-SIDING`, 2, BOTTOM, PLATE - BOTTOM);
  for (const w of [front, back]) endSiding(kit, w);
  peakedTrim(kit, { front, back, left, right }, BODY, NESTS, {
    clear: 4.25,
    both: design.nestBanks > 1,
  });
  bands(kit, front, back);
  loftDoor(kit, front);

  const roostLength = W - 2 * D2X4;
  for (const [i, y] of ROOSTS.entries()) {
    const bar = box(...INNER, y, y + D2X4, FLOOR + 30, FLOOR + 31.5);
    roost(kit, `ROOST-${i + 1}`, bar, roostLength);
  }
  const cleat = [(D - LUMBER_T) / 2, ROOSTS[1] + D2X4] as const;
  roostCleats(
    kit,
    [
      [left, cleat],
      [right, cleat],
    ],
    FLOOR + 30,
  );

  gambrelRoof(kit, {
    roof: design.roof,
    W,
    D: D + run,
    plate: PLATE,
    rafters: [
      ...STUDS,
      ...Array.from({ length: run / SPACING }, (_, i) => STUDS[4] + (i + 1) * SPACING),
    ],
    beamJoints: run ? [BACK_POST, ...runPosts(run)] : [],
    joints: JOINTS[run]!,
    frontOverhang: OVERHANG,
  });
  if (run) roofedRun(kit, run);

  const coopSqFt = (W * D) / 144;
  const runSqFt = (W * run) / 144;
  return {
    design,
    parts: kit.parts,
    moves: kit.moves,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt: coopSqFt + runSqFt,
      runSqFt,
      ...gambrelSize(D + run, OVERHANG),
      lidRoofIn: LID_ROOF_IN * design.nestBanks,
      sidingSqFt: 220,
      roostInches: 2 * roostLength,
      nestBoxes: NESTS.count * design.nestBanks,
      anchors: 4 + 2 * Math.ceil(run / 96),
      // One foot for the chicken door and half of one for the vent.
      hardwareClothFt:
        steepEaveMeshFt(D + run) + windowMeshFt(design.windows) + 1.5 + (run ? runMeshFt(run) : 0),
      ...(run ? { runInside: [INNER[0], INNER[1], RUN, D + run - D2X4] as const } : {}),
    },
  };
}

/** One on each side of the doors, then one at each end of the right wall and of the left. */
function windowSlots(
  { front, left, right }: Record<'front' | 'left' | 'right', Wall>,
  both: boolean,
) {
  const head = WINDOW_HEAD;
  const edge = 2 * D2X4 - 2;
  const room = [-Infinity, Infinity] as const;
  const near = { from: edge, to: KINGS[0] };
  const far = { from: KINGS[1] + LUMBER_T, to: W - edge };
  const beside = nestOpening(NESTS.count) / 2 + 2 * LUMBER_T;
  const nested = [
    { from: LUMBER_T, to: NESTS.middle - beside },
    { from: NESTS.middle + beside, to: D - LUMBER_T },
  ];
  const ends = (w: Wall, tag: string, bays: typeof nested) =>
    bays.map((bay, i) => innerWindow({ wall: w, label: `${tag}${i + 1}`, bay, head }));
  const slots: WindowSlot[] = [
    { wall: front, label: 'F1', bay: near, head, at: FRONT_WINDOW, room },
    { wall: front, label: 'F2', bay: far, head, at: W - FRONT_WINDOW, room },
    ...ends(right, 'R', nested),
    ...ends(left, 'L', both ? nested : [BAYS[0]!, BAYS[3]!]),
  ];
  return slots;
}

/** Above the plate on both ends: posts under the beams, and studs beside the doorway's width. */
function peak(kit: Kit, w: Wall, tag: string, kingsFrom: number, name: string, ridgeFrom: number) {
  const wood = framer(kit, w);
  for (const [i, k] of [0, 2].entries())
    wood(`${tag}-BEAM-POST-${i + 1}`, 'Beam post', BEAMS[k]!, [PLATE, ROOF.beam[0]]);
  wood(`${tag}-POST`, 'Ridge post', BEAMS[1], [ridgeFrom, ROOF.ridge[0]]);
  for (const [i, u] of KINGS.entries()) {
    const [a, b] = [ROOF.under(u), ROOF.under(u + LUMBER_T)];
    const outline: Point[] = [
      [u, kingsFrom],
      [u + LUMBER_T, kingsFrom],
      [u + LUMBER_T, b],
      [u, a],
    ];
    const length = cut(Math.max(a, b) - kingsFrom);
    const shape = wallSheet(w, THICK, outline);
    const note = { note: '30° top' };
    kit.add(`${tag}-KING-${i + 1}`, name, w.assembly, 'SPF-2x4', length, shape, 'frame', note);
  }
  // Behind the joint in the siding. Nearer the walls, the end rafters are behind it.
  const z: Span = [JOINT - LUMBER_T / 2, JOINT + LUMBER_T / 2];
  wood(`${tag}-BLOCK-1`, 'Gable block', [KINGS[0] + LUMBER_T, BEAMS[1][0]], z);
  wood(`${tag}-BLOCK-2`, 'Gable block', [BEAMS[1][1], KINGS[1]], z);
}

function frontWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  const [o0, o1] = OPENING;
  const [k0, k1] = KINGS;
  const head = FLOOR + HEAD;
  const [i0, i1] = INNER;
  wood('FRONT-PLATE-BOTTOM-1', 'Front bottom plate', [i0, o0], [FLOOR, base]);
  wood('FRONT-PLATE-BOTTOM-2', 'Front bottom plate', [o1, i1], [FLOOR, base]);
  // Doubled, because a post stands on it over the window.
  for (const [i, top] of [TOP[0] - LUMBER_T, TOP[0]].entries()) {
    wood(`FRONT-PLATE-TOP-L${i + 1}`, 'Front top plate', [i0, k0], [top, top + LUMBER_T]);
    wood(
      `FRONT-PLATE-TOP-R${i + 1}`,
      'Front top plate',
      [k1 + LUMBER_T, i1],
      [top, top + LUMBER_T],
    );
  }
  const under = TOP[0] - LUMBER_T;
  wood('FRONT-STUD-1', 'Front stud', [i0, i0 + LUMBER_T], [base, under]);
  wood('FRONT-STUD-2', 'Front stud', [i1 - LUMBER_T, i1], [base, under]);
  wood('DOOR-JACK-1', 'Door jack', [o0 - LUMBER_T, o0], [base, head]);
  wood('DOOR-JACK-2', 'Door jack', [o1, o1 + LUMBER_T], [base, head]);
  const over: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`DOOR-HEADER-${i + 1}`, 'Door header', over, [head, head + D2X4], [v, v + LUMBER_T]);
  peak(kit, w, 'FRONT', base, 'Door stud', head + D2X4);
}

function backWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  wood('BACK-PLATE-BOTTOM', 'Back plate', INNER, [FLOOR, base]);
  wood('BACK-PLATE-TOP', 'Back plate', INNER, TOP);
  BACK_STUDS.forEach((u, i) =>
    wood(`BACK-STUD-${i + 1}`, 'End stud', [u, u + LUMBER_T], [base, TOP[0]]),
  );
  const head = peakVent(kit, w, BODY, VENT_UP);
  // Behind the joint in the siding, under the vent.
  const below: Span = [PLATE, PLATE + VENT_UP - LUMBER_T];
  wood('VENT-CRIPPLE', 'Vent cripple', BEAMS[1], below);
  peak(kit, w, 'BACK', PLATE, 'Gable stud', head);
}

/** Two sheets up to the bends, and two pieces above them that meet under the ridge. */
function endSiding({ add }: Kit, w: Wall) {
  const [tag, name] = w.faces === 'front' ? ['FRONT', 'Front'] : ['BACK', 'Back'];
  const thick = [0, SIDING_T] as const;
  const mirror = (outline: readonly Point[]) => outline.map(([u, z]): Point => [W - u, z]);
  const [beam, ridge] = BEAMS;
  const holes = (a: number, b: number, low: number, high: number) =>
    w.holes.flatMap((hole) => {
      const us = hole.map(([u]) => u);
      const zs = hole.map(([, z]) => z);
      const [u0, u1] = [Math.max(a, Math.min(...us)), Math.min(b, Math.max(...us))];
      const [z0, z1] = [Math.max(low, Math.min(...zs)), Math.min(high, Math.max(...zs))];
      return u0 < u1 && z0 < z1 ? [rect(u0, u1, z0, z1)] : [];
    });
  const lower: Point[] = [
    [0, BOTTOM],
    [SEAM, BOTTOM],
    [SEAM, JOINT],
    [beam[1], JOINT],
    [beam[1], ROOF.beam[0]],
    [beam[0], ROOF.beam[0]],
    [beam[0], JOINT],
    [0, ROOF.roof(0)],
  ];
  const upper: Point[] = [
    [beam[1], JOINT],
    [SEAM, JOINT],
    [SEAM, ROOF.ridge[0]],
    [ridge[0], ROOF.ridge[0]],
    [ridge[0], ROOF.ridge[1]],
    [beam[1], ROOF.roof(beam[1])],
  ];
  for (const i of [0, 1]) {
    const [a, b] = [i * SEAM, (i + 1) * SEAM];
    const turn = (outline: readonly Point[]) => (i ? mirror(outline) : outline);
    add(
      `${tag}-SIDING-${i + 1}`,
      `${name} siding`,
      w.assembly,
      'T111-19/32',
      cut(JOINT - BOTTOM),
      wallSheet(w, thick, turn(lower), holes(a, b, BOTTOM, JOINT)),
      'siding',
      { note: 'one corner follows the roof, notched for the beam' },
    );
    add(
      `${tag}-PEAK-${i + 1}`,
      'Peak siding',
      w.assembly,
      'T111-19/32',
      cut(ROOF.ridge[1] - JOINT),
      wallSheet(w, thick, turn(upper), holes(a, b, JOINT, Infinity)),
      'siding',
      { note: 'top slopes, notched for the ridge board' },
    );
  }
}

const FACE = [SIDING_T, OUT] as const;
/** Clear of the roof at its ends. */
const BAND: Span = [19.5, W - 19.5];
const LOFT = { half: 10, below: 9, above: 12 };

/** Over the joint in the siding. In front, the loft door stands in the middle of it. */
function bands({ add }: Kit, front: Wall, back: Wall) {
  const z: Span = [JOINT - 0.75, JOINT - 0.75 + D2X4];
  const board = (tag: string, w: Wall, u: Span) => {
    const shape = wallBox(w, u, FACE, z);
    add(tag, 'Band board', `trim-${w.faces}`, 'PINE-1x4', cut(u[1] - u[0]), shape, 'siding');
  };
  board('BAND-F1', front, [BAND[0], SEAM - LOFT.half]);
  board('BAND-F2', front, [SEAM + LOFT.half, BAND[1]]);
  board('BAND-B', back, BAND);
}

/** Boards on the siding that look like the door of a hay loft. Nothing opens. */
function loftDoor({ add }: Kit, w: Wall) {
  const [u0, u1] = [SEAM - LOFT.half, SEAM + LOFT.half];
  const [z0, z1] = [JOINT - LOFT.below, JOINT + LOFT.above];
  const [a0, a1] = [u0 + D2X4, u1 - D2X4];
  const board = (tag: string, length: number, outline: readonly Point[], note = '') =>
    add(
      `LOFT-${tag}`,
      'Loft door board',
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(length),
      wallSheet(w, FACE, outline),
      'siding',
      note ? { note } : {},
    );
  board('SIDE-1', z1 - z0, rect(u0, a0, z0, z1));
  board('SIDE-2', z1 - z0, rect(a1, u1, z0, z1));
  board('BOTTOM', a1 - a0, rect(a0, a1, z0, z0 + D2X4));
  board('TOP', a1 - a0, rect(a0, a1, z1 - D2X4, z1));
  braces([a0, a1], [z0 + D2X4, z1 - D2X4], D2X4, true).forEach(({ outline, length }, i) =>
    board(`X-${i + 1}`, length, outline, 'cut to fit the corners'),
  );
}

/** Posts under the beams between the coop and the end of the run, so no span is over 8 ft or so. */
const runPosts = (length: number) => (length > 96 ? [(BACK_POST + D + length) / 2] : []);

/** As wide as the coop and under the same roof, with a gate at the far end. */
function roofedRun(kit: Kit, length: number) {
  const end = D + length;
  runSides(kit, {
    W,
    plates: [PLATE, PLATE],
    y: [RUN, end],
    panels: runPanels(length),
    apronFrom: RUN,
  });
  const far = wall('back', end, 'run-back');
  runEnd(kit, far);
  apron(kit, far, 'BACK', [0, W]);
  // Keeps the flock, and anything that digs, out of the space between the skids.
  underMesh(kit, wall('back', D, 'base'), 'UNDER-MESH-B', [0, W], [0, BOTTOM + 1.5]);

  runPosts(length).forEach((y) =>
    BEAMS.forEach(([x0, x1], i) => {
      const middle = (x0 + x1) / 2;
      const top = i === 1 ? ROOF.ridge[0] : ROOF.beam[0];
      const half = D2X4 / 2;
      const shape = box(middle - half, middle + half, y - half, y + half, 0, top);
      const name = i === 1 ? 'Run ridge post' : 'Run beam post';
      kit.add(`RUN-POST-${i + 1}`, name, 'run', 'PT-4x4', cut(top), shape, 'frame');
      paver(kit, `RUN-POST-${i + 1}`, middle, y, 'run');
    }),
  );
}

/** Posts up to the beams, a rail between them over the gate, and the ridge's post on that. */
function runEnd(kit: Kit, w: Wall) {
  const board = framer(kit, w);
  const wood = (tag: string, name: string, u: Span, z: Span, v: Span = THICK) =>
    board(`RUN-END-${tag}`, name, u, z, v, 'PT-2x4');
  const { width, height, gap } = GATE;
  const base = LUMBER_T;
  const head = base + height + 2 * gap;
  const opening: Span = [W / 2 - width / 2 - gap, W / 2 + width / 2 + gap];
  const [o0, o1] = opening;
  const [i0, i1] = INNER;
  const over = head + D2X4;
  wood('BOTTOM', 'Run end rail', INNER, [0, base]);
  wood('TOP', 'Gate top rail', [BEAMS[0][1], BEAMS[2][0]], [over, over + LUMBER_T]);
  const middle = TOP[0] / 2;
  const sides = [
    { corner: i0, post: BEAMS[0], jack: o0 - LUMBER_T, king: o0 - 2 * LUMBER_T },
    { corner: i1 - LUMBER_T, post: BEAMS[2], jack: o1, king: o1 + LUMBER_T },
  ];
  sides.forEach(({ corner, post, jack, king }, i) => {
    const n = i + 1;
    wood(`UPRIGHT-${n}`, 'Run end upright', [corner, corner + LUMBER_T], [base, TOP[0]]);
    wood(`BEAM-POST-${n}`, 'Run end beam post', post, [base, ROOF.beam[0]]);
    wood(`KING-${n}`, 'Gate stud', [king, king + LUMBER_T], [base, over]);
    wood(`JACK-${n}`, 'Gate jack', [jack, jack + LUMBER_T], [base, head]);
    wood(`PLATE-${n}`, 'Run end top rail', i ? [post[1], i1] : [i0, post[0]], TOP);
    const outer: Span = i ? [post[1], corner] : [corner + LUMBER_T, post[0]];
    const inner: Span = i ? [king + LUMBER_T, post[0]] : [post[1], king];
    wood(`MID-${n}`, 'Run end mid rail', outer, [middle, middle + LUMBER_T]);
    wood(`MID-${n}B`, 'Run end mid rail', inner, [middle, middle + LUMBER_T]);
  });
  const across: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`HEADER-${i + 1}`, 'Gate header', across, [head, over], [v, v + LUMBER_T]);
  wood('POST', 'Run end post', BEAMS[1], [over + LUMBER_T, ROOF.ridge[0]]);
  runGate(kit, w, [o0 + gap, o1 - gap], [base + gap, head - gap]);
  const [beam, , last] = BEAMS;
  const outline: Point[] = [
    [0, 0],
    [W, 0],
    [W, ROOF.roof(W)],
    [last[1], JOINT],
    [W / 2, ROOF.roof(W / 2)],
    [beam[0], JOINT],
    [0, ROOF.roof(0)],
  ];
  runEndMesh(kit, w, outline, opening, head);
}

/** Panels, two strips up to the peak at the end, the gate, the apron, and a strip under the coop. */
const runMeshFt = (length: number) =>
  (2 * runPanels(length) * TOP[0] + 2 * ROOF.roof(W / 2) + GATE.height + (2 * length + W) / 2) /
    12 +
  W / 96;
