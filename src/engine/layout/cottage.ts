import type { Design } from '../design';
import {
  BACK_PLATE_LIFT,
  COS,
  D2X4,
  DECK_PLY_T,
  LEG_LENGTH,
  LUMBER_T,
  PAVER_T,
  PLY_T,
  RAISED_FLOOR,
  RISE,
  SIDING_LAP,
  SIDING_T,
  SIN,
  SPACING,
  TRIM_T,
} from '../constants';
import { box, prism, rect } from '../geometry';
import type { Assembly, Layer, Layout, Material, Part, Point, Prism, Source } from '../types';

const W = 96;
const D = 48;
const HI = 52.5;
const LO = 40.5;
const FLOOR = RAISED_FLOOR;
const FRONT_SIDING = 53.9375;
const BACK_SIDING = 41.9375;
/** Back siding and trim sit slightly low so they clear the underside of the sloping rafters. */
const BACK_DROP = 3 / 8;
const GABLE_OVERHANG = 6;
const RAFTER = 59.9375;
const ROOF_LENGTH = 60;
const ROOF_WIDTH = W + 2 * GABLE_OVERHANG;
const OUT = SIDING_T + TRIM_T;

/** Underside of the rafters above depth y. */
const slope = (y: number) => FLOOR + HI - RISE * y;

const STUDS_X = [0, 23.25, 47.25, 71.25, 94.5] as const;
const STUDS_Y = [3.5, 23.25, 43] as const;

interface Bay {
  from: number;
  to: number;
}
const bays: readonly Bay[] = STUDS_X.slice(0, -1).map((x, i) => ({
  from: x + LUMBER_T,
  to: STUDS_X[i + 1]!,
}));
const center = (b: Bay) => (b.from + b.to) / 2;

type Wall = 'front' | 'back';
interface WindowSlot {
  wall: Wall;
  bay: number;
  label: string;
}
/** Fill order from PRD section 7.4. None of these bays can hold a nest bank. */
const WINDOW_SLOTS: readonly WindowSlot[] = [
  { wall: 'front', bay: 0, label: 'F1' },
  { wall: 'front', bay: 3, label: 'F4' },
  { wall: 'back', bay: 0, label: 'B1' },
  { wall: 'back', bay: 3, label: 'B4' },
];
const DOOR_BAYS = [1, 2] as const;
const NEST_BAYS = [1, 2] as const;

/** Opening heights above the coop floor. */
const HEAD: Record<Wall, number> = { front: 42, back: 34.5 };
const DOOR_SILL = 6;
const DOOR_LAP = 0.75;
const NEST_FLOOR = 18;
const NEST_BOX = { width: 11.25, depth: 12, height: 12 };
const POP = { width: 12, height: 14, sill: 3 };

/** Windows sit midway between the corner trim and the next bay's door or nest lid. */
const TRIM_EDGE = D2X4 - SIDING_T - TRIM_T;
const windowCenter = (bay: number) =>
  bay < 2 ? (TRIM_EDGE + SPACING) / 2 : W - (TRIM_EDGE + SPACING) / 2;

const WINDOW_OPENING = {
  '12x18': { width: 12.25, height: 18.25 },
  '18x23': { width: 18.5, height: 23.25 },
} as const;

