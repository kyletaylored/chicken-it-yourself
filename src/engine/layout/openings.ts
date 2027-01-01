import type { Design } from '../design';
import { D2X4, LUMBER_T, OUT, PLY_T, SIDING_T, TRIM_1X2, TRIM_EDGE, TRIM_T } from '../constants';
import { rect, type box } from '../geometry';
import type { Assembly, Point } from '../types';
import {
  center,
  cut,
  ITEM,
  swings,
  wallBox,
  wallRun,
  wallSheet,
  type Bay,
  type Kit,
  type Wall,
} from './kit';
import { bolts, insideBolts, shutterFittings, tHinges } from './fittings';
import { barnLeaf } from './peaked';
import { blocks } from './walls';

/** Opening heights above the coop floor. */
export const DOOR = { sill: 6, head: 42, lap: 0.75 };
/** Top of the board that keeps litter in under a pair of doors: a 2x4 on edge on the wall plate. */
const CURB = LUMBER_T + D2X4;
/** Opening for the chicken door. The makers of the common battery-powered kind ask for this size. */
export const POP = { width: 8, height: 10, sill: 3 };
/** The door itself: a flat frame on the siding, with its motor above the opening. */
export const AUTO_DOOR = { width: 9.5, below: 1, above: 3 };
/** The ramp is wider than the door, so hens can turn on it. */
const RAMP_WIDTH = 12;

/**
 * Ready-made flush-mount shed windows. `opening` is the hole the maker asks for, and the flange
 * covers its edges. Sizes are from listings; check them against the window you buy.
 */
const WINDOW_UNITS = {
  '12x18': { opening: [12.25, 18.25], overall: [13.5, 19.5] },
  '18x23': { opening: [18.25, 23.25], overall: [19.5, 24.5] },
  /** One fixed pane, sold for the top of a wall. */
  '10x35': { opening: [35.25, 10.25], overall: [36.5, 11.5] },
} as const;

/** Edges of a pair of doors that takes up two inner bays, along the wall. */
export const PAIR = { studs: [24.75, 71.25], opening: [26.25, 69.75], joint: 48 } as const;

interface DoorPair {
  floor: number;
  /** Underside of the header above the floor. */
  head: number;
  /** Height of the strip above the doors. */
  drip: number;
}

/**
 * Two doors that close against each other, so nothing stands in the middle of the opening. The wall
 * studs on both sides stay whole, and a doubled 2x4 header sits on a jack stud beside each.
 */
