import { expect, type Page } from '@playwright/test';

export const canvas = (page: Page) => page.locator('.stage canvas');

export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** The tools on top of the picture would change it even if the coop stayed the same. */
const picture = (page: Page) =>
  canvas(page).screenshot({ style: '.stage-tools, .picked { visibility: hidden !important }' });

type Tab = 'Coop' | 'Run' | 'Roof' | 'Windows' | 'Inside' | 'Color' | 'Budget';
export const open = (page: Page, tab: Tab) => page.getByRole('tab', { name: tab }).click();

/** Opens a tab and finds a choice in it. */
export async function choice(page: Page, tab: Tab, name: string | RegExp) {
  await open(page, tab);
  return page.getByRole('radio', { name });
}
export const choose = async (page: Page, tab: Tab, name: string | RegExp) =>
  (await choice(page, tab, name)).check();

/** Opens the designer and waits until the coop has been drawn. */
export async function openDesign(page: Page, query = '') {
  const errors = watchErrors(page);
  await page.goto(`design/${query}`);
  await expect(canvas(page)).toBeVisible();
  await expect.poll(async () => (await canvas(page).screenshot()).length).toBeGreaterThan(15_000);
  return errors;
}

/** Opens the plan and waits until its buttons and fields work. */
export async function openPlan(page: Page, query = '') {
  await page.goto(`plan/${query}`);
  await expect(page.getByText(/This design: http/)).toBeAttached();
}

/** Runs an action and checks that the 3D picture changes because of it. */
export async function changesPicture(page: Page, action: () => Promise<unknown>) {
  const before = await picture(page);
  await action();
  await expect.poll(async () => before.equals(await picture(page))).toBe(false);
}

export async function noOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(extra).toBeLessThanOrEqual(0);
}
