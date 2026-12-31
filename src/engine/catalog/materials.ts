import type { Material } from '../types';

/** What to call each material when talking to a builder. */
export const MATERIAL_NAMES: Record<Material, string> = {
  'SPF-2x3': '2x3',
  'SPF-2x4': '2x4',
  'SPF-2x6': '2x6',
  'PT-2x4': 'Pressure-treated 2x4',
  'PT-4x4': 'Pressure-treated 4x4',
  'PINE-1x4': '1x4 trim board',
  'PINE-1x2': '1x2 trim board',
  'T111-19/32': 'T1-11 siding, 19/32 in',
  'PLY-23/32': 'Plywood, 23/32 in',
  'CDX-15/32': 'Plywood, 15/32 in',
  HC: 'Hardware cloth (stiff wire mesh)',
  METAL: 'Corrugated metal',
  SHINGLE: 'Asphalt shingles',
  FLASHING: 'Bent metal trim',
  RUBBER: 'Rubber strip',
  VINYL: 'Sheet vinyl',
  WINDOW: 'ready-made aluminum shed window',
  GLASS: 'Window glass',
  ACRYLIC: 'Clear acrylic sheet, 1/4 in',
  VENT: 'ready-made louvered vent',
  AUTODOOR: 'ready-made door that opens and closes by itself',
  STEEL: 'Black steel hardware',
  PAVER: 'Concrete paver, 12 x 12 in',
};
