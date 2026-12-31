import type { Design } from '../design';
import {
  BACK_PLATE_LIFT,
  COS,
  D2X4,
  LEG_LENGTH,
  LUMBER_T,
  RAISED_FLOOR,
  RISE,
  SIDING_LAP,
  SIDING_T,
} from '../constants';
import type { Layout, Point } from '../types';
import { deck, legs, paver, vinyl } from './base';
import { baysBetween, cut, startKit, wall, wallBox, wallSheet } from './kit';
import type { Bay, Kit, Wall } from './kit';
import {
  doubleDoors,
  endWindow,
  nestBank,
  popDoor,
  ramp,
  roost,
  roostCleats,
  windowMeshFt,
  windows,
} from './openings';
import type { WindowSlot } from './openings';
import { eaveMeshFt, roof, roofSize } from './roof';
import { apron, panel, slopedPanel } from './run';
import { cornerTrim, longSiding, slopedWall, slopeFrom, wallShell } from './walls';

/**
 * An 8x12 covered run built from panels. A 4x8 coop fills the left third, standing on its own
 * legs inside the panels, with its long inner wall (the partition) facing the run.
 */
const [W, D, COOP] = [144, 96, 48] as const;
const TOP = 96;
const BACK_TOP = TOP - RISE * D + BACK_PLATE_LIFT;
const FLOOR = RAISED_FLOOR;
const BOTTOM = FLOOR - SIDING_LAP;
const slope = slopeFrom(TOP);
const SHELL = wallShell('slant', { D, floor: FLOOR, high: TOP - FLOOR, lap: SIDING_LAP });
const SIDING = SHELL.siding;

const RAFTERS = [0, 23.25, 47.25, 71.25, 95.25, 119.25, 142.5] as const;
const STUDS_Y = [3.5, 23.25, 47.25, 71.25, 91] as const;
/** Bays in the partition, front to back: P1 to P4. */
const PARTITION = baysBetween(STUDS_Y);
/** Bays between the uprights and the stud in the middle of a panel. */
const ENDS: Record<'near' | 'far', Bay> = {
  near: { from: 1.5, to: 23.25 },
  far: { from: 24.75, to: 46.5 },
};
const LEFT_BAYS: readonly Bay[] = [
  { from: 24.75, to: 46.5 },
  { from: 49.5, to: 71.25 },
];
const WINDOW_HEAD = { front: 48, back: 34.5 };
/** As high as the partition's sloping top allows at the back end of the header. */
const DOOR_HEAD = 40;

