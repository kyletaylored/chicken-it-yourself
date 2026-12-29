import type { Material, Part } from '../types';
import { toSixteenth } from './cuts';
import { flatSize, isFlatPiece, type Size } from './sheets';

export interface PartGroup {
  key: string;
  name: string;
  material: Material;
  /** Finished cut length; absent for parts not cut to length from a board. */
  length?: number;
  /** Face size of flat goods such as plywood and roof panels. */
  size?: Size;
  note?: string;
  partIds: string[];
}

/** Interchangeable parts, in build order. Unlike the cut list, this covers every part. */
export function partGroups(parts: readonly Part[]): PartGroup[] {
  const groups = new Map<string, PartGroup>();
  for (const part of parts) {
    const { id, name, material, source, note } = part;
    const length = source.kind === 'cut' ? toSixteenth(source.length) : undefined;
    const size = isFlatPiece(part) ? flatSize(part.shape) : undefined;
    const key = `${name}|${material}|${length ?? size?.join('x') ?? ''}`;
    const group = groups.get(key);
    if (group) {
      group.partIds.push(id);
      if (note) group.note ??= note;
    } else
      groups.set(key, {
        key,
        name,
        material,
        ...(length === undefined ? {} : { length }),
        ...(size ? { size } : {}),
        ...(note ? { note } : {}),
        partIds: [id],
      });
  }
  return [...groups.values()];
}
