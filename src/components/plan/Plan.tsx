import { useEffect, useMemo } from 'react';
import { estimate, layout, MODELS, takeoff } from '../../engine';
import { site } from '../../site.config';
import CoopDrawing from '../CoopDrawing';
import SizedDrawing, { arrange } from '../SizedDrawing';
import { elevation } from '../elevation';
import CopyLink from '../CopyLink';
import Messages from '../Messages';
import { describeDesign, pricesChecked, roughly, today } from '../text';
import { pageFor, useDesign } from '../useDesign';
import { usePrices } from '../usePrices';
import { CutList, cutSummary, CuttingDiagrams } from './CutList';
import ShoppingList from './ShoppingList';
import BuildSteps from './BuildSteps';
import { buildSteps } from './steps';
import { rainSteps } from './rain';
import { SAFETY, toolsFor } from './tools';
import './plan.css';

const SIDES = ['front', 'left', 'back', 'right'] as const;

const CONTENTS = [
  ['sizes', 'Sizes'],
  ['shopping', 'Shopping list'],
  ['cuts', 'Cut list'],
  ['rain', 'Keeping rain out'],
  ['tools', 'Tools'],
  ['steps', 'Build steps'],
] as const;

export default function Plan() {
  const { design, notice, ready } = useDesign();
  const { settings, update, options, saved } = usePrices();
  const plan = useMemo(() => takeoff(design, options), [design, options]);
  // Not from the plan, which changes with every price typed and would redraw the pictures.
  const steps = useMemo(() => buildSteps(layout(design)), [design]);
  const { name, addOnRun, builtInRun } = MODELS[design.model];
  useEffect(() => {
    document.title = document.title.replace(/^\w+/, name);
  }, [name]);
  const link = pageFor('design', design);
  // A run hides the coop from the right, unless it is behind the coop.
  const side = !builtInRun && (addOnRun?.roofed || design.run.kind === 'none') ? 'right' : 'left';
  // Columns as wide as each drawing, so both are at the same scale.
  const columns = (['front', side] as const)
    .map((view) => `${elevation(plan.layout.parts, view).viewBox.split(' ')[2]}fr`)
    .join(' ');
  const sideColumns = (['front', 'left'] as const)
    .map((view) => `${arrange(plan.layout, view).area.width}fr`)
    .join(' ');
  const facts = [
    ...describeDesign(plan),
    ['Materials', `About ${roughly(estimate(plan.subtotal, options.taxRate))}, a rough estimate`],
    ['To cut', cutSummary(plan)],
  ];

  return (
    <div className="plan">
      <h1>The {name}: your plan</h1>
      {notice && (
        <p className="notice banner caution" role="status">
          {notice}
        </p>
      )}
      <p className="actions no-print">
        <button type="button" className="button primary" onClick={() => window.print()}>
          Print or save as PDF
        </button>
        <a className="button" href={link}>
          Change the design
        </a>
        {site.quoteEndpoint && (
          <a className="button" href={pageFor('build-for-me', design)}>
            Have us build it
          </a>
        )}
        <CopyLink path={pageFor('plan', design)} />
      </p>

      <section className="summary" aria-label="Summary">
        <div className="drawings" style={{ gridTemplateColumns: columns }}>
          <CoopDrawing layout={plan.layout} view="front" label={`Front of the ${name}`} />
          <CoopDrawing
            layout={plan.layout}
            view={side}
            label={`${side === 'left' ? 'Left' : 'Right'} side of the ${name}`}
          />
        </div>
        <dl>
          {facts.map(([term, detail]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Messages plan={plan} />

      <nav className="contents no-print" aria-label="In this plan">
        {CONTENTS.map(([id, title]) => (
          <a key={id} href={`#${id}`}>
            {title}
          </a>
        ))}
      </nav>

      <section aria-labelledby="sizes" className="sizes-section">
        <h2 id="sizes">Sizes</h2>
        <p>
          Widths and depths are to the outside of the framing, and the size above each drawing is
          the roof. Heights are from level ground, to the top of the floor and the top of the roof.
        </p>
        <div className="sides" style={{ gridTemplateColumns: sideColumns }}>
          {SIDES.map((view) => {
            const title = view[0]!.toUpperCase() + view.slice(1);
            return (
              <figure key={view}>
                <figcaption>{title}</figcaption>
                <div>
                  <SizedDrawing
                    layout={plan.layout}
                    view={view}
                    label={`${title} of the ${name}, with sizes`}
                  />
                </div>
              </figure>
            );
          })}
        </div>
      </section>

      <ShoppingList plan={plan} settings={settings} saved={saved} onChange={update} />
      <CutList {...plan} />
      <CuttingDiagrams {...plan} />

      <section aria-labelledby="rain">
        <h2 id="rain">Keeping rain out</h2>
        <ol>
          {rainSteps(plan.layout).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>
          If the instructions that come with your roofing or trim say something else, follow those.
        </p>
      </section>

      <section aria-labelledby="tools" className="tools">
        <h2 id="tools">Tools and safety gear</h2>
        <p>Tools aren't part of the estimate.</p>
        <ul>
          {toolsFor(design).map((tool) => (
            <li key={tool}>{tool}</li>
          ))}
        </ul>
        <h3>Stay safe</h3>
        <ul>
          {SAFETY.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="steps">
        <h2 id="steps">Build steps</h2>
        {steps ? (
          <BuildSteps steps={steps} plan={plan} />
        ) : (
          <p>Only the Farmhouse has them so far.</p>
        )}
      </section>

      <section aria-labelledby="small-print">
        <h2 id="small-print">Before you rely on this plan</h2>
        <ul>
          <li>
            Nobody has built this coop from this plan yet, and no one qualified in structures has
            checked it for wind, snow or load.
          </li>
          <li>
            Prices were last reviewed on {pricesChecked}. They vary by store and leave out delivery
            and tools.
          </li>
          <li>
            Windows, panels and lumber vary by maker. Measure what you bought before you cut the
            openings.
          </li>
          <li>
            Flock sizes are a guide, based on 4 sq ft of floor per hen at most and 5 for comfort.
          </li>
        </ul>
        {ready && (
          <p className="print-only">
            Printed {today()}. This design:{' '}
            <span className="address">{new URL(link, window.location.href).href}</span>
          </p>
        )}
      </section>
    </div>
  );
}
