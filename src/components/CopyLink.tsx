import { useEffect, useState } from 'react';
import Icon from './Icon';

/** Copies a link, or shows it for copying by hand if the browser refuses. */
export default function CopyLink({ path }: { path: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'refused'>('idle');
  useEffect(() => setState('idle'), [path]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.href).href);
      setState('copied');
    } catch {
      setState('refused');
    }
  };
  return (
    <span className="copy-link">
      <button type="button" onClick={() => void copy()}>
        <Icon name="link" />
        Copy link
      </button>
      <span role="status">{state === 'copied' && 'Link copied'}</span>
      {state === 'refused' && (
        <label>
          Copy this link:
          <input
            readOnly
            autoFocus
            value={new URL(path, window.location.href).href}
            onFocus={(e) => e.target.select()}
          />
        </label>
      )}
    </span>
  );
}
