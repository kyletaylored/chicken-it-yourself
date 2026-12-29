import type { Design, Part } from '../engine';

export type Finish =
  | 'siding'
  | 'trim'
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

const PAINTED = new Set(['Corner trim', 'Opening trim', 'Door trim', 'Fascia']);

export function finishOf({ name, material }: Part): Finish {
  if (PAINTED.has(name)) return 'trim';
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
const PAINT: Record<Design['color'], { siding: string; trim: string }> = {
  'barn-red': { siding: '#a63a2b', trim: WHITE },
  white: { siding: '#f1eee6', trim: '#4a4f52' },
  sage: { siding: '#8a9a78', trim: WHITE },
  'slate-blue': { siding: '#5b7389', trim: WHITE },
  charcoal: { siding: '#4b4e50', trim: WHITE },
  'natural-cedar': { siding: '#b9804f', trim: '#5a3b26' },
};

export const INK = '#2b2320';

export const colorsFor = (color: Design['color']): Record<Finish, string> => ({
  ...PAINT[color],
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
