import type { Material, Part } from '../types';
import { toSixteenth } from './cuts';

export interface PartGroup {
  key: string;
  name: string;
  material: Material;
  /** Finished cut length; absent for parts not cut to length from a board. */
  length?: number;
  note?: string;
  partIds: string[];
}

/** Interchangeable parts, in build order. Unlike the cut list, this covers every part. */
export function partGroups(parts: readonly Part[]): PartGroup[] {
  const groups = new Map<string, PartGroup>();
  for (const { id, name, material, source, note } of parts) {
    const length = source.kind === 'cut' ? toSixteenth(source.length) : undefined;
    const key = `${name}|${material}|${length ?? ''}`;
    const group = groups.get(key);
    if (group) group.partIds.push(id);
    else
      groups.set(key, {
        key,
        name,
        material,
        ...(length === undefined ? {} : { length }),
        ...(note ? { note } : {}),
        partIds: [id],
      });
  }
  return [...groups.values()];
}
