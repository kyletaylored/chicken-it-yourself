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
  /** How many there are. A bought window counts once, although it is drawn in pieces. */
  qty: number;
  partIds: string[];
}

/** Interchangeable parts, in build order. Unlike the cut list, this covers every part. */
export function partGroups(parts: readonly Part[]): PartGroup[] {
  const groups = new Map<string, PartGroup>();
  const byPart = new Map<string, PartGroup>();
  for (const part of parts) {
    const whole = part.unit === undefined ? undefined : byPart.get(part.unit);
    if (whole) {
      whole.partIds.push(part.id);
      continue;
    }
    const { id, name, material, source, note } = part;
    const length = source.kind === 'cut' ? toSixteenth(source.length) : undefined;
    const size = isFlatPiece(part) ? flatSize(part.shape) : undefined;
    const key = `${name}|${material}|${length ?? size?.join('x') ?? ''}`;
    let group = groups.get(key);
    if (group) {
      group.qty += 1;
      group.partIds.push(id);
      if (note) group.note ??= note;
    } else {
      group = {
        key,
        name,
        material,
        ...(length === undefined ? {} : { length }),
        ...(size ? { size } : {}),
        ...(note ? { note } : {}),
        qty: 1,
        partIds: [id],
      };
      groups.set(key, group);
    }
    byPart.set(id, group);
  }
  return [...groups.values()];
}
