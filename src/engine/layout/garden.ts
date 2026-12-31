import type { Design } from '../design';
import { D2X3, D2X4, D2X6, DECK_PLY_T, LUMBER_T, OUT, SIDING_T, SPACING } from '../constants';
import { box, rect } from '../geometry';
import type { Layout } from '../types';
import { deck, paver, vinyl } from './base';
import { baysBetween, center, cut, startKit, wall, wallSheet, type Kit, type Wall } from './kit';
import { LID_ROOF_IN, nestBox, nestFrame, nestOpening, type NestBox } from './nestbox';
import {
  DOOR,
  innerWindow,
  popDoor,
  ramp,
  roost,
  windowMeshFt,
  windows,
  type WindowSlot,
} from './openings';
import {
  barnFace,
  bottomOf,
  framer,
  peakedHeight,
  peakedOutline,
  peakedTrim,
  plateOf,
  popTrim,
  SKIRT,
  THICK,
  type Body,
  type Span,
} from './peaked';
import { runEndMesh, runGate, runPanels, runPeak, runSides } from './peakedrun';
import { apron, underMesh } from './run';
import {
  ridgeHeights,
  steepEaveMeshFt,
  steepRoof,
  steepRoofSize,
  steepUnder,
  type SteepRoof,
} from './steep';
import { longSiding, longWall } from './walls';

/**
 * A walk-in coop on skids, with a steep roof and a door in the peaked end that faces front. It is
 * 6 ft 8 in wide so that each side of the roof is half a 10 ft panel. The walls are as tall as they
 * can be with a peak that still comes out of an 8 ft sheet of siding.
 */
const [W, D] = [80, 96] as const;
const DECK_TOP = 2 * D2X4;
const FLOOR = DECK_TOP + DECK_PLY_T;
const HEIGHT = 59;
const BODY: Body = { W, D, floor: FLOOR, height: HEIGHT, ridge: D2X6 };
const PLATE = plateOf(BODY);
const BOTTOM = bottomOf(BODY);
const STUDS = [0, 23.25, 47.25, 71.25, 94.5] as const;
const BAYS = baysBetween(STUDS);
/** The end walls fit between the side walls. */
const INNER: Span = [D2X4, W - D2X4];

/** The doorway starts at the floor. The bottom plate is cut out of it. */
const OPENING: Span = [25.75, 54.25];
const HEAD = 72;
/** Edges of the middle siding sheets, over a stud. The front ones hide behind the door's casing. */
const SEAMS = { front: [23.5, 56.5], back: [16, 64] } as const;

const WINDOW_HEAD = 54.625;
/** Middle of a window beside the door, from the corner. Its side stud fits against the corner's. */
const FRONT_WINDOW = 12.625;
const NESTS = { middle: D / 2, count: 3, z: FLOOR + 7.5, bottom: BOTTOM };
const RAMP = 30;
const ROOSTS = [62.75, 78.75] as const;
const ROOF = { length: 60, frontOverhang: 12 } as const;

/** The run starts at the outside of the coop's corner trim, and its length counts from the wall. */
const RUN = D + OUT;
/** Middle of the coop's back wall, where the ridge is joined over a post. */
const BACK_POST = D - D2X4 / 2;
/**
 * Joints in the roof plywood by length of run, over rafters, staggered, and chosen to need the
 * fewest sheets. Rafters are 24 in apart all the way back.
 */
const SHEETS: Record<number, NonNullable<SteepRoof['rows']>> = {
  0: { L: [[72], [24]], R: [[48], [72]] },
  96: {
    L: [
      [24, 72, 167.25],
      [48, 119.25],
    ],
    R: [
      [48, 119.25],
      [24, 95.25, 167.25],
    ],
  },
  144: {
    L: [
      [48, 95.25, 191.25],
      [24, 119.25, 215.25],
    ],
    R: [
      [72, 119.25, 215.25],
      [48, 95.25, 167.25],
    ],
  },
  192: {
    L: [
      [72, 119.25, 167.25, 239.25],
      [48, 143.25, 191.25, 263.25],
    ],
    R: [
      [24, 95.25, 191.25, 263.25],
      [72, 143.25, 215.25],
    ],
  },
};
/** The fascia comes in 8 ft lengths, joined on rafters. */
const FASCIA: Record<number, readonly number[]> = {
  0: [48],
  96: [72, 167.25],
  144: [72, 167.25],
  192: [72, 167.25, 239.25],
};
const GATE = { width: 36, height: 73, gap: 0.25 };

