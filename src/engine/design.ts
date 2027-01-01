import { z } from 'zod';

export const MODEL_IDS = [
  'farmhouse',
  'garden',
  'modern',
  'aframe',
  'saltbox',
  'loft',
  'breezeway',
  'homestead',
] as const;
export const ROOFS = ['metal', 'shingle'] as const;
export const ROOF_SHAPES = ['slant', 'gable'] as const;
export const FLOORS = ['bare', 'vinyl'] as const;
export const WINDOW_TYPES = ['slider', 'shutter'] as const;
export const WINDOW_SIZES = ['12x18', '18x23'] as const;
export const RUN_LENGTHS = [48, 72, 96, 144, 192] as const;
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
  run: runSchema,
  color: z.union([z.enum(COLORS), paintSchema]),
});

export type Design = z.infer<typeof designSchema>;
