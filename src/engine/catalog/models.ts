import { EXTRAS, type Design, type Extra, type ModelId, type RUN_LENGTHS } from '../design';

type RunLength = (typeof RUN_LENGTHS)[number];
type RoofShape = Design['roofShape'];

export interface ModelInfo {
  id: ModelId;
  name: string;
  summary: string;
  /** Depth and width of the coop and any built-in run, in feet. */
  size: readonly [number, number];
  maxWindows: number;
  windowSizes: readonly Design['windows']['size'][];
  /** One more window that is always there, not counted in the others. */
  longWindow?: true;
  /** A square one that is always there. */
  squareWindow?: true;
  /** A vent in a peak that is always there. */
  vent?: true;
  /** What can be added. */
  extras?: readonly Extra[];
  maxNestBanks: number;
  /** Boxes in each nest bank. */
  nestsPerBank: number;
  /** You can stand up inside it, or inside its run, to tend the hens. */
  walkIn?: true;
  /** Its own run is part of the design. */
  builtInRun?: true;
  /** Runs that can be added. */
  addOnRun?: {
    kinds: readonly ('attached' | 'detached')[];
    /** In inches. */
    lengths: readonly RunLength[];
    /** Length to start with. */
    suggested: RunLength;
    /** Shown under the lengths. */
    help: string;
    /** The coop's own roof carries on over the run. */
    roofed?: true;
  };
  roofs: readonly Design['roof'][];
  roofShapes: readonly RoofShape[];
  defaults: Design;
}

const base = {
  v: 1,
  roof: 'metal',
  roofShape: 'slant',
  floor: 'vinyl',
  extras: [] as Extra[],
  run: { kind: 'none' },
  color: 'barn-red',
} as const;

const ANY_ROOF = ['metal', 'shingle'] as const;
const SLANT = ['slant'] as const;
/** An 8 ft wide run with a mesh top. */
const meshTopRun = (suggested: RunLength) => ({
  kinds: ['attached', 'detached'] as const,
  lengths: [96, 144, 192] as const,
  suggested,
  help: 'Every run is 8 ft wide and 6 ft tall, with a wire mesh top.',
});

const windows = (count: number) => ({ type: 'slider', size: '18x23', count }) as const;
const EITHER = ['12x18', '18x23'] as const;