export function layoutGarden(design: Design): Layout {
  const kit = startKit('GAR');
  const run = design.run.kind === 'none' ? 0 : design.run.length;
  const sheet = (tag: string) => (u: number) => `${tag}-SIDING-${u < 48 ? 1 : 2}`;
  const front = wall('front', 0, 'wall-front', (u) =>
    u < SEAMS.front[0]
      ? 'FRONT-SIDING-L'
      : u > SEAMS.front[1]
        ? 'FRONT-SIDING-R'
        : 'FRONT-SIDING-M',
  );
  const back = wall('back', D, 'wall-back');
  const left = wall('left', 0, 'wall-left', sheet('LEFT'));
  const right = wall('right', W, 'wall-right', sheet('RIGHT'));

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

  const nests: NestBox = { ...NESTS, roof: design.roof };
  const side = { name: 'Side', length: D, height: HEIGHT, floor: FLOOR, studs: STUDS };
  longWall(kit, left, { ...side, tag: 'LEFT' });
  // The pair of studs beside the nests takes the place of two others.
  longWall(kit, right, { ...side, tag: 'RIGHT', skip: [1, 2, 3] });
  const nest = nestFrame(kit, right, FLOOR, HEIGHT, nests);
  const middle: Span = [STUDS[2], STUDS[2] + LUMBER_T];
  framer(kit, right)('RIGHT-CRIPPLE', 'Side cripple', middle, [nest.header, PLATE - LUMBER_T]);
  // The opening crosses the joint between two sheets of siding.
  right.holes.push(
    rect(nest.opening[0], 48, nests.z, nest.top),
    rect(48, nest.opening[1], nests.z, nest.top),
  );
  nestBox(kit, right, nests);

  frontWall(kit, front);
  backWall(kit, back);
  windows(kit, windowSlots({ front, left, right }), design.windows, FLOOR);
  // The chicken door opens into the run if there is one.
  const popWall = run ? back : left;
  const popBay = run ? BACK_BAYS[1]! : BAYS[3]!;
  popDoor(kit, popWall, popBay, FLOOR);
  popTrim(kit, popWall, center(popBay), FLOOR);
  ramp(kit, popWall, popBay, FLOOR, RAMP);
  door(kit, front);

  for (const [w, tag] of [
    [left, 'LEFT'],
    [right, 'RIGHT'],
  ] as const)
    longSiding(kit, w, 'Side siding', `${tag}-SIDING`, 2, BOTTOM, PLATE - BOTTOM);
  endSiding(kit, front, SEAMS.front);
  endSiding(kit, back, SEAMS.back);
  peakedTrim(kit, { front, back, left, right }, BODY, NESTS);

  const roostLength = W - 2 * D2X4;
  for (const [i, y] of ROOSTS.entries()) {
    const bar = box(D2X4, W - D2X4, y, y + D2X4, FLOOR + 30, FLOOR + 31.5);
    roost(kit, `ROOST-${i + 1}`, bar, roostLength);
  }
  const rafters = [
    ...STUDS,
    ...Array.from({ length: run / SPACING }, (_, i) => STUDS[4] + (i + 1) * SPACING),
  ];
  const posts = run ? [BACK_POST, ...runPosts(run)] : [];
  steepRoof(kit, {
    roof: design.roof,
    W,
    D: D + run,
    plate: PLATE,
    rafters,
    // Ties would be at head height. The ridge is a beam on a post at each end instead.
    tied: [],
    ridge: 'SPF-2x6',
    ridgeJoints: posts,
    rows: SHEETS[run]!,
    joints: FASCIA[run]!,
    ...ROOF,
  });
  if (run) roofedRun(kit, run);

  const coopSqFt = (W * D) / 144;
  const runSqFt = (W * run) / 144;
  return {
    design,
    parts: kit.parts,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt: coopSqFt + runSqFt,
      runSqFt,
      ...steepRoofSize(D + run, ROOF.length, ROOF.frontOverhang),
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 175,
      roostInches: 2 * roostLength,
      nestBoxes: NESTS.count,
      anchors: 4 + 2 * Math.ceil(run / 96),
      hardwareClothFt:
        steepEaveMeshFt(D + run) + windowMeshFt(design.windows) + 1 + (run ? runMeshFt(run) : 0),
      ...(run ? { runInside: [D2X4, W - D2X4, RUN, D + run - D2X4] as const } : {}),
    },
  };
}

