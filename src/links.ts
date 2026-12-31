import { MODELS, toParams, type ModelId } from './engine';

const base = import.meta.env.BASE_URL;
export const designLink = (model: ModelId) => `${base}design/?${toParams(MODELS[model].defaults)}`;

/** Where the header, footer and buttons go. */
export const links = {
  home: base,
  coops: `${base}#coops`,
  how: `${base}#how`,
  build: `${base}#build`,
  choose: `${base}choose/`,
  design: designLink('farmhouse'),
};
