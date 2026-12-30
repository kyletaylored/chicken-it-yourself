import type { Design } from '../design';
import {
  D2X3,
  D2X4,
  DECK_PLY_T,
  FULL_LAP,
  KERF,
  LUMBER_T,
  OUT,
  SIDING_T,
  TRIM_1X2,
} from '../constants';
import { box, braces, rect } from '../geometry';
import type { Layout, Point } from '../types';
import { baseFrame, deck, legBraces, legs, paver, vinyl } from './base';
import {
  baysBetween,
  center,
  cut,
  hardware,
  ITEM,
  startKit,
  wall,
  wallBox,
  wallSheet,
  type Kit,
  type Wall,
} from './kit';
import { LID_ROOF_IN, nestBox, nestFrame, nestOpening, type NestBox } from './nestbox';
import { DOOR, innerWindow, POP, popDoor, ramp, roost, windowMeshFt, windows } from './openings';
import { apron, panel, underMesh } from './run';
import {
  RAFTER_V,
  ridgeHeights,
  steepEaveMeshFt,
  steepRoof,
  steepRoofSize,
  steepUnder,
} from './steep';
import { longWall } from './walls';

/** A raised 4x6 coop. A peaked end faces front, and the roof can carry on over a run behind it. */
const W = 48;
const D = 72;
const LEG = 18.5;
const FLOOR = LEG + DECK_PLY_T;
const HEIGHT = 54;
/** Top of the wall plates. */
const PLATE = FLOOR + HEIGHT;
const BOTTOM = FLOOR - FULL_LAP;
const STUDS = [0, 23.25, 47.25, 70.5] as const;
const LEG_BRACE = 16;

/** Barn door. Its opening is 26 in wide, from the top of the curb to the bottom of the header. */
const OPENING = [11, 37] as const;
const SILL = LUMBER_T + D2X4;
const HEAD = HEIGHT - D2X4;
/** Tops of the window openings above the floor, as high as the eaves allow. */
const WINDOW_HEAD = 49.625;
const NESTS = { middle: 36, count: 3, z: FLOOR + 7.5, bottom: BOTTOM };
const ROOST_X = 13;
const RAMP = 42;

/** The corner boards on the sides stop under the rafters. The ones on the ends go up to the roof. */
const CORNER = { sides: HEIGHT + FULL_LAP - 2.125, ends: HEIGHT + FULL_LAP + 2 };
/** The run starts at the outside of the coop's corner trim. */
const RUN = D + OUT;
/** Middle of the rafters where full sheets of roof plywood end, 8 ft from the front of the roof. */
const ROOF_JOINT = 90;
const UNDER_MESH = 16;
const GAP = 0.25;

