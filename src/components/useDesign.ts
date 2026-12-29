import { useCallback, useLayoutEffect, useState } from 'react';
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

/** The design in the page address. Changes add to the browser's history, so Back undoes them. */
export function useDesign() {
  const [state, setState] = useState<State>({ design: STANDARD, ready: false });

  useLayoutEffect(() => {
    const read = () => setState(fromAddress());
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  const setDesign = useCallback((design: Design) => {
    window.history.pushState(null, '', `?${toParams(design)}`);
    setState({ design, ready: true });
  }, []);

  return { ...state, setDesign };
}

export const pageFor = (page: 'design' | 'plan', design: Design) =>
  `${import.meta.env.BASE_URL}${page}/?${toParams(design)}`;
