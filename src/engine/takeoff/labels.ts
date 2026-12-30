import type { Material } from '../types';

/** One letter per material, so a label also says which pile a piece belongs to. No I or O. */
const LETTER: Partial<Record<Material, string>> = {
  'SPF-2x4': 'A',
  'SPF-2x6': 'B',
  'PT-2x4': 'C',
  'PT-4x4': 'D',
  'PINE-1x4': 'E',
  'T111-19/32': 'F',
  'PLY-23/32': 'G',
  'CDX-15/32': 'H',
  METAL: 'J',
  PVC: 'J',
  VINYL: 'K',
  'PINE-1x2': 'L',
  'SPF-2x3': 'M',
};

export type Labeler = (material: Material, key: string) => string;

/** Gives interchangeable pieces the same label, numbered in build order. */
export function labeler(): Labeler {
  const labels = new Map<string, string>();
  const last = new Map<string, number>();
  return (material, key) => {
    const id = `${material}|${key}`;
    const known = labels.get(id);
    if (known) return known;
    const letter = LETTER[material];
    if (!letter) throw new Error(`${material} has no label letter.`);
    const n = (last.get(letter) ?? 0) + 1;
    last.set(letter, n);
    labels.set(id, letter + n);
    return letter + n;
  };
}