/** Beside the nest box on the right, one on the left, then one on each side of the door. */
function windowSlots(walls: Record<'front' | 'left' | 'right', Wall>): WindowSlot[] {
  const { front, left, right } = walls;
  const head = WINDOW_HEAD;
  const beside = nestOpening(NESTS.count) / 2 + 2 * LUMBER_T;
  const edge = 2 * D2X4 - 2;
  const near = { wall: front, bay: { from: edge, to: KINGS[0] }, head };
  const far = { wall: front, bay: { from: KINGS[1] + LUMBER_T, to: W - edge }, head };
  const anywhere = [-Infinity, Infinity] as const;
  return [
    innerWindow({ wall: left, label: 'L', bay: BAYS[1]!, head }),
    innerWindow({
      wall: right,
      label: 'R1',
      bay: { from: LUMBER_T, to: NESTS.middle - beside },
      head,
    }),
    innerWindow({
      wall: right,
      label: 'R2',
      bay: { from: NESTS.middle + beside, to: D - LUMBER_T },
      head,
    }),
    { ...near, label: 'F1', at: FRONT_WINDOW, room: anywhere },
    { ...far, label: 'F2', at: W - FRONT_WINDOW, room: anywhere },
  ];
}

/** Near faces of the full studs on both sides of the door. */
const KINGS = [OPENING[0] - 2 * LUMBER_T, OPENING[1] + LUMBER_T] as const;

/** A stud that reaches the end rafter, cut to its slope. */
function peakedStud(
  { add }: Kit,
  w: Wall,
  tag: string,
  name: string,
  u: number,
  from: number,
  material: 'SPF-2x4' | 'PT-2x4' = 'SPF-2x4',
) {
  const under = steepUnder(W, PLATE);
  const [a, b] = [under(u), under(u + LUMBER_T)];
  const shape = wallSheet(w, THICK, [
    [u, from],
    [u + LUMBER_T, from],
    [u + LUMBER_T, b],
    [u, a],
  ]);
  const extra = { note: '37° top' };
  add(tag, name, w.assembly, material, cut(Math.max(a, b) - from), shape, 'frame', extra);
}

/** The door's header sits higher than the side walls, so the top plate stops at the studs beside it. */
function frontWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  const [o0, o1] = OPENING;
  const [k0, k1] = KINGS;
  const head = FLOOR + HEAD;
  const top: Span = [PLATE - LUMBER_T, PLATE];
  const [i0, i1] = INNER;
  wood('FRONT-PLATE-BOTTOM-1', 'Front bottom plate', [i0, o0], [FLOOR, base]);
  wood('FRONT-PLATE-BOTTOM-2', 'Front bottom plate', [o1, i1], [FLOOR, base]);
  wood('FRONT-PLATE-TOP-1', 'Front top plate', [i0, k0], top);
  wood('FRONT-PLATE-TOP-2', 'Front top plate', [k1 + LUMBER_T, i1], top);
  wood('FRONT-STUD-1', 'End stud', [i0, i0 + LUMBER_T], [base, top[0]]);
  wood('FRONT-STUD-2', 'End stud', [i1 - LUMBER_T, i1], [base, top[0]]);
  peakedStud(kit, w, 'FRONT-KING-1', 'Door stud', k0, base);
  peakedStud(kit, w, 'FRONT-KING-2', 'Door stud', k1, base);
  wood('DOOR-JACK-1', 'Door jack', [o0 - LUMBER_T, o0], [base, head]);
  wood('DOOR-JACK-2', 'Door jack', [o1, o1 + LUMBER_T], [base, head]);
  const over: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`DOOR-HEADER-${i + 1}`, 'Door header', over, [head, head + D2X4], [v, v + LUMBER_T]);
  ridgePost(kit, w, 'FRONT-POST', head + D2X4);
}

