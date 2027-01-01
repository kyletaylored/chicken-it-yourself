import { MODELS, toParams, type ModelId } from './engine';

const base = import.meta.env.BASE_URL;
const withDesign = (page: string, model: ModelId) =>
  `${base}${page}/?${toParams(MODELS[model].defaults)}`;
export const designLink = (model: ModelId) => withDesign('design', model);
export const planLink = (model: ModelId) => withDesign('plan', model);
export const coopLink = (model: ModelId) => `${base}coops/${model}/`;

/** Where the header, footer and buttons go. */
export const links = {
  home: base,
  coops: `${base}coops/`,
  how: `${base}#how`,
  build: `${base}#build`,
  choose: `${base}choose/`,
  guides: `${base}guides/`,
  design: designLink('farmhouse'),
};
