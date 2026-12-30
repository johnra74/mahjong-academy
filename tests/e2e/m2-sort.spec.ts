import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

test('a wrong placement in the Dots sort is refused and explained (V3, US1 scenario 3)', async ({
  page,
}) => {
  await page.goto('/learn/m2/m2-l4-dots?unlock=all');
  await expect(page.getByRole('heading', { level: 1, name: /Dots/ })).toBeVisible();
  // Objectives, three explanation steps and the demonstration come before the exercise.
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Try it/)).toBeVisible();

  const tray = page.getByRole('list', { name: 'Tiles to place' });
  await tray.getByRole('button', { name: 'Two of Bamboo' }).click();
  await page.getByRole('button', { name: /Put it in Dots/ }).click();

  const feedback = page.getByRole('status').filter({ hasText: 'Not quite' });
  await expect(feedback).toContainText(
    'Two of Bamboo doesn’t go with the Dots. It belongs with the Bamboo.',
  );
  // Refused: the tile is still waiting in the tray, and nothing else changed.
  await expect(tray.getByRole('button', { name: 'Two of Bamboo' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Dots, 0 tiles' })).toBeVisible();
  await expect(
    page.getByText('Two of Bamboo can’t go in Dots. It is back in the tray.'),
  ).toBeAttached();

  // No penalty: the learner can carry on and place it correctly.
  await tray.getByRole('button', { name: 'Two of Bamboo' }).click();
  await page.getByRole('button', { name: /Put it in Bamboo/ }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();

  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});
