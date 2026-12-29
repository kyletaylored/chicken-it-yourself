import type { Design, ModelId } from '../design';

export interface ModelInfo {
  id: ModelId;
  name: string;
  summary: string;
  footprint: string;
  maxWindows: number;
  maxNestBanks: number;
  /** Models without a layout yet are listed but cannot be taken off. */
  available: boolean;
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
    footprint: '4x8 ft',
    maxWindows: 2,
    maxNestBanks: 1,
    available: false,
    defaults: { ...base, model: 'bantam', windows: windows(1), nestBanks: 1 },
  },
  cottage: {
    id: 'cottage',
    name: 'Cottage',
    summary: 'A raised 4x8 coop you tend from outside, with or without a run.',
    footprint: '4x8 ft plus run',
    maxWindows: 4,
    maxNestBanks: 2,
    available: true,
    defaults: { ...base, model: 'cottage', windows: windows(2), nestBanks: 1 },
  },
  breezeway: {
    id: 'breezeway',
    name: 'Breezeway',
    summary: 'A 4x8 coop inside a covered 8x12 run you can walk into.',
    footprint: '8x12 ft',
    maxWindows: 4,
    maxNestBanks: 2,
    available: false,
    defaults: { ...base, model: 'breezeway', windows: windows(1), nestBanks: 1 },
  },
  homestead: {
    id: 'homestead',
    name: 'Homestead',
    summary: 'An 8x8 walk-in coop for a bigger flock, with or without a run.',
    footprint: '8x8 ft plus run',
    maxWindows: 6,
    maxNestBanks: 4,
    available: false,
    defaults: { ...base, model: 'homestead', windows: windows(2), nestBanks: 2 },
  },
};
