import { useEffect, useState } from 'react';
import { formatInches, formatSize, partGroups, type Takeoff } from '../../engine';
import CoopDrawing from '../CoopDrawing';
import RafterDrawing from './RafterDrawing';
import { rafterKinds, type Step } from './steps';

interface Props {
  steps: readonly Step[];
  plan: Takeoff;
}

export default function BuildSteps({ steps, plan }: Props) {
  const pictures = useStepPictures(steps, plan);
  const labels = new Map(
    [...plan.cuts, ...plan.pieces].flatMap(({ label, partIds }) =>
      partIds.map((id) => [id, label] as const),
    ),
  );
  return (
    <>
      <p>
        New pieces are in color. A letter and number is the label from your cut list. You need a
        second person wherever it says a helper.
      </p>
      <ol className="steps">
        {steps.map((step, i) => (
          <li key={step.id} aria-labelledby={`step-${step.id}`}>
            <h3 id={`step-${step.id}`}>
              <span className="count">{i + 1}</span> {step.title}
            </h3>
            <Picture step={step} plan={plan} picture={pictures[step.id]} />
            <div>
              <p className="needs">
                <strong>You need:</strong> {step.needs.join(', ')}
              </p>
              <ol className="how">
                {step.how.map((line) => (
                  <li key={line}>{whole(line)}</li>
                ))}
              </ol>
              <p className="banner">
                <span>
                  <strong>Check:</strong> {whole(step.check)}
                </span>
              </p>
            </div>
            <Pieces step={step} labels={labels} />
          </li>
        ))}
      </ol>
    </>
  );
}

/** Keeps sizes such as 23-1/4 on one line. */
const whole = (line: string) =>
  line.split(/(\d+-\d+\/\d+)/).map((bit, i) =>
    i % 2 ? (
      <span key={i} className="size">
        {bit}
      </span>
    ) : (
      bit
    ),
  );

function Pieces({ step, labels }: { step: Step; labels: ReadonlyMap<string, string> }) {
  const groups = partGroups(step.adds);
  if (!groups.length) return null;
  return (
    <ul className="pieces" aria-label={`Pieces for ${step.title}`}>
      {groups.map(({ key, name, qty, length, size, partIds }) => {
        const label = labels.get(partIds[0]!);
        const measure = length ? formatInches(length) : size && formatSize(size);
        return (
          <li key={key}>
            {label && <b>{label}</b>} {name}
            <span>
              {qty}
              {measure && ` at ${measure}`}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Picture({
  step,
  plan,
  picture,
}: {
  step: Step;
  plan: Takeoff;
  picture: string | undefined;
}) {
  const { title, adds, places, around, from } = step;
  const parts = [...around, ...places, ...adds];
  if (!parts.length)
    return (
      <div>
        {rafterKinds(plan.layout.parts).map((kind) => (
          <RafterDrawing key={kind[0]!.id} parts={kind} />
        ))}
      </div>
    );
  const label = `Picture of this step: ${title}`;
  return (
    <figure className="step-picture">
      {picture ? (
        <img src={picture} alt={label} width={960} height={720} />
      ) : (
        <CoopDrawing
          layout={{ ...plan.layout, parts }}
          view={from[1] > 0 ? 'back' : Math.abs(from[0]) >= Math.abs(from[1]) ? 'right' : 'front'}
          label={label}
          pale={new Set(adds.length || places.length ? around.map(({ id }) => id) : [])}
        />
      )}
    </figure>
  );
}

/** 3D pictures by step, drawn in the browser. Flat drawings stand in until then, or without 3D. */
function useStepPictures(steps: readonly Step[], plan: Takeoff): Readonly<Record<string, string>> {
  const [pictures, setPictures] = useState<Record<string, string>>({});
  const { color, model } = plan.layout.design;
  useEffect(() => {
    let current = true;
    setPictures({});
    // Without WebGL the flat drawings stay.
    if (!document.createElement('canvas').getContext('webgl2')) return;
    void import('./pictures')
      .then(({ drawSteps }) =>
        drawSteps(steps, { color, model }, (id, url) => {
          if (current) setPictures((before) => ({ ...before, [id]: url }));
          return current;
        }),
      )
      .catch(() => undefined);
    return () => {
      current = false;
    };
  }, [steps, color, model]);
  return pictures;
}
