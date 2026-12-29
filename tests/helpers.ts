import { readFileSync } from 'node:fs';
import type { Prices } from '../src/engine/catalog/prices';
import { ROOFS, FLOORS, WINDOW_SIZES, WINDOW_TYPES, type Design } from '../src/engine/design';
import { MODELS } from '../src/engine/catalog/models';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

/** Frozen copy of the PRD's seed prices, so the owner can update the live price book freely. */
export const SEED_PRICES = JSON.parse(read('./fixtures/seed-prices.json')) as Prices;

const reference = read('../docs/REFERENCE-TAKEOFF.md');

/** Rows of the first table under a "## ..." heading of the reference take-off. */
export function referenceTable(heading: string): string[][] {
  const start = reference.indexOf(`. ${heading}\n`);
  if (start < 0) throw new Error(`No section "${heading}" in REFERENCE-TAKEOFF.md`);
  const [section] = reference.slice(start).split(/\n## /);
  const rows = section!
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim().replaceAll('`', '')),
    );
  return [rows[0]!, ...rows.slice(2)];
}

/** 49-1/2" -> 49.5 */
export function inches(text: string): number {
  const m = /^(\d+)(?:-(\d+)\/(\d+))?"$/.exec(text);
  if (!m) throw new Error(`Not a length: ${text}`);
  return Number(m[1]) + (m[2] ? Number(m[2]) / Number(m[3]) : 0);
}

export const cottage = (changes: Partial<Design> = {}): Design => ({
  ...MODELS.cottage.defaults,
  ...changes,
});

/** Every Cottage without a run that the catalog allows, ignoring color. */
export function allCottages(): Design[] {
  const designs: Design[] = [];
  const { maxWindows, maxNestBanks } = MODELS.cottage;
  for (const roof of ROOFS)
    for (const floor of FLOORS)
      for (let nestBanks = 1; nestBanks <= maxNestBanks; nestBanks++)
        for (const type of WINDOW_TYPES)
          for (const size of WINDOW_SIZES)
            for (let count = 0; count <= maxWindows; count++)
              designs.push(cottage({ roof, floor, nestBanks, windows: { type, size, count } }));
  return designs;
}
