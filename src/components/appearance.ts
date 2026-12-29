import type { Design, Part } from '../engine';
import type { Paint } from '../engine/design';

export type Finish =
  | 'siding'
  | 'stained'
  | 'doors'
  | 'trim'
  | 'window'
  | 'glass'
  | 'lumber'
  | 'treated'
  | 'plywood'
  | 'metal'
  | 'shingle'
  | 'pvc'
  | 'mesh'
  | 'vinyl'
  | 'paver';

const PAINTED = new Set([
  'Corner trim',
  'Window trim',
  'Door trim',
  'Nest hinge board',
  'Fascia',
  'Rake board',
]);

/** Plywood boxes hung outside, stained to match the walls. */
const NESTS = new Set(['Nest bottom', 'Nest back', 'Nest side', 'Nest lid']);

const DOORS = new Set(['Access door', 'Walk-in door']);

export function finishOf({ name, material }: Part): Finish {
  if (PAINTED.has(name)) return 'trim';
  if (NESTS.has(name)) return 'stained';
  if (DOORS.has(name)) return 'doors';
  switch (material) {
    case 'T111-19/32':
      return 'siding';
    case 'PT-2x4':
    case 'PT-4x4':
      return 'treated';
    case 'PLY-23/32':
    case 'CDX-15/32':
      return 'plywood';
    case 'WINDOW':
      return 'window';
    case 'GLASS':
      return 'glass';
    case 'METAL':
      return 'metal';
    case 'SHINGLE':
      return 'shingle';
    case 'PVC':
      return 'pvc';
    case 'HC':
      return 'mesh';
    case 'VINYL':
      return 'vinyl';
    case 'PAVER':
      return 'paver';
    default:
      return 'lumber';
  }
}

const WHITE = '#fbf7ef';
type Preset = Extract<Design['color'], string>;
const PAINT: Record<Preset, Omit<Paint, 'doors'>> = {
  'barn-red': { siding: '#a63a2b', trim: WHITE },
  white: { siding: '#f1eee6', trim: '#4a4f52' },
  sage: { siding: '#8a9a78', trim: WHITE },
  'slate-blue': { siding: '#5b7389', trim: WHITE },
  charcoal: { siding: '#4b4e50', trim: WHITE },
  'natural-cedar': { siding: '#b9804f', trim: '#5a3b26' },
};

export const INK = '#2b2320';

/** Doors match the siding unless someone picks their own colors. */
export const paintFor = (color: Design['color']): Paint =>
  typeof color === 'string' ? { ...PAINT[color], doors: PAINT[color].siding } : color;

export const colorsFor = (color: Design['color']): Record<Finish, string> => ({
  ...paintFor(color),
  stained: paintFor(color).siding,
  window: '#f3f4f2',
  glass: '#bcd9e2',
  lumber: '#dfbd8b',
  treated: '#b5a06c',
  plywood: '#cfa977',
  metal: '#8b969b',
  shingle: '#4d4a49',
  pvc: '#e9e6dc',
  mesh: '#8a9296',
  vinyl: '#c9c2b4',
  paver: '#a9a59d',
});
