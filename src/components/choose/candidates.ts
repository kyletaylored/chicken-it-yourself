import { estimate, MODELS, takeoff, toParams, type Design } from '../../engine';
import { groundNeeded } from '../dimensions';
import { coopImage } from '../text';
import type { Candidate } from './recommend';

/** Every coop with each run it can have. Worked out when the site is built. */
export const candidates = (): Candidate[] =>
  Object.values(MODELS).flatMap((model) => {
    const runs: Design['run'][] = [
      { kind: 'none' },
      ...(model.addOnRun?.lengths ?? []).map((length) => ({ kind: 'attached', length }) as const),
    ];
    return runs.map((run): Candidate => {
      const design = { ...model.defaults, run };
      const { flock, subtotal, layout } = takeoff(design);
      const added = run.kind !== 'none';
      return {
        model: model.id,
        title: added
          ? `${model.name} with ${run.length === 96 ? 'an' : 'a'} ${run.length / 12} ft run`
          : model.name,
        summary: model.summary,
        image: coopImage(model.id, added ? 'run' : undefined),
        params: toParams(design).toString(),
        roomy: flock.roomy,
        max: flock.max,
        cost: estimate(subtotal),
        space: groundNeeded(layout),
        walkIn: !!model.walkIn,
        run: added || !!model.builtInRun,
        older: model.id === 'breezeway' || model.id === 'homestead',
      };
    });
  });
