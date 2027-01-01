import { z } from 'zod';

export const MODEL_IDS = [
  'farmhouse',
  'garden',
  'modern',
  'aframe',
  'saltbox',
  'loft',
  'porch',
  'barn',
] as const;
export const ROOFS = ['metal', 'shingle'] as const;
export const ROOF_SHAPES = ['slant', 'gable', 'gambrel'] as const;
export const FLOORS = ['bare', 'vinyl'] as const;
export const WINDOW_TYPES = ['slider', 'shutter'] as const;
export const WINDOW_SIZES = ['12x18', '18x23'] as const;
export const RUN_LENGTHS = [48, 72, 96, 144, 192] as const;
/** Parts a coop can have or leave out. */
export const EXTRAS = ['long-window', 'vent'] as const;
export const COLORS = [
  'barn-red',
  'white',
  'sage',
  'slate-blue',
  'harbor',
  'cream',
  'charcoal',
  'natural-cedar',
] as const;

export type ModelId = (typeof MODEL_IDS)[number];
export type Extra = (typeof EXTRAS)[number];

/** In one order, each once, so equal designs look the same. */
export const sortExtras = (extras: readonly Extra[]) => EXTRAS.filter((e) => extras.includes(e));

/** Paint someone chose themselves, as #rrggbb. */
const paint = z.string().regex(/^#[0-9a-f]{6}$/);
export const paintSchema = z.strictObject({ siding: paint, trim: paint, doors: paint });
export type Paint = z.infer<typeof paintSchema>;

export const runSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('none') }),
  z.strictObject({ kind: z.enum(['attached', 'detached']), length: z.literal(RUN_LENGTHS) }),
]);

export const designSchema = z.strictObject({
  v: z.literal(1),
  model: z.enum(MODEL_IDS),
  roof: z.enum(ROOFS),
  roofShape: z.enum(ROOF_SHAPES),
  floor: z.enum(FLOORS),
  windows: z.strictObject({
    type: z.enum(WINDOW_TYPES),
    size: z.enum(WINDOW_SIZES),
    count: z.int().min(0),
  }),
  nestBanks: z.int().min(1),
  extras: z.array(z.enum(EXTRAS)).transform(sortExtras),
  run: runSchema,
  color: z.union([z.enum(COLORS), paintSchema]),
});

export type Design = z.infer<typeof designSchema>;