export function layoutFarmhouse(design: Design): Layout {
  const kit = startKit('FARM');
  const run = design.run.kind === 'none' ? 0 : design.run.length;
  const sheet = (side: 'L' | 'R') => (u: number) => `SIDE-${side}-SIDING-${u < 48 ? 1 : 2}`;
  const front = wall('front', 0, 'wall-front', () => 'FRONT-SIDING');
  const back = wall('back', D, 'wall-back', () => 'BACK-SIDING');
  const left = wall('left', 0, 'wall-left', sheet('L'));
  const right = wall('right', W, 'wall-right', sheet('R'));

  legs(kit, [1.5, 43], [1.5, (D - D2X4) / 2, D - 5], LEG);
  legBraces(kit, W, D, LEG, LEG_BRACE);
  deck(kit, {
    x: [0, W],
    y: [0, D],
    rims: 'y',
    joists: STUDS,
    top: LEG,
    sheets: [[0, W, 0, D]],
  });
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, W - D2X4], [D2X4, D - D2X4], FLOOR);

  const nests: NestBox = { ...NESTS, roof: design.roof };
  const side = { name: 'Side', length: D, height: HEIGHT, floor: FLOOR, studs: STUDS };
  longWall(kit, left, { ...side, tag: 'LEFT' });
  longWall(kit, right, { ...side, tag: 'RIGHT', skip: [1, 2] });
  const nest = nestFrame(kit, right, FLOOR, HEIGHT, nests);
  for (const i of [1, 2]) {
    const [u, top] = [STUDS[i]!, PLATE - LUMBER_T];
    const shape = wallBox(right, [u, u + LUMBER_T], [-D2X4, 0], [nest.header, top]);
    const length = cut(top - nest.header);
    kit.add(`RIGHT-CRIPPLE-${i}`, 'Side cripple', 'wall-right', 'SPF-2x4', length, shape, 'frame');
  }
  // The opening crosses the joint between two sheets of siding.
  right.holes.push(
    rect(nest.opening[0], 48, nests.z, nest.top),
    rect(48, nest.opening[1], nests.z, nest.top),
  );
  const middleBay = baysBetween(STUDS)[1]!;
  const slot = { bay: middleBay, head: WINDOW_HEAD };
  windows(
    kit,
    [
      innerWindow({ ...slot, wall: left, label: 'L2' }),
      innerWindow({ ...slot, wall: right, label: 'R2' }),
    ],
    design.windows,
    FLOOR,
  );
  nestBox(kit, right, nests);

  frontWall(kit, front);
  barnDoor(kit, front);
  const backStuds = [D2X4, W / 2 - LUMBER_T / 2, W - D2X4 - LUMBER_T] as const;
  endWall(kit, back, 'Back', backStuds, [LUMBER_T, HEIGHT - LUMBER_T]);
  endPlate(kit, back, 'BACK-PLATE-TOP', 'Back plate', [HEIGHT - LUMBER_T, HEIGHT]);
  const popBay = baysBetween(backStuds)[1]!;
  popDoor(kit, back, popBay, FLOOR);
  popTrim(kit, back, center(popBay));
  ramp(kit, back, popBay, FLOOR, RAMP);

  sideSiding(kit, left, right);
  endSiding(kit, front, 'FRONT-SIDING', 'End siding');
  endSiding(kit, back, 'BACK-SIDING', 'End siding');
  trim(kit, [front, back, left, right]);

  const roostLength = D - 2 * D2X4;
  const bar = box(ROOST_X, ROOST_X + D2X4, D2X4, D - D2X4, FLOOR + 24, FLOOR + 25.5);
  roost(kit, 'ROOST', bar, roostLength);

  const rafters = [...STUDS, ...(run ? runRafters(run) : [])];
  const ends = run ? 3 : 2;
  steepRoof(kit, {
    roof: design.roof,
    W,
    D: D + run,
    plate: PLATE,
    rafters,
    // The end walls and the end of the run tie the others.
    tied: rafters.filter((_, i) => i !== 0 && i !== STUDS.length - 1 && i !== rafters.length - 1),
    ...(run ? { joint: ROOF_JOINT, ridgeJoint: D - D2X4 / 2 } : {}),
  });
  if (run) roofedRun(kit, run, { front, left, right });

  const coopSqFt = (W * D) / 144;
  // The space under the coop belongs to the run.
  const runSqFt = run ? (W * (D + run)) / 144 : 0;
  return {
    design,
    parts: kit.parts,
    facts: {
      model: design.model,
      coopFloorSqFt: coopSqFt,
      footprintSqFt: run ? runSqFt : coopSqFt,
      runSqFt,
      ...steepRoofSize(D + run),
      lidRoofIn: LID_ROOF_IN,
      sidingSqFt: 110,
      roostInches: roostLength,
      nestBoxes: NESTS.count,
      anchors: 2 * ends,
      hardwareClothFt:
        steepEaveMeshFt(D + run) + windowMeshFt(design.windows) + 1 + (run ? runMeshFt(run) : 0),
      ...(run ? { runInside: [D2X4, W - D2X4, RUN, RUN + run - D2X4] as const } : {}),
    },
  };
}

type Span = readonly [number, number];
const THICK = [-D2X4, 0] as const;
/** The end walls fit between the side walls. */
const INNER: Span = [D2X4, W - D2X4];

function endPlate({ add }: Kit, w: Wall, tag: string, name: string, [z0, z1]: Span) {
  const shape = wallBox(w, INNER, THICK, [FLOOR + z0, FLOOR + z1]);
  add(tag, name, w.assembly, 'SPF-2x4', cut(INNER[1] - INNER[0]), shape, 'frame');
}

/** The bottom plate, the studs, and a post that holds up the ridge. */
function endWall(kit: Kit, w: Wall, name: string, studs: readonly number[], [z0, z1]: Span) {
  const tag = name.toUpperCase();
  const wood = (id: string, part: string, u: number, [a, b]: Span) =>
    kit.add(
      `${tag}-${id}`,
      part,
      w.assembly,
      'SPF-2x4',
      cut(b - a),
      wallBox(w, [u, u + LUMBER_T], THICK, [a, b]),
      'frame',
    );
  endPlate(kit, w, `${tag}-PLATE-BOTTOM`, `${name} plate`, [0, LUMBER_T]);
  studs.forEach((u, i) => wood(`STUD-${i + 1}`, `${name} stud`, u, [FLOOR + z0, FLOOR + z1]));
  wood('POST', 'Ridge post', (W - LUMBER_T) / 2, [PLATE, ridgeHeights(W, PLATE)[0]]);
}

