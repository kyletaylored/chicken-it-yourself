import { estimate, MODELS, takeoff, toParams, type Design } from '../../engine';
import { bounds } from '../../engine/geometry';
import { coopImage } from '../text';
import type { Candidate } from './recommend';

/** Outside size in whole feet, short side first. The roof and nest boxes count, the apron doesn't. */
function space(design: Design): [number, number] {
  const boxes = takeoff(design)
    .layout.parts.filter((p) => p.assembly !== 'apron')
    .map((p) => bounds(p.shape));
  const side = (k: 0 | 1) =>
    Math.ceil(
      (Math.max(...boxes.map((b) => b.max[k])) - Math.min(...boxes.map((b) => b.min[k]))) / 12,
    );
  const sides = [side(0), side(1)];
  return [Math.min(...sides), Math.max(...sides)];
}

/** Every coop with each run it can have. Worked out when the site is built. */
export const candidates = (): Candidate[] =>
  Object.values(MODELS).flatMap((model) => {
    const runs: Design['run'][] = [
      { kind: 'none' },
      ...(model.addOnRun?.lengths ?? []).map((length) => ({ kind: 'attached', length }) as const),
    ];
    return runs.map((run): Candidate => {
      const design = { ...model.defaults, run };
      const { flock, subtotal } = takeoff(design);
      const added = run.kind !== 'none';
      return {
        model: model.id,
        title: added
          ? `${model.name} with ${run.length === 96 ? 'an' : 'a'} ${run.length / 12} ft run`
          : model.name,
        summary: model.summary,
        image: coopImage(model.id, added),
        params: toParams(design).toString(),
        roomy: flock.roomy,
        max: flock.max,
        cost: estimate(subtotal),
        space: space(design),
        walkIn: !!model.walkIn,
        run: added || !!model.builtInRun,
      };
    });
  });
