import { MODELS } from '../catalog/models';
import type { Design } from '../design';
import type { CoopFacts } from '../types';

export interface FlockSize {
  roomy: number;
  max: number;
}

export type MessageCode =
  | 'flock-over-max'
  | 'flock-tight'
  | 'outdoor-space'
  | 'pvc-enclosed'
  | 'mesh-top-snow'
  | 'permit-footprint'
  | 'check-local-rules';

export interface Message {
  level: 'error' | 'warning' | 'note';
  code: MessageCode;
}

/** The area above which many places start asking for a permit. */
const PERMIT_SQ_FT = 120;

/** PRD section 8.4. The coop alone decides unless an attached or built-in run is present. */
export function flockSize(facts: CoopFacts): FlockSize {
  const byCoop = [Math.floor(facts.roostInches / 10), facts.nestBoxes * 4];
  const run = facts.runSqFt;
  const size = (floorEach: number, runEach: number) =>
    Math.min(
      Math.floor(facts.coopFloorSqFt / floorEach),
      ...byCoop,
      ...(run ? [Math.floor(run / runEach)] : []),
    );
  return { roomy: size(5, 10), max: size(4, 8) };
}

/** PRD section 8.5. */
export function messagesFor(
  design: Design,
  facts: CoopFacts,
  flock: FlockSize,
  birds?: number,
): Message[] {
  const messages: Message[] = [];
  const say = (level: Message['level'], code: MessageCode) => messages.push({ level, code });
  if (birds !== undefined && birds > flock.max) say('error', 'flock-over-max');
  else if (birds !== undefined && birds > flock.roomy) say('note', 'flock-tight');
  if (design.roof === 'pvc' && design.model !== 'breezeway') say('warning', 'pvc-enclosed');
  if (design.run.kind !== 'none' && !MODELS[design.model].addOnRun?.roofed)
    say('warning', 'mesh-top-snow');
  if (!facts.runSqFt) say('note', 'outdoor-space');
  if (facts.footprintSqFt > PERMIT_SQ_FT) say('note', 'permit-footprint');
  say('note', 'check-local-rules');
  return messages;
}
