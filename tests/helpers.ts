import { readFileSync } from 'node:fs';
import type { Prices } from '../src/engine/catalog/prices';
import {
  FLOORS,
  MODEL_IDS,
  ROOFS,
  WINDOW_SIZES,
  WINDOW_TYPES,
  type Design,
  type ModelId,
} from '../src/engine/design';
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

export const cottage = (changes: Partial<Design> = {}): Design => coop('cottage', changes);

export const coop = (model: ModelId, changes: Partial<Design> = {}): Design => ({
  ...MODELS[model].defaults,
  ...changes,
});

/** Every design of a model that the catalog allows, ignoring color and add-on runs. */
export function allDesigns(model: ModelId): Design[] {
  const designs: Design[] = [];
  const { maxWindows, maxNestBanks, roofShapes } = MODELS[model];
  for (const roofShape of roofShapes)
    for (const roof of ROOFS)
      for (const floor of FLOORS)
        for (let nestBanks = 1; nestBanks <= maxNestBanks; nestBanks++)
          for (const type of WINDOW_TYPES)
            for (const size of WINDOW_SIZES)
              for (let count = 0; count <= maxWindows; count++)
                designs.push(
                  coop(model, {
                    roofShape,
                    roof,
                    floor,
                    nestBanks,
                    windows: { type, size, count },
                  }),
                );
  return designs;
}
export const allCottages = () => allDesigns('cottage');

/** Every add-on run a model can have. */
export const runsFor = (model: ModelId): Design['run'][] => {
  const { kinds = [], lengths = [] } = MODELS[model].addOnRun ?? {};
  return lengths.flatMap((length) => kinds.map((kind) => ({ kind, length })));
};

/** Coops with every roof shape and add-on run they can have. */
export const allRuns = (): Design[] =>
  MODEL_IDS.flatMap((m) =>
    MODELS[m].roofShapes.flatMap((roofShape) =>
      runsFor(m).map((run) => coop(m, { roofShape, run })),
    ),
  );

export const label = ({ model, roof, roofShape, floor, nestBanks, windows, run }: Design) =>
  `${model} ${roofShape} ${roof} ${floor} nests:${nestBanks} ${windows.type} ${windows.size} x${windows.count} ${Object.values(run).join('-')}`;
