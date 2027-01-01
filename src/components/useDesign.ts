import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { fromParams, MODELS, toParams, type Design } from '../engine';
import { wishesIn, type Wishes } from './configurator/choices';

export const STANDARD = MODELS.cottage.defaults;

interface Entry {
  /** Place in the list of changes made on this visit, so Undo never leaves the page. */
  step: number;
  wishes: Wishes;
}

interface State extends Entry {
  design: Design;
  /** Why the design differs from what the address asked for. */
  notice?: string;
  /** False on the server and until the address has been read. */
  ready: boolean;
}

function fromAddress(): State {
  const { design, replaced } = fromParams(new URLSearchParams(window.location.search));
  const entry = window.history.state as Partial<Entry> | null;
  const { step = 0, wishes = wishesIn(design) } = entry ?? {};
  const notice = "Part of this link didn't work, so we used the standard choice instead.";
  return { design, step, wishes, ready: true, ...(replaced.length ? { notice } : {}) };
}

/** Someone is dragging around in a color picker. */
const isMixing = (from: Design, to: Design) =>
  typeof from.color !== 'string' && typeof to.color !== 'string' && from.color !== to.color;

/**
 * The design in the page address. Changes add to the browser's history, so Undo and the Back
 * button do the same thing.
 */
export function useDesign() {
  const [state, setState] = useState<State>({
    design: STANDARD,
    step: 0,
    wishes: {},
    ready: false,
  });
  /** The furthest step that Redo can reach. */
  const [last, setLast] = useState(0);

  const current = useRef(state);
  current.current = state;
  const waiting = useRef(0);

  useLayoutEffect(() => {
    const read = () => {
      window.clearTimeout(waiting.current);
      const next = fromAddress();
      setState(next);
      setLast((now) => Math.max(now, next.step));
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const setDesign = useCallback((design: Design, wishes: Wishes) => {
    const address = (d: Design) => `?${toParams(d)}`;
    const { design: before, step, wishes: had } = current.current;
    window.clearTimeout(waiting.current);
    if (isMixing(before, design)) {
      // Browsers limit how often an address may change, and one drag is one step to undo.
      const save = () => window.history.replaceState({ step, wishes }, '', address(design));
      waiting.current = window.setTimeout(save, 300);
      setState({ design, step, wishes, ready: true });
      return;
    }
    window.history.replaceState({ step, wishes: had }, '', address(before));
    window.history.pushState({ step: step + 1, wishes }, '', address(design));
    setLast(step + 1);
    setState({ design, step: step + 1, wishes, ready: true });
  }, []);

  const undo = state.step > 0 ? () => window.history.back() : undefined;
  const redo = state.step < last ? () => window.history.forward() : undefined;
  return { ...state, setDesign, undo, redo };
}

export const pageFor = (page: 'design' | 'plan' | 'build-for-me' | 'shop', design: Design) =>
  `${import.meta.env.BASE_URL}${page}/?${toParams(design)}`;
