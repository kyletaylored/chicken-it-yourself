import { useMemo, useState } from 'react';
import { estimate, takeoff } from '../../engine';
import CopyLink from '../CopyLink';
import Messages from '../Messages';
import { flockText, pricesChecked, roughly } from '../text';
import { pageFor, useDesign } from '../useDesign';
import { usePrices } from '../usePrices';
import CoopViewer from '../viewer/CoopViewer';
import Options from './Options';
import '../controls.css';
import './configurator.css';

export default function Configurator() {
  const { design, notice, setDesign } = useDesign();
  const { options } = usePrices();
  const [birds, setBirds] = useState<number>();
  const plan = useMemo(
    () => takeoff(design, { ...options, ...(birds ? { birds } : {}) }),
    [design, options, birds],
  );
  // Asking about more hens must not redraw the coop.
  const built = useMemo(() => plan.layout, [design]);

  return (
    <div className="configurator ui">
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <div className="workspace">
        <CoopViewer layout={built}>
          <div className="options">
            <Options design={design} prices={options} onChange={setDesign} />
            <section>
              <h2>Your flock</h2>
              <p>Good for {flockText(plan)}.</p>
              <label className="birds">
                Hens you want
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={99}
                  value={birds ?? ''}
                  onChange={(e) => {
                    const n = Math.trunc(Number(e.target.value));
                    setBirds(n > 0 ? Math.min(n, 99) : undefined);
                  }}
                />
              </label>
              <div aria-live="polite">
                <Messages plan={plan} />
              </div>
            </section>
            <section>
              <h2>Share this coop</h2>
              <p>The link holds every choice you've made.</p>
              <CopyLink path={pageFor('design', design)} />
            </section>
          </div>
        </CoopViewer>
      </div>
      <div className="bar">
        <p aria-live="polite">
          <strong className="total">
            About {roughly(estimate(plan.subtotal, options.taxRate))}
          </strong>{' '}
          <span>
            Rough estimate, materials only
            <span className="wide">. Prices checked {pricesChecked}</span>
          </span>
        </p>
        <p className="wide">
          <strong>{plan.flock.roomy} hens</strong> <span>{plan.flock.max} at most</span>
        </p>
        <a className="button primary" href={pageFor('plan', design)}>
          Get the plan
        </a>
      </div>
    </div>
  );
}