/** Its doubled header takes the place of a top plate, and all four studs stand under it. */
function frontWall(kit: Kit, w: Wall) {
  const [o0, o1] = OPENING;
  const studs = [INNER[0], o0 - LUMBER_T, o1, INNER[1] - LUMBER_T];
  endWall(kit, w, 'Front', studs, [LUMBER_T, HEAD]);
  const wood = (tag: string, name: string, u: Span, v: number, z: number) =>
    kit.add(
      tag,
      name,
      w.assembly,
      'SPF-2x4',
      cut(u[1] - u[0]),
      wallBox(w, u, [v, v + LUMBER_T], [FLOOR + z, FLOOR + z + D2X4]),
      'frame',
    );
  wood('DOOR-HEADER-1', 'Door header', INNER, -LUMBER_T, HEAD);
  wood('DOOR-HEADER-2', 'Door header', INNER, -D2X4, HEAD);
  wood('DOOR-CURB', 'Door curb', OPENING, -LUMBER_T, LUMBER_T);
}

/** The siding cut out of the wall, with 1x4s in a frame and an X on its face. */
function barnDoor(kit: Kit, w: Wall) {
  const [u0, u1] = [OPENING[0] - DOOR.lap, OPENING[1] + DOOR.lap];
  const [z0, z1] = [FLOOR + SILL - DOOR.lap, FLOOR + HEAD + DOOR.lap];
  const height = z1 - z0;
  w.holes.push(rect(u0, u1, z0, z1));
  kit.add(
    'DOOR-LEAF',
    'Access door',
    'doors',
    'T111-19/32',
    { kind: 'cut-out', from: kit.id('FRONT-SIDING') },
    wallBox(w, [u0, u1], [0, SIDING_T], [z0, z1]),
    'siding',
  );
  const inside = [OPENING[0] + 0.75, OPENING[1] - 0.75] as const;
  for (const [i, z] of [z0 + 3, z1 - 3 - D2X3].entries())
    kit.add(
      `DOOR-BATTEN-${i + 1}`,
      'Access door batten',
      'doors',
      'SPF-2x3',
      cut(inside[1] - inside[0]),
      wallBox(w, inside, [-LUMBER_T, 0], [z, z + D2X3]),
      'frame',
      { note: 'on the inside, for the hinge screws' },
    );

  const out = [SIDING_T, OUT] as const;
  const face = (tag: string, name: string, length: number, outline: readonly Point[], note = '') =>
    kit.add(
      tag,
      name,
      'doors',
      'PINE-1x4',
      cut(length),
      wallSheet(w, out, outline),
      'siding',
      note ? { note } : {},
    );
  const [a0, a1] = [u0 + D2X4, u1 - D2X4];
  const [b0, b1] = [z0 + D2X4, z1 - D2X4];
  face('DOOR-STILE-1', 'Barn door stile', height, rect(u0, a0, z0, z1));
  face('DOOR-STILE-2', 'Barn door stile', height, rect(a1, u1, z0, z1));
  face('DOOR-RAIL-1', 'Barn door rail', a1 - a0, rect(a0, a1, z0, b0));
  face('DOOR-RAIL-2', 'Barn door rail', a1 - a0, rect(a0, a1, b1, z1));
  braces([a0, a1], [b0, b1], D2X4, true).forEach(({ outline, length }, i) =>
    face(
      `DOOR-X-${i + 1}`,
      i ? 'Barn door short brace' : 'Barn door brace',
      length,
      outline,
      i ? 'cut to meet the long brace' : 'from the bottom hinge up to the latch side',
    ),
  );

  // Casing on the wall around it, down to the skirt boards.
  const skirt = BOTTOM + D2X4;
  const casing = (tag: string, length: number, outline: readonly Point[]) =>
    kit.add(
      `DOOR-TRIM-${tag}`,
      'Door trim',
      'trim-front',
      'PINE-1x4',
      cut(length),
      wallSheet(w, out, outline),
      'siding',
    );
  casing('L', z1 - skirt, rect(u0 - D2X4, u0, skirt, z1));
  casing('R', z1 - skirt, rect(u1, u1 + D2X4, skirt, z1));
  casing('TOP', u1 - u0 + 2 * D2X4, rect(u0 - D2X4, u1 + D2X4, z1, z1 + D2X4));

  strapHinges(kit, w, 'DOOR', 'doors', u0, [z0 + D2X4 / 2, z1 - D2X4 / 2], 1);
  for (const [i, z] of [z0 + 22, z0 + 34].entries())
    hardware(kit, w, `DOOR-LATCH-${i + 1}`, 'Latch', 'doors', {
      u: [u1 - 2.5, u1 + 1.5],
      z: [z - 1, z + 1],
      v: OUT,
    });
}

