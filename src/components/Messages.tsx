import type { Takeoff } from '../engine';
import { messageText } from './text';

const LEVEL = { error: 'Problem', warning: 'Watch out', note: 'Note' } as const;

export default function Messages({ plan }: { plan: Takeoff }) {
  return (
    <ul className="messages">
      {plan.messages.map(({ level, code }) => (
        <li key={code}>
          <strong>{LEVEL[level]}:</strong> {messageText(code, plan)}
        </li>
      ))}
    </ul>
  );
}
