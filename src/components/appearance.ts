import type { Design, ModelId, Part } from '../engine';
import type { Paint } from '../engine/design';

export type Finish =
  | 'siding'
  | 'stained'
  | 'doors'
  | 'doorFace'
  | 'trim'
  | 'window'
  | 'glass'
  | 'lumber'
  | 'treated'
  | 'plywood'
  | 'metal'
  | 'shingle'
  | 'flashing'
  | 'rubber'
  | 'mesh'
  | 'vinyl'
  | 'paver'
  | 'autoDoor'
  | 'hardware';

const PAINTED = new Set([
  'Corner trim',
  'Window trim',
  'Door trim',
  'Nest hinge board',
  'Fascia',
  'Rake board',
  'Skirt board',
  'Nest box trim',
  'Hatch edge board',
  'Flower box board',
  'Band board',
  'Loft door board',
  'Top rake board',
  'Side rake board',
]);

/** Plywood boxes hung outside and plain corners, stained to match the walls. */
const NESTS = new Set(['Nest bottom', 'Nest back', 'Nest side', 'Nest lid', 'Corner board']);

const DOORS = new Set(['Access door', 'Walk-in door']);
/** Boards on the face of a barn door, a shade lighter than the door. */
const DOOR_FACE = /^Barn door /;

export function finishOf({ id, name, material }: Part): Finish {
  if (PAINTED.has(name)) return 'trim';
  if (NESTS.has(name)) return 'stained';
  if (DOORS.has(name)) return 'doors';
  if (DOOR_FACE.test(name)) return 'doorFace';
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
    case 'ACRYLIC':
      return 'glass';
    case 'VENT':
      return 'trim';
    case 'METAL':
      return 'metal';
    case 'SHINGLE':
      return 'shingle';
    case 'FLASHING':
      return 'flashing';
    case 'RUBBER':
      return 'rubber';
    case 'HC':
      return 'mesh';
    case 'VINYL':
      return 'vinyl';
    case 'AUTODOOR':
      return id.endsWith('-MOTOR') ? 'hardware' : 'autoDoor';
    case 'STEEL':
      return 'hardware';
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
  harbor: { siding: '#3f606b', trim: WHITE },
  cream: { siding: '#ece3cd', trim: '#8a5f3c' },
  charcoal: { siding: '#4b4e50', trim: WHITE },
  'natural-cedar': { siding: '#b9804f', trim: '#5a3b26' },
};

export const INK = '#2b2320';

const CEDAR = '#c08a52';

const DARK_ROOF = { metal: '#454c52', shingle: '#4d4a49', flashing: '#3b4146' };

/** The newer coops have a wood door and a dark roof. Other doors match the siding. */
interface Style {
  /** Default: like the siding. */
  doors?: string;
  /** The boards on the face of the doors are painted like the trim. */
  trimmedDoors?: true;
  /** Trim in place of the preset's own. */
  trim?: string;
  others: Partial<Record<Finish, string>>;
}
const STYLE: Partial<Record<ModelId, Style>> = {
  farmhouse: { doors: CEDAR, others: DARK_ROOF },
  garden: { doors: CEDAR, others: DARK_ROOF },
  aframe: { doors: CEDAR, trim: CEDAR, others: { metal: '#a9b0b3', flashing: '#979ea1' } },
  saltbox: { doors: CEDAR, others: DARK_ROOF },
  loft: {
    doors: CEDAR,
    trim: CEDAR,
    others: { metal: '#56694e', shingle: '#4d5a48', flashing: '#4b5d44' },
  },
  porch: {
    doors: CEDAR,
    others: { metal: '#99603e', shingle: '#6a4a3a', flashing: '#855236', treated: '#b98a58' },
  },
  barn: { trimmedDoors: true, others: DARK_ROOF },
  modern: { doors: CEDAR, trim: CEDAR, others: { ...DARK_ROOF, window: '#2b2e30' } },
};
/** On those coops, cedar is wood all over, with a brown roof. */
const ALL_CEDAR = {
  paint: { siding: '#b9804f', trim: '#cf9d66', doors: '#c89459' },
  others: { metal: '#7a5c48', shingle: '#64503f', flashing: '#6b5040' },
};

/** What each part is painted, unless someone picks their own colors. */
export function paintFor(color: Design['color'], model?: ModelId): Paint {
  if (typeof color !== 'string') return color;
  const style = model && STYLE[model];
  if (!style) return { ...PAINT[color], doors: PAINT[color].siding };
  if (color === 'natural-cedar') return ALL_CEDAR.paint;
  const { doors = PAINT[color].siding, trim = PAINT[color].trim } = style;
  return { siding: PAINT[color].siding, trim, doors };
}

/** Mixes a color with white. */
const lighter = (color: string, share: number) =>
  `#${[1, 3, 5]
    .map((i) => {
      const v = parseInt(color.slice(i, i + 2), 16);
      return Math.round(v + (255 - v) * share)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;

export function colorsFor(color: Design['color'], model: ModelId): Record<Finish, string> {
  const paint = paintFor(color, model);
  return {
    ...paint,
    doorFace: STYLE[model]?.trimmedDoors ? paint.trim : lighter(paint.doors, 0.25),
    stained: paint.siding,
    window: '#f3f4f2',
    glass: '#bcd9e2',
    lumber: '#dfbd8b',
    treated: '#b5a06c',
    plywood: '#cfa977',
    metal: '#8b969b',
    shingle: '#4d4a49',
    flashing: '#7c868b',
    rubber: '#2f3133',
    mesh: '#8a9296',
    vinyl: '#c9c2b4',
    paver: '#a9a59d',
    autoDoor: '#73787b',
    hardware: '#26282a',
    ...STYLE[model]?.others,
    ...(color === 'natural-cedar' && STYLE[model] ? ALL_CEDAR.others : {}),
  };
}