export function doubleDoors(kit: Kit, w: Wall, { floor, head, drip }: DoorPair) {
  const { add, id } = kit;
  const [s0, s1] = PAIR.studs;
  const [o0, o1] = PAIR.opening;
  const wood = (tag: string, name: string, length: number, shape: ReturnType<typeof box>) =>
    add(tag, name, w.assembly, 'SPF-2x4', cut(length), shape, 'frame');
  const top = floor + head;
  const base = floor + LUMBER_T;
  for (const [i, u] of [s0, o1].entries())
    wood(
      `DOOR-JACK-${i + 1}`,
      'Door jack',
      top - base,
      wallBox(w, [u, u + LUMBER_T], [-D2X4, 0], [base, top]),
    );
  for (const [i, v] of [-LUMBER_T, -D2X4].entries())
    wood(
      `DOOR-HEADER-${i + 1}`,
      'Door header',
      s1 - s0,
      wallBox(w, [s0, s1], [v, v + LUMBER_T], [top, top + D2X4]),
    );
  const curb = wallBox(w, [o0, o1], [-LUMBER_T, 0], [base, floor + CURB]);
  wood('DOOR-CURB', 'Door curb', o1 - o0, curb);

  const [z0, z1] = [floor + CURB - DOOR.lap, top + DOOR.lap];
  const [u0, u1] = [o0 - DOOR.lap, o1 + DOOR.lap];
  const joint = PAIR.joint;
  for (const [label, from, to] of [
    ['L', u0, joint],
    ['R', joint, u1],
  ] as const) {
    w.holes.push(rect(from, to, z0, z1));
    add(
      `DOOR-${label}-LEAF`,
      'Access door',
      'doors',
      'T111-19/32',
      { kind: 'cut-out', from: id(w.sheetAt((from + to) / 2)) },
      wallBox(w, [from, to], [0, SIDING_T], [z0, z1]),
      'siding',
    );
    // Clear of the jacks, and of each other.
    const inside = label === 'L' ? ([27, 47.25] as const) : ([48.75, 69] as const);
    for (const [i, z] of [floor + CURB + 0.25, top - 0.25 - D2X4].entries())
      add(
        `DOOR-${label}-BATTEN-${i + 1}`,
        'Access door batten',
        'doors',
        'SPF-2x4',
        cut(inside[1] - inside[0]),
        wallBox(w, inside, [-LUMBER_T, 0], [z, z + D2X4]),
        'frame',
        { note: 'cleats on cut-out siding' },
      );
  }

  // The left door's frame laps the joint, so the right door closes behind it.
  const lap = joint + 0.5;
  barnLeaf(kit, w, { tag: 'DOOR-L', u: [u0, lap], z: [z0, z1] });
  barnLeaf(kit, w, { tag: 'DOOR-R', u: [lap, u1], z: [z0, z1], hinged: 'right' });
  const heights = [z0 + D2X4 / 2, z1 - D2X4 / 2];
  const on = { assembly: 'doors', heights } as const;
  tHinges(kit, w, { ...on, tag: 'DOOR-L', edge: u0, toward: 1 });
  tHinges(kit, w, { ...on, tag: 'DOOR-R', edge: u1, toward: -1 });
  const across = [z0 + 15, z1 - 15];
  const to = { joint: lap, toward: 1, keepers: 'DOOR-R', heights: across } as const;
  bolts(kit, w, { ...on, ...to, tag: 'DOOR-L' });
  const battens = [floor + CURB + 0.25, top - 0.25] as const;
  insideBolts(kit, w, { tag: 'DOOR-R', u: joint + 2, z: battens, v: -LUMBER_T });
  swings(kit, w, { id: 'DOOR-L', name: 'Left door', parts: /^DOOR-L-/ }, u0, 1, OUT);
  swings(kit, w, { id: 'DOOR-R', name: 'Right door', parts: /^DOOR-R-/ }, u1, -1, OUT);
  add(
    'DOOR-TRIM-TOP',
    'Door trim',
    `trim-${w.faces}`,
    'PINE-1x4',
    cut(u1 - u0),
    wallBox(w, [u0, u1], [SIDING_T, OUT], [z1, z1 + drip]),
    'siding',
    drip < D2X4 ? { note: `the one above the doors is ripped to ${drip} in wide` } : {},
  );
}

export interface WindowSlot {
  wall: Wall;
  label: string;
  bay: Bay;
  /** Middle of the window. */
  at: number;
  /** Top of the opening above the coop floor. */
  head: number;
  /** Clear siding along the wall. Trim at a coop's corner ends it on one side. */
  room: readonly [number, number];
}

const ANYWHERE = [-Infinity, Infinity] as const;
type Slot = Pick<WindowSlot, 'wall' | 'label' | 'bay' | 'head'>;

export const innerWindow = (slot: Slot): WindowSlot => ({
  ...slot,
  at: center(slot.bay),
  room: ANYWHERE,
});

/** Middle of an end bay's window, from the corner. Both of its side studs fit in the bay. */
const END_WINDOW = 12.375;
/** Edge of the corner trim, rounded up to 1/16 in. */
const CORNER = Math.ceil(TRIM_EDGE * 16) / 16;

/** `corner` is false where the wall carries on past the coop, so there is no trim to stop at. */
export const endWindow = (
  slot: Slot,
  end: 'near' | 'far',
  length: number,
  corner = true,
): WindowSlot => ({
  ...slot,
  at: end === 'near' ? END_WINDOW : length - END_WINDOW,
  room: !corner ? ANYWHERE : end === 'near' ? [CORNER, Infinity] : [-Infinity, length - CORNER],
});

