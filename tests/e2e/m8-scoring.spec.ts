import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

async function open(page: Page, path: string, continues: number) {
  await page.goto(`/learn/${path}?unlock=all`);
  for (let i = 0; i < continues; i++) await page.getByRole('button', { name: 'Continue' }).click();
}

test('the scoring demonstration reveals a score line by line (US5 scenario 1)', async ({
  page,
}) => {
  // Objectives and five explanation steps come before the demonstration.
  await open(page, 'm8/m8-l1-how-scoring-works', 6);
  const demo = page.getByRole('region', { name: 'Demonstration' });
  await expect(demo.getByText('Score: 48')).toHaveCount(0);
  const next = demo.getByRole('button', { name: 'Next line' });
  while (await next.isEnabled()) await next.click();
  await expect(demo.getByText('Score: 48')).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});

test('a learner scores a hand with bonus tiles, gets told the first wrong number, then succeeds (US5 scenario 2)', async ({
  page,
}) => {
  await open(page, 'm8/m8-l3-pairs-and-bonus-tiles', 5);
  await page.getByLabel('Base points').fill('32');
  await page.getByLabel('Number of doubles').fill('0');
  await page.getByLabel('Final score').fill('32');
  await page.getByRole('button', { name: 'Check my answer' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
    'the number of doubles is 1, not 0',
  );
  await page.getByLabel('Number of doubles').fill('1');
  await page.getByLabel('Final score').fill('64');
  await page.getByRole('button', { name: 'Check my answer' }).click();
  await expect(page.getByRole('region', { name: 'The full working' })).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});

test('the Rules Reference has a contents list and prints without the navigation', async ({
  page,
}) => {
  await page.goto('/rules/chinese-classical');
  await page
    .getByRole('navigation', { name: 'Contents' })
    .getByRole('link', { name: 'Settlement', exact: true })
    .click();
  await expect(page).toHaveURL(/#section-settlement$/);
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Contents' })).toBeHidden();
  await expect(page.locator('#CC-SETTLE-WINNER')).toBeVisible();
});