export function layoutCottage(design: Design): Layout {
  const parts: Part[] = [];
  const add = (
    id: string,
    name: string,
    assembly: Assembly,
    material: Material,
    source: Source,
    shape: Prism,
    layer: Layer,
    extra: { solid?: boolean; note?: string } = {},
  ) => {
    const { solid = true, note } = extra;
    const part = { id: `COT-${id}`, name, assembly, material, source, shape, layer, solid };
    parts.push(note ? { ...part, note } : part);
  };
  const cut = (length: number): Source => ({ kind: 'cut', length });
  const item: Source = { kind: 'item' };

  // --- Base and deck -------------------------------------------------------
  const rimBottom = LEG_LENGTH - D2X4;
  const legX = [1.5, 48.75, 91];
  legX.forEach((x, i) =>
    [1.5, 43].forEach((y, j) => {
      const tag = `${'FB'[j]}${i + 1}`;
      add(
        `LEG-${tag}`,
        'Leg',
        'base',
        'PT-4x4',
        cut(LEG_LENGTH),
        box(x, x + D2X4, y, y + D2X4, 0, LEG_LENGTH),
        'frame',
      );
      const [px, py] = [x + D2X4 / 2, y + D2X4 / 2];
      add(
        `PAVER-${tag}`,
        'Paver',
        'base',
        'PAVER',
        item,
        box(px - 6, px + 6, py - 6, py + 6, -PAVER_T, 0),
        'fixture',
      );
    }),
  );

  const reach = 24 * Math.SQRT1_2;
  const inner = reach - D2X4 * Math.SQRT2;
  for (const [j, y] of [0, D - LUMBER_T].entries())
    for (const right of [false, true]) {
      const at = (dx: number): number => (right ? W - 1.5 - dx : 1.5 + dx);
      add(
        `BRACE-${'FB'[j]}${right ? 'R' : 'L'}`,
        'Leg brace',
        'base',
        'PT-2x4',
        cut(24),
        prism('y', y, y + LUMBER_T, [
          [at(0), rimBottom - reach],
          [at(reach), rimBottom],
          [at(inner), rimBottom],
          [at(0), rimBottom - inner],
        ]),
        'frame',
        { note: '45° both ends' },
      );
    }

  for (const [j, y] of [0, D - LUMBER_T].entries())
    add(
      `DECK-RIM-${'FB'[j]}`,
      'Deck rim',
      'deck',
      'PT-2x4',
      cut(W),
      box(0, W, y, y + LUMBER_T, rimBottom, LEG_LENGTH),
      'frame',
    );
  STUDS_X.forEach((x, i) =>
    add(
      `DECK-JOIST-${i + 1}`,
      'Deck joist',
      'deck',
      'PT-2x4',
      cut(D - 3),
      box(x, x + LUMBER_T, LUMBER_T, D - LUMBER_T, rimBottom, LEG_LENGTH),
      'frame',
    ),
  );
  add(
    'DECK-PLY',
    'Deck plywood',
    'deck',
    'PLY-23/32',
    item,
    box(0, W, 0, D, LEG_LENGTH, LEG_LENGTH + DECK_PLY_T),
    'floor',
  );
  if (design.floor === 'vinyl')
    add(
      'VINYL',
      'Sheet vinyl',
      'deck',
      'VINYL',
      item,
      box(D2X4, W - D2X4, D2X4, D - D2X4, FLOOR, FLOOR + 0.1),
      'floor',
      { solid: false },
    );

  // --- Framing helpers -----------------------------------------------------
  const wallY: Record<Wall, number> = { front: 0, back: D - D2X4 };
  const wallHeight: Record<Wall, number> = { front: HI, back: LO + BACK_PLATE_LIFT };
  const title = { front: 'Front', back: 'Back' } as const;

  const wallBlocks = (
    tag: string,
    name: string,
    wall: Wall,
    bay: Bay,
    sill: number,
    head: number,
  ) =>
    [sill - LUMBER_T, head].forEach((z, i) =>
      add(
        `${tag}-BLOCK-${i ? 'HEAD' : 'SILL'}`,
        name,
        `wall-${wall}`,
        'SPF-2x4',
        cut(bay.to - bay.from),
        box(bay.from, bay.to, wallY[wall], wallY[wall] + D2X4, FLOOR + z, FLOOR + z + LUMBER_T),
        'frame',
      ),
    );

  // --- Front and back walls ------------------------------------------------
  for (const wall of ['front', 'back'] as const) {
    const [y, h, n, tag] = [wallY[wall], wallHeight[wall], title[wall], wall.toUpperCase()];
    for (const [i, z] of [0, h - LUMBER_T].entries())
      add(
        `${tag}-PLATE-${i ? 'TOP' : 'BOTTOM'}`,
        `${n} plate`,
        `wall-${wall}`,
        'SPF-2x4',
        cut(W),
        box(0, W, y, y + D2X4, FLOOR + z, FLOOR + z + LUMBER_T),
        'frame',
      );
    STUDS_X.forEach((x, i) =>
      add(
        `${tag}-STUD-${i + 1}`,
        `${n} stud`,
        `wall-${wall}`,
        'SPF-2x4',
        cut(h - 3),
        box(x, x + LUMBER_T, y, y + D2X4, FLOOR + LUMBER_T, FLOOR + h - LUMBER_T),
        'frame',
      ),
    );
  }

  // --- Side walls ----------------------------------------------------------
  const plateV = LUMBER_T / COS;
  for (const side of ['L', 'R'] as const) {
    const x = side === 'L' ? 0 : W - D2X4;
    const assembly = side === 'L' ? 'wall-left' : 'wall-right';
    const [y0, y1] = [D2X4, D - D2X4];
    add(
      `SIDE-${side}-PLATE-BOTTOM`,
      'Side bottom plate',
      assembly,
      'SPF-2x4',
      cut(D - 7),
      box(x, x + D2X4, y0, y1, FLOOR, FLOOR + LUMBER_T),
      'frame',
    );
    add(
      `SIDE-${side}-PLATE-TOP`,
      'Side top plate',
      assembly,
      'SPF-2x4',
      cut((D - 7) / COS),
      prism('x', x, x + D2X4, [
        [y0, slope(y0) - plateV],
        [y1, slope(y1) - plateV],
        [y1, slope(y1)],
        [y0, slope(y0)],
      ]),
      'frame',
      { note: '14° ends' },
    );
    STUDS_Y.forEach((y, i) => {
      const top = (at: number) => slope(at) - plateV;
      add(
        `SIDE-${side}-STUD-${i + 1}`,
        `Side stud ${i + 1}`,
        assembly,
        'SPF-2x4',
        cut(top(y) - FLOOR - LUMBER_T),
        prism('x', x, x + D2X4, [
          [y, FLOOR + LUMBER_T],
          [y + LUMBER_T, FLOOR + LUMBER_T],
          [y + LUMBER_T, top(y + LUMBER_T)],
          [y, top(y)],
        ]),
        'frame',
        { note: '14° top' },
      );
    });
  }

  // --- Openings ------------------------------------------------------------
  const holes: Record<Wall, Point[][]> = { front: [], back: [] };

  for (const b of DOOR_BAYS) {
    const bay = bays[b]!;
    const tag = `DOOR-F${b + 1}`;
    wallBlocks(tag, 'Access door block', 'front', bay, DOOR_SILL, HEAD.front);
    const [x0, x1] = [bay.from - DOOR_LAP, bay.to + DOOR_LAP];
    const [z0, z1] = [FLOOR + DOOR_SILL - DOOR_LAP, FLOOR + HEAD.front + DOOR_LAP];
    holes.front.push(rect(x0, x1, z0, z1));
    add(
      `${tag}-LEAF`,
      'Access door',
      'doors',
      'T111-19/32',
      { kind: 'cut-out', from: `COT-FRONT-SIDING-${b === 1 ? 1 : 2}` },
      box(x0, x1, -SIDING_T, 0, z0, z1),
      'siding',
    );
    for (const [i, z] of [DOOR_SILL + 2, HEAD.front - 5.5].entries())
      add(
        `${tag}-BATTEN-${i + 1}`,
        'Access door batten',
        'doors',
        'SPF-2x4',
        cut(bay.to - bay.from - 1.5),
        box(bay.from + 0.75, bay.to - 0.75, 0, LUMBER_T, FLOOR + z, FLOOR + z + D2X4),
        'frame',
        { note: 'cleats on cut-out siding' },
      );
  }

  const size = WINDOW_OPENING[design.windows.size];
  for (const slot of WINDOW_SLOTS.slice(0, design.windows.count)) {
    const bay = bays[slot.bay]!;
    const head = HEAD[slot.wall];
    const sill = head - size.height;
    const tag = `WINDOW-${slot.label}`;
    wallBlocks(tag, 'Window block', slot.wall, bay, sill, head);
    const x0 = windowCenter(slot.bay) - size.width / 2;
    const [z0, z1] = [FLOOR + sill, FLOOR + head];
    holes[slot.wall].push(rect(x0, x0 + size.width, z0, z1));
    const front = slot.wall === 'front';
    const [y0, y1] = front ? [-SIDING_T, 0] : [D, D + SIDING_T];
    const shape = box(x0, x0 + size.width, y0, y1, z0, z1);
    if (design.windows.type === 'slider')
      add(
        tag,
        `Window ${design.windows.size}`,
        `windows-${slot.wall}`,
        'WINDOW',
        item,
        shape,
        'fixture',
      );
    else {
      const half = slot.bay < 2 ? 1 : 2;
      const from = `COT-${slot.wall.toUpperCase()}-SIDING-${half}`;
      const source = { kind: 'cut-out', from } as const;
      add(
        `${tag}-SHUTTER`,
        'Shutter',
        `windows-${slot.wall}`,
        'T111-19/32',
        source,
        shape,
        'siding',
      );
      const y = front ? 0.05 : D - 0.05;
      const mesh = box(x0 - 1, x0 + size.width + 1, y - 0.05, y + 0.05, z0 - 1, z1 + 1);
      add(`${tag}-MESH`, 'Window mesh', `windows-${slot.wall}`, 'HC', item, mesh, 'mesh', {
        solid: false,
      });
    }
    // Top and bottom only: the window flange covers the sides, and there is no room beside it.
    const [t0, t1] = front ? [-OUT, -SIDING_T] : [D + SIDING_T, D + OUT];
    const tx = windowCenter(slot.bay) - 21.75 / 2;
    for (const [i, z] of [z0 - 1 - D2X4, z1 + 1].entries())
      add(
        `${tag}-TRIM-${i ? 'TOP' : 'BOTTOM'}`,
        'Opening trim',
        `trim-${slot.wall}`,
        'PINE-1x4',
        cut(21.75),
        box(tx, tx + 21.75, t0, t1, z, z + D2X4),
        'siding',
      );
  }

  // Pop door: right side, back bay, with a slider on the inside face of the studs.
  const popBay = { from: STUDS_Y[1] + LUMBER_T, to: STUDS_Y[2] };
  const popY = center(popBay) - POP.width / 2;
  const popHole = rect(popY, popY + POP.width, FLOOR + POP.sill, FLOOR + POP.sill + POP.height);
  for (const [i, z] of [POP.sill - LUMBER_T, POP.sill + POP.height].entries())
    add(
      `POP-BLOCK-${i ? 'HEAD' : 'SILL'}`,
      'Pop door block',
      'wall-right',
      'SPF-2x4',
      cut(popBay.to - popBay.from),
      box(W - D2X4, W, popBay.from, popBay.to, FLOOR + z, FLOOR + z + LUMBER_T),
      'frame',
    );
  add(
    'POP-SLIDER',
    'Pop door slider',
    'pop-door',
    'CDX-15/32',
    item,
    box(
      W - D2X4 - PLY_T,
      W - D2X4,
      popY - 1,
      popY + POP.width + 1,
      FLOOR + POP.sill - 1,
      FLOOR + POP.sill + POP.height + 1,
    ),
    'fixture',
  );

  // --- Nest banks ----------------------------------------------------------
  for (const b of NEST_BAYS.slice(0, design.nestBanks)) {
    const bay = bays[b]!;
    const tag = `NEST-B${b + 1}`;
    const nest = (id: string, name: string, shape: Prism) =>
      add(`${tag}-${id}`, name, 'nests', 'CDX-15/32', item, shape, 'fixture');
    wallBlocks(tag, 'Nest block', 'back', bay, NEST_FLOOR, NEST_FLOOR + NEST_BOX.height);
    const z = FLOOR + NEST_FLOOR;
    holes.back.push(rect(bay.from, bay.to, z, z + NEST_BOX.height));
    add(
      `${tag}-LIP`,
      'Nest lip',
      'nests',
      'PINE-1x4',
      cut(bay.to - bay.from),
      box(bay.from, bay.to, D - D2X4, D - D2X4 + TRIM_T, z, z + D2X4),
      'fixture',
    );
    const width = 2 * NEST_BOX.width + 3 * PLY_T;
    const [x0, y0] = [center(bay) - width / 2, D + SIDING_T];
    const yEnd = y0 + NEST_BOX.depth;
    nest('BOTTOM', 'Nest bottom', box(x0, x0 + width, y0, yEnd + PLY_T, z - PLY_T, z));
    nest('BACK', 'Nest back', box(x0, x0 + width, yEnd, yEnd + PLY_T, z, z + 12));
    for (const i of [0, 1, 2]) {
      const x = x0 + i * (NEST_BOX.width + PLY_T);
      nest(
        `SIDE-${i + 1}`,
        'Nest side',
        prism('x', x, x + PLY_T, [
          [y0, z],
          [yEnd, z],
          [yEnd, z + 12],
          [y0, z + 14],
        ]),
      );
    }
    const lid = (y: number) => z + 14 - ((y - y0) * 2) / NEST_BOX.depth;
    const lidEnd = yEnd + 2.5;
    nest(
      'LID',
      'Nest lid',
      prism('x', center(bay) - 12, center(bay) + 12, [
        [y0, lid(y0)],
        [lidEnd, lid(lidEnd)],
        [lidEnd, lid(lidEnd) + PLY_T],
        [y0, lid(y0) + PLY_T],
      ]),
    );
  }

  // --- Siding --------------------------------------------------------------
  for (const wall of ['front', 'back'] as const) {
    const height = wall === 'front' ? FRONT_SIDING : BACK_SIDING;
    const bottom = FLOOR - SIDING_LAP - (wall === 'back' ? BACK_DROP : 0);
    const y = wall === 'front' ? -SIDING_T : D;
    for (const i of [0, 1])
      add(
        `${wall.toUpperCase()}-SIDING-${i + 1}`,
        `${title[wall]} siding`,
        `wall-${wall}`,
        'T111-19/32',
        cut(height),
        prism(
          'y',
          y,
          y + SIDING_T,
          rect(i * 48, (i + 1) * 48, bottom, bottom + height),
          holes[wall].filter((h) => h.every(([x]) => x >= i * 48 && x <= (i + 1) * 48)),
        ),
        'siding',
      );
  }
  const bottom = FLOOR - SIDING_LAP;
  const sideProfile: Point[] = [
    [0, bottom],
    [D, bottom],
    [D, bottom + BACK_SIDING],
    [0, bottom + FRONT_SIDING],
  ];
  for (const side of ['L', 'R'] as const)
    add(
      `SIDE-${side}-SIDING`,
      'Side siding',
      side === 'L' ? 'wall-left' : 'wall-right',
      'T111-19/32',
      { kind: 'blank', id: 'side-siding', name: 'Side siding pair', length: 96 },
      side === 'L'
        ? prism('x', -SIDING_T, 0, sideProfile)
        : prism('x', W, W + SIDING_T, sideProfile, [popHole]),
      'siding',
      { note: 'one diagonal cut 53-15/16 → 41-15/16' },
    );

  // --- Corner trim: one board on each face of each corner --------------------
  for (const wall of ['front', 'back'] as const)
    for (const side of ['L', 'R'] as const) {
      const front = wall === 'front';
      const height = front ? FRONT_SIDING : BACK_SIDING;
      const z = bottom - (front ? 0 : BACK_DROP);
      const tag = `TRIM-${front ? 'F' : 'B'}${side}`;
      const trim = (id: string, shape: Prism) =>
        add(
          `${tag}-${id}`,
          'Corner trim',
          `trim-${wall}`,
          'PINE-1x4',
          cut(height),
          shape,
          'siding',
        );
      const x = side === 'L' ? -OUT : W + OUT - D2X4;
      const [y0, y1] = front ? [-OUT, -SIDING_T] : [D + SIDING_T, D + OUT];
      trim('FACE', box(x, x + D2X4, y0, y1, z, z + height));
      const sx = side === 'L' ? -OUT : W + SIDING_T;
      const sy = front ? -SIDING_T : D + SIDING_T - D2X4;
      trim('SIDE', box(sx, sx + TRIM_T, sy, sy + D2X4, z, z + height));
    }

  // --- Roost and ramp ------------------------------------------------------
  const roost = W - 7;
  add(
    'ROOST',
    'Roost',
    'roost',
    'SPF-2x4',
    cut(roost),
    box(D2X4, W - D2X4, 17.5, 21, FLOOR + 24, FLOOR + 25.5),
    'fixture',
    { note: 'broad face up' },
  );
  const rampTop: Point = [W + OUT, FLOOR + POP.sill];
  const rampLength = 60;
  const rampRun = Math.sqrt(rampLength ** 2 - rampTop[1] ** 2);
  const [rc, rs] = [rampRun / rampLength, rampTop[1] / rampLength];
  /** Point at distance s down the ramp and t above its lower face. */
  const onRamp = (s: number, t: number): Point => [
    rampTop[0] + s * rc + t * rs,
    rampTop[1] - s * rs + t * rc,
  ];
  const rampY = [popY, popY + POP.width] as const;
  add(
    'RAMP',
    'Ramp board',
    'ramp',
    'CDX-15/32',
    item,
    prism('y', ...rampY, [
      onRamp(0, 0),
      onRamp(rampLength, 0),
      onRamp(rampLength, PLY_T),
      onRamp(0, PLY_T),
    ]),
    'fixture',
  );
  for (let i = 0; i < 5; i++) {
    const s = 6 + i * 11;
    add(
      `RAMP-CLEAT-${i + 1}`,
      'Ramp cleat',
      'ramp',
      'PINE-1x4',
      cut(POP.width),
      prism('y', ...rampY, [
        onRamp(s, PLY_T),
        onRamp(s + D2X4, PLY_T),
        onRamp(s + D2X4, PLY_T + TRIM_T),
        onRamp(s, PLY_T + TRIM_T),
      ]),
      'fixture',
      { note: 'ramp board from nest-box plywood' },
    );
  }

  // --- Roof ----------------------------------------------------------------
  const sheathed = design.roof !== 'pvc';
  // s runs down the slope from the front (high) end; t is height above the rafter underside.
  const rafterY0 = (D - RAFTER * COS) / 2;
  const onRoof = (s: number, t: number): Point => [
    rafterY0 + s * COS + t * SIN,
    slope(rafterY0) - s * SIN + t * COS,
  ];
  const slab = (s0: number, s1: number, t0: number, t1: number): Point[] => [
    onRoof(s0, t0),
    onRoof(s1, t0),
    onRoof(s1, t1),
    onRoof(s0, t1),
  ];
  const seat = (y: number) => FLOOR + (y < D / 2 ? HI : LO + BACK_PLATE_LIFT);
  const notched: Point[] = [
    onRoof(0, 0),
    [0, slope(0)],
    [D2X4, seat(0)],
    [D2X4, slope(D2X4)],
    [D - D2X4, seat(D)],
    [D, seat(D)],
    [D, slope(D)],
    onRoof(RAFTER, 0),
    onRoof(RAFTER, D2X4),
    onRoof(0, D2X4),
  ];
  STUDS_X.forEach((x, i) =>
    add(
      `RAFTER-${i + 1}`,
      'Rafter',
      'roof-frame',
      'SPF-2x4',
      cut(RAFTER),
      prism('x', x, x + LUMBER_T, notched),
      'frame',
    ),
  );
  const [roofL, roofR] = [-GABLE_OVERHANG, W + GABLE_OVERHANG];
  let top = D2X4;
  if (sheathed) {
    for (const [i, x] of [roofL, roofR - LUMBER_T].entries())
      add(
        `FLY-RAFTER-${'LR'[i]}`,
        'Fly rafter',
        'roof-frame',
        'SPF-2x4',
        cut(RAFTER),
        prism('x', x, x + LUMBER_T, slab(0, RAFTER, 0, D2X4)),
        'frame',
      );
    // Two sheets; every joint lands on a rafter and the rows are staggered.
    const pieces = [
      [roofL, 72, 0, 48],
      [72, roofR, 0, 48],
      [roofL, 48, 48, ROOF_LENGTH],
      [48, roofR, 48, ROOF_LENGTH],
    ] as const;
    pieces.forEach(([x0, x1, s0, s1], i) =>
      add(
        `SHEATHING-${i + 1}`,
        'Roof sheathing',
        'roof',
        'CDX-15/32',
        item,
        prism('x', x0, x1, slab(s0, s1, top, top + PLY_T)),
        'roof',
      ),
    );
    top += PLY_T;
  } else {
    const rows = 4;
    for (let i = 0; i < rows; i++) {
      const s = (i * (ROOF_LENGTH - D2X4)) / (rows - 1);
      add(
        `PURLIN-${i + 1}`,
        'Purlin',
        'roof-frame',
        'SPF-2x4',
        cut(ROOF_WIDTH),
        prism('x', roofL, roofR, slab(s, s + D2X4, top, top + LUMBER_T)),
        'frame',
      );
    }
    top += LUMBER_T;
  }
  if (design.roof === 'shingle')
    add(
      'SHINGLES',
      'Shingles',
      'roof',
      'SHINGLE',
      item,
      prism('x', roofL, roofR, slab(0, ROOF_LENGTH, top, top + 0.25)),
      'roof',
      { solid: false },
    );
  else {
    const n = Math.ceil(ROOF_WIDTH / SPACING);
    const step = (ROOF_WIDTH - 26) / (n - 1);
    for (let i = 0; i < n; i++)
      add(
        `ROOF-PANEL-${i + 1}`,
        'Roof panel (half of a 10 ft panel)',
        'roof',
        design.roof === 'metal' ? 'METAL' : 'PVC',
        item,
        prism(
          'x',
          roofL + i * step,
          roofL + i * step + 26,
          slab(0, ROOF_LENGTH, top + (i % 2) * 0.1, top + (i % 2) * 0.1 + 0.1),
        ),
        'roof',
        { solid: false },
      );
  }
  for (const [j, s] of [-TRIM_T, RAFTER].entries())
    for (const i of [0, 1])
      add(
        `FASCIA-${'FB'[j]}${i + 1}`,
        'Fascia',
        'roof',
        'PINE-1x4',
        cut(ROOF_WIDTH / 2),
        prism(
          'x',
          roofL + (i * ROOF_WIDTH) / 2,
          roofL + ((i + 1) * ROOF_WIDTH) / 2,
          slab(s, s + TRIM_T, 0, D2X4),
        ),
        'roof',
      );

  // Eave vents: mesh between the rafters, from the top plate to the roof deck.
  const deckAbove = (y: number) => slope(y) + D2X4 / COS;
  for (const wall of ['front', 'back'] as const) {
    const y = wall === 'front' ? 1.75 : D - 1.75;
    bays.forEach((bay, i) =>
      add(
        `VENT-${wall === 'front' ? 'F' : 'B'}${i + 1}`,
        'Eave vent mesh',
        'roof-frame',
        'HC',
        item,
        box(bay.from, bay.to, y - 0.05, y + 0.05, FLOOR + wallHeight[wall], deckAbove(y)),
        'mesh',
        { solid: false },
      ),
    );
  }

  return {
    design,
    parts,
    facts: {
      model: 'cottage',
      coopFloorSqFt: (W * D) / 144,
      footprintSqFt: (W * D) / 144,
      runSqFt: 0,
      roofLengthIn: ROOF_LENGTH,
      roofWidthIn: ROOF_WIDTH,
      sidingSqFt: 96,
      roostInches: roost,
      hardwareClothFt: (2 * (W / 12) * 6) / 48 + 0.5 * design.windows.count + 1,
    },
  };
}