/** Framed on all four sides, then filled with a bought window or a screen and shutter. */
export function windows(
  kit: Kit,
  slots: readonly WindowSlot[],
  { count, type, size: name }: Design['windows'],
  floor: number,
) {
  const { opening } = WINDOW_UNITS[name];
  for (const slot of slots.slice(0, count)) {
    const { wall: w, bay, at } = slot;
    const [z0, z1] = [floor + slot.head - opening[1], floor + slot.head];
    const [u0, u1] = [at - opening[0] / 2, at + opening[0] / 2];
    const tag = `WINDOW-${slot.label}`;
    const assembly: Assembly = `windows-${w.faces}`;
    blocks(kit, w, tag, 'Window block', bay, z0, z1);
    for (const [i, u] of [u0 - LUMBER_T, u1].entries())
      kit.add(
        `${tag}-SIDE-${i + 1}`,
        'Window side',
        w.assembly,
        'SPF-2x4',
        cut(opening[1]),
        wallBox(w, [u, u + LUMBER_T], [-D2X4, 0], [z0, z1]),
        'frame',
      );
    w.holes.push(rect(u0, u1, z0, z1));
    if (type === 'slider') windowUnit(kit, w, tag, name, [u0, u1], [z0, z1]);
    else {
      const source = { kind: 'cut-out', from: kit.id(w.sheetAt(at)) } as const;
      const shape = wallBox(w, [u0, u1], [0, SIDING_T], [z0, z1]);
      kit.add(`${tag}-SHUTTER`, 'Shutter', assembly, 'T111-19/32', source, shape, 'siding');
      const mesh = wallBox(w, [u0 - 1, u1 + 1], [-0.1, 0], [z0 - 1, z1 + 1]);
      kit.add(`${tag}-MESH`, 'Window mesh', assembly, 'HC', ITEM, mesh, 'mesh', { solid: false });
      const opens = { id: tag, name: 'Shutter', parts: new RegExp(`^${tag}-SHUTTER`) };
      shutterFittings(kit, w, { tag, u: [u0, u1], z: [z0, z1] });
      swings(kit, w, opens, u0, 1);
    }

    windowTrim(kit, w, tag, name, [u0, u1], [z0, z1], slot.room);
  }
}

