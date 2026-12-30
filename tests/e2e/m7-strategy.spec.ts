import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

async function open(page: Page, path: string, continues: number) {
  await page.goto(`/learn/${path}?unlock=all`);
  for (let i = 0; i < continues; i++) await page.getByRole('button', { name: 'Continue' }).click();
}

const rackTile = (page: Page, name: string) =>
  page
    .getByRole('list', { name: /Your hand: select the tile to discard/ })
    .getByRole('button', { name: new RegExp(`^${name}, tile`) })
    .first();

test('a weak discard is explained with both tiles, and the learner tries again (US6 scenario 1, V11)', async ({
  page,
}) => {
  // Objectives, four explanation steps and the demonstration come before the exercise.
  await open(page, 'm7/m7-l2-what-to-keep', 6);
  await rackTile(page, 'Five of Dots').click();
  await page.getByRole('button', { name: 'Discard the Five of Dots' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
    'an isolated Nine of Bamboo can only join a Chow as 7-8-9, while your Five of Dots',
  );
  await expectNoA11yViolations(page);
  await rackTile(page, 'Nine of Bamboo').click();
  await page.getByRole('button', { name: 'Discard the Nine of Bamboo' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('passing beats a Chow that would not help (US6 scenario 2: one decision per screen)', async ({
  page,
}) => {
  await open(page, 'm7/m7-l3-dont-expose-too-early', 6);
  await page.getByRole('button', { name: 'Chow' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
    'Claiming it for a Chow is allowed, but it is not the best move here.',
  );
  await page.getByRole('button', { name: 'Pass' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toContainText(
    'would not bring your hand closer to winning',
  );
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});