export function layoutBreezeway(design: Design): Layout {
  const kit = startKit('BRZ');
  const front = wall('front', 0, 'wall-front', () => 'FRONT-SIDING');
  const back = wall('back', D, 'wall-back', () => 'BACK-SIDING');
  const left = wall('left', 0, 'wall-left', (u) => `END-SIDING-${u < 48 ? 'A' : 'B'}`);
  const right = wall('right', W, 'wall-right');
  const partition = wall(
    'right',
    COOP,
    'partition',
    (u) => `PARTITION-SIDING-${u < 48 ? 'A' : 'B'}`,
  );

  shell(kit, front, back, left, right);

  // The coop's deck fits inside the panels.
  const x = [D2X4, COOP] as const;
  const y = [D2X4, D - D2X4] as const;
  legs(kit, [x[0] + LUMBER_T, x[1] - LUMBER_T - D2X4], [5, 48.75, 87.5]);
  deck(kit, { x, y, rims: 'y', joists: STUDS_Y, top: LEG_LENGTH, sheets: [[...x, ...y]] });
  if (design.floor === 'vinyl') vinyl(kit, [D2X4, COOP - D2X4], y, FLOOR);
  slopedWall(kit, {
    tag: 'PARTITION',
    name: 'Partition',
    assembly: 'partition',
    x: COOP - D2X4,
    y,
    studs: STUDS_Y,
    floor: FLOOR,
    slope,
    cripple: { stud: 2, from: FLOOR + DOOR_HEAD + D2X4 },
  });

  doubleDoors(kit, partition, { floor: FLOOR, head: DOOR_HEAD });
  const slots = [front, back].flatMap((w): WindowSlot[] =>
    (['near', 'far'] as const).map((end, i) =>
      endWindow(
        {
          wall: w,
          label: `${w === front ? 'F' : 'B'}${i + 1}`,
          bay: ENDS[end],
          head: w === front ? WINDOW_HEAD.front : WINDOW_HEAD.back,
        },
        end,
        COOP,
        end === 'near',
      ),
    ),
  );
  windows(kit, slots, design.windows, FLOOR);
  popDoor(kit, partition, PARTITION[3]!, FLOOR);
  LEFT_BAYS.slice(0, design.nestBanks).forEach((bay, i) =>
    nestBank(kit, left, `L${i + 2}`, bay, FLOOR),
  );

  longSiding(kit, front, 'Coop front siding', 'FRONT-SIDING', 1, BOTTOM, SIDING.front);
  longSiding(kit, back, 'Coop back siding', 'BACK-SIDING', 1, SHELL.bottom.back, SIDING.back);
  slopedSiding(kit, left, 'END-SIDING', [0, D]);
  slopedSiding(kit, partition, 'PARTITION-SIDING', y);
  cornerTrim(kit, { W: COOP, D, shell: SHELL, sides: ['L'] });

  const roostLength = D - 7;
  const bar = wallBox(partition, y, [-28, D2X4 - 28], [FLOOR + 24, FLOOR + 25.5]);
  roost(kit, 'ROOST', bar, roostLength);
  // From the corner post to the stud in the middle.
  const cleat = [D2X4, (COOP + LUMBER_T) / 2] as const;
  roostCleats(
    kit,
    [
      [front, cleat],
      [back, cleat],
    ],
    FLOOR + 24,
  );
  ramp(kit, partition, PARTITION[3]!, FLOOR, 60);
  const open = design.roof !== 'shingle';
  roof(kit, { ...design, W, D, top: TOP, rafters: RAFTERS, open });

  const footprint = (W * D) / 144;
  return {
    design,
    parts: kit.parts,
    moves: kit.moves,
    facts: {
      model: design.model,
      coopFloorSqFt: (COOP * D) / 144,
      footprintSqFt: footprint,
      runSqFt: footprint,
      ...roofSize(W, D),
      sidingSqFt: 150,
      runInside: [COOP + SIDING_T, W - D2X4, D2X4, D - D2X4],
      roostInches: roostLength,
      nestBoxes: 2 * design.nestBanks,
      anchors: 6,
      // Two front and two back panels, the far end, four panels under the coop, and the apron.
      hardwareClothFt:
        (2 * 94.5 + 2 * 71.375 + 92 + 80 + 4 * FLOOR) / 12 +
        20 +
        eaveMeshFt(W, D) +
        windowMeshFt(design.windows) +
        1,
    },
  };
}

