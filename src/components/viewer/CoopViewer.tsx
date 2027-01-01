import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  formatInches,
  formatSize,
  MATERIAL_NAMES,
  MODELS,
  partGroups,
  type Design,
  type Layer,
  type Layout,
  type Part,
} from '../../engine';
import CoopDrawing from '../CoopDrawing';
import Icon from '../Icon';
import SizedDrawing from '../SizedDrawing';
import { COLOR_NAMES, plural, SHAPE_NAMES } from '../text';
import {
  isVisible,
  LAYERS,
  sectionName,
  sectionOf,
  sectionsIn,
  VIEWS,
  type SectionId,
  type ViewId,
} from './arrange';
import type { CameraHandle } from './Scene';
import './viewer.css';

const Scene = lazy(() => import('./Scene'));

function canDraw3D(): boolean {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

const describe = ({ model, roofShape, color, windows, run }: Design) =>
  `Drawing of the ${MODELS[model].name} in ${typeof color === 'string' ? COLOR_NAMES[color].toLowerCase() : 'your own colors'}, with a ${SHAPE_NAMES[roofShape].toLowerCase()} roof, ${plural(windows.count + (MODELS[model].longWindow ? 1 : 0), 'window')}${run.kind === 'none' ? '' : ' and a run'}.`;

interface Props {
  layout: Layout;
  /** On top of the panel beside the picture. */
  head: ReactNode;
  /** Under the panel, always in sight. */
  foot: ReactNode;
  /** At the end of the tools on the picture. */
  share: ReactNode;
  /** Fills the panel, taking turns with the tools for looking closer. */
  children: ReactNode;
}

export default function CoopViewer({ layout: built, head, foot, share, children }: Props) {
  const [mode, setMode] = useState<'waiting' | '3d' | 'flat'>('waiting');
  const [view, setView] = useState<ViewId>('corner');
  const [hidden, setHidden] = useState<ReadonlySet<Layer>>(new Set());
  const [away, setAway] = useState<ReadonlySet<SectionId>>(new Set());
  const [exploded, setExploded] = useState(0);
  const [sizes, setSizes] = useState(false);
  const [person, setPerson] = useState(false);
  const [hens, setHens] = useState(true);
  const [chosen, setChosen] = useState<{ key: string; part?: Part }>();
  const [looking, setLooking] = useState(false);
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const camera = useRef<CameraHandle>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => setMode(canDraw3D() ? '3d' : 'flat'), []);

  const { design } = built;
  // New paint must not rebuild every shape, so the parts stay the same object.
  const shape = JSON.stringify({ ...design, color: undefined });
  const parts = useMemo(() => built.parts, [shape]);
  const moves = useMemo(() => built.moves, [shape]);
  const anyOpen = moves.some((m) => opened.has(m.id));
  const groups = useMemo(() => partGroups(parts), [parts]);
  const group = groups.find((g) => g.key === chosen?.key);
  const visible = useMemo(
    () =>
      new Set(
        parts
          .filter((p) => isVisible(p, hidden, view) && !away.has(sectionOf(design.model, p)))
          .map((p) => p.id),
      ),
    [parts, hidden, view, away],
  );
  const sections = useMemo(() => sectionsIn(design.model, parts), [parts]);
  const gone = sections.filter((id) => away.has(id));
  const picked = chosen?.part ?? parts.find((p) => p.id === group?.partIds[0]);
  const section = picked && sectionOf(design.model, picked);
  const selected = useMemo(() => {
    if (!group || !chosen?.part) return new Set(group?.partIds);
    const whole = chosen.part.unit ?? chosen.part.id;
    return new Set(parts.filter((p) => (p.unit ?? p.id) === whole).map((p) => p.id));
  }, [chosen, group, parts]);

  // Bring the chosen part's line into view inside the list, without moving the page.
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list.current || !row) return;
    const box = list.current.getBoundingClientRect();
    const line = row.getBoundingClientRect();
    if (line.top < box.top) list.current.scrollTop -= box.top - line.top;
    else if (line.bottom > box.bottom) list.current.scrollTop += line.bottom - box.bottom;
  }, [chosen, looking]);

  const select = useCallback(
    (part: Part | null) => {
      const match = part && groups.find((g) => g.partIds.includes(part.id));
      setChosen(match ? { key: match.key, part } : undefined);
    },
    [groups],
  );
  const swing = (id: string) =>
    setOpened((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const show = (id: ViewId) => {
    setView(id);
    camera.current?.show(id);
  };
  const toggle = (layer: Layer) =>
    setHidden((now) => {
      const next = new Set(now);
      if (!next.delete(layer)) next.add(layer);
      return next;
    });
  /** Hides a large part, or puts it back. */
  const putAway = (id: SectionId) => {
    setAway((now) => {
      const next = new Set(now);
      if (!next.delete(id)) next.add(id);
      return next;
    });
    setChosen(undefined);
  };
  const reset = () => {
    setHidden(new Set());
    setAway(new Set());
    setExploded(0);
    setChosen(undefined);
    setOpened(new Set());
    show('corner');
  };

  const keys: Record<string, () => void> = {
    ArrowLeft: () => camera.current?.orbit(-0.2, 0),
    ArrowRight: () => camera.current?.orbit(0.2, 0),
    ArrowUp: () => camera.current?.orbit(0, 0.12),
    ArrowDown: () => camera.current?.orbit(0, -0.12),
    '+': () => camera.current?.zoom(1.2),
    '=': () => camera.current?.zoom(1.2),
    '-': () => camera.current?.zoom(1 / 1.2),
    Escape: () => setChosen(undefined),
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const act = keys[event.key];
    if (!act) return;
    event.preventDefault();
    act();
  };

  const Drawing = sizes ? SizedDrawing : CoopDrawing;
  const drawing = (
    <Drawing layout={built} view={view === 'back' ? 'back' : 'front'} label={describe(design)} />
  );

  return (
    <>
      <div className="stage-column">
        <div className="viewer-stage">
          {mode === '3d' ? (
            <div
              className="stage"
              tabIndex={0}
              role="application"
              aria-label="3D coop. Use the arrow keys to turn it, plus and minus to zoom."
              onKeyDown={onKeyDown}
            >
              <Fallback onError={() => setMode('flat')}>
                <Suspense fallback={<div className="flat">{drawing}</div>}>
                  <Scene
                    layout={built}
                    model={design.model}
                    parts={parts}
                    visible={visible}
                    selected={selected}
                    color={design.color}
                    view={view}
                    exploded={exploded}
                    // Pulled apart, the coop is no longer the size the lines say.
                    sizes={sizes && !exploded}
                    person={person}
                    hens={hens}
                    camera={camera}
                    moves={moves}
                    open={opened}
                    opens={!looking}
                    onOpen={swing}
                    onSelect={select}
                  />
                </Suspense>
              </Fallback>
            </div>
          ) : (
            <div className="stage">
              <div className="flat">{drawing}</div>
            </div>
          )}
          <div className="picked" aria-live="polite">
            {group && (
              <>
                <p>
                  <strong>{group.name}</strong>: {MATERIAL_NAMES[group.material]}
                  {group.length !== undefined && <>, cut to {formatInches(group.length)}</>}
                  {group.size && <>, {formatSize(group.size)}</>}
                  {group.note && <> ({group.note})</>}.{' '}
                  <span className="count">
                    {group.qty === 1 ? 'The coop has one.' : `The coop has ${group.qty}.`}
                  </span>
                </p>
                {chosen?.part && group.qty > 1 && (
                  <button type="button" onClick={() => setChosen({ key: group.key })}>
                    Show all
                  </button>
                )}
                {mode !== 'flat' && section && (
                  <button type="button" onClick={() => putAway(section)}>
                    {away.has(section) ? 'Show' : 'Hide'} {sectionName(section).toLowerCase()}
                  </button>
                )}
                <button type="button" onClick={() => setChosen(undefined)}>
                  Clear
                </button>
              </>
            )}
            {!group && mode !== 'flat' && gone.length > 0 && (
              <>
                <p>Hidden: {gone.map((id) => sectionName(id).toLowerCase()).join(', ')}</p>
                <button type="button" onClick={() => setAway(new Set())}>
                  Put back
                </button>
              </>
            )}
          </div>
          {mode !== 'flat' && (
            <div className="stage-tools move" role="group" aria-label="Move">
              <button type="button" aria-label="Turn left" onClick={keys['ArrowLeft']}>
                <Icon name="left" />
              </button>
              <button type="button" aria-label="Turn right" onClick={keys['ArrowRight']}>
                <Icon name="right" />
              </button>
              <button type="button" aria-label="Zoom in" onClick={keys['+']}>
                <Icon name="plus" />
              </button>
              <button type="button" aria-label="Zoom out" onClick={keys['-']}>
                <Icon name="minus" />
              </button>
            </div>
          )}
        </div>
        <div className="stage-tools">
          <div className="segments views" role="group" aria-label="View">
            {(Object.keys(VIEWS) as ViewId[])
              .filter((id) => mode !== 'flat' || id === 'front' || id === 'back')
              .map((id) => (
                <button key={id} type="button" aria-pressed={view === id} onClick={() => show(id)}>
                  {VIEWS[id].name}
                </button>
              ))}
          </div>
          <Toggle name="Sizes" on={sizes} onChange={setSizes} />
          {mode !== 'flat' && (
            <Toggle
              name="Open doors"
              on={anyOpen}
              onChange={(on) => setOpened(new Set(on ? moves.map((m) => m.id) : []))}
            />
          )}
          {share}
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">{head}</div>
        <div className="segments" role="group" aria-label="Panel">
          <button type="button" aria-pressed={!looking} onClick={() => setLooking(false)}>
            Customize
          </button>
          <button type="button" aria-pressed={looking} onClick={() => setLooking(true)}>
            Look closer
          </button>
        </div>
        {mode === 'flat' && (
          <p className="notice banner caution" role="status">
            Your browser can't show the 3D view, so here's a drawing. The parts list still works.
          </p>
        )}
        <div className="panel-body" hidden={looking}>
          {children}
        </div>
        <div className="panel-body inspect" hidden={!looking}>
          <p>
            {mode === 'flat'
              ? 'Choose a part from the list to see its size.'
              : 'Click or tap the coop, or choose from the list, to see what a part is and how long to cut it.'}
          </p>
          {mode !== 'flat' && (
            <>
              <fieldset>
                <legend>Show</legend>
                {LAYERS.map(({ id, name }) => (
                  <label key={id}>
                    <input type="checkbox" checked={!hidden.has(id)} onChange={() => toggle(id)} />
                    {name}
                  </label>
                ))}
                <label>
                  <input type="checkbox" checked={hens} onChange={() => setHens(!hens)} />
                  Hens
                </label>
                <label>
                  <input type="checkbox" checked={person} onChange={() => setPerson(!person)} />
                  Person, 5 ft 8 in
                </label>
              </fieldset>
              <fieldset>
                <legend>Large parts</legend>
                {sections.map((id) => (
                  <label key={id}>
                    <input type="checkbox" checked={!away.has(id)} onChange={() => putAway(id)} />
                    {sectionName(id)}
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>Open</legend>
                {moves.map(({ id, name }, i) => {
                  const same = moves.filter((m) => m.name === name);
                  return (
                    <label key={id}>
                      <input type="checkbox" checked={opened.has(id)} onChange={() => swing(id)} />
                      {same.length > 1 ? `${name} ${same.indexOf(moves[i]!) + 1}` : name}
                    </label>
                  );
                })}
              </fieldset>
              <label className="slider">
                Pull the coop apart
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={exploded * 100}
                  onChange={(e) => setExploded(Number(e.target.value) / 100)}
                />
              </label>
              <button type="button" className="reset" onClick={reset}>
                Reset the view
              </button>
            </>
          )}

          <h2>All parts</h2>
          <ul ref={list}>
            {groups.map((g) => (
              <li key={g.key}>
                <button
                  type="button"
                  aria-pressed={g.key === group?.key}
                  onClick={() => setChosen({ key: g.key })}
                >
                  <span>{g.name}</span>
                  <span>
                    {g.qty}
                    {g.length !== undefined && ` at ${formatInches(g.length)}`}
                    {g.size && ` at ${formatSize(g.size)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="foot">{foot}</div>
      </div>
    </>
  );
}

/** On or off, unlike the buttons beside it, which pick one of several. */
function Toggle(props: { name: string; on: boolean; onChange(on: boolean): void }) {
  const { name, on, onChange } = props;
  return (
    <label className="toggle">
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
      />
      {name}
      <i className="switch" />
    </label>
  );
}

/** Swaps in the flat drawing if 3D fails after it started. */
class Fallback extends Component<{ onError(): void; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onError();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
