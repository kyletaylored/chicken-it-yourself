import { MODELS } from '../catalog/models';
import type { Design } from '../design';
import { UnsupportedDesignError } from '../errors';
import type { Layout } from '../types';
import { layoutCottage } from './cottage';

export function layout(design: Design): Layout {
  const model = MODELS[design.model];
  if (design.model !== 'cottage')
    throw new UnsupportedDesignError(`${model.name} is not available yet.`);
  if (design.run.kind !== 'none')
    throw new UnsupportedDesignError('Add-on runs are not available yet.');
  if (design.windows.count > model.maxWindows)
    throw new UnsupportedDesignError(`${model.name} has room for ${model.maxWindows} windows.`);
  if (design.nestBanks > model.maxNestBanks)
    throw new UnsupportedDesignError(
      `${model.name} has room for ${model.maxNestBanks} nest banks.`,
    );
  return layoutCottage(design);
}
