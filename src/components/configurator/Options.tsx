import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import {
  costOfChange,
  estimate,
  MODELS,
  takeoff,
  type Design,
  type Takeoff,
  type TakeoffOptions,
} from '../../engine';
import type { ModelInfo } from '../../engine/catalog/models';
import {
  COLORS,
  FLOORS,
  ROOF_SHAPES,
  ROOFS,
  sortExtras,
  type Extra,
  WINDOW_SIZES,
  WINDOW_TYPES,
} from '../../engine/design';
import { paintFor } from '../appearance';
import Icon, { type IconName } from '../Icon';
import Messages from '../Messages';
import {
  COLOR_NAMES,
  coopImage,
  difference,
  EXTRA_NAMES,
  FLOOR_NAMES,
  flockText,
  plural,
  ROOF_NAMES,
  roughly,
  SHAPE_NAMES,
  shortSize,
  WINDOW_NAMES,
  windowSize,
} from '../text';
import { orList, switchTo, wish, type Change, type Wishes } from './choices';

interface Choice<T> {
  value: T;
  name: string;
  /** Shown before the name. */
  picture?: ReactNode;
  /** Applying this to the design makes the choice. Absent if it cannot be chosen. */
  change?: Change;
}

interface GroupProps<T> {
  id: string;
  title: string;
  value: T;
  choices: readonly Choice<T>[];
  help?: string | undefined;
  columns?: number;
  /** A big picture on top of each name. */
  tall?: boolean;
  cost?: (change: Change) => number;
  onChange(change: Change): void;
}

function Group<T extends string | number>(props: GroupProps<T>) {
  const { id, title, value, choices, help, columns = 1, tall, cost, onChange } = props;
  return (
    <fieldset aria-describedby={help && `${id}-help`}>
      <legend>{title}</legend>
      <div
        className={`choices${tall ? ' tall' : ''}${columns > 3 ? ' tight' : ''}`}
        style={{ ['--columns' as string]: columns }}
      >
        {choices.map(({ value: v, name, picture, change }) => {
          const price = change && cost && v !== value ? difference(cost(change)) : '';
          return (
            <label key={v} className="choice">
              <input
                type="radio"
                name={id}
                value={v}
                checked={v === value}
                disabled={!change}
                onChange={() => change && onChange(change)}
              />
              {picture}
              <span>{name}</span>
              {price && <span className="extra">{price}</span>}
            </label>
          );
        })}
      </div>
      {help && (
        <p id={`${id}-help`} className="help">
          {help}
        </p>
      )}
    </fieldset>
  );
}

const TABS = [
  { id: 'coop', name: 'Coop' },
  { id: 'run', name: 'Run' },
  { id: 'roof', name: 'Roof' },
  { id: 'windows', name: 'Windows' },
  { id: 'inside', name: 'Inside' },
  { id: 'color', name: 'Color' },
  { id: 'budget', name: 'Budget' },
] as const satisfies readonly { id: IconName; name: string }[];
type Tab = (typeof TABS)[number]['id'];

interface Props {
  design: Design;
  wishes: Wishes;
  plan: Takeoff;
  prices: TakeoffOptions & { taxRate?: number };
  birds: number | undefined;
  onBirds(birds: number | undefined): void;
  onChange(design: Design, wishes: Wishes): void;
}

const PAINTS = [
  { part: 'siding', name: 'Siding' },
  { part: 'trim', name: 'Trim' },
  { part: 'doors', name: 'Doors' },
] as const;

const upTo = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const COOPS_WITH_RUN = Object.values(MODELS)
  .filter((m) => m.addOnRun)
  .map((m) => m.name);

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

function windowHelp({ windows }: Design, model: ModelInfo): string | undefined {
  const text = [
    model.squareWindow &&
      'The one square window, made from clear acrylic, always comes with this coop. There is no room for more.',
    model.longWindow && 'The long window over the nest boxes always comes with this coop.',
    !windows.count && model.maxWindows > 0 && 'Add a window to choose its type and size.',
  ];
  return text.filter(Boolean).join(' ') || undefined;
}

const RoofPicture = ({ shape }: { shape: Design['roofShape'] }) => (
  <svg className="roof-picture" viewBox="0 0 48 32" aria-hidden="true">
    <path className="wall" d={shape === 'gable' ? 'M9 16 24 6l15 10v14H9z' : 'M9 9l30 6v15H9z'} />
    <path className="edge" d={shape === 'gable' ? 'M4 18 24 5l20 13' : 'M4 7l40 8'} />
  </svg>
);

