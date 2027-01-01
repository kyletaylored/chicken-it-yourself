import { useEffect, useMemo, useState } from 'react';
import { estimate, MODELS, takeoff } from '../../engine';
import { site } from '../../site.config';
import CopyLink from '../CopyLink';
import Icon from '../Icon';
import { pricesChecked, roughly } from '../text';
import { pageFor, useDesign } from '../useDesign';
import { usePrices } from '../usePrices';
import CoopViewer from '../viewer/CoopViewer';
import { notPossible, orList } from './choices';
import Options from './Options';
import './configurator.css';

export default function Configurator() {
  const { design, wishes, notice, setDesign, undo, redo } = useDesign();
  const { options } = usePrices();
  const [birds, setBirds] = useState<number>();
  // "Help me choose" passes on the number of hens.
  useEffect(() => {
    const hens = new URLSearchParams(window.location.search).get('hens');
    if (hens && /^[1-9]\d?$/.test(hens)) setBirds(Number(hens));
  }, []);
  const plan = useMemo(
    () => takeoff(design, { ...options, ...(birds ? { birds } : {}) }),
    [design, options, birds],
  );
  // Asking about more hens must not redraw the coop.
  const built = useMemo(() => plan.layout, [design]);
  const { name, defaults } = MODELS[design.model];
  const missing = notPossible(design, wishes);
  const [told, setTold] = useState(false);
  useEffect(() => setTold(false), [design.model]);
  const crowded = birds !== undefined && birds > plan.flock.max;

  return (
    <div className="configurator">
      <CoopViewer
        layout={built}
        head={
          <>
            <h1>Design your coop</h1>
            <div className="changes" role="group" aria-label="Changes">
              <button type="button" className="quiet" disabled={!undo} onClick={undo}>
                <Icon name="undo" />
                Undo
              </button>
              <button type="button" className="quiet" disabled={!redo} onClick={redo}>
                <Icon name="redo" />
                Redo
              </button>
              <button type="button" className="quiet" onClick={() => setDesign(defaults, {})}>
                Start over
              </button>
            </div>
          </>
        }
        foot={
          <>
            <div role="status">
              {missing.length > 0 && !told && (
                <div className="kept banner">
                  <span>
                    The {name} can't have {orList(missing)}.{' '}
                    <strong>We'll remember for other coops.</strong>
                  </span>
                  <button type="button" onClick={() => setTold(true)}>
                    OK
                  </button>
                </div>
              )}
            </div>
            <div className="bar">
              <p aria-live="polite">
                <strong className="total">
                  About {roughly(estimate(plan.subtotal, options.taxRate))}
                </strong>{' '}
                <span title={`Prices checked ${pricesChecked}`}>
                  Rough estimate<span className="scope">, materials only</span>
                </span>
                <span className={crowded ? 'crowded' : ''}>
                  {crowded
                    ? `Too small for ${birds} hens`
                    : `${plan.flock.roomy} hens, ${plan.flock.max} at most`}
                </span>
              </p>
              <div className="offers">
                <a className="button primary" href={pageFor('plan', design)}>
                  Get the plan
                </a>
                {site.quoteEndpoint && (
                  <a href={pageFor('build-for-me', design)}>Have us build it</a>
                )}
              </div>
            </div>
          </>
        }
        share={<CopyLink path={pageFor('design', design)} />}
      >
        {notice && (
          <p className="notice banner caution" role="status">
            {notice}
          </p>
        )}
        <Options
          {...{ design, wishes, plan, birds }}
          prices={options}
          onBirds={setBirds}
          onChange={setDesign}
        />
      </CoopViewer>
    </div>
  );
}
