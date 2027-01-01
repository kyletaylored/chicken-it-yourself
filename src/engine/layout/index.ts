import { allowsRun, MODELS } from '../catalog/models';
import type { Design, ModelId } from '../design';
import { UnsupportedDesignError } from '../errors';
import type { Layout } from '../types';
import { layoutAFrame } from './aframe';
import { layoutBreezeway } from './breezeway';
import { layoutFarmhouse } from './farmhouse';
import { layoutGarden } from './garden';
import { layoutHomestead } from './homestead';
import { layoutLoft } from './loft';
import { layoutModern } from './modern';
import { layoutSaltbox } from './saltbox';

const LAYOUTS: Record<ModelId, (design: Design) => Layout> = {
  farmhouse: layoutFarmhouse,
  garden: layoutGarden,
  modern: layoutModern,
  aframe: layoutAFrame,
  saltbox: layoutSaltbox,
  loft: layoutLoft,
  breezeway: layoutBreezeway,
  homestead: layoutHomestead,
};

export function layout(design: Design): Layout {
  const model = MODELS[design.model];
  const { name, maxWindows, maxNestBanks, addOnRun, roofs, roofShapes, windowSizes } = model;
  const refuse = (reason: string) => {
    throw new UnsupportedDesignError(`${name} ${reason}`);
  };
  if (design.run.kind !== 'none' && !addOnRun)
    refuse(model.builtInRun ? 'comes with its own run.' : "doesn't come with a run.");
  if (!allowsRun(model, design.run)) refuse("doesn't come with that run.");
  if (!roofs.includes(design.roof)) refuse(`comes only with a ${roofs[0]} roof.`);
  if (!roofShapes.includes(design.roofShape)) refuse(`comes only with a ${roofShapes[0]} roof.`);
  if (!windowSizes.includes(design.windows.size)) refuse(`takes only ${windowSizes[0]} windows.`);
  if (design.windows.count > maxWindows)
    refuse(maxWindows ? `has room for ${maxWindows} windows.` : 'has no room for more windows.');
  if (design.nestBanks > maxNestBanks) refuse(`has room for ${maxNestBanks} nest banks.`);
  for (const extra of design.extras)
    if (!model.extras?.includes(extra)) refuse(`doesn't come with an extra ${extra}.`);
  return LAYOUTS[design.model](design);
}
