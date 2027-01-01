import type { Design } from '../design';
import { D2X4, D2X6, DECK_PLY_T, LUMBER_T, OUT, SIDING_T, SPACING } from '../constants';
import { box, prism, rect } from '../geometry';
import type { Layout, Point } from '../types';
import { deck, paver, vinyl } from './base';
import { baysBetween, cut, startKit, wall, wallBox, wallSheet, type Kit, type Wall } from './kit';
import { acrossSeam, longWindow } from './longwindow';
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
  peakedHeight,
  peakedOutline,
  peakedTrim,
  plateOf,
  SKIRT,
  THICK,
  type Body,
  type Span,
} from './peaked';
import { peakedEnd, runEndMesh, runGate, runPanels, runPeak, runSides } from './peakedrun';
import { peakedStud, peakVent, ridgePost, ventJacks } from './peakframe';
import { apron, underMesh } from './run';
import { ridgeHeights, steepEaveMeshFt, steepRoof, steepRoofSize, type SteepRoof } from './steep';
import { walkInDoor } from './walkin';
import { longSiding, longWall } from './walls';

/**
 * A walk-in coop with a porch in front and a run behind, all under one steep roof. It is as wide as
 * Garden cottage, for the same roofing, but its walls are 18 in taller, so nobody ducks under the
 * beam of the porch. The peaks are pieces of siding of their own.
 */
const [W, D] = [80, 96] as const;
const PORCH = 48;
const DECK_TOP = 2 * D2X4;
const FLOOR = DECK_TOP + DECK_PLY_T;
const HEAD = 72;
/** The door's header fits right below the top plate. */
const HEIGHT = HEAD + D2X4 + LUMBER_T;
const BODY: Body = { W, D, floor: FLOOR, height: HEIGHT, ridge: D2X6 };
const PLATE = plateOf(BODY);
const BOTTOM = bottomOf(BODY);
const STUDS = [0, 23.25, 47.25, 71.25, 94.5] as const;
const BAYS = baysBetween(STUDS);
/** The end walls fit between the side walls. */
const INNER: Span = [D2X4, W - D2X4];
const TOP: Span = [PLATE - LUMBER_T, PLATE];

const OPENING: Span = [25.75, 54.25];
/** Near faces of the full studs on both sides of the door. */
const KINGS = [OPENING[0] - 2 * LUMBER_T, OPENING[1] + LUMBER_T] as const;
/** Joints in the siding, over a stud. The front ones hide behind the door's casing. */
const SEAMS = { front: [23.5, 56.5], back: [16, 64] } as const;
const PEAK_SEAMS = SEAMS.back;
const PEAK_STUDS = PEAK_SEAMS.map((u) => u - LUMBER_T / 2);
const BACK_STUDS = [INNER[0], PEAK_STUDS[0]!, ...ventJacks(W), PEAK_STUDS[1]!, INNER[1] - LUMBER_T];

const FRONT_HEAD = 66;
const FRONT_WINDOW = 12.625;
/** Top of the long window, under a header. The windows on the sides line up with it. */
const SIDE_HEAD = HEIGHT - LUMBER_T - D2X4;
const NESTS = { middle: D / 2, count: 3, z: FLOOR + 7.5, bottom: BOTTOM };
const RAMP = 30;
const ROOSTS = [62.75, 78.75] as const;
/** Six inches past the porch's front beam. */
const ROOF = { length: 60, frontOverhang: PORCH + 6 } as const;

/** The run starts at the outside of the coop's corner trim, and its length counts from the wall. */
const RUN = D + OUT;
/** Middle of the front and back walls, where the ridge is joined over a post. */
const POSTS = [D2X4 / 2, D - D2X4 / 2] as const;
/** Joints in the two rows of plywood on each slope and in the fascia, by length of run. */
const JOINTS: Record<number, readonly [readonly number[], readonly number[]]> = {
  0: [[24], [-23.25, 72]],
  96: [
    [24, 119.25],
    [-23.25, 72, 167.25],
  ],
  144: [
    [24, 119.25, 215.25],
    [-23.25, 72, 167.25],
  ],
  192: [
    [24, 119.25, 215.25],
    [-23.25, 72, 167.25, 263.25],
  ],
};
const GATE = { width: 36, height: 73, gap: 0.25 };