/** Studs under the joints in the back's siding. */
const BACK_SEAMS = SEAMS.back.map((u) => u - LUMBER_T / 2);
const BACK_STUDS = [
  INNER[0],
  BACK_SEAMS[0]!,
  (W - LUMBER_T) / 2,
  BACK_SEAMS[1]!,
  INNER[1] - LUMBER_T,
];
const BACK_BAYS = baysBetween(BACK_STUDS);

function backWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  const top: Span = [PLATE - LUMBER_T, PLATE];
  wood('BACK-PLATE-BOTTOM', 'Back plate', INNER, [FLOOR, base]);
  wood('BACK-PLATE-TOP', 'Back plate', INNER, top);
  BACK_STUDS.forEach((u, i) =>
    wood(`BACK-STUD-${i + 1}`, 'End stud', [u, u + LUMBER_T], [base, top[0]]),
  );
  BACK_SEAMS.forEach((u, i) =>
    peakedStud(kit, w, `BACK-GABLE-STUD-${i + 1}`, 'Gable stud', u, PLATE),
  );
  ridgePost(kit, w, 'BACK-POST', PLATE);
}

function ridgePost(kit: Kit, w: Wall, tag: string, from: number) {
  const [u0, u1] = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  framer(kit, w)(tag, 'Ridge post', [u0, u1], [from, ridgeHeights(W, PLATE, D2X6)[0]]);
}

/** A sheet in the middle that comes to a point, and a strip on each side of it. */
function endSiding({ add }: Kit, w: Wall, [s0, s1]: readonly [number, number]) {
  const [tag, name] = w.faces === 'front' ? ['FRONT', 'Front'] : ['BACK', 'Back'];
  const thick = [0, SIDING_T] as const;
  const spans = { L: [0, s0], M: [s0, s1], R: [s1, W] } as const;
  for (const id of ['M', 'L', 'R'] as const) {
    const span = spans[id];
    const holes = w.holes.filter((h) => h.every(([u]) => u >= span[0] && u <= span[1]));
    const shape = wallSheet(w, thick, peakedOutline(BODY, span), holes);
    const length = peakedHeight(BODY, span);
    const [title, source, note] =
      id === 'M'
        ? ([
            `${name} siding, middle`,
            cut(length),
            'comes to a point, notched for the ridge board',
          ] as const)
        : ([
            `${name} siding, side`,
            { kind: 'blank', id: `${tag}-sides`, name: `${name} siding sides`, length },
            'both from one sheet; the tops slope',
          ] as const);
    add(`${tag}-SIDING-${id}`, title, w.assembly, 'T111-19/32', source, shape, 'siding', { note });
  }
}

/** Siding on a 2x3 frame that fits the doorway with 1/4 in to spare, faced with 1x4s. */
function door(kit: Kit, w: Wall) {
  const [u0, u1] = [OPENING[0] - DOOR.lap, OPENING[1] + DOOR.lap];
  const [z0, z1] = [FLOOR - DOOR.lap, FLOOR + HEAD + DOOR.lap];
  const middle = z0 + 30;
  const leaf = rect(u0, u1, z0, z1);
  w.holes.push(leaf);
  kit.add(
    'WALK-IN-LEAF',
    'Walk-in door',
    'doors',
    'T111-19/32',
    { kind: 'cut-out', from: kit.id('FRONT-SIDING-M') },
    wallSheet(w, [0, SIDING_T], leaf),
    'siding',
  );
  const wood = framer(kit, { ...w, assembly: 'doors' });
  const gap = 0.25;
  const [a, b] = [OPENING[0] + gap, OPENING[1] - gap];
  const [low, high] = [FLOOR + gap, FLOOR + HEAD - gap];
  const flat = [-LUMBER_T, 0] as const;
  for (const [i, u] of [a, b - D2X3].entries())
    wood(`WALK-IN-STILE-${i + 1}`, 'Door stile', [u, u + D2X3], [low, high], flat, 'SPF-2x3');
  const across: Span = [a + D2X3, b - D2X3];
  for (const [i, z] of [low, middle + (D2X4 - D2X3) / 2, high - D2X3].entries())
    wood(`WALK-IN-RAIL-${i + 1}`, 'Door rail', across, [z, z + D2X3], flat, 'SPF-2x3');
  barnFace(kit, w, {
    u: [u0, u1],
    z: [z0, z1],
    skirt: BOTTOM + SKIRT,
    middle,
    hinges: [z0, middle, z1 - D2X4].map((z) => z + D2X4 / 2),
    latches: [z0 + 24, z0 + 42],
  });
}