/** A pair of strap hinges, long arm toward the door or gate. */
function strapHinges(
  kit: Kit,
  w: Wall,
  tag: string,
  assembly: 'doors' | 'gate',
  edge: number,
  heights: readonly number[],
  toward: 1 | -1,
  v = OUT,
) {
  heights.forEach((z, i) => {
    const [a, b] = [edge - 1.5 * toward, edge + 9 * toward];
    hardware(kit, w, `${tag}-HINGE-${i + 1}`, 'Strap hinge', assembly, {
      u: [Math.min(a, b), Math.max(a, b)],
      z: [z - 0.8, z + 0.8],
      v,
    });
  });
}

function popTrim({ add }: Kit, w: Wall, middle: number) {
  const [u0, u1] = [middle - POP.width / 2, middle + POP.width / 2];
  const [z0, z1] = [FLOOR + POP.sill, FLOOR + POP.sill + POP.height];
  const strip = (tag: string, length: number, u: Span, z: Span) =>
    add(
      `POP-TRIM-${tag}`,
      'Pop door trim',
      `trim-${w.faces}`,
      'PINE-1x2',
      cut(length),
      wallBox(w, u, [SIDING_T, OUT], z),
      'siding',
    );
  strip('L', POP.height, [u0 - TRIM_1X2, u0], [z0, z1]);
  strip('R', POP.height, [u1, u1 + TRIM_1X2], [z0, z1]);
  strip('TOP', POP.width + 2 * TRIM_1X2, [u0 - TRIM_1X2, u1 + TRIM_1X2], [z1, z1 + TRIM_1X2]);
}

/** One full sheet and half of another on each side. The two halves come from one sheet. */
function sideSiding({ add }: Kit, left: Wall, right: Wall) {
  const height = PLATE - BOTTOM;
  for (const w of [left, right]) {
    const tag = `SIDE-${w.faces === 'left' ? 'L' : 'R'}-SIDING`;
    const holes = (from: number, to: number) =>
      w.holes.filter((h) => h.every(([u]) => u >= from && u <= to));
    const shape = (from: number, to: number) =>
      wallSheet(w, [0, SIDING_T], rect(from, to, BOTTOM, PLATE), holes(from, to));
    add(`${tag}-1`, 'Side siding', w.assembly, 'T111-19/32', cut(height), shape(0, 48), 'siding');
    add(
      `${tag}-2`,
      'Side siding, half width',
      w.assembly,
      'T111-19/32',
      { kind: 'blank', id: 'side-halves', name: 'Side siding halves', length: height },
      shape(48, D - KERF / 2),
      'siding',
      { note: 'rip this piece down the middle; the cut edges go at the back corners' },
    );
  }
}

/** One sheet with a point, notched at the top for the ridge board. */
function endSiding({ add }: Kit, w: Wall, tag: string, name: string) {
  const under = steepUnder(W, PLATE);
  const roof = (x: number) => under(x) + RAFTER_V;
  const [r0, r1] = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2];
  const notch = ridgeHeights(W, PLATE)[0];
  const outline: Point[] = [
    [0, BOTTOM],
    [W, BOTTOM],
    [W, roof(W)],
    [r1, roof(r1)],
    [r1, notch],
    [r0, notch],
    [r0, roof(r0)],
    [0, roof(0)],
  ];
  add(
    tag,
    name,
    w.assembly,
    'T111-19/32',
    cut(roof(r0) - BOTTOM),
    wallSheet(w, [0, SIDING_T], outline, w.holes),
    'siding',
    { note: 'comes to a point, 61-1/2 in at both edges, notched for the ridge board' },
  );
}

