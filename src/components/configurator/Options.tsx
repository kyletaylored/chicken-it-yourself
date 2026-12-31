import type { ReactNode } from 'react';
import { costOfChange, MODELS, type Design, type TakeoffOptions } from '../../engine';
import { allowsRun, type ModelInfo } from '../../engine/catalog/models';
import {
  COLORS,
  FLOORS,
  ROOF_SHAPES,
  ROOFS,
  WINDOW_SIZES,
  WINDOW_TYPES,
} from '../../engine/design';
import { paintFor } from '../appearance';
import {
  COLOR_NAMES,
  difference,
  FLOOR_NAMES,
  plural,
  ROOF_NAMES,
  SHAPE_NAMES,
  WINDOW_NAMES,
  windowSize,
  shortSize,
} from '../text';

interface Choice<T> {
  value: T;
  name: ReactNode;
  /** Applying this to the design makes the choice. Absent if it cannot be chosen. */
  change?: Partial<Design>;
}

interface GroupProps<T> {
  id: string;
  title: string;
  value: T;
  choices: readonly Choice<T>[];
  help?: string | undefined;
  /** Small choices sit side by side instead of one per line. */
  inline?: boolean;
  cost?: (change: Partial<Design>) => number;
  onChange(change: Partial<Design>): void;
}

function Group<T extends string | number>(props: GroupProps<T>) {
  const { id, title, value, choices, help, inline, cost, onChange } = props;
  return (
    <fieldset className={inline ? 'inline' : ''} aria-describedby={help && `${id}-help`}>
      <legend>{title}</legend>
      {choices.map(({ value: v, name, change }) => {
        const price = change && cost && v !== value ? difference(cost(change)) : '';
        return (
          <label key={v}>
            <input
              type="radio"
              name={id}
              value={v}
              checked={v === value}
              disabled={!change}
              onChange={() => change && onChange(change)}
            />
            <span>{name}</span>
            {price && <span className="price">{price}</span>}
          </label>
        );
      })}
      {help && (
        <p id={`${id}-help`} className="help">
          {help}
        </p>
      )}
    </fieldset>
  );
}

interface Props {
  design: Design;
  prices: TakeoffOptions & { taxRate?: number };
  onChange(design: Design): void;
}

const PAINTS = [
  { part: 'siding', name: 'Siding' },
  { part: 'trim', name: 'Trim' },
  { part: 'doors', name: 'Doors' },
] as const;

const upTo = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Moves to another coop, keeping every choice that still applies. */
const switchTo = (
  { model, roof, roofShape, floor, color, windows, run }: Design,
  to: ModelInfo,
): Design => ({
  ...to.defaults,
  roof: to.roofs.includes(roof) ? roof : to.defaults.roof,
  roofShape: to.roofShapes.includes(roofShape) ? roofShape : to.defaults.roofShape,
  floor,
  color,
  windows: {
    ...windows,
    size: to.windowSizes.includes(windows.size) ? windows.size : to.defaults.windows.size,
    count: windows.count || !MODELS[model].maxWindows ? to.defaults.windows.count : 0,
  },
  run: nearestRun(run, to),
});

/** The same run if the other coop can have it, or else the one it comes with. */
function nearestRun(run: Design['run'], to: ModelInfo): Design['run'] {
  if (allowsRun(to, run)) return run;
  if (!to.addOnRun) return { kind: 'none' };
  return { kind: 'attached', length: to.addOnRun.suggested };
}

function shapeHelp({ roofShape }: Design, { roofShapes, name, builtInRun }: ModelInfo): string {
  if (!roofShapes.includes('slant')) return 'Rain runs off both sides, away from the door.';
  if (!roofShapes.includes('gable'))
    return builtInRun
      ? `The ${name}'s roof also covers its run, so it only comes slanted.`
      : `The ${name} only comes slanted. Rain runs off the low side, away from the door.`;
  return roofShape === 'gable'
    ? 'Rain runs off the front and back, so expect drips by the doors.'
    : 'Rain runs off the back, away from the doors.';
}

