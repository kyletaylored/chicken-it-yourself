import { allowsRun, MODELS } from '../catalog/models';
import { designSchema, MODEL_IDS, type Design, type ModelId } from '../design';

/** Order of someone's own colors in an address, such as c=5b7389-fbf7ef-dfbd8b. */
const PAINTED = ['siding', 'trim', 'doors'] as const;

/** PRD section 12.4. Keep old links working: a change in meaning needs a new `v` and a converter. */
export function toParams(design: Design): URLSearchParams {
  const { windows, run, color, extras } = design;
  const params = new URLSearchParams({
    v: String(design.v),
    m: design.model,
    r: design.roof,
    s: design.roofShape,
    f: design.floor,
    w: `${windows.type}-${windows.size}-${windows.count}`,
    n: String(design.nestBanks),
    run: run.kind === 'none' ? 'none' : `${run.kind}-${run.length}`,
    c: typeof color === 'string' ? color : PAINTED.map((k) => color[k].slice(1)).join('-'),
  });
  if (extras.length) params.set('x', extras.join('.'));
  return params;
}

export interface ParsedDesign {
  design: Design;
  /** Parameters that were present but unusable and fell back to the model's default. */
  replaced: string[];
}

/** Coops no longer offered, and what took their place. */
const RETIRED: Record<string, ModelId> = {
  cottage: 'saltbox',
  bantam: 'loft',
  breezeway: 'porch',
  homestead: 'barn',
};

const WHOLE = /^\d{1,3}$/;

/** Page addresses are untrusted: anything unusable falls back to the model's default. */
export function fromParams(params: URLSearchParams): ParsedDesign {
  const replaced: string[] = [];
  const m = params.get('m') ?? 'saltbox';
  const known = MODEL_IDS.includes(m as ModelId);
  if (!known) replaced.push('m');
  const model =
    MODELS[known ? (m as ModelId) : (Object.hasOwn(RETIRED, m) && RETIRED[m]) || 'saltbox'];

  const version = params.get('v');
  if (version !== null && version !== '1') return { design: model.defaults, replaced: ['v'] };

  let design: Design = model.defaults;
  const apply = (key: string, parse: (raw: string) => unknown) => {
    const raw = params.get(key);
    if (raw === null) return;
    const result = designSchema.safeParse({ ...design, ...(parse(raw) as object) });
    const fits =
      result.success &&
      result.data.windows.count <= model.maxWindows &&
      model.windowSizes.includes(result.data.windows.size) &&
      model.roofs.includes(result.data.roof) &&
      result.data.nestBanks <= model.maxNestBanks &&
      model.roofShapes.includes(result.data.roofShape) &&
      result.data.extras.every((extra) => model.extras?.includes(extra)) &&
      allowsRun(model, result.data.run);
    if (fits) design = result.data;
    else replaced.push(key);
  };

  apply('r', (roof) => ({ roof }));
  apply('s', (roofShape) => ({ roofShape }));
  apply('f', (floor) => ({ floor }));
  apply('w', (raw) => {
    const [type, size, count = '', ...rest] = raw.split('-');
    return { windows: { type, size, count: rest.length || !WHOLE.test(count) ? null : +count } };
  });
  apply('n', (raw) => ({ nestBanks: WHOLE.test(raw) ? +raw : null }));
  apply('run', (raw) => {
    if (raw === 'none') return { run: { kind: 'none' } };
    const [kind, length = '', ...rest] = raw.split('-');
    return { run: { kind, length: rest.length || !WHOLE.test(length) ? null : +length } };
  });
  apply('c', (raw) => {
    const paints = raw.toLowerCase().split('-');
    const own = paints.length === PAINTED.length && paints.every((p) => /^[0-9a-f]{6}$/.test(p));
    if (!own) return { color: raw };
    return { color: Object.fromEntries(PAINTED.map((k, i) => [k, `#${paints[i]}`])) };
  });
  apply('x', (raw) => ({ extras: raw.split('.') }));
  return { design, replaced };
}