/** Butts against the flange. Beside a corner, the corner's own trim takes the place of one strip. */
function windowTrim(
  kit: Kit,
  w: Wall,
  tag: string,
  name: keyof typeof WINDOW_UNITS,
  [u0, u1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
  room: WindowSlot['room'] = ANYWHERE,
) {
  const { opening, overall } = WINDOW_UNITS[name];
  const flange = (overall[0] - opening[0]) / 2;
  const [a0, a1] = [u0 - flange, u1 + flange];
  const [b0, b1] = [z0 - flange, z1 + flange];
  const strip = (id: string, u: readonly [number, number], z: readonly [number, number]) =>
    kit.add(
      `${tag}-TRIM-${id}`,
      'Window trim',
      `trim-${w.faces}`,
      'PINE-1x2',
      cut(Math.max(u[1] - u[0], z[1] - z[0])),
      wallBox(w, u, [SIDING_T, OUT], z),
      'siding',
    );
  const [left, right] = [a0 - TRIM_1X2, a1 + TRIM_1X2];
  if (left >= room[0]) strip('L', [left, a0], [b0, b1]);
  if (right <= room[1]) strip('R', [a1, right], [b0, b1]);
  const across = [Math.max(left, room[0]), Math.min(right, room[1])] as const;
  strip('BOTTOM', across, [b0 - TRIM_1X2, b0]);
  strip('TOP', across, [b1, b1 + TRIM_1X2]);
}

/** Opening for the long window: along the wall, then up. */
export const BAND_OPENING = WINDOW_UNITS['10x35'].opening;

/** The long window, which doesn't open, and its trim. */
export function bandWindow(
  kit: Kit,
  w: Wall,
  tag: string,
  u: readonly [number, number],
  z: readonly [number, number],
) {
  const assembly: Assembly = `windows-${w.faces}`;
  const title = 'Shed window 10 x 35';
  const { opening, overall } = WINDOW_UNITS['10x35'];
  const flange = (overall[0] - opening[0]) / 2;
  const inset = (d: number) => rect(u[0] + d, u[1] - d, z[0] + d, z[1] - d);
  const face = wallSheet(w, [SIDING_T, SIDING_T + 0.4], inset(-flange), [inset(1.25)]);
  kit.add(tag, title, assembly, 'WINDOW', ITEM, face, 'fixture');
  const body = wallSheet(w, [-0.5, SIDING_T], inset(0.125), [inset(0.75)]);
  kit.add(`${tag}-BODY`, title, assembly, 'WINDOW', ITEM, body, 'fixture', { unit: tag });
  const pane = wallSheet(w, [0.2, 0.35], inset(0.75));
  kit.add(`${tag}-PANE`, title, assembly, 'GLASS', ITEM, pane, 'fixture', { unit: tag });
  windowTrim(kit, w, tag, '10x35', u, z);
}

/** One bought window: a frame whose flange laps the siding, and two panes, the lower one inside. */
function windowUnit(
  { add }: Kit,
  w: Wall,
  tag: string,
  name: keyof typeof WINDOW_UNITS,
  [u0, u1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
) {
  const assembly: Assembly = `windows-${w.faces}`;
  const { opening, overall } = WINDOW_UNITS[name];
  const flange = (overall[0] - opening[0]) / 2;
  const title = `Shed window ${name.replace('x', ' x ')}`;
  const inset = (d: number) => rect(u0 + d, u1 - d, z0 + d, z1 - d);
  const middle = (z0 + z1) / 2;
  const [side, rail] = [1.25, 0.75];
  const panes = [
    rect(u0 + side, u1 - side, z0 + side, middle - rail),
    rect(u0 + side, u1 - side, middle + rail, z1 - side),
  ];
  const face = wallSheet(w, [SIDING_T, SIDING_T + 0.4], inset(-flange), panes);
  add(tag, title, assembly, 'WINDOW', ITEM, face, 'fixture');
  const body = wallSheet(w, [-1.25, SIDING_T], inset(0.125), [inset(0.75)]);
  add(`${tag}-BODY`, title, assembly, 'WINDOW', ITEM, body, 'fixture', { unit: tag });
  for (const [id, v, z] of [
    ['LOWER', -0.6, [z0 + 0.75, middle]],
    ['UPPER', 0.2, [middle, z1 - 0.75]],
  ] as const)
    add(
      `${tag}-${id}`,
      title,
      assembly,
      'GLASS',
      ITEM,
      wallBox(w, [u0 + 0.75, u1 - 0.75], [v, v + 0.15], z),
      'fixture',
      { unit: tag },
    );
}

/** Roll feet of 48 in mesh: half a foot a window, or a foot for the larger screened opening. */
export const windowMeshFt = ({ count, type, size }: Design['windows']) =>
  count * (type === 'shutter' && size === '18x23' ? 1 : 0.5);

/** An automatic chicken door, with a block above and below its opening. */
export function popDoor(kit: Kit, w: Wall, bay: Bay, floor: number) {
  const u0 = center(bay) - POP.width / 2;
  const [z0, z1] = [floor + POP.sill, floor + POP.sill + POP.height];
  w.holes.push(rect(u0, u0 + POP.width, z0, z1));
  blocks(kit, w, 'POP', 'Pop door block', bay, z0, z1);
  autoDoor(kit, w, [u0, u0 + POP.width], [z0, z1]);
}

/** Its panel slides up past the top of the frame, so that much of the wall has to be clear. */
export function autoDoor(
  kit: Kit,
  w: Wall,
  [u0, u1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
) {
  const part = (id: string, shape: ReturnType<typeof wallBox>, extra = {}) =>
    kit.add(
      id,
      'Automatic chicken door',
      `pop-door-${w.faces}`,
      'AUTODOOR',
      ITEM,
      shape,
      'fixture',
      extra,
    );
  const { width, below, above } = AUTO_DOOR;
  const side = (width - POP.width) / 2;
  const [a0, a1] = [u0 - side, u1 + side];
  const [b0, b1] = [z0 - below, z1 + above];
  const face = SIDING_T;
  const opening = rect(u0, u1, z0, z1);
  part('POP-DOOR', wallSheet(w, [face, face + 0.25], rect(a0, a1, b0, b1), [opening]));
  const unit = { unit: 'POP-DOOR' };
  const motor = wallBox(w, [a0, a1], [face + 0.25, face + 1.5], [z1 + 0.4, b1]);
  part('POP-DOOR-MOTOR', motor, unit);
  const panel = wallBox(w, [u0 - 0.3, u1 + 0.3], [face + 0.05, face + 0.15], [z0 - 0.3, b1 - 0.1]);
  part('POP-DOOR-PANEL', panel, { ...unit, solid: false });
  const opens = { id: 'chicken-door', name: 'Chicken door', parts: /^POP-DOOR-PANEL$/ };
  kit.move(opens, { slide: [0, 0, POP.height] });
}

/** Ramp from a pop door, down to the ground. It starts at the outside of the coop's trim. */
export function ramp({ add }: Kit, w: Wall, bay: Bay, floor: number, length: number) {
  const u0 = center(bay) - RAMP_WIDTH / 2;
  const top: Point = [OUT, floor + POP.sill];
  const run = Math.sqrt(length ** 2 - top[1] ** 2);
  const [rc, rs] = [run / length, top[1] / length];
  /** Point at distance s down the ramp and t above its lower face. */
  const at = (s: number, t: number): Point => [top[0] + s * rc + t * rs, top[1] - s * rs + t * rc];
  const slab = (s0: number, s1: number, t0: number, t1: number) =>
    wallRun(w, u0, u0 + RAMP_WIDTH, [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)]);
  add('RAMP', 'Ramp board', 'ramp', 'CDX-15/32', ITEM, slab(0, length, 0, PLY_T), 'fixture');
  for (let i = 0; 6 + i * 11 + D2X4 <= length; i++) {
    const s = 6 + i * 11;
    add(
      `RAMP-CLEAT-${i + 1}`,
      'Ramp cleat',
      'ramp',
      'PINE-1x4',
      cut(RAMP_WIDTH),
      slab(s, s + D2X4, PLY_T, PLY_T + TRIM_T),
      'fixture',
      { note: 'ramp board from nest-box plywood' },
    );
  }
}

/** Under the chicken door's frame, screwed into the wall and floor framing. The ramp hinges to it. */
export function rampBlock({ add }: Kit, w: Wall, bay: Bay, floor: number) {
  const u0 = center(bay) - RAMP_WIDTH / 2;
  const top = floor + POP.sill - AUTO_DOOR.below;
  const shape = wallBox(w, [u0, u0 + RAMP_WIDTH], [SIDING_T, OUT], [top - D2X4, top]);
  add('RAMP-BLOCK', 'Ramp block', 'ramp', 'PINE-1x4', cut(RAMP_WIDTH), shape, 'fixture');
}

export function roost(
  { add }: Kit,
  tag: string,
  shape: ReturnType<typeof wallSheet>,
  length: number,
) {
  add(tag, 'Roost', 'roost', 'SPF-2x4', cut(length), shape, 'fixture', { note: 'broad face up' });
}

/** A 2x4 across the studs at each end of the roosts, which rest on it. `top` is their underside. */
export function roostCleats(
  { add }: Kit,
  ends: readonly (readonly [Wall, readonly [number, number]])[],
  top: number,
) {
  for (const [w, u] of ends) {
    const shape = wallBox(w, u, [-D2X4 - LUMBER_T, -D2X4], [top - D2X4, top]);
    const tag = `ROOST-CLEAT-${w.faces[0]!.toUpperCase()}`;
    add(tag, 'Roost cleat', 'roost', 'SPF-2x4', cut(u[1] - u[0]), shape, 'frame');
  }
}