export function layoutPorch(design: Design): Layout {
  const kit = startKit('PCH');
  const run = design.run.kind === 'none' ? 0 : design.run.length;
  const sheet = (tag: string) => (u: number) => `${tag}-SIDING-${u < 48 ? 1 : 2}`;
  const front = wall('front', 0, 'wall-front', () => 'FRONT-SIDING-M');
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
  if (design.floor === 'vinyl') vinyl(kit, INNER, [D2X4, D - D2X4], FLOOR);

  const side = { name: 'Side', length: D, height: HEIGHT, floor: FLOOR, studs: STUDS };
  longWall(kit, left, { ...side, tag: 'LEFT' });
  // The pair of studs beside the nests takes the place of two others.
  longWall(kit, right, { ...side, tag: 'RIGHT', skip: [1, 2, 3] });
  const nests: NestBox = { ...NESTS, roof: design.roof };
  const nest = nestFrame(kit, right, FLOOR, HEIGHT, nests);
  longWindow(kit, right, NESTS, nest.header, TOP[0]);
  for (const [a, b] of acrossSeam(nest.opening)) right.holes.push(rect(a, b, nests.z, nest.top));
  nestBox(kit, right, nests);

  frontWall(kit, front);
  backWall(kit, back);
  windows(kit, windowSlots({ front, left, right }), design.windows, FLOOR);
  // The chicken door opens into the run if there is one.
  const popWall = run ? back : left;
  const popBay = run ? baysBetween(BACK_STUDS)[1]! : BAYS[3]!;
  popDoor(kit, popWall, popBay, FLOOR);
  ramp(kit, popWall, popBay, FLOOR, RAMP);
  const skirt = BOTTOM + SKIRT;
  walkInDoor(kit, front, { opening: OPENING, floor: FLOOR, head: HEAD, skirt, x: true });

  for (const [w, tag] of [
    [left, 'LEFT'],
    [right, 'RIGHT'],
  ] as const)
    longSiding(kit, w, 'Side siding', `${tag}-SIDING`, 2, BOTTOM, PLATE - BOTTOM);
  endSiding(kit, front, SEAMS.front);
  endSiding(kit, back, SEAMS.back);
  peakedTrim(kit, { front, back, left, right }, BODY, NESTS);
  for (const w of [front, back]) {
    const u: Span = [D2X4 - OUT, W + OUT - D2X4];
    const shape = wallBox(w, u, [SIDING_T, OUT], [PLATE - 0.75, PLATE - 0.75 + D2X4]);
    const tag = w === front ? 'BAND-F' : 'BAND-B';
    kit.add(tag, 'Band board', `trim-${w.faces}`, 'PINE-1x4', cut(u[1] - u[0]), shape, 'siding');
  }
  porch(kit);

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

  const [long, short] = JOINTS[run]!;
  const rows: NonNullable<SteepRoof['rows']> = { L: [long, short], R: [short, long] };
  steepRoof(kit, {
    roof: design.roof,
    W,
    D: D + run,
    plate: PLATE,
    rafters: [
      -PORCH,
      -PORCH / 2,
      ...STUDS,
      ...Array.from({ length: run / SPACING }, (_, i) => STUDS[4] + (i + 1) * SPACING),
    ],
    // The ridge is a beam on posts, so nothing crosses the coop at head height.
    tied: [],
    ridge: 'SPF-2x6',
    ridgeJoints: run ? [...POSTS, ...runPosts(run)] : [POSTS[0]],
    rows,
    joints: long,
    ...ROOF,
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
      footprintSqFt: coopSqFt + runSqFt + (W * PORCH) / 144,
      runSqFt,
      ...steepRoofSize(D + run, ROOF.length, ROOF.frontOverhang),
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 220,
      roostInches: 2 * roostLength,
      nestBoxes: NESTS.count,
      anchors: 6 + 2 * Math.ceil(run / 96),
      // One foot for the chicken door and half of one for the vent.
      hardwareClothFt:
        steepEaveMeshFt(D + run) + windowMeshFt(design.windows) + 1.5 + (run ? runMeshFt(run) : 0),
      ...(run ? { runInside: [INNER[0], INNER[1], RUN, D + run - D2X4] as const } : {}),
    },
  };
}

