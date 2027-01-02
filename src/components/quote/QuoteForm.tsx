import { useEffect, useMemo, useRef, useState, type SubmitEvent, type ReactNode } from 'react';
import { estimate, MODELS, takeoff } from '../../engine';
import { describeDesign, roughly } from '../text';
import { pageFor, useDesign } from '../useDesign';
import { usePrices } from '../usePrices';
import { quoteRequest, readAnswers, sendRequest, type QuoteRequest } from './request';
import './quote.css';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      theme?: 'light' | 'dark' | 'auto';
      'error-callback'?: () => boolean;
    },
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
}

type TurnstileWindow = Window & { turnstile?: TurnstileApi };
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface Props {
  /** Where requests go. Empty until the owner's form service is ready. */
  endpoint: string;
  /** Public Cloudflare Turnstile site key. */
  turnstileSiteKey?: string;
  /** "30 miles of Denton, Texas" */
  area: string;
}

export default function QuoteForm({ endpoint, turnstileSiteKey = '', area }: Props) {
  const { design, notice, ready } = useDesign();
  const { options } = usePrices();
  const plan = useMemo(() => takeoff(design, options), [design, options]);
  const { name } = MODELS[design.model];
  const materials = estimate(plan.subtotal, options.taxRate);

  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const form = useRef<HTMLFormElement>(null);
  const turnstileBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  /** Stays the same when someone tries again, so the service can spot a repeat. */
  const id = useRef('');
  const sent = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state === 'sent') sent.current?.focus();
  }, [state]);

  useEffect(() => {
    const container = turnstileBox.current;
    if (!endpoint || !turnstileSiteKey || !container || state === 'sent') return;
    const win = window as TurnstileWindow;
    let cancelled = false;

    const mount = () => {
      if (cancelled || !win.turnstile || widgetId.current !== undefined) return;
      widgetId.current = win.turnstile.render(container, {
        sitekey: turnstileSiteKey,
        action: 'quote',
        theme: 'light',
        'error-callback': () => true,
      });
    };

    let script: HTMLScriptElement | null = null;
    if (win.turnstile) {
      mount();
    } else {
      script = document.querySelector<HTMLScriptElement>('script[data-turnstile]');
      if (!script) {
        script = document.createElement('script');
        script.src = TURNSTILE_SRC;
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', mount);
    }

    return () => {
      cancelled = true;
      script?.removeEventListener('load', mount);
      if (widgetId.current !== undefined) {
        win.turnstile?.remove(widgetId.current);
        widgetId.current = undefined;
      }
    };
  }, [endpoint, turnstileSiteKey, state === 'sent']);

  const request = (): QuoteRequest => {
    id.current ||= crypto.randomUUID();
    const address = (page: 'design' | 'shop') =>
      new URL(pageFor(page, design), window.location.href).href;
    const [link, shop] = [address('design'), address('shop')];
    const answers = readAnswers(new FormData(form.current!));
    return quoteRequest(id.current, answers, { name, link, shop, plan, materials });
  };

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (!endpoint || state === 'sending') return;
    setState('sending');
    try {
      await sendRequest(endpoint, request());
      setState('sent');
    } catch {
      if (widgetId.current !== undefined) {
        (window as TurnstileWindow).turnstile?.reset(widgetId.current);
      }
      setState('failed');
    }
  };

  if (state === 'sent')
    return (
      <div className="quote-sent">
        <h1 ref={sent} tabIndex={-1}>
          Request sent
        </h1>
        <p className="lead">We'll email you about your {name}.</p>
        <p>
          <a className="button" href={pageFor('plan', design)}>
            See the plan
          </a>
        </p>
      </div>
    );

  return (
    <div className="quote">
      <div>
        <h1>We'll build it for you</h1>
        <p className="lead">Within {area}.</p>
      </div>

      <section className="asked" aria-labelledby="asked">
        <h2 id="asked">{name}</h2>
        {notice && (
          <p className="notice banner caution" role="status">
            {notice}
          </p>
        )}
        <dl>
          {describeDesign(plan).map(([term, detail]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
          <div>
            <dt>Materials</dt>
            <dd>About {roughly(materials)}</dd>
          </div>
        </dl>
        <a className="button" href={pageFor('design', design)}>
          Change the design
        </a>
      </section>

      <form ref={form} onSubmit={(event) => void submit(event)}>
        {!endpoint && (
          <p className="banner caution">
            <span>
              <strong>Quotes open soon.</strong> You can't send this form yet.
            </span>
          </p>
        )}
        <Field label="Name">
          <input type="text" name="name" autoComplete="name" required maxLength={100} />
        </Field>
        <Field label="Email">
          <input type="email" name="email" autoComplete="email" required maxLength={200} />
        </Field>
        <div className="pair">
          <Field label="Phone" optional>
            <input type="tel" name="phone" autoComplete="tel" maxLength={30} />
          </Field>
          <Field label="ZIP code">
            <input
              type="text"
              name="zip"
              autoComplete="postal-code"
              inputMode="numeric"
              pattern="[0-9]{5}(-[0-9]{4})?"
              title="5 digits"
              required
              maxLength={10}
            />
          </Field>
        </div>
        <Pick name="timing" title="When?" options={['Soon', 'In a month or two', 'No rush']} />
        <Pick name="ground" title="Is the ground level?" options={['Yes', 'No', 'Not sure']} />
        <Pick
          name="access"
          title="Can a truck and trailer get close?"
          options={['Yes', 'No', 'Not sure']}
        />
        <Field label="Anything else?" optional>
          <textarea name="notes" rows={4} maxLength={2000} />
        </Field>
        <div className="trap" aria-hidden="true">
          <label>
            Leave this empty
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
          </label>
          <label>
            Leave this empty
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {Boolean(endpoint && turnstileSiteKey) && (
          <div ref={turnstileBox} className="cf-turnstile" data-sitekey={turnstileSiteKey} />
        )}

        <div role="alert">
          {state === 'failed' && (
            <p className="banner alert">
              <span>
                <strong>That didn't send.</strong> Your answers are still here. Try again, or copy
                them for later.
              </span>
            </p>
          )}
        </div>
        <div className="send">
          <button
            type="submit"
            className="primary large"
            // Until the page is ready, a press would put the answers in the address.
            disabled={!endpoint || !ready || state === 'sending'}
          >
            {state === 'sending' ? 'Sending' : 'Request a quote'}
          </button>
          {state === 'failed' && <CopyRequest text={() => request().text} />}
        </div>
        <p className="muted">
          This goes to CIY's owner, who builds the coops. It's a request, not an order.
        </p>
      </form>
    </div>
  );
}

function Field(props: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="field">
      <span>
        {props.label} {props.optional && <span className="muted">(optional)</span>}
      </span>
      {props.children}
    </label>
  );
}

function Pick({ name, title, options }: { name: string; title: string; options: string[] }) {
  return (
    <fieldset>
      <legend>
        {title} <span className="muted">(optional)</span>
      </legend>
      <div className="choices">
        {options.map((option) => (
          <label key={option} className="choice">
            <input type="radio" name={name} value={option} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CopyRequest({ text }: { text: () => string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'refused'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setState('copied');
    } catch {
      setState('refused');
    }
  };
  return (
    <>
      <button type="button" className="large" onClick={() => void copy()}>
        Copy request
      </button>
      <span role="status">{state === 'copied' && 'Copied'}</span>
      {state === 'refused' && (
        <label className="field by-hand">
          <span>Copy this:</span>
          <textarea readOnly autoFocus rows={8} value={text()} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  );
}
