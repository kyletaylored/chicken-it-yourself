import type { Design, ModelId, RUN_LENGTHS } from '../design';

export interface ModelInfo {
  id: ModelId;
  name: string;
  summary: string;
  /** Depth and width of the coop and any built-in run, in feet. */
  size: readonly [number, number];
  maxWindows: number;
  maxNestBanks: number;
  /** Length of the run to suggest, in inches. Absent if the model comes with its own run. */
  addOnRun?: (typeof RUN_LENGTHS)[number];
  defaults: Design;
}

const base = {
  v: 1,
  roof: 'metal',
  floor: 'vinyl',
  run: { kind: 'none' },
  color: 'barn-red',
} as const;

const windows = (count: number) => ({ type: 'slider', size: '18x23', count }) as const;

/** PRD sections 7.1 and 7.4. */
export const MODELS: Record<ModelId, ModelInfo> = {
  bantam: {
    id: 'bantam',
    name: 'Bantam',
    summary: 'A raised 4x4 coop with a run below and beside it, all under one roof.',
    size: [4, 8],
    maxWindows: 2,
    maxNestBanks: 1,
    defaults: { ...base, model: 'bantam', windows: windows(1), nestBanks: 1 },
  },
  cottage: {
    id: 'cottage',
    name: 'Cottage',
    summary: 'A raised 4x8 coop you tend from outside, with or without a run.',
    size: [4, 8],
    maxWindows: 4,
    maxNestBanks: 2,
    addOnRun: 96,
    defaults: { ...base, model: 'cottage', windows: windows(2), nestBanks: 1 },
  },
  breezeway: {
    id: 'breezeway',
    name: 'Breezeway',
    summary: 'A 4x8 coop inside a covered 8x12 run you can walk into.',
    size: [8, 12],
    maxWindows: 4,
    maxNestBanks: 2,
    defaults: { ...base, model: 'breezeway', windows: windows(1), nestBanks: 1 },
  },
  homestead: {
    id: 'homestead',
    name: 'Homestead',
    summary: 'An 8x8 walk-in coop for a bigger flock, with or without a run.',
    size: [8, 8],
    maxWindows: 6,
    maxNestBanks: 4,
    addOnRun: 192,
    defaults: { ...base, model: 'homestead', windows: windows(2), nestBanks: 2 },
  },
};