/** Panels all around, tied together by a second top plate at the front and back. */
function shell(kit: Kit, front: Wall, back: Wall, left: Wall, right: Wall) {
  const { add } = kit;
  // The coop's panels have their mid rail level with its floor, which carries the wall studs.
  const atFloor = FLOOR - LUMBER_T;
  for (const [w, name, top] of [
    [front, 'Front panel', TOP],
    [back, 'Back panel', BACK_TOP],
  ] as const) {
    const tag = w === front ? 'FRONT' : 'BACK';
    const height = top - LUMBER_T;
    for (const i of [0, 1, 2])
      panel(kit, w, {
        tag: `${tag}-PANEL-${i + 1}`,
        name,
        u: i * 48,
        width: 48,
        height,
        ...(i ? {} : { mid: atFloor, meshTop: BOTTOM }),
        ...(w === front && i === 1 ? { gate: { width: 36, height: 72 } } : {}),
      });
    // Joints are 4 ft from one end at the front and 4 ft from the other at the back.
    const joint = w === front ? 96 : 48;
    for (const [i, u] of (
      [
        [0, joint],
        [joint, W],
      ] as const
    ).entries())
      add(
        `TIE-${tag}-${i + 1}`,
        'Tie plate',
        w.assembly,
        'SPF-2x4',
        cut(u[1] - u[0]),
        wallBox(w, u, [-D2X4, 0], [height, top]),
        'frame',
      );
    const stud = height - LUMBER_T - FLOOR;
    add(
      `COOP-STUD-${tag}`,
      'Coop wall stud',
      w.assembly,
      'SPF-2x4',
      cut(stud),
      wallBox(w, [23.25, 24.75], [-D2X4, 0], [FLOOR, FLOOR + stud]),
      'frame',
    );
  }

  const spans = [
    [D2X4, 48],
    [48, D - D2X4],
  ] as const;
  const railV = LUMBER_T / COS;
  for (const w of [left, right])
    spans.forEach((y, i) => {
      const tag = `${w === left ? 'LEFT' : 'RIGHT'}-PANEL-${i + 1}`;
      slopedPanel(kit, w, {
        tag,
        name: `End panel ${i + 1}`,
        y,
        slope,
        mid: w === left ? atFloor : 36,
        mesh: i ? [48, D] : [0, 48],
        ...(w === left ? { meshTop: BOTTOM } : {}),
      });
      if (w !== left) return;
      const at = i ? 71.25 : 23.25;
      const top = (p: number) => slope(p) - railV;
      const outline: Point[] = [
        [at, FLOOR],
        [at + LUMBER_T, FLOOR],
        [at + LUMBER_T, top(at + LUMBER_T)],
        [at, top(at)],
      ];
      add(
        `COOP-END-STUD-${i + 1}`,
        'Coop end stud',
        w.assembly,
        'SPF-2x4',
        cut(top(at) - FLOOR),
        wallSheet(w, [-D2X4, 0], outline),
        'frame',
        { note: '14° top' },
      );
    });

  // The coop's own six pavers also hold up its corner of the panels.
  const spots = [
    [25.75, 1.75],
    [25.75, D - 1.75],
    [72, 1.75],
    [96, 1.75],
    [W - 4, 1.75],
    [96, D - 1.75],
    [W - 4, D - 1.75],
    [W - 1.75, 48],
  ] as const;
  spots.forEach(([px, py], i) => paver(kit, `PANEL-${i + 1}`, px, py, 'base'));

  apron(kit, front, 'FRONT', [0, W]);
  apron(kit, right, 'RIGHT', [0, D]);
  apron(kit, back, 'BACK', [0, W]);
  apron(kit, left, 'LEFT', [0, D]);
}

/** Two sheets with sloping tops. The rear halves of both walls come from one sheet. */
function slopedSiding({ add }: Kit, w: Wall, tag: string, y: readonly [number, number]) {
  const height = (at: number) => SIDING.front - RISE * at;
  const halves = [
    ['A', y[0], 48],
    ['B', 48, y[1]],
  ] as const;
  for (const [half, y0, y1] of halves) {
    const outline: Point[] = [
      [y0, BOTTOM],
      [y1, BOTTOM],
      [y1, BOTTOM + height(y1)],
      [y0, BOTTOM + height(y0)],
    ];
    const holes = w.holes.filter((h) => h.every(([u]) => u >= y0 && u <= y1));
    const rip = 'cut the partition pieces 44-1/2 wide';
    add(
      `${tag}-${half}`,
      half === 'A' ? 'Coop end/partition A siding' : 'Coop end/partition B siding',
      w.assembly,
      'T111-19/32',
      half === 'A'
        ? cut(SIDING.front)
        : {
            kind: 'blank',
            id: 'end-siding-b',
            name: 'Coop end/partition B siding pair',
            length: height(48) + height(D) + 1 / 8,
          },
      wallSheet(w, [0, SIDING_T], outline, holes),
      'siding',
      { note: half === 'A' ? `tapers 12"; ${rip}` : `one diagonal cut; ${rip}` },
    );
  }
}