export default function Options({ design, prices, onChange }: Props) {
  const { windows, run } = design;
  const model = MODELS[design.model];
  const cost = (change: Partial<Design>) => costOfChange(design, change, prices);
  const apply = (change: Partial<Design>) => onChange({ ...design, ...change });
  const withWindows = (change: Partial<Design['windows']>) => ({
    windows: { ...windows, ...change },
  });
  const shared = { cost, onChange: apply };
  const own = typeof design.color !== 'string';
  const paint = paintFor(design.color, design.model);

  return (
    <>
      <Group
        {...shared}
        id="model"
        title="Coop"
        value={design.model}
        choices={Object.values(MODELS).map((m) => ({
          value: m.id,
          name: `${m.name}, ${shortSize(m.id)}`,
          change: switchTo(design, m),
        }))}
        help={model.summary}
      />
      <Group
        {...shared}
        id="run"
        title="Run"
        value={run.kind}
        choices={
          model.addOnRun
            ? [
                { value: 'none', name: 'No run', change: { run: { kind: 'none' } } },
                ...model.addOnRun.kinds.map((kind) => ({
                  value: kind,
                  name: kind === 'attached' ? 'Attached to the coop' : 'Standing on its own',
                  change: {
                    run: {
                      kind,
                      length: run.kind === 'none' ? model.addOnRun!.suggested : run.length,
                    },
                  },
                })),
              ]
            : [
                {
                  value: 'none',
                  name: model.builtInRun ? 'Built in, under the same roof' : 'No run',
                  change: {},
                },
              ]
        }
      />
      {run.kind !== 'none' && (
        <Group
          {...shared}
          id="run-length"
          title="Run length"
          inline
          value={run.length}
          choices={model.addOnRun!.lengths.map((length) => ({
            value: length,
            name: `${length / 12} ft`,
            change: { run: { kind: run.kind, length } },
          }))}
          help={model.addOnRun!.help}
        />
      )}
      <Group
        {...shared}
        id="roof-shape"
        title="Roof shape"
        value={design.roofShape}
        choices={ROOF_SHAPES.map((roofShape) => ({
          value: roofShape,
          name: SHAPE_NAMES[roofShape],
          ...(model.roofShapes.includes(roofShape) ? { change: { roofShape } } : {}),
        }))}
        help={shapeHelp(design, model)}
      />
      <Group
        {...shared}
        id="roof"
        title="Roof material"
        value={design.roof}
        choices={ROOFS.map((roof) => ({
          value: roof,
          name: ROOF_NAMES[roof],
          ...(model.roofs.includes(roof) ? { change: { roof } } : {}),
        }))}
        help={
          model.roofs.length === 1
            ? 'This roof is too steep for ordinary shingles, and they would make the hatch heavier.'
            : undefined
        }
      />
      <Group
        {...shared}
        id="window-count"
        title="Windows"
        inline
        value={windows.count}
        choices={upTo(0, model.maxWindows).map((count) => ({
          value: count,
          name: count,
          change: withWindows({ count }),
        }))}
        help={
          [
            model.squareWindow &&
              'It has one square window, made from clear acrylic, over the chicken door.',
            model.longWindow && 'The long window over the nest boxes always comes with this coop.',
            !windows.count && model.maxWindows > 0 && 'Add a window to choose its type and size.',
          ]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />
      <Group
        {...shared}
        id="window-type"
        title="Window type"
        value={windows.type}
        choices={WINDOW_TYPES.map((type) => ({
          value: type,
          name: WINDOW_NAMES[type],
          ...(windows.count ? { change: withWindows({ type }) } : {}),
        }))}
      />
      <Group
        {...shared}
        id="window-size"
        title="Window size"
        value={windows.size}
        choices={WINDOW_SIZES.map((size) => ({
          value: size,
          name: windowSize(size),
          ...(windows.count && model.windowSizes.includes(size)
            ? { change: withWindows({ size }) }
            : {}),
        }))}
        help={
          [
            model.windowSizes.length === 1 && "Bigger windows don't fit beside the door.",
            windows.count > 0 &&
              windows.type === 'slider' &&
              'Buy your windows before you frame. The openings they need vary a little by maker.',
          ]
            .filter(Boolean)
            .join(' ') || undefined
        }
      />
      <Group
        {...shared}
        id="nests"
        title="Nest boxes"
        value={design.nestBanks}
        choices={upTo(1, model.maxNestBanks).map((nestBanks) => ({
          value: nestBanks,
          name: plural(nestBanks * model.nestsPerBank, 'box', 'boxes'),
          change: { nestBanks },
        }))}
        help="One box suits up to 4 hens."
      />
      <Group
        {...shared}
        id="floor"
        title="Floor"
        value={design.floor}
        choices={[...FLOORS].reverse().map((floor) => ({
          value: floor,
          name: FLOOR_NAMES[floor],
          change: { floor },
        }))}
        help="Droppings scrape off vinyl more easily than off bare plywood."
      />
      <Group
        id="color"
        title="Color"
        value={own ? 'own' : (design.color as string)}
        onChange={apply}
        choices={[
          ...COLORS.map((color) => ({
            value: color as string,
            name: (
              <>
                <i
                  className="swatch"
                  style={{
                    background: paintFor(color).siding,
                    borderColor: paintFor(color).trim,
                  }}
                />
                {COLOR_NAMES[color]}
              </>
            ),
            change: { color },
          })),
          { value: 'own', name: 'Pick your own', change: { color: paint } },
        ]}
      />
      {own && (
        <div className="paints" role="group" aria-label="Your own colors">
          {PAINTS.map(({ part, name }) => (
            <label key={part}>
              <input
                type="color"
                value={paint[part]}
                onChange={(e) => apply({ color: { ...paint, [part]: e.target.value } })}
              />
              {name}
            </label>
          ))}
          <p className="help">
            Screens show color differently, so check a paint chip before you buy.
          </p>
        </div>
      )}
      <Savings design={design} cost={cost} onChange={apply} />
    </>
  );
}

function Savings({
  design,
  cost,
  onChange,
}: {
  design: Design;
  cost(change: Partial<Design>): number;
  onChange(change: Partial<Design>): void;
}) {
  const { windows, run } = design;
  const ideas: { name: string; change: Partial<Design> }[] = [
    ...MODELS[design.model].roofs.map((roof) => ({
      name: `${ROOF_NAMES[roof]} roof`,
      change: { roof },
    })),
    ...(MODELS[design.model].roofShapes.includes('slant')
      ? [{ name: 'Slanted roof', change: { roofShape: 'slant' as const } }]
      : []),
    { name: 'Bare plywood floor', change: { floor: 'bare' } },
    { name: 'Two nest boxes', change: { nestBanks: 1 } },
    ...(run.kind === 'none'
      ? []
      : [{ name: 'No run', change: { run: { kind: 'none' as const } } }]),
    ...(windows.count
      ? [
          { name: 'No windows', change: { windows: { ...windows, count: 0 } } },
          {
            name: 'Screens with shutters',
            change: { windows: { ...windows, type: 'shutter' as const } },
          },
        ]
      : []),
  ];
  const best = ideas
    .map((idea) => ({ ...idea, saves: -cost(idea.change) }))
    .filter((idea) => idea.saves >= 10)
    .sort((a, b) => b.saves - a.saves);
  return (
    <section className="savings">
      <h2>Ways to save</h2>
      {best.length ? (
        <ul>
          {best.map(({ name, change, saves }) => (
            <li key={name}>
              <button type="button" onClick={() => onChange(change)}>
                <span>{name}</span> <span>save ${Math.round(saves)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>You've picked the cheapest version of this coop.</p>
      )}
    </section>
  );
}