/** One on each side of the door, one on the left, then one on each side of the nest box. */
function windowSlots({ front, left, right }: Record<'front' | 'left' | 'right', Wall>) {
  const beside = nestOpening(NESTS.count) / 2 + 2 * LUMBER_T;
  const edge = 2 * D2X4 - 2;
  const room = [-Infinity, Infinity] as const;
  const near = { from: edge, to: KINGS[0] };
  const far = { from: KINGS[1] + LUMBER_T, to: W - edge };
  const ends = [
    { from: LUMBER_T, to: NESTS.middle - beside },
    { from: NESTS.middle + beside, to: D - LUMBER_T },
  ];
  const slots: WindowSlot[] = [
    { wall: front, label: 'F1', bay: near, head: FRONT_HEAD, at: FRONT_WINDOW, room },
    { wall: front, label: 'F2', bay: far, head: FRONT_HEAD, at: W - FRONT_WINDOW, room },
    innerWindow({ wall: left, label: 'L', bay: BAYS[1]!, head: SIDE_HEAD }),
    ...ends.map((bay, i) => innerWindow({ wall: right, label: `R${i + 1}`, bay, head: SIDE_HEAD })),
  ];
  return slots;
}

/** Studs in the peak, over the joints in its siding. */
const peakStuds = (kit: Kit, w: Wall, tag: string) =>
  PEAK_STUDS.forEach((u, i) =>
    peakedStud(kit, w, BODY, `${tag}-GABLE-STUD-${i + 1}`, 'Gable stud', u, PLATE),
  );

function frontWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  const [o0, o1] = OPENING;
  const head = FLOOR + HEAD;
  const [i0, i1] = INNER;
  wood('FRONT-PLATE-BOTTOM-1', 'Front bottom plate', [i0, o0], [FLOOR, base]);
  wood('FRONT-PLATE-BOTTOM-2', 'Front bottom plate', [o1, i1], [FLOOR, base]);
  wood('FRONT-PLATE-TOP', 'End top plate', INNER, TOP);
  for (const [i, u] of [i0, i1 - LUMBER_T].entries())
    wood(`FRONT-STUD-${i + 1}`, 'End stud', [u, u + LUMBER_T], [base, TOP[0]]);
  for (const [i, u] of KINGS.entries())
    wood(`FRONT-KING-${i + 1}`, 'Door stud', [u, u + LUMBER_T], [base, TOP[0]]);
  wood('DOOR-JACK-1', 'Door jack', [o0 - LUMBER_T, o0], [base, head]);
  wood('DOOR-JACK-2', 'Door jack', [o1, o1 + LUMBER_T], [base, head]);
  const over: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`DOOR-HEADER-${i + 1}`, 'Door header', over, [head, TOP[0]], [v, v + LUMBER_T]);
  peakStuds(kit, w, 'FRONT');
  ridgePost(kit, w, BODY, 'FRONT-POST', PLATE);
}

function backWall(kit: Kit, w: Wall) {
  const wood = framer(kit, w);
  const base = FLOOR + LUMBER_T;
  wood('BACK-PLATE-BOTTOM', 'Back bottom plate', INNER, [FLOOR, base]);
  wood('BACK-PLATE-TOP', 'End top plate', INNER, TOP);
  BACK_STUDS.forEach((u, i) =>
    wood(`BACK-STUD-${i + 1}`, 'End stud', [u, u + LUMBER_T], [base, TOP[0]]),
  );
  peakStuds(kit, w, 'BACK');
  ridgePost(kit, w, BODY, 'BACK-POST', peakVent(kit, w, BODY));
}

