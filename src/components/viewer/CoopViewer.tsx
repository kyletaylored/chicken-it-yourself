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
  fromParams,
  layout,
  MATERIAL_NAMES,
  MODELS,
  partGroups,
  UnsupportedDesignError,
  type Design,
  type Layer,
  type Layout,
  type Part,
} from '../../engine';
import CoopDrawing from '../CoopDrawing';
import { isVisible, LAYERS, VIEWS, type ViewId } from './arrange';
import type { CameraHandle } from './Scene';
import './viewer.css';

const Scene = lazy(() => import('./Scene'));

const STANDARD = MODELS.cottage.defaults;

/** Reads the design from the page address, falling back to the standard Cottage. */
function fromAddress(): { built: Layout; notice?: string } {
  const { design, replaced } = fromParams(new URLSearchParams(window.location.search));
  try {
    const built = layout(design);
    return replaced.length
      ? { built, notice: "Part of this link didn't work, so we used the standard choice instead." }
      : { built };
  } catch (error) {
    if (!(error instanceof UnsupportedDesignError)) throw error;
    return { built: layout(STANDARD), notice: `${error.message} Here's the standard Cottage.` };
  }
}

function canDraw3D(): boolean {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return context !== null;
  } catch {
    return false;
  }
}

const describe = ({ color, windows }: Design) =>
  `Drawing of a raised coop painted ${color.replace('-', ' ')}, with two doors in front and ${windows.count} windows.`;

export default function CoopViewer() {
  const [built, setBuilt] = useState(() => layout(STANDARD));
  const [notice, setNotice] = useState<string>();
  const [mode, setMode] = useState<'waiting' | '3d' | 'flat'>('waiting');
  const [view, setView] = useState<ViewId>('corner');
  const [hidden, setHidden] = useState<ReadonlySet<Layer>>(new Set());
  const [exploded, setExploded] = useState(0);
  const [person, setPerson] = useState(false);
  const [hens, setHens] = useState(true);
  const [chosen, setChosen] = useState<{ key: string; part?: Part }>();
  const camera = useRef<CameraHandle>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const address = fromAddress();
    setBuilt(address.built);
    setNotice(address.notice);
    setMode(canDraw3D() ? '3d' : 'flat');
  }, []);

  const { parts, design } = built;
  const groups = useMemo(() => partGroups(parts), [parts]);
  const group = groups.find((g) => g.key === chosen?.key);
  const visible = useMemo(
    () => new Set(parts.filter((p) => isVisible(p, hidden, view)).map((p) => p.id)),
    [parts, hidden, view],
  );
  const selected = useMemo(
    () => new Set(chosen?.part ? [chosen.part.id] : group?.partIds),
    [chosen, group],
  );

  // Bring the chosen part's line into view inside the list, without moving the page.
  useEffect(() => {
    const row = list.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!list.current || !row) return;
    const box = list.current.getBoundingClientRect();
    const line = row.getBoundingClientRect();
    if (line.top < box.top) list.current.scrollTop -= box.top - line.top;
    else if (line.bottom > box.bottom) list.current.scrollTop += line.bottom - box.bottom;
  }, [chosen]);

  const select = useCallback(
    (part: Part | null) => {
      const match = part && groups.find((g) => g.partIds.includes(part.id));
      setChosen(match ? { key: match.key, part } : undefined);
    },
    [groups],
  );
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
  const reset = () => {
    setHidden(new Set());
    setExploded(0);
    setChosen(undefined);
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

  const drawing = (
    <CoopDrawing
      layout={built}
      view={view === 'back' ? 'back' : 'front'}
      label={describe(design)}
    />
  );

  return (
    <div className="viewer">
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="stage-column">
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
                  parts={parts}
                  visible={visible}
                  selected={selected}
                  color={design.color}
                  view={view}
                  exploded={exploded}
                  person={person}
                  hens={hens}
                  camera={camera}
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
        {mode === 'flat' && (
          <p className="notice" role="status">
            Your browser can't show the 3D view, so here's a drawing. The parts list still works.
          </p>
        )}
        <div className="toolbar">
          <div className="buttons" role="group" aria-label="View">
            {(Object.keys(VIEWS) as ViewId[])
              .filter((id) => mode !== 'flat' || id === 'front' || id === 'back')
              .map((id) => (
                <button key={id} type="button" aria-pressed={view === id} onClick={() => show(id)}>
                  {VIEWS[id].name}
                </button>
              ))}
          </div>
          {mode !== 'flat' && (
            <div className="buttons" role="group" aria-label="Move">
              <button type="button" aria-label="Turn left" onClick={keys['ArrowLeft']}>
                ←
              </button>
              <button type="button" aria-label="Turn right" onClick={keys['ArrowRight']}>
                →
              </button>
              <button type="button" aria-label="Zoom out" onClick={keys['-']}>
                −
              </button>
              <button type="button" aria-label="Zoom in" onClick={keys['+']}>
                +
              </button>
              <button type="button" onClick={reset}>
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <section className="picked" aria-live="polite">
          {group ? (
            <>
              <h2>{group.name}</h2>
              <p>
                {MATERIAL_NAMES[group.material]}
                {group.length !== undefined && <>, cut to {formatInches(group.length)}</>}
                {group.note && <> ({group.note})</>}
              </p>
              <p>
                {group.partIds.length === 1
                  ? 'The coop has one of these.'
                  : `The coop has ${group.partIds.length} of these.`}
                {chosen?.part && group.partIds.length > 1 && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => setChosen({ key: group.key })}
                  >
                    Show them all
                  </button>
                )}
              </p>
              <button type="button" onClick={() => setChosen(undefined)}>
                Clear
              </button>
            </>
          ) : (
            <>
              <h2>Pick a part</h2>
              <p>
                {mode === 'flat'
                  ? 'Choose one from the list to see its size.'
                  : 'Click or tap the coop, or choose from the list, to see what a part is and how long to cut it.'}
              </p>
            </>
          )}
        </section>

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
            <label className="slider">
              Pull apart
              <input
                type="range"
                min={0}
                max={100}
                value={exploded * 100}
                onChange={(e) => setExploded(Number(e.target.value) / 100)}
              />
            </label>
          </>
        )}

        <details open>
          <summary>All parts</summary>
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
                    {g.partIds.length}
                    {g.length !== undefined && ` at ${formatInches(g.length)}`}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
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
