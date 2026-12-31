import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import Icon from '../Icon';
import {
  BUDGETS,
  MAX_HENS,
  readAnswers,
  recommend,
  SPACES,
  START,
  writeAnswers,
  type Answers,
  type Candidate,
  type Miss,
  type Pick,
} from './recommend';
import './choose.css';

const money = (n: number) => `$${(Math.round(n / 10) * 10).toLocaleString('en-US')}`;
const hensText = (n: number) => (n === 1 ? '1 hen' : `${n} hens`);
const area = ([a, b]: readonly [number, number]) => `${a} by ${b} ft`;

interface QuestionProps<T> {
  id: string;
  title: string;
  value: T;
  choices: readonly (readonly [T, string])[];
  help?: string;
  onChange(value: T): void;
}

function Question<T extends string>(props: QuestionProps<T>) {
  const { id, title, value, choices, help, onChange } = props;
  return (
    <fieldset aria-describedby={help && `${id}-help`}>
      <legend>{title}</legend>
      <div className="choices" style={{ ['--columns' as string]: choices.length }}>
        {choices.map(([v, name]) => (
          <label key={v} className="choice">
            <input type="radio" name={id} checked={v === value} onChange={() => onChange(v)} />
            <span>{name}</span>
          </label>
        ))}
      </div>
      {help && (
        <p id={`${id}-help`} className="help">
          {help}
        </p>
      )}
    </fieldset>
  );
}

/** Why a coop fits, one line for each answer that it does fit. */
function reasons({ coop, misses }: Pick, { hens, day }: Answers): string[] {
  const has = (m: Miss) => !misses.includes(m);
  return [
    ...(has('hens') && has('tight') ? [`Room to spare for ${hensText(hens)}`] : []),
    ...(has('run') && coop.run ? ['A run to keep them safe outside'] : []),
    ...(day === 'yard' && !coop.run ? [`They'll need about ${hens * 10} sq ft of yard`] : []),
    ...(has('walkIn') ? [coop.walkIn ? 'You can walk in' : 'You tend it from outside'] : []),
    ...(has('space') ? [`Takes up ${area(coop.space)}`] : []),
  ];
}

function missText(miss: Miss, { coop }: Pick, { hens }: Answers): string {
  switch (miss) {
    case 'hens':
      return `Holds ${coop.max} at most. For ${hensText(hens)}, plan on more than one coop.`;
    case 'run':
      return "Doesn't come with a run.";
    case 'space':
      return `Needs ${area(coop.space)}, more than you have.`;
    case 'walkIn':
      return "You can't walk in.";
    case 'budget':
      return 'Costs more than your budget.';
    case 'tight':
      return `${hensText(hens)} will fit, but ${coop.roomy} is more comfortable.`;
  }
}

function Result({ pick, answers, first }: { pick: Pick; answers: Answers; first?: boolean }) {
  const { coop, misses } = pick;
  const link = `${import.meta.env.BASE_URL}design/?${coop.params}&hens=${answers.hens}`;
  return (
    <article className={first ? 'pick first' : 'pick'}>
      <img src={coop.image} width="960" height="720" alt="" />
      <div>
        <h3>{coop.title}</h3>
        <p className="cost">About {money(coop.cost)} in materials</p>
        <ul className="reasons">
          {reasons(pick, answers).map((why) => (
            <li key={why}>
              <Icon name="check" />
              {why}
            </li>
          ))}
        </ul>
        {misses.map((miss) => (
          <p key={miss} className={`banner ${miss === 'tight' ? '' : 'caution'}`}>
            <span>
              <strong>{miss === 'tight' ? 'Note' : 'Watch out'}:</strong>{' '}
              {missText(miss, pick, answers)}
            </span>
          </p>
        ))}
        <a className={first ? 'button primary large' : 'button'} href={link}>
          {first ? 'Make it yours' : 'Try this one'}
          <span className="hidden-text">: {coop.title}</span>
        </a>
      </div>
    </article>
  );
}

const Column = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="answer" aria-label={title}>
    <h2>{title}</h2>
    {children}
  </section>
);

export default function Chooser({ coops }: { coops: Candidate[] }) {
  const [answers, setAnswers] = useState(START);
  const [typed, setTyped] = useState<string>();
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    setAnswers(readAnswers(new URLSearchParams(window.location.search)));
    setReady(true);
  }, []);
  // Coming back from the designer finds the same answers.
  useEffect(() => {
    if (ready) window.history.replaceState(null, '', `?${writeAnswers(answers)}`);
  }, [answers, ready]);

  const set = (change: Partial<Answers>) => setAnswers({ ...answers, ...change });
  const { hens } = answers;
  const setHens = (n: number) => {
    setTyped(undefined);
    set({ hens: Math.min(Math.max(n, 1), MAX_HENS) });
  };
  const { best, other } = recommend(coops, answers);
  const fits = best.misses.every((m) => m === 'tight');

  return (
    <div className="chooser">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="hens">
          <label htmlFor="hens">How many hens?</label>
          <div>
            <button
              type="button"
              aria-label="One fewer"
              disabled={hens <= 1}
              onClick={() => setHens(hens - 1)}
            >
              <Icon name="minus" />
            </button>
            <input
              id="hens"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_HENS}
              value={typed ?? hens}
              onChange={(e) => {
                const n = Math.trunc(Number(e.target.value));
                if (n > 0) setHens(n);
                else setTyped(e.target.value);
              }}
              onBlur={() => setTyped(undefined)}
            />
            <button
              type="button"
              aria-label="One more"
              disabled={hens >= MAX_HENS}
              onClick={() => setHens(hens + 1)}
            >
              <Icon name="plus" />
            </button>
          </div>
        </div>
        <Question
          id="day"
          title="Where will they spend the day?"
          value={answers.day}
          choices={[
            ['run', 'In a run'],
            ['yard', 'Loose in the yard'],
          ]}
          help="A run is a fenced pen that keeps hawks and foxes out."
          onChange={(day) => set({ day })}
        />
        <Question
          id="space"
          title="How much room do you have?"
          value={answers.space}
          choices={[
            ['small', area(SPACES.small)],
            ['medium', area(SPACES.medium)],
            ['plenty', 'Plenty'],
          ]}
          help="For the coop and its run."
          onChange={(space) => set({ space })}
        />
        <Question
          id="walkin"
          title="Do you want to walk inside?"
          value={answers.walkIn}
          choices={[
            ['yes', 'Yes'],
            ['any', "Doesn't matter"],
          ]}
          onChange={(walkIn) => set({ walkIn })}
        />
        <Question
          id="budget"
          title="What's your budget for materials?"
          value={answers.budget}
          choices={[
            ['2000', `Under ${money(BUDGETS['2000'])}`],
            ['3000', `Under ${money(BUDGETS['3000'])}`],
            ['any', 'Not sure'],
          ]}
          onChange={(budget) => set({ budget })}
        />
      </form>
      <div className="answers">
        <p className="hidden-text" role="status">
          {ready && `${fits ? 'Our pick' : 'Closest match'}: ${best.coop.title}`}
        </p>
        <Column title={fits ? 'Our pick' : 'Closest match'}>
          <Result first pick={best} answers={answers} />
        </Column>
        {other && (
          <Column title="Also worth a look">
            <Result pick={other} answers={answers} />
          </Column>
        )}
      </div>
    </div>
  );
}