/** Every choice, a tab at a time, so the coop and the choice fit on the screen together. */
export default function Options(props: Props) {
  const { design, wishes, plan, prices, birds, onBirds, onChange } = props;
  const [tab, setTab] = useState<Tab>('coop');
  const tabs = useRef<HTMLDivElement>(null);
  const { windows, run } = design;
  const model = MODELS[design.model];
  const cost = (change: Change) => costOfChange(design, change, prices);
  const apply = (change: Change) =>
    onChange({ ...design, ...change }, wish(wishes, design, change));
  const withWindows = (change: Partial<Design['windows']>) => ({
    windows: { ...windows, ...change },
  });
  const shared = { cost, onChange: apply };
  const own = typeof design.color !== 'string';
  const paint = paintFor(design.color, design.model);

  const open = (id: Tab) => {
    setTab(id);
    const button = tabs.current?.querySelector<HTMLElement>(`#tab-${id}`);
    button?.focus();
    button?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
    button?.closest('.panel-body')?.scrollTo(0, 0);
    // On a phone the whole page scrolls: go back up to where the tabs start to stick.
    if (!tabs.current) return;
    const start = tabs.current.parentElement!.getBoundingClientRect().top;
    const past = parseFloat(getComputedStyle(tabs.current).top) - start;
    if (past > 0) window.scrollBy({ top: -past, behavior: 'instant' });
  };
  const at = TABS.findIndex((t) => t.id === tab);
  const next = TABS[at + 1];
  const onKeyDown = (event: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: TABS.length - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    open(TABS[(to + TABS.length) % TABS.length]!.id);
  };

  const pages: Record<Tab, ReactNode> = {
    coop: (
      <>
        <div>
          <label className="birds">
            <span>
              <strong>How many hens?</strong>
              We'll mark the coops that are too small.
            </span>
            <input
              type="number"
              inputMode="numeric"
              aria-label="Hens you want"
              min={1}
              max={99}
              value={birds ?? ''}
              onChange={(e) => {
                const n = Math.trunc(Number(e.target.value));
                onBirds(n > 0 ? Math.min(n, 99) : undefined);
              }}
            />
          </label>
          <div aria-live="polite">
            <Messages plan={plan} only={['flock-over-max', 'flock-tight']} />
          </div>
        </div>
        <Coops {...props} />
        <p className="help">
          {model.summary} Good for {flockText(plan)}.
        </p>
      </>
    ),
    run: (
      <>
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
              : model.builtInRun
                ? [{ value: 'none', name: 'Built in, under the same roof', change: {} }]
                : [
                    { value: 'none', name: 'No run', change: {} },
                    { value: 'attached', name: 'Attached to the coop' },
                  ]
          }
          help={
            model.addOnRun || model.builtInRun
              ? undefined
              : `The ${model.name} doesn't have a run yet. You can add one to the ${orList(COOPS_WITH_RUN)}.`
          }
        />
        {model.addOnRun && (
          <Group
            {...shared}
            id="run-length"
            title="Run length"
            columns={3}
            value={run.kind === 'none' ? 0 : run.length}
            choices={model.addOnRun.lengths.map((length) => ({
              value: length,
              name: `${length / 12} ft`,
              ...(run.kind === 'none' ? {} : { change: { run: { kind: run.kind, length } } }),
            }))}
            help={run.kind === 'none' ? 'Add a run to choose its length.' : model.addOnRun.help}
          />
        )}
        <Messages plan={plan} only={['outdoor-space', 'mesh-top-snow']} />
      </>
    ),
    roof: (
      <>
        <Group
          {...shared}
          id="roof-shape"
          title="Roof shape"
          columns={2}
          tall
          value={design.roofShape}
          choices={ROOF_SHAPES.map((roofShape) => ({
            value: roofShape,
            name: SHAPE_NAMES[roofShape],
            picture: <RoofPicture shape={roofShape} />,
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
            picture: <i className={`texture ${roof}`} />,
            ...(model.roofs.includes(roof) ? { change: { roof } } : {}),
          }))}
          help={
            model.roofs.length === 1
              ? 'This roof is too steep for ordinary shingles, and they would make the hatch heavier.'
              : undefined
          }
        />
      </>
    ),
    windows: (
      <>
        <Group
          {...shared}
          id="window-count"
          title={model.squareWindow ? 'Extra windows' : 'Windows'}
          columns={Math.min(model.maxWindows + 1, 6)}
          value={windows.count}
          choices={upTo(0, model.maxWindows).map((count) => ({
            value: count,
            name: String(count),
            change: withWindows({ count }),
          }))}
          help={windowHelp(design, model)}
        />
        {model.maxWindows > 0 && (
          <>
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
              columns={2}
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
          </>
        )}
        {model.extras && (
          <Extras design={design} available={model.extras} cost={cost} onChange={apply} />
        )}
      </>
    ),
    inside: (
      <>
        <Group
          {...shared}
          id="nests"
          title="Nest boxes"
          columns={Math.min(model.maxNestBanks, 2)}
          value={design.nestBanks}
          choices={upTo(1, model.maxNestBanks).map((nestBanks) => ({
            value: nestBanks,
            name: plural(nestBanks * model.nestsPerBank, 'box', 'boxes'),
            change: { nestBanks },
          }))}
          help={`One box suits up to 4 hens.${model.maxNestBanks === 1 ? ` The ${model.name} always has ${model.nestsPerBank}.` : ''}`}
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
      </>
    ),
    color: (
      <>
        <Group
          id="color"
          title="Color"
          columns={2}
          value={own ? 'own' : (design.color as string)}
          onChange={apply}
          choices={[
            ...COLORS.map((color) => {
              const { siding, trim } = paintFor(color, design.model);
              return {
                value: color as string,
                name: COLOR_NAMES[color],
                picture: <i className="swatch" style={{ background: siding, borderColor: trim }} />,
                change: { color },
              };
            }),
            {
              value: 'own',
              name: 'Pick your own',
              picture: <i className="swatch own" />,
              change: { color: paint },
            },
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
      </>
    ),
    budget: (
      <>
        <Savings design={design} cost={cost} onChange={apply} />
        <section>
          <h2>Before you build</h2>
          <Messages plan={plan} only={['permit-footprint', 'check-local-rules']} />
        </section>
      </>
    ),
  };

  return (
    <div className="options">
      <div className="tabs" role="tablist" aria-label="Options" ref={tabs} onKeyDown={onKeyDown}>
        {TABS.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`page-${id}`}
            aria-selected={id === tab}
            tabIndex={id === tab ? 0 : -1}
            onClick={() => open(id)}
          >
            <Icon name={id} />
            {name}
          </button>
        ))}
      </div>
      {TABS.map(({ id }) => (
        <div
          key={id}
          className="page"
          role="tabpanel"
          id={`page-${id}`}
          aria-labelledby={`tab-${id}`}
          hidden={id !== tab}
        >
          {pages[id]}
        </div>
      ))}
      {next && (
        <button type="button" className="quiet next" onClick={() => open(next.id)}>
          Next: {next.name}
          <Icon name="arrow" />
        </button>
      )}
    </div>
  );
}

