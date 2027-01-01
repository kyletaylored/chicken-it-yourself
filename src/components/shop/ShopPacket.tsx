import { useEffect, useMemo } from 'react';
import { layout, MODELS, PRICE_BOOK, takeoff } from '../../engine';
import { groundNeeded } from '../dimensions';
import { CutList, cutSummary, CuttingDiagrams } from '../plan/CutList';
import { buildSteps } from '../plan/steps';
import { describeDesign, dollars } from '../text';
import { pageFor, useDesign } from '../useDesign';
import { usePrices } from '../usePrices';
import { loadingList, tagsFor, whereFor } from './packet';
import '../plan/plan.css';
import './shop.css';

const Box = () => <i className="box" aria-hidden="true" />;
const Blank = ({ label }: { label: string }) => (
  <p className="blank">
    <span>{label}</span>
  </p>
);

/** What to settle at the yard before the day of the build. */
const siteChecks = ([short, long]: readonly [number, number]) => [
  `The coop needs ${short} by ${long} ft. Leave 3 ft more on every side to work.`,
  'The ground is level, or can be dug level. Write down the slope.',
  'Nothing hangs over the spot: branches, power lines or gutters.',
  'Rain drains away from it.',
  'Call 811 a few days ahead. They mark buried lines for free. Ask about sprinklers and septic too.',
  'Distance to the property lines and the house, and what the city and HOA ask for. Write them down.',
  'A permit, if the city wants one.',
  'The truck and trailer can get close. Measure the narrowest gate.',
  'Power for the saws and chargers, or bring a generator.',
  'Somewhere for scraps, and a place for the hens, kids and dogs during the work.',
];

export default function ShopPacket() {
  const { design, notice, ready } = useDesign();
  const { options } = usePrices();
  const plan = useMemo(() => takeoff(design, options), [design, options]);
  const steps = useMemo(() => buildSteps(layout(design)), [design]);
  const loads = useMemo(() => loadingList(steps, plan.layout), [steps, plan]);
  const { name } = MODELS[design.model];
  useEffect(() => {
    document.title = document.title.replace(/^.*(?= shop packet)/, name);
  }, [name]);
  const packed = plan.items.filter(({ sku }) =>
    /^(Mesh|Roofing|Doors and windows|Finish|Fasteners|Garden)$/.test(PRICE_BOOK[sku].aisle),
  );

  return (
    <div className="plan shop">
      <h1>{name}: shop packet</h1>
      {notice && (
        <p className="notice banner caution" role="status">
          {notice}
        </p>
      )}
      <p className="actions no-print">
        <button type="button" className="button primary" onClick={() => window.print()}>
          Print or save as PDF
        </button>
        <a className="button" href={pageFor('plan', design)}>
          Full plan
        </a>
        <a className="button" href={pageFor('design', design)}>
          Change the design
        </a>
      </p>
      <div className="blanks">
        <Blank label="Job" />
        <Blank label="Build date" />
        <Blank label="Crew" />
      </div>
      <dl>
        {[...describeDesign(plan), ['To cut', cutSummary(plan)] as const].map(([term, detail]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="site">
        <h2 id="site">Site checklist</h2>
        <ul className="ticks">
          {siteChecks(groundNeeded(plan.layout)).map((check) => (
            <li key={check}>
              <Box /> {check}
            </li>
          ))}
        </ul>
        <div className="blanks">
          <Blank label="Slope" />
          <Blank label="To property line" />
          <Blank label="Narrowest gate" />
        </div>
      </section>

      <CutList {...plan} />
      <CuttingDiagrams {...plan} tick />

      <section aria-labelledby="load">
        <h2 id="load">Loading the trailer</h2>
        <p>
          Load from the top of this list down. What you need first goes in last. Stand the walls on
          edge, tie everything down, and keep the heavy things over the axle.
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">In</th>
              <th scope="col">What</th>
              <th scope="col">Size</th>
              <th scope="col" className="number">
                For step
              </th>
            </tr>
          </thead>
          <tbody>
            {loads.map(({ name: what, detail, step }) => (
              <tr key={`${what} ${step}`}>
                <td className="tick">
                  <Box />
                </td>
                <th scope="row">{what}</th>
                <td>{detail}</td>
                <td className="number">{step}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Also pack</h3>
        <ul className="ticks columns">
          {packed.map(({ sku, qty }) => (
            <li key={sku}>
              <Box /> {qty} x {PRICE_BOOK[sku].name}
            </li>
          ))}
          <li>
            <Box /> Tools, ladder, chargers, first aid kit and water
          </li>
        </ul>
      </section>

      <section aria-labelledby="time">
        <h2 id="time">Time log</h2>
        <table className="log">
          <thead>
            <tr>
              <th scope="col">Step</th>
              <th scope="col">Where</th>
              <th scope="col">People</th>
              <th scope="col">Shop hours</th>
              <th scope="col">Site hours</th>
              <th scope="col">What to change next time</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((step, i) => (
              <tr key={step.id}>
                <th scope="row">
                  {i + 1}. {step.title}
                </th>
                <td>{whereFor(step)}</td>
                <td />
                <td />
                <td />
                <td />
              </tr>
            ))}
            <tr className="sum">
              <th scope="row">Total</th>
              <td />
              <td />
              <td />
              <td />
              <td />
            </tr>
          </tbody>
        </table>
      </section>

      <section aria-labelledby="cost">
        <h2 id="cost">Materials cost</h2>
        <p>Write down what you really used and paid, so the next estimate is better.</p>
        <table className="log">
          <thead>
            <tr>
              <th scope="col">Item</th>
              <th scope="col" className="number">
                Planned
              </th>
              <th scope="col" className="number">
                Estimate
              </th>
              <th scope="col">Used</th>
              <th scope="col">Paid</th>
            </tr>
          </thead>
          <tbody>
            {plan.items.map(({ sku, qty, total }) => (
              <tr key={sku}>
                <th scope="row">{PRICE_BOOK[sku].name}</th>
                <td className="number">{qty}</td>
                <td className="number">{dollars(total)}</td>
                <td />
                <td />
              </tr>
            ))}
            <tr className="sum">
              <th scope="row">Total, before contingency and tax</th>
              <td />
              <td className="number">{dollars(plan.subtotal)}</td>
              <td />
              <td />
            </tr>
          </tbody>
        </table>
      </section>

      <section aria-labelledby="tags">
        <h2 id="tags">Labels</h2>
        <p>One for every piece. Cut them out, or copy the letter and number onto the piece.</p>
        <ul className="tags">
          {tagsFor(plan).map(({ label, id, name: piece }) => (
            <li key={id}>
              <b>{label}</b>
              <span>
                {piece}
                <small>{id}</small>
              </span>
            </li>
          ))}
        </ul>
        {ready && (
          <p className="print-only address">
            {new URL(pageFor('shop', design), window.location.href).href}
          </p>
        )}
      </section>
    </div>
  );
}
