import type { Layout, ModelId, Part } from '../../../engine';
import { aframe } from './aframe';
import { bantam } from './bantam';
import { breezeway } from './breezeway';
import { cottage } from './cottage';
import { farmhouse } from './farmhouse';
import { garden } from './garden';
import { homestead } from './homestead';
import { modern } from './modern';
import { FRONT, type Step, type Steps } from './shared';

export { flatRafter, type Step } from './shared';

const DRAFTS: Record<ModelId, Steps> = {
  farmhouse,
  garden,
  modern,
  aframe,
  bantam,
  cottage,
  breezeway,
  homestead,
};

/** The build in order. */
export function buildSteps(layout: Layout): Step[] {
  const drafts = DRAFTS[layout.design.model](layout);
  const standing: Part[] = [];
  return drafts.map((draft) => {
    const { adds = () => false, places = () => false, from = FRONT, apart = false } = draft;
    const { hides = () => false, id, title, needs, how, check } = draft;
    const [added, placed] = [layout.parts.filter(adds), layout.parts.filter(places)];
    const around = apart ? [] : standing.filter((part) => !hides(part));
    if (!apart) standing.push(...added, ...placed);
    return {
      id,
      title,
      needs,
      how,
      check,
      from,
      spread: apart,
      adds: added,
      places: placed,
      around,
    };
  });
}