/** A picture of each coop, with its price and how many hens it holds. */
function Coops({ design, wishes, plan, prices, birds, onChange }: Props) {
  return (
    <fieldset>
      <legend>Coop</legend>
      <div className="choices coops" style={{ ['--columns' as string]: 2 }}>
        {Object.values(MODELS).map((to) => {
          const { id } = to;
          const current = id === design.model;
          const other = switchTo(to, wishes);
          const { flock, subtotal } = current ? plan : takeoff(other, prices);
          const holds = flock.max;
          const total = estimate(subtotal, prices.taxRate);
          return (
            <label key={id} className="choice">
              <input
                type="radio"
                name="model"
                value={id}
                checked={current}
                onChange={() => onChange(other, wishes)}
              />
              <img src={coopImage(id)} width="640" height="480" alt="" />
              <span>
                <strong>{to.name}</strong>
                {shortSize(id)}
                <br />
                Up to {holds} hens
                <br />
                {roughly(total)}
              </span>
              {birds !== undefined && birds > holds && (
                <span className="small-coop">Too small for {birds}</span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

interface Saving {
  name: string;
  on: boolean;
  change: Change;
  /** What turning it off goes back to, unless something else came before. */
  otherwise: Change;
}

/** Switches, so whatever someone gives up to save money is one press from coming back. */
function Savings({
  design,
  cost,
  onChange,
}: {
  design: Design;
  cost(change: Change): number;
  onChange(change: Change): void;
}) {
  const { windows, run, nestBanks } = design;
  const { defaults, maxNestBanks, maxWindows, nestsPerBank, roofs, roofShapes } =
    MODELS[design.model];
  const before = useRef<Record<string, Change>>({});

  const savings: Saving[] = [
    ...(roofs.length > 1
      ? roofs.map((roof) => ({
          name: `${ROOF_NAMES[roof]} roof`,
          on: design.roof === roof,
          change: { roof },
          otherwise: { roof: roofs.find((r) => r !== roof)! },
        }))
      : []),
    ...(roofShapes.length > 1
      ? [
          {
            name: 'Slanted roof',
            on: design.roofShape === 'slant',
            change: { roofShape: 'slant' as const },
            otherwise: { roofShape: 'gable' as const },
          },
        ]
      : []),
    {
      name: 'Bare plywood floor',
      on: design.floor === 'bare',
      change: { floor: 'bare' },
      otherwise: { floor: 'vinyl' },
    },
    ...(maxNestBanks > 1
      ? [
          {
            name: `Only ${nestsPerBank} nest boxes`,
            on: nestBanks === 1,
            change: { nestBanks: 1 },
            otherwise: { nestBanks: Math.max(2, defaults.nestBanks) },
          },
        ]
      : []),
    ...(maxWindows > 0
      ? [
          {
            name: 'No windows',
            on: windows.count === 0,
            change: { windows: { ...windows, count: 0 } },
            otherwise: { windows: { ...windows, count: defaults.windows.count } },
          },
        ]
      : []),
    ...(windows.count > 0
      ? [
          {
            name: 'Screens with shutters',
            on: windows.type === 'shutter',
            change: { windows: { ...windows, type: 'shutter' as const } },
            otherwise: { windows: { ...windows, type: 'slider' as const } },
          },
        ]
      : []),
    ...(run.kind !== 'none'
      ? [{ name: 'No run', on: false, change: { run: { kind: 'none' as const } }, otherwise: {} }]
      : []),
  ];
  const worthIt = savings
    .map((s) => ({ ...s, saves: s.on ? cost(s.otherwise) : -cost(s.change) }))
    .filter((s) => s.saves >= 10);

  const press = ({ name, on, change, otherwise }: Saving) => {
    if (on) return onChange(before.current[`${design.model} ${name}`] ?? otherwise);
    const keys = Object.keys(change) as (keyof Design)[];
    before.current[`${design.model} ${name}`] = Object.fromEntries(
      keys.map((key) => [key, design[key]]),
    );
    onChange(change);
  };

  return (
    <fieldset className="savings">
      <legend>Ways to save</legend>
      <div className="choices">
        {worthIt.map((saving) => (
          <Switch
            key={saving.name}
            name={saving.name}
            on={saving.on}
            extra={`${saving.on ? 'saving' : 'save'} $${Math.round(saving.saves)}`}
            onPress={() => press(saving)}
          />
        ))}
      </div>
      <p className="help">Turn any of these off again to put it back.</p>
    </fieldset>
  );
}

/** What a coop can have besides its windows, each on or off. */
function Extras(props: {
  design: Design;
  available: readonly Extra[];
  cost(change: Change): number;
  onChange(change: Change): void;
}) {
  const { design, available, cost, onChange } = props;
  return (
    <fieldset className="savings">
      <legend>Extras</legend>
      <div className="choices">
        {available.map((extra) => {
          const on = design.extras.includes(extra);
          const others = design.extras.filter((e) => e !== extra);
          const change = { extras: on ? others : sortExtras([...others, extra]) };
          return (
            <Switch
              key={extra}
              name={EXTRA_NAMES[extra]}
              on={on}
              extra={on ? '' : difference(cost(change))}
              onPress={() => onChange(change)}
            />
          );
        })}
      </div>
      <p className="help">The long window doesn't open. The vent lets hot air out at the back.</p>
    </fieldset>
  );
}

function Switch(props: { name: string; on: boolean; extra: string; onPress(): void }) {
  const { name, on, extra, onPress } = props;
  return (
    <label className="choice">
      <input type="checkbox" role="switch" checked={on} onChange={onPress} />
      <span>{name}</span>
      <span className="extra">{extra}</span>
      <i className="switch" />
    </label>
  );
}
