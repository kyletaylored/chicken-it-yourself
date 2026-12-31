import type { Assembly, Layer, Layout, ModelId, Part } from '../../engine';
import { bounds, type Vec3 } from '../../engine/geometry';

export const LAYERS: readonly { id: Exclude<Layer, 'floor' | 'fixture'>; name: string }[] = [
  { id: 'roof', name: 'Roof' },
  { id: 'siding', name: 'Siding and trim' },
  { id: 'frame', name: 'Framing' },
  { id: 'mesh', name: 'Hardware cloth' },
];

export type ViewId = 'corner' | 'front' | 'back' | 'top' | 'inside';

/** Direction from the coop to the camera, in engine axes. */
export const VIEWS: Record<ViewId, { name: string; from: Vec3 }> = {
  corner: { name: 'Corner', from: [0.75, -1, 0.27] },
  front: { name: 'Front', from: [0, -1, 0.08] },
  back: { name: 'Back', from: [-0.35, 1, 0.3] },
  top: { name: 'Top', from: [0, -0.02, 1] },
  inside: { name: 'Inside', from: [0.3, -1, 0.75] },
};

const wall = (side: 'front' | 'back' | 'left' | 'right') =>
  [`wall-${side}`, `windows-${side}`, `trim-${side}`, `pop-door-${side}`] as const;

/** The large parts of a coop, each with everything fixed to it, that can be hidden one by one. */
const SECTIONS = {
  roof: { name: 'Roof', has: ['roof', 'roof-frame', 'hatch'] },
  front: { name: 'Front wall', has: [...wall('front'), 'doors'] },
  back: { name: 'Back wall', has: wall('back') },
  left: { name: 'Left wall', has: wall('left') },
  right: { name: 'Right wall', has: wall('right') },
  partition: { name: 'Partition', has: ['partition'] },
  nests: { name: 'Nest boxes', has: ['nests-front', 'nests-back', 'nests-left', 'nests-right'] },
  roosts: { name: 'Roosts', has: ['roost'] },
  floor: { name: 'Floor', has: ['deck'] },
  base: { name: 'Base', has: ['base'] },
  ramp: { name: 'Ramp', has: ['ramp'] },
  porch: { name: 'Porch', has: ['porch'] },
  run: {
    name: 'Run',
    has: ['run', 'run-front', 'run-back', 'run-left', 'run-right', 'run-top', 'gate', 'apron'],
  },
} satisfies Record<string, { name: string; has: readonly Assembly[] }>;
export type SectionId = keyof typeof SECTIONS;
export const sectionName = (id: SectionId) => SECTIONS[id].name;
const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];
const SECTION_OF = new Map<Assembly, SectionId>(
  SECTION_IDS.flatMap((id) => SECTIONS[id].has.map((a) => [a, id] as const)),
);

export function sectionOf(model: ModelId, { assembly }: Part): SectionId {
  // On Breezeway, the doors and the chicken door are in the wall between coop and run.
  const inside = model === 'breezeway' && (assembly === 'doors' || assembly === 'pop-door-right');
  return inside ? 'partition' : SECTION_OF.get(assembly)!;
}

/** The sections a coop has, in a fixed order. */
export function sectionsIn(model: ModelId, parts: readonly Part[]): SectionId[] {
  const found = new Set(parts.map((p) => sectionOf(model, p)));
  return SECTION_IDS.filter((id) => found.has(id));
}

/** Taken away to look inside: the front wall and everything overhead. */
const INSIDE_HIDES = new Set<Assembly>([
  'wall-front',
  'doors',
  'windows-front',
  'trim-front',
  'roof-frame',
  'roof',
  'hatch',
  'run-front',
  'run-top',
  'gate',
  'pop-door-front',
]);

export function isVisible(part: Part, hiddenLayers: ReadonlySet<Layer>, view: ViewId): boolean {
  return !hiddenLayers.has(part.layer) && !(view === 'inside' && INSIDE_HIDES.has(part.assembly));
}

/**
 * How far each assembly moves, in inches, when fully exploded. Nothing sinks into the ground. A
 * run beside the coop moves over as a whole, then opens up.
 */
const EXPLODE: Record<Assembly, Vec3> = {
  base: [0, 0, 0],
  deck: [0, 0, 16],
  'wall-front': [0, -34, 34],
  doors: [0, -62, 34],
  'windows-front': [0, -62, 34],
  'trim-front': [0, -50, 34],
  'wall-back': [0, 34, 34],
  'windows-back': [0, 62, 34],
  'trim-back': [0, 50, 34],
  'nests-front': [0, -66, 34],
  'nests-back': [0, 66, 34],
  'nests-left': [-66, 0, 34],
  'nests-right': [66, 0, 34],
  'wall-left': [-34, 0, 34],
  'windows-left': [-62, 0, 34],
  'trim-left': [-50, 0, 34],
  'wall-right': [34, 0, 34],
  'windows-right': [62, 0, 34],
  'trim-right': [50, 0, 34],
  partition: [34, 0, 34],
  'pop-door-front': [0, -16, 34],
  'pop-door-back': [0, 16, 34],
  'pop-door-left': [-16, 0, 34],
  'pop-door-right': [16, 0, 34],
  ramp: [56, 0, 0],
  roost: [0, 0, 34],
  'roof-frame': [0, 0, 62],
  roof: [0, 0, 88],
  hatch: [44, 0, 104],
  porch: [0, -84, 0],
  run: [90, 0, 0],
  apron: [90, 0, 0],
  'run-left': [70, 0, 0],
  'run-front': [90, -40, 0],
  gate: [90, -68, 0],
  'run-back': [90, 40, 0],
  'run-right': [126, 0, 0],
  'run-top': [90, 0, 40],
};

