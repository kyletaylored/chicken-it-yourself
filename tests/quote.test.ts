import { afterEach, expect, it, vi } from 'vitest';
import { quoteRequest, readAnswers, sendRequest } from '../src/components/quote/request';
import { fromParams, MODELS, takeoff } from '../src/engine';

const form = new FormData();
for (const [key, value] of [
  ['name', ' Sam Example '],
  ['email', 'sam@example.com'],
  ['zip', '00000'],
  ['ground', 'No'],
  ['cf-turnstile-response', 'token-123'],
] as const)
  form.set(key, value);
const design = MODELS.garden.defaults;
const link = 'https://example.com/design/?v=1&m=garden';
const shop = 'https://example.com/shop/?v=1&m=garden';
const coop = { name: 'Garden cottage', link, shop, plan: takeoff(design), materials: 2412.4 };
const request = quoteRequest('id-1', readAnswers(form), coop);

afterEach(() => vi.unstubAllGlobals());

it('carries the answers, the design and a plain text copy', () => {
  expect(request).toMatchObject({
    version: 1,
    id: 'id-1',
    name: 'Sam Example',
    phone: '',
    website: '',
    _gotcha: '',
    'cf-turnstile-response': 'token-123',
    coop: { link, shop, materials: 2412, details: { Color: 'Slate blue' } },
  });
  expect(request.text).not.toContain('token-123');
  for (const line of [
    `Link: ${link}`,
    `Shop packet: ${shop}`,
    'Name: Sam Example',
    'Ground is level: No',
    'Phone: Not answered',
  ])
    expect(request.text.split('\n')).toContain(line);
  expect(fromParams(new URL(link).searchParams).design.model).toBe('garden');
});

it('counts as sent only when the service says so', async () => {
  const send = vi.fn(async () => new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', send);
  await expect(sendRequest('https://example.com/', request)).resolves.toBeUndefined();
  send.mockResolvedValueOnce(new Response(null, { status: 500 }));
  await expect(sendRequest('https://example.com/', request)).rejects.toThrow('500');
});