/** Corner boards, and skirt boards between them around the bottom. */
function trim({ add }: Kit, [front, back, left, right]: readonly [Wall, Wall, Wall, Wall]) {
  const out = [SIDING_T, OUT] as const;
  const corner = (w: Wall, tag: string, u: number, length: number) =>
    add(
      `TRIM-${tag}`,
      'Corner trim',
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(length),
      wallBox(w, [u, u + D2X4], out, [BOTTOM, BOTTOM + length]),
      'siding',
    );
  const skirt = (w: Wall, tag: string, u: Span) =>
    add(
      `SKIRT-${tag}`,
      'Skirt board',
      `trim-${w.faces}`,
      'PINE-1x4',
      cut(u[1] - u[0]),
      wallBox(w, u, out, [BOTTOM, BOTTOM + D2X4]),
      'siding',
    );
  // The boards on the ends cover the edges of the boards on the sides.
  const ends: Span = [-OUT, W + OUT - D2X4];
  for (const [tag, w] of [
    ['F', front],
    ['B', back],
  ] as const) {
    corner(w, `${tag}L`, ends[0], CORNER.ends);
    corner(w, `${tag}R`, ends[1], CORNER.ends);
    skirt(w, tag, [ends[0] + D2X4, ends[1]]);
  }
  const sides: Span = [-SIDING_T, D + SIDING_T - D2X4];
  for (const [tag, w] of [
    ['L', left],
    ['R', right],
  ] as const) {
    corner(w, `${tag}F`, sides[0], CORNER.sides);
    corner(w, `${tag}B`, sides[1], CORNER.sides);
  }
  const clear: Span = [sides[0] + D2X4, sides[1]];
  skirt(left, 'L', clear);
  const box = nestBoxSpan();
  skirt(right, 'R1', [clear[0], box[0]]);
  skirt(right, 'R2', [box[1], clear[1]]);
}

function nestBoxSpan(): Span {
  const half = nestOpening(NESTS.count) / 2 + SIDING_T;
  return [NESTS.middle - half, NESTS.middle + half];
}

/** From where the roof plywood is joined to the end of the run, no more than 24 in apart. */
function runRafters(length: number): number[] {
  const first = ROOF_JOINT - LUMBER_T / 2;
  const last = RUN + length - LUMBER_T;
  const n = Math.ceil((last - first) / 24);
  return Array.from({ length: n + 1 }, (_, i) => first + (i * (last - first)) / n);
}

const runPanels = (length: number) => Math.ceil(length / 48);

/** As wide as the coop and under the same roof, with a gate at the far end. */
function roofedRun(kit: Kit, length: number, coop: Record<'front' | 'left' | 'right', Wall>) {
  const { add } = kit;
  const end = RUN + length;
  const count = runPanels(length);
  const width = length / count;
  for (const [tag, faces, at, x] of [
    ['L', 'left', 0, D2X4 / 2],
    ['R', 'right', W, W - D2X4 / 2],
  ] as const) {
    const w = wall(faces, at, `run-${faces}`);
    for (let i = 0; i < count; i++)
      panel(kit, w, {
        tag: `RUN-${tag}${i + 1}`,
        name: 'Run side',
        u: RUN + i * width,
        width,
        height: PLATE - LUMBER_T,
      });
    // Ties the panels together and carries the rafters.
    const plate = wallBox(w, [RUN, end], THICK, [PLATE - LUMBER_T, PLATE]);
    add(`RUN-PLATE-${tag}`, 'Run top plate', w.assembly, 'PT-2x4', cut(length), plate, 'frame');
    // Clear of the ones under the coop's back legs.
    paver(kit, `RUN-${tag}0`, x, RUN + 8, 'run');
    for (let i = 1; i <= count; i++)
      paver(kit, `RUN-${tag}${i}`, x, RUN + i * width - (i === count ? 4 : 0), 'run');
    apron(kit, w, faces.toUpperCase(), [0, end]);
  }
  runEnd(kit, wall('back', end, 'run-back'));
  apron(kit, coop.front, 'FRONT', [0, W]);
  apron(kit, wall('back', end, 'run-back'), 'BACK', [0, W]);

  // The space under the coop is open to the run and closed on its other three sides.
  baseFrame(kit, W, D, [0, W - LUMBER_T]);
  underMesh(kit, coop.front, 'UNDER-MESH-F', [0, W], [0, UNDER_MESH]);
  underMesh(kit, coop.left, 'UNDER-MESH-L', [0, RUN], [0, UNDER_MESH]);
  underMesh(kit, coop.right, 'UNDER-MESH-R', [0, RUN], [0, UNDER_MESH]);
}