/** A run behind the coop. */
const BEHIND: Partial<Record<Assembly, Vec3>> = {
  ramp: [0, 56, 0],
  run: [0, 90, 0],
  apron: [0, 90, 0],
  'run-left': [-40, 90, 0],
  'run-right': [40, 90, 0],
  'run-back': [0, 126, 0],
  gate: [0, 154, 0],
};

const EXPLODE_BY_MODEL: Partial<Record<ModelId, Partial<Record<Assembly, Vec3>>>> = {
  // The apron goes around the coop too.
  farmhouse: { ...BEHIND, apron: [0, 0, 0] },
  // The ramp is on the left, or behind the coop with a run.
  garden: { ...BEHIND, ramp: [-30, 56, 0] },
  modern: { ...BEHIND, ramp: [-30, 56, 0] },
  // The ramp leads down from the porch.
  aframe: { ramp: [0, -104, 0] },
  // Its apron goes around the coop as well.
  bantam: { apron: [0, 0, 0] },
  // Its outer walls stand on the ground, and the coop comes apart inside them.
  breezeway: {
    'wall-front': [0, -44, 0],
    'windows-front': [0, -72, 0],
    'trim-front': [0, -60, 0],
    gate: [0, -72, 0],
    'wall-back': [0, 44, 0],
    'windows-back': [0, 72, 0],
    'trim-back': [0, 60, 0],
    'wall-left': [-44, 0, 0],
    'nests-left': [-76, 0, 0],
    'wall-right': [60, 0, 0],
    doors: [58, 0, 34],
    'pop-door-right': [18, 0, 34],
    ramp: [72, 0, 0],
    apron: [0, 0, 0],
  },
};

export function explodeOffset(model: ModelId, assembly: Assembly, amount: number): Vec3 {
  const [x, y, z] = EXPLODE_BY_MODEL[model]?.[assembly] ?? EXPLODE[assembly];
  return [x * amount, y * amount, z * amount];
}

/** Middle of everything, and how far from there its farthest corner is. */
export function framing(
  model: ModelId,
  parts: readonly Part[],
  amount: number,
): { center: Vec3; radius: number } {
  const boxes = parts.map((part) => {
    const { min, max } = bounds(part.shape);
    const offset = explodeOffset(model, part.assembly, amount);
    const shift = (v: Vec3) => v.map((n, i) => n + offset[i]!);
    return { min: shift(min), max: shift(max) };
  });
  const center = [0, 1, 2].map(
    (i) =>
      (Math.min(...boxes.map((b) => b.min[i]!)) + Math.max(...boxes.map((b) => b.max[i]!))) / 2,
  ) as unknown as Vec3;
  const reach = ({ min, max }: (typeof boxes)[number]) =>
    Math.hypot(...center.map((c, i) => Math.max(c - min[i]!, max[i]! - c)));
  return { center, radius: Math.max(...boxes.map(reach)) };
}

/** Where each hen would like to stand: loose in the yard, or as a share of the way across the run. */
const FLOCK = [
  { color: '#a5562b', turn: 2.4, yard: [124, 6], run: [0.22, 0.3] },
  { color: '#f3ede0', turn: 0.5, yard: [24, -34], run: [0.55, 0.2] },
  { color: '#3d3735', turn: 3.5, yard: [58, -44], run: [0.84, 0.36] },
] as const;
/** Room for a hen on every side, best first, and how tall it is. */
export const HEN = { room: [20, 13, 8], height: 17 } as const;
/** Steps to try around a spot, nearest first. */
const NEARBY = Array.from({ length: 31 * 31 }, (_, i) => [(i % 31) - 15, Math.floor(i / 31) - 15])
  .map(([x, y]) => [x! * 4, y! * 4] as const)
  .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));

/** Each hen in the nearest clear spot to where it would like to be. In a small run, one may not fit. */
export function henSpots({ parts, facts }: Layout) {
  const inside = facts.runInside;
  const low = parts
    .map((p) => bounds(p.shape))
    .filter(({ min, max }) => min[2] < HEN.height && max[2] > 0.5);
  const taken: (readonly [number, number])[] = [];
  const clear = (x: number, y: number, room: number) =>
    (!inside ||
      (x > inside[0] + room &&
        x < inside[1] - room &&
        y > inside[2] + room &&
        y < inside[3] - room)) &&
    taken.every(([a, b]) => Math.hypot(a - x, b - y) > 2 * room) &&
    low.every(
      ({ min, max }) =>
        x < min[0] - room || x > max[0] + room || y < min[1] - room || y > max[1] + room,
    );
  return FLOCK.flatMap(({ color, turn, yard, run }) => {
    const [x, y] = inside
      ? [inside[0] + run[0] * (inside[1] - inside[0]), inside[2] + run[1] * (inside[3] - inside[2])]
      : yard;
    const step = HEN.room
      .map((room) => NEARBY.find(([a, b]) => clear(x + a, y + b, room)))
      .find((found) => found);
    if (!step) return [];
    const spot = [x + step[0], y + step[1]] as const;
    taken.push(spot);
    return [{ color, turn, position: [...spot, 0] as Vec3 }];
  });
}
