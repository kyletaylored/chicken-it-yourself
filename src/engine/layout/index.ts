import { allowsRun, MODELS } from '../catalog/models';
import type { Design, ModelId } from '../design';
import { UnsupportedDesignError } from '../errors';
import type { Layout } from '../types';
import { layoutBreezeway } from './breezeway';
import { layoutFarmhouse } from './farmhouse';
import { layoutHomestead } from './homestead';
import { layoutBantam, layoutCottage } from './raised';

const LAYOUTS: Record<ModelId, (design: Design) => Layout> = {
  farmhouse: layoutFarmhouse,
  bantam: layoutBantam,
  cottage: layoutCottage,
  breezeway: layoutBreezeway,
  homestead: layoutHomestead,
};

export function layout(design: Design): Layout {
  const model = MODELS[design.model];
  const { name, maxWindows, maxNestBanks, addOnRun, roofShapes } = model;
  const refuse = (reason: string) => {
    throw new UnsupportedDesignError(`${name} ${reason}`);
  };
  if (design.run.kind !== 'none' && !addOnRun) refuse('comes with its own run.');
  if (!allowsRun(model, design.run)) refuse("doesn't come with that run.");
  if (!roofShapes.includes(design.roofShape)) refuse(`comes only with a ${roofShapes[0]} roof.`);
  if (design.windows.count > maxWindows) refuse(`has room for ${maxWindows} windows.`);
  if (design.nestBanks > maxNestBanks) refuse(`has room for ${maxNestBanks} nest banks.`);
  return LAYOUTS[design.model](design);
}