function runEnd(kit: Kit, w: Wall) {
  const { add } = kit;
  const wood = (tag: string, name: string, length: number, u: Span, z: Span, v: Span = THICK) =>
    add(`RUN-END-${tag}`, name, w.assembly, 'PT-2x4', cut(length), wallBox(w, u, v, z), 'frame');
  const head = PLATE - D2X4;
  const [i0, i1] = INNER;
  wood('BOTTOM', 'Run end rail', i1 - i0, INNER, [0, LUMBER_T]);
  wood('UPRIGHT-1', 'Run end upright', head - LUMBER_T, [i0, i0 + LUMBER_T], [LUMBER_T, head]);
  wood('UPRIGHT-2', 'Run end upright', head - LUMBER_T, [i1 - LUMBER_T, i1], [LUMBER_T, head]);
  wood('HEADER', 'Run end header', i1 - i0, INNER, [head, PLATE], [-LUMBER_T, 0]);
  const ridge = ridgeHeights(W, PLATE)[0];
  const post = [(W - LUMBER_T) / 2, (W + LUMBER_T) / 2] as const;
  wood('POST', 'Ridge post', ridge - PLATE, post, [PLATE, ridge]);

  // The gate fills the space between the uprights.
  const opening = [i0 + LUMBER_T, i1 - LUMBER_T] as const;
  const [u0, u1] = [opening[0] + GAP, opening[1] - GAP];
  const [z0, z1] = [LUMBER_T + GAP, head - GAP];
  const flat = [-LUMBER_T, 0] as const;
  const piece = (tag: string, name: string, length: number, outline: readonly Point[], note = '') =>
    add(
      `GATE-${tag}`,
      name,
      'gate',
      'PT-2x4',
      cut(length),
      wallSheet(w, flat, outline),
      'frame',
      note ? { note } : {},
    );
  const [a0, a1] = [u0 + D2X4, u1 - D2X4];
  piece('STILE-1', 'Gate stile', z1 - z0, rect(u0, a0, z0, z1));
  piece('STILE-2', 'Gate stile', z1 - z0, rect(a1, u1, z0, z1));
  piece('RAIL-1', 'Gate rail', a1 - a0, rect(a0, a1, z0, z0 + D2X4));
  piece('RAIL-2', 'Gate rail', a1 - a0, rect(a0, a1, z1 - D2X4, z1));
  const [brace] = braces([a0, a1], [z0 + D2X4, z1 - D2X4], D2X4, false);
  const note = 'from the bottom hinge up to the latch side';
  piece('BRACE', 'Gate brace', brace!.length, brace!.outline, note);
  const mesh = [0, 0.1] as const;
  const loose = { solid: false };
  const inGate = wallBox(w, [u0, u1], mesh, [z0, z1]);
  add('GATE-MESH', 'Gate mesh', 'gate', 'HC', ITEM, inGate, 'mesh', loose);

  const under = steepUnder(W, PLATE);
  const roof = (x: number) => under(x) + RAFTER_V;
  const outline: Point[] = [
    [0, 0],
    [W, 0],
    [W, roof(W)],
    [W / 2, roof(W / 2)],
    [0, roof(0)],
  ];
  const hole = rect(...opening, LUMBER_T, head);
  const face = wallSheet(w, mesh, outline, [hole]);
  add('RUN-END-MESH', 'Run end mesh', w.assembly, 'HC', ITEM, face, 'mesh', loose);

  strapHinges(kit, w, 'GATE', 'gate', u0, [z0 + 1.75, z1 - 1.75], 1, 0.1);
  for (const [i, z] of [z0 + 30, z0 + 42].entries())
    hardware(kit, w, `GATE-LATCH-${i + 1}`, 'Latch', 'gate', {
      u: [u1 - 2.5, u1 + 1.75],
      z: [z - 1, z + 1],
      v: 0.1,
    });
}

/** Panels, the peaked end, three sides under the coop, and an apron all the way around. */
function runMeshFt(length: number): number {
  const under = ((W + 2 * RUN) * UNDER_MESH) / 48;
  const around = 2 * W + 2 * (RUN + length);
  const end = steepUnder(W, PLATE)(W / 2) + RAFTER_V;
  return (2 * runPanels(length) * (PLATE - LUMBER_T) + end + under + around / 2) / 12;
}
