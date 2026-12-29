import type { Assembly, Layer, Part } from '../../engine';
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
  corner: { name: 'Corner', from: [0.75, -1, 0.4] },
  front: { name: 'Front', from: [0, -1, 0.08] },
  back: { name: 'Back', from: [-0.35, 1, 0.3] },
  top: { name: 'Top', from: [0, -0.02, 1] },
  inside: { name: 'Inside', from: [0.3, -1, 0.75] },
};

/** Taken away to look inside: the front wall and everything overhead. */
const INSIDE_HIDES = new Set<Assembly>([
  'wall-front',
  'doors',
  'windows-front',
  'trim-front',
  'roof-frame',
  'roof',
]);

export function isVisible(part: Part, hiddenLayers: ReadonlySet<Layer>, view: ViewId): boolean {
  return !hiddenLayers.has(part.layer) && !(view === 'inside' && INSIDE_HIDES.has(part.assembly));
}

/** How far each assembly moves, in inches, when fully exploded. Nothing sinks into the ground. */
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
  nests: [0, 66, 34],
  'wall-left': [-34, 0, 34],
  'wall-right': [34, 0, 34],
  'pop-door': [16, 0, 34],
  ramp: [56, 0, 0],
  roost: [0, 0, 34],
  'roof-frame': [0, 0, 62],
  roof: [0, 0, 88],
};

export const explodeOffset = (assembly: Assembly, amount: number): Vec3 => {
  const [x, y, z] = EXPLODE[assembly];
  return [x * amount, y * amount, z * amount];
};

/**
 * Center and radius of the space the camera should fit. Pulled apart, the corners of the box are
 * empty air, so the radius shrinks toward what is really there.
 */
export function framing(parts: readonly Part[], amount: number): { center: Vec3; radius: number } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const part of parts) {
    const b = bounds(part.shape);
    const offset = explodeOffset(part.assembly, amount);
    for (const i of [0, 1, 2] as const) {
      min[i] = Math.min(min[i]!, b.min[i] + offset[i]);
      max[i] = Math.max(max[i]!, b.max[i] + offset[i]);
    }
  }
  const middle = (i: number) => (min[i]! + max[i]!) / 2;
  return {
    center: [middle(0), middle(1), middle(2)],
    radius:
      (Math.hypot(max[0]! - min[0]!, max[1]! - min[1]!, max[2]! - min[2]!) / 2) *
      (1 - 0.25 * amount),
  };
}
