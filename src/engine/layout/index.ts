import { MODELS } from '../catalog/models';
import type { Design, ModelId } from '../design';
import { UnsupportedDesignError } from '../errors';
import type { Layout } from '../types';
import { layoutBreezeway } from './breezeway';
import { layoutHomestead } from './homestead';
import { layoutBantam, layoutCottage } from './raised';

const LAYOUTS: Record<ModelId, (design: Design) => Layout> = {
  bantam: layoutBantam,
  cottage: layoutCottage,
  breezeway: layoutBreezeway,
  homestead: layoutHomestead,
};

export function layout(design: Design): Layout {
  const { name, maxWindows, maxNestBanks, addOnRun, gable } = MODELS[design.model];
  const refuse = (reason: string) => {
    throw new UnsupportedDesignError(`${name} ${reason}`);
  };
  if (design.run.kind !== 'none' && !addOnRun) refuse('comes with its own run.');
  if (design.roofShape === 'gable' && !gable) refuse('comes only with a slanted roof.');
  if (design.windows.count > maxWindows) refuse(`has room for ${maxWindows} windows.`);
  if (design.nestBanks > maxNestBanks) refuse(`has room for ${maxNestBanks} nest banks.`);
  return LAYOUTS[design.model](design);
}
