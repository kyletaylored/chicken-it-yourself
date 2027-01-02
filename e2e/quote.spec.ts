import { expect, test, type Page } from '@playwright/test';
import { site } from '../src/site.config';
import { noOverflow } from './helpers';

const ENDPOINT = 'https://quotes.example/';
const QUERY = '?v=1&m=garden&r=shingle&c=sage';
const send = (page: Page) => page.getByRole('button', { name: 'Request a quote' });

/** Opens the form as it will be once the owner sets quoteEndpoint. */
async function openForm(page: Page) {
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body: `(() => {
        let seq = 0;
        const widgets = new Map();
        window.turnstile = {
          render(el) {
            const id = String(++seq);
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = 'cf-turnstile-response';
            input.value = 'turnstile-token-' + seq;
            el.appendChild(input);
            widgets.set(id, input);
            return id;
          },
          reset(id) {
            const input = widgets.get(id);
            if (input) input.value = 'turnstile-token-' + (++seq);
          },
          remove(id) {
            widgets.get(id)?.remove();
            widgets.delete(id);
          },
        };
      })();`,
    }),
  );
  await page.route('**/build-for-me/**', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const open = body.replace(/(endpoint&quot;:\[0,&quot;)[^&]*/, `$1${ENDPOINT}`);
    expect(open).toContain(ENDPOINT);
    await route.fulfill({ response, body: open });
  });
  await page.goto(`build-for-me/${QUERY}`);
  await expect(send(page)).toBeEnabled();
}

async function fill(page: Page) {
  await page.getByLabel('Name').fill('Sam Example');
  await page.getByLabel('Email').fill('sam@example.com');
  await page.getByLabel('ZIP code').fill('00000');
  await page
    .getByRole('group', { name: /ground level/ })
    .getByRole('radio', { name: 'No', exact: true })
    .check();
}

test('sends the request with a design link that works', async ({ page }) => {
  let body: { coop: { link: string }; [key: string]: unknown } | undefined;
  await page.route(ENDPOINT, (route) => {
    body = route.request().postDataJSON();
    return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } });
  });
  await openForm(page);
  await noOverflow(page);
  await expect(page.getByRole('heading', { name: 'Garden cottage' })).toBeVisible();
  await fill(page);
  await send(page).click();
  await expect(page.getByRole('heading', { name: 'Request sent' })).toBeFocused();
  expect(body).toMatchObject({
    name: 'Sam Example',
    zip: '00000',
    ground: 'No',
    website: '',
    _gotcha: '',
    'cf-turnstile-response': 'turnstile-token-1',
  });
  await page.goto(body!.coop.link);
  await expect(page).toHaveURL(/m=garden.*c=sage/);
  await expect(page.getByRole('radio', { name: /Garden cottage/ })).toBeChecked();
});

test('asks for what is missing before sending', async ({ page }) => {
  let calls = 0;
  await page.route(ENDPOINT, (route) => (calls++, route.abort()));
  await openForm(page);
  await fill(page);
  await page.getByLabel('ZIP code').fill('123');
  await send(page).click();
  await expect(page.getByLabel('ZIP code')).toBeFocused();
  expect(calls).toBe(0);
});

test('keeps the answers when sending fails, and can try again', async ({ page }) => {
  const ids: string[] = [];
  const tokens: string[] = [];
  await page.route(ENDPOINT, (route) => {
    const payload = route.request().postDataJSON();
    ids.push(payload.id);
    tokens.push(payload['cf-turnstile-response']);
    const status = ids.length === 1 ? 500 : 200;
    return route.fulfill({ status, headers: { 'access-control-allow-origin': '*' } });
  });
  await openForm(page);
  await fill(page);
  await send(page).click();
  await expect(page.getByRole('alert')).toContainText("didn't send");
  await expect(page.getByLabel('Name')).toHaveValue('Sam Example');
  await expect(page.getByRole('button', { name: 'Copy request' })).toBeVisible();
  await noOverflow(page);
  await send(page).click();
  await expect(page.getByRole('heading', { name: 'Request sent' })).toBeVisible();
  expect(ids[0]).toBe(ids[1]);
  expect(tokens).toEqual(['turnstile-token-1', 'turnstile-token-2']);
});

test('says so while quotes are closed', async ({ page }) => {
  test.skip(site.quoteEndpoint !== '', 'Quotes are open.');
  await page.goto(`build-for-me/${QUERY}`);
  await expect(page.getByText('Quotes open soon.')).toBeVisible();
  await expect(send(page)).toBeDisabled();
});
