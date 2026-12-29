import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { fromParams, MODELS, toParams, type Design } from '../engine';

export const STANDARD = MODELS.cottage.defaults;

interface State {
  design: Design;
  /** Why the design differs from what the address asked for. */
  notice?: string;
  /** False on the server and until the address has been read. */
  ready: boolean;
}

function fromAddress(): State {
  const { design, replaced } = fromParams(new URLSearchParams(window.location.search));
  const notice = "Part of this link didn't work, so we used the standard choice instead.";
  return { design, ready: true, ...(replaced.length ? { notice } : {}) };
}

/** Someone is dragging around in a color picker. */
const isMixing = (from: Design, to: Design) =>
  typeof from.color !== 'string' && typeof to.color !== 'string' && from.color !== to.color;

/** The design in the page address. Changes add to the browser's history, so Back undoes them. */
export function useDesign() {
  const [state, setState] = useState<State>({ design: STANDARD, ready: false });

  const current = useRef(state.design);
  current.current = state.design;
  const waiting = useRef(0);

  useLayoutEffect(() => {
    const read = () => {
      window.clearTimeout(waiting.current);
      setState(fromAddress());
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const setDesign = useCallback((design: Design) => {
    const address = `?${toParams(design)}`;
    window.clearTimeout(waiting.current);
    if (isMixing(current.current, design)) {
      // Browsers limit how often an address may change, and one drag is one step to undo.
      const save = () => window.history.replaceState(null, '', address);
      waiting.current = window.setTimeout(save, 300);
    } else {
      window.history.replaceState(null, '', `?${toParams(current.current)}`);
      window.history.pushState(null, '', address);
    }
    setState({ design, ready: true });
  }, []);

  return { ...state, setDesign };
}

export const pageFor = (page: 'design' | 'plan', design: Design) =>
  `${import.meta.env.BASE_URL}${page}/?${toParams(design)}`;