/** Posts under the ridge between the coop and the end of the run, so no span is over 8 ft or so. */
const runPosts = (length: number) => (length > 96 ? [(BACK_POST + D + length) / 2] : []);

/** As wide as the coop and under the same roof, with a gate at the far end. */
function roofedRun(kit: Kit, length: number) {
  const end = D + length;
  runSides(kit, BODY, { y: [RUN, end], panels: runPanels(length), apronFrom: RUN });
  const far = wall('back', end, 'run-back');
  runEnd(kit, far);
  apron(kit, far, 'BACK', [0, W]);
  // Keeps the flock, and anything that digs, out of the space between the skids.
  underMesh(kit, wall('back', D, 'base'), 'UNDER-MESH-B', [0, W], [0, BOTTOM + 1.5]);

  const x = (W - D2X4) / 2;
  const top = ridgeHeights(W, PLATE, D2X6)[0];
  runPosts(length).forEach((y, i) => {
    const shape = box(x, x + D2X4, y - D2X4 / 2, y + D2X4 / 2, 0, top);
    kit.add(`RUN-POST-${i + 1}`, 'Run ridge post', 'run', 'PT-4x4', cut(top), shape, 'frame');
    paver(kit, `RUN-POST-${i + 1}`, W / 2, y, 'run');
  });
}

/** Framed like the coop's front, with a gate as tall as its door. */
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
  const top: Span = [PLATE - LUMBER_T, PLATE];
  wood('BOTTOM', 'Run end rail', INNER, [0, base]);
  const middle = (PLATE - LUMBER_T) / 2;
  const sides = [
    { corner: i0, jack: o0 - LUMBER_T, king: o0 - 2 * LUMBER_T },
    { corner: i1 - LUMBER_T, jack: o1, king: o1 + LUMBER_T },
  ];
  sides.forEach(({ corner, jack, king }, i) => {
    const n = i + 1;
    wood(`UPRIGHT-${n}`, 'Run end upright', [corner, corner + LUMBER_T], [base, top[0]]);
    peakedStud(kit, w, `RUN-END-KING-${n}`, 'Gate stud', king, base, 'PT-2x4');
    wood(`JACK-${n}`, 'Gate jack', [jack, jack + LUMBER_T], [base, head]);
    wood(`PLATE-${n}`, 'Run end top rail', i ? [king + LUMBER_T, i1] : [i0, king], top);
    const inside: Span = i ? [king + LUMBER_T, corner] : [corner + LUMBER_T, king];
    wood(`MID-${n}`, 'Run end mid rail', inside, [middle, middle + LUMBER_T]);
  });
  const over: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`HEADER-${i + 1}`, 'Gate header', over, [head, head + D2X4], [v, v + LUMBER_T]);
  const ridge = ridgeHeights(W, PLATE, D2X6)[0];
  wood('POST', 'Run end post', [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2], [head + D2X4, ridge]);
  runGate(kit, w, [o0 + gap, o1 - gap], [base + gap, head - gap]);
  runEndMesh(kit, w, BODY, opening, head);
}

/** Panels, two strips up to the peak at the end, the gate, the apron, and a strip under the coop. */
const runMeshFt = (length: number) =>
  (2 * runPanels(length) * (PLATE - LUMBER_T) +
    2 * runPeak(BODY) +
    GATE.height +
    (2 * length + W) / 2) /
    12 +
  1;