/** Three pieces up to the top plate, and three above it that come to a point. */
function endSiding({ add }: Kit, w: Wall, seams: readonly [number, number]) {
  const [tag, name] = w.faces === 'front' ? ['FRONT', 'Front'] : ['BACK', 'Back'];
  const thick = [0, SIDING_T] as const;
  const three = ([s0, s1]: readonly [number, number]) =>
    [
      ['M', [s0, s1]],
      ['L', [0, s0]],
      ['R', [s1, W]],
    ] as const;
  const within = ([a, b]: readonly [number, number], [low, high]: Span) =>
    w.holes.filter((h) => h.every(([u, z]) => u >= a && u <= b && z >= low && z <= high));
  const tall = PLATE - BOTTOM;
  for (const [id, span] of three(seams)) {
    const shape = wallSheet(
      w,
      thick,
      rect(span[0], span[1], BOTTOM, PLATE),
      within(span, [BOTTOM, PLATE]),
    );
    const [title, source, note] =
      id === 'M'
        ? [`${name} siding, middle`, cut(tall), '']
        : [
            `${name} siding, side`,
            {
              kind: 'blank',
              id: `${tag}-sides`,
              name: `${name} siding sides`,
              length: tall,
            } as const,
            'both from one sheet',
          ];
    const extra = note ? { note } : {};
    add(`${tag}-SIDING-${id}`, title, w.assembly, 'T111-19/32', source, shape, 'siding', extra);
  }
  for (const [id, span] of three(PEAK_SEAMS)) {
    const outline = peakedOutline(BODY, span, PLATE);
    const shape = wallSheet(w, thick, outline, within(span, [PLATE, Infinity]));
    const length = peakedHeight(BODY, span, PLATE);
    // Turned end for end, the four corner pieces fit in two columns.
    const edge = peakedHeight(BODY, [0, 0], PLATE);
    const [title, source, note] =
      id === 'M'
        ? ['Peak siding', cut(length), 'comes to a point, notched for the ridge board']
        : [
            'Peak siding, corner',
            {
              kind: 'blank',
              id: 'peak-corners',
              name: 'Peak siding corners',
              length: length + edge + 1 / 8,
            } as const,
            'all four from one piece; the tops slope',
          ];
    add(`${tag}-PEAK-${id}`, title, w.assembly, 'T111-19/32', source, shape, 'siding', { note });
  }
}

const BRACE = 18;

/** Four posts, beams level with the side walls, and a floor one step below the door. */
function porch(kit: Kit) {
  const wood = (
    tag: string,
    name: string,
    material: 'PT-4x4' | 'PT-2x4',
    length: number,
    shape: ReturnType<typeof box>,
    layer: 'frame' | 'floor' = 'frame',
  ) => kit.add(`PORCH-${tag}`, name, 'porch', material, cut(length), shape, layer);
  const [far, near] = [-PORCH, -OUT];
  const under = PLATE - D2X4;
  const sides = [0, W - D2X4] as const;
  const [y0, y1] = [far + D2X4, near] as const;
  for (const [i, x] of sides.entries()) {
    const tag = 'LR'[i];
    wood(`POST-${tag}1`, 'Porch post', 'PT-4x4', under, box(x, x + D2X4, far, y0, 0, under));
    wood(
      `POST-${tag}2`,
      'Porch post',
      'PT-4x4',
      under,
      box(x, x + D2X4, near - D2X4, near, 0, under),
    );
    wood(
      `BEAM-${tag}`,
      'Porch side beam',
      'PT-4x4',
      y1 - y0,
      box(x, x + D2X4, y0, y1, under, PLATE),
    );
  }
  wood('BEAM-F', 'Porch front beam', 'PT-4x4', W, box(0, W, far, y0, under, PLATE));
  const ridge = ridgeHeights(W, PLATE, D2X6)[0];
  const middle = (W - D2X4) / 2;
  const post = box(middle, middle + D2X4, far, y0, PLATE, ridge);
  wood('RIDGE-POST', 'Porch ridge post', 'PT-4x4', ridge - PLATE, post);

  const reach = BRACE * Math.SQRT1_2;
  const inner = reach - D2X4 * Math.SQRT2;
  const brace = (tag: string, axis: 'x' | 'y', from: number, start: number, toward: 1 | -1) => {
    const at = (d: number) => start + toward * d;
    const outline: Point[] = [
      [at(0), under - reach],
      [at(reach), under],
      [at(inner), under],
      [at(0), under - inner],
    ];
    const shape = prism(axis, from, from + LUMBER_T, outline);
    const note = { note: '45° both ends' };
    kit.add(
      `PORCH-BRACE-${tag}`,
      'Porch brace',
      'porch',
      'PT-2x4',
      cut(BRACE),
      shape,
      'frame',
      note,
    );
  };
  brace('F1', 'y', far + 1, D2X4, 1);
  brace('F2', 'y', far + 1, W - D2X4, -1);
  for (const [i, x] of sides.entries()) {
    brace(`${'LR'[i]}1`, 'x', x + 1, y0, 1);
    brace(`${'LR'[i]}2`, 'x', x + 1, near - D2X4, -1);
  }

  // The floor fits between the posts.
  const gap = 0.375;
  const boards = 12;
  const deep = boards * (D2X4 + gap) - gap;
  const inside: Span = [D2X4, W - D2X4];
  for (const [i, x] of [inside[0], middle, inside[1] - D2X4].entries())
    wood(
      `SLEEPER-${i + 1}`,
      'Porch sleeper',
      'PT-4x4',
      deep,
      box(x, x + D2X4, far, far + deep, 0, D2X4),
    );
  for (let i = 0; i < boards; i++) {
    const y = far + i * (D2X4 + gap);
    const shape = box(...inside, y, y + D2X4, D2X4, D2X4 + LUMBER_T);
    wood(`BOARD-${i + 1}`, 'Porch board', 'PT-2x4', inside[1] - inside[0], shape, 'floor');
  }
  // Each one at a side holds up a post and the end of a sleeper.
  for (const [i, x] of [D2X4 / 2, W / 2, W - D2X4 / 2].entries())
    for (const [k, y] of [far + 1.75, -6.25].entries())
      paver(kit, `PORCH-${'LMR'[i]}${k + 1}`, x, y, 'porch');
}

