import { expect, test } from '@playwright/test';
import { expectNoA11yViolations } from './fixtures/axe';

// V14 and contracts/persistence.md S-2/S-3: the app keeps working when storage is unavailable or
// holds data it cannot read, and tells the learner what that means for their progress.

const notSavedNotice = /not letting this site save data, so your progress will be lost/;

test('when localStorage throws, the app works and says progress will not be saved (V14)', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Storage is disabled', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.getByRole('status').filter({ hasText: notSavedNotice })).toBeVisible();
  await expectNoA11yViolations(page);

  // Lessons still work: open M1 L1 and move through it.
  await page.getByRole('link', { name: 'Start learning' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /What is Mahjong/ })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Step 2 of/)).toBeVisible();

  // So does the practice table.
  await page.goto('/practice?seed=33&pace=instant');
  await expect(page.getByRole('list', { name: 'Your hand' }).getByRole('button')).toHaveCount(14);

  // The notice can be dismissed.
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByText(notSavedNotice)).toBeHidden();
});

test('corrupt saved progress is set aside, and the app loads with a notice (V14, S-3)', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem('mahjong-academy:progress', '{"schemaVersion":1,'),
  );
  await page.reload();

  await expect(
    page.getByRole('status').filter({ hasText: /could not be read, so it has been reset/ }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();

  const keys = await page.evaluate(() => Object.keys(localStorage));
  const corrupt = keys.filter((k) => k.startsWith('mahjong-academy:corrupt:'));
  expect(corrupt.length).toBeGreaterThan(0);
  const kept = await page.evaluate((k) => localStorage.getItem(k), corrupt[0] ?? '');
  expect(kept).toBe('{"schemaVersion":1,');
});
