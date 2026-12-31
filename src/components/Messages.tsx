import type { MessageCode, Takeoff } from '../engine';
import { messageText } from './text';

const LEVEL = { error: 'Problem', warning: 'Watch out', note: 'Note' } as const;
const LOOK = { error: 'banner alert', warning: 'banner caution', note: 'banner' } as const;

/** `only` picks the messages that belong where they are shown. */
export default function Messages({ plan, only }: { plan: Takeoff; only?: MessageCode[] }) {
  const messages = plan.messages.filter(({ code }) => !only || only.includes(code));
  return (
    <ul className="messages">
      {messages.map(({ level, code }) => (
        <li key={code} className={LOOK[level]}>
          <span>
            <strong>{LEVEL[level]}:</strong> {messageText(code, plan)}
          </span>
        </li>
      ))}
    </ul>
  );
}