/** Posts under the ridge between the coop and the end of the run, so no span is over 8 ft or so. */
const runPosts = (length: number) => (length > 96 ? [(POSTS[1] + D + length) / 2] : []);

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
  wood('BOTTOM', 'Run end rail', INNER, [0, base]);
  wood('TOP', 'Run end rail', INNER, TOP);
  const middle = TOP[0] / 2;
  const sides = [
    { corner: i0, jack: o0 - LUMBER_T, king: o0 - 2 * LUMBER_T },
    { corner: i1 - LUMBER_T, jack: o1, king: o1 + LUMBER_T },
  ];
  sides.forEach(({ corner, jack, king }, i) => {
    const n = i + 1;
    wood(`UPRIGHT-${n}`, 'Run end upright', [corner, corner + LUMBER_T], [base, TOP[0]]);
    wood(`KING-${n}`, 'Gate stud', [king, king + LUMBER_T], [base, TOP[0]]);
    wood(`JACK-${n}`, 'Gate jack', [jack, jack + LUMBER_T], [base, head]);
    const inside: Span = i ? [king + LUMBER_T, corner] : [corner + LUMBER_T, king];
    wood(`MID-${n}`, 'Run end mid rail', inside, [middle, middle + LUMBER_T]);
  });
  const over: Span = [o0 - LUMBER_T, o1 + LUMBER_T];
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(`HEADER-${i + 1}`, 'Gate header', over, [head, head + D2X4], [v, v + LUMBER_T]);
  const post: Span = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  // Carries the ridge down to the header.
  wood('CRIPPLE', 'Gate cripple', post, [head + D2X4, TOP[0]]);
  wood('POST', 'Run end post', post, [PLATE, ridgeHeights(W, PLATE, D2X6)[0]]);
  runGate(kit, w, [o0 + gap, o1 - gap], [base + gap, head - gap]);
  runEndMesh(kit, w, peakedEnd(BODY), opening, head);
}

/** Panels, two strips up to the peak at the end, the gate, the apron, and a strip under the coop. */
const runMeshFt = (length: number) =>
  (2 * runPanels(length) * TOP[0] + 2 * runPeak(BODY) + GATE.height + (2 * length + W) / 2) / 12 +
  1;