/** PRD sections 7.1 and 7.4. */
export const MODELS: Record<ModelId, ModelInfo> = {
  farmhouse: {
    id: 'farmhouse',
    name: 'Farmhouse',
    summary: 'A raised coop with a steep roof and a barn door.',
    size: [6, 4],
    maxWindows: 2,
    windowSizes: EITHER,
    maxNestBanks: 1,
    nestsPerBank: 3,
    addOnRun: {
      kinds: ['attached'],
      lengths: [48, 72, 96],
      suggested: 96,
      help: "The run is 4 ft wide, under the coop's own roof. Hens can use the space below the coop too.",
      roofed: true,
    },
    roofs: ANY_ROOF,
    roofShapes: ['gable'],
    defaults: {
      ...base,
      model: 'farmhouse',
      roofShape: 'gable',
      windows: windows(2),
      nestBanks: 1,
      color: 'sage',
    },
  },
  garden: {
    id: 'garden',
    name: 'Garden cottage',
    summary: 'A walk-in coop with a tall barn door.',
    size: [8, 80 / 12],
    walkIn: true,
    maxWindows: 5,
    // The larger ones don't fit beside the door.
    windowSizes: ['12x18'],
    extras: EXTRAS,
    maxNestBanks: 1,
    nestsPerBank: 3,
    addOnRun: {
      kinds: ['attached'],
      lengths: [96, 144, 192],
      suggested: 144,
      help: 'The run is as wide as the coop, under the same roof. A full flock of 12 needs the 16 ft one.',
      roofed: true,
    },
    roofs: ANY_ROOF,
    roofShapes: ['gable'],
    defaults: {
      ...base,
      model: 'garden',
      roofShape: 'gable',
      windows: { type: 'slider', size: '12x18', count: 5 },
      nestBanks: 1,
      color: 'slate-blue',
    },
  },
  modern: {
    id: 'modern',
    name: 'Modern',
    summary: 'A walk-in coop with clean lines and a high, long window.',
    size: [8, 6],
    walkIn: true,
    maxWindows: 2,
    windowSizes: EITHER,
    longWindow: true,
    maxNestBanks: 1,
    nestsPerBank: 3,
    addOnRun: {
      kinds: ['attached'],
      lengths: [96, 144, 192],
      suggested: 144,
      help: 'The run is as wide as the coop, under the same roof. A full flock of 12 needs the 16 ft one.',
      roofed: true,
    },
    roofs: ANY_ROOF,
    roofShapes: SLANT,
    defaults: {
      ...base,
      model: 'modern',
      windows: windows(2),
      nestBanks: 1,
      color: 'charcoal',
    },
  },
  aframe: {
    id: 'aframe',
    name: 'A-frame',
    summary: 'A little coop with a porch and a roof that opens for cleaning.',
    size: [5, 6],
    maxWindows: 0,
    windowSizes: EITHER,
    squareWindow: true,
    vent: true,
    maxNestBanks: 1,
    nestsPerBank: 2,
    roofs: ['metal'],
    roofShapes: ['gable'],
    defaults: {
      ...base,
      model: 'aframe',
      roofShape: 'gable',
      windows: windows(0),
      nestBanks: 1,
      color: 'white',
    },
  },
  saltbox: {
    id: 'saltbox',
    name: 'Saltbox',
    summary: 'A raised coop with barn doors and flower boxes.',
    size: [4, 8],
    maxWindows: 5,
    windowSizes: EITHER,
    maxNestBanks: 1,
    nestsPerBank: 2,
    addOnRun: meshTopRun(96),
    roofs: ANY_ROOF,
    roofShapes: ['gable'],
    defaults: {
      ...base,
      model: 'saltbox',
      roofShape: 'gable',
      windows: windows(3),
      nestBanks: 1,
      color: 'harbor',
    },
  },
  loft: {
    id: 'loft',
    name: 'Loft',
    summary: 'A little house on legs, with a run below and behind it.',
    size: [8, 4],
    maxWindows: 1,
    windowSizes: EITHER,
    squareWindow: true,
    vent: true,
    maxNestBanks: 1,
    nestsPerBank: 2,
    builtInRun: true,
    roofs: ANY_ROOF,
    roofShapes: ['gable'],
    defaults: {
      ...base,
      model: 'loft',
      roofShape: 'gable',
      windows: windows(1),
      nestBanks: 1,
      color: 'cream',
    },
  },
  porch: {
    id: 'porch',
    name: 'Porch coop',
    summary: 'A walk-in coop with a covered front porch.',
    size: [12, 80 / 12],
    walkIn: true,
    maxWindows: 5,
    // The larger ones don't fit beside the door.
    windowSizes: ['12x18'],
    longWindow: true,
    vent: true,
    maxNestBanks: 1,
    nestsPerBank: 3,
    addOnRun: {
      kinds: ['attached'],
      lengths: [96, 144, 192],
      suggested: 144,
      help: 'The run is as wide as the coop, under the same roof. A full flock of 12 needs the 16 ft one.',
      roofed: true,
    },
    roofs: ANY_ROOF,
    roofShapes: ['gable'],
    defaults: {
      ...base,
      model: 'porch',
      roofShape: 'gable',
      windows: { type: 'slider', size: '12x18', count: 3 },
      nestBanks: 1,
      color: 'charcoal',
    },
  },
  barn: {
    id: 'barn',
    name: 'Little barn',
    summary: 'A walk-in red barn with room for up to 16 hens.',
    size: [8, 8],
    walkIn: true,
    maxWindows: 6,
    // The larger ones don't fit beside the doors.
    windowSizes: ['12x18'],
    vent: true,
    maxNestBanks: 2,
    nestsPerBank: 3,
    addOnRun: {
      kinds: ['attached'],
      lengths: [96, 144, 192],
      suggested: 144,
      help: 'The run is as wide as the barn, under the same roof. A full flock of 16 needs the 16 ft one.',
      roofed: true,
    },
    roofs: ANY_ROOF,
    roofShapes: ['gambrel'],
    defaults: {
      ...base,
      model: 'barn',
      roofShape: 'gambrel',
      windows: { type: 'slider', size: '12x18', count: 4 },
      nestBanks: 2,
    },
  },
};

export function allowsRun({ addOnRun }: ModelInfo, run: Design['run']): boolean {
  if (run.kind === 'none') return true;
  return !!addOnRun && addOnRun.kinds.includes(run.kind) && addOnRun.lengths.includes(run.length);
}
