import type { Takeoff } from '../../engine';
import { describeDesign } from '../text';

/** What someone fills in. The names are also the names of the form's fields. */
export interface Answers {
  name: string;
  email: string;
  phone: string;
  zip: string;
  timing: string;
  ground: string;
  access: string;
  notes: string;
  /** Traps for spam: people never see these fields, so they should arrive empty. */
  website: string;
  _gotcha: string;
  /** Single-use verification token added by Cloudflare Turnstile. */
  'cf-turnstile-response': string;
}

const LABELS: [keyof Answers, string][] = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['zip', 'ZIP code'],
  ['timing', 'When'],
  ['ground', 'Ground is level'],
  ['access', 'Truck and trailer can get close'],
  ['notes', 'Notes'],
];

export function readAnswers(form: FormData): Answers {
  const read = (key: keyof Answers) => String(form.get(key) ?? '').trim();
  return {
    name: read('name'),
    email: read('email'),
    phone: read('phone'),
    zip: read('zip'),
    timing: read('timing'),
    ground: read('ground'),
    access: read('access'),
    notes: read('notes'),
    website: read('website'),
    _gotcha: read('_gotcha'),
    'cf-turnstile-response': read('cf-turnstile-response'),
  };
}

export interface CoopAsked {
  name: string;
  /** Full address that opens the design. */
  link: string;
  /** Opens the same design as a shop packet. */
  shop: string;
  plan: Takeoff;
  /** Rough cost of materials in dollars. */
  materials: number;
}

/** The body sent to the owner's form service. docs/QUOTE-SERVICE.md describes it. */
export function quoteRequest(id: string, answers: Answers, coop: CoopAsked) {
  const details = Object.fromEntries(describeDesign(coop.plan));
  const materials = Math.round(coop.materials);
  const lines = [
    `Coop: ${coop.name}`,
    `Link: ${coop.link}`,
    `Shop packet: ${coop.shop}`,
    ...Object.entries(details).map(([term, detail]) => `${term}: ${detail}`),
    `Materials: about $${materials}`,
    '',
    ...LABELS.map(([key, label]) => `${label}: ${answers[key] || 'Not answered'}`),
  ];
  return {
    version: 1,
    id,
    ...answers,
    coop: { name: coop.name, link: coop.link, shop: coop.shop, materials, details },
    text: lines.join('\n'),
  };
}
export type QuoteRequest = ReturnType<typeof quoteRequest>;

/** Resolves only when the service says it has the request. */
export async function sendRequest(endpoint: string, request: QuoteRequest): Promise<void> {
  const answer = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(15_000),
  });
  if (!answer.ok) throw new Error(`The form service answered ${answer.status}`);
}
