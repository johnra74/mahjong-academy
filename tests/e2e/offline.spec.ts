import { expect, test } from '@playwright/test';

// V15 (constitution VII): once the app has loaded, it keeps working with no network at all.
// Service workers under test automation are reliable only in Chromium, so the other engines are
// covered by the manual check in the validation report.
test.skip(({ browserName }) => browserName !== 'chromium', 'Service worker test: Chromium only');

test('after the first load, lessons and the practice table work offline (V15)', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Wait until the service worker has precached everything and controls the page.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null))
    .toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();

  // A lesson (a lazily loaded route) opens from the cache.
  await page.goto('/learn/m1/m1-l1-what-is-mahjong');
  await expect(page.getByRole('heading', { level: 1, name: /What is Mahjong/ })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Step 2 of/)).toBeVisible();

  // The practice table, also loaded on demand, deals a hand.
  await page.goto('/practice?seed=33&pace=instant');
  await expect(page.getByRole('list', { name: 'Your hand' }).getByRole('button')).toHaveCount(14);

  // Feature 002 (HU-7, T076): a Hong Kong lesson and a Hong Kong practice hand, offline too.
  await page.goto('/learn/hk/hk-l1-same-game-new-scoring?unlock=all');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Same game, new scoring' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Step 2 of/)).toBeVisible();
  await page.goto('/practice?seed=60&pace=instant');
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Practice table · Hong Kong rules' }),
  ).toBeVisible();
  await expect(page.getByRole('list', { name: 'Your hand' }).getByRole('button')).toHaveCount(14);
  await page.goto('/rules/hong-kong');
  await expect(page.getByRole('heading', { level: 1, name: /Hong Kong/ })).toBeVisible();

  // The font is served from the cache too.
  const fontOk = await page.evaluate(async () => {
    const r = await fetch('/fonts/noto-serif-tc-subset.woff2');
    return r.ok;
  });
  expect(fontOk).toBe(true);
});
