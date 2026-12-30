import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

async function open(page: Page, path: string, continues: number) {
  await page.goto(`/learn/${path}?unlock=all`);
  for (let i = 0; i < continues; i++) await page.getByRole('button', { name: 'Continue' }).click();
}

test('the setup demonstration steps forward and back and replays (V7, US3 scenario 1)', async ({
  page,
}) => {
  // Objectives and three explanation steps come before the demonstration.
  await open(page, 'm4/m4-l3-breaking-and-dealing', 4);
  const demo = page.getByRole('region', { name: 'Demonstration' });
  await expect(demo.getByText('Step 1 of 3')).toBeVisible();
  await demo.getByRole('button', { name: 'Next' }).click();
  await expect(demo.getByText(/East throws the dice/)).toBeVisible();
  await demo.getByRole('button', { name: 'Next' }).click();
  await expect(demo.getByText('Step 3 of 3')).toBeVisible();
  await expect(demo.getByText(/East takes a 14th/)).toBeVisible();
  await demo.getByRole('button', { name: 'Back' }).click();
  await expect(demo.getByText('Step 2 of 3')).toBeVisible();
  await demo.getByRole('button', { name: 'Next' }).click();
  await demo.getByRole('button', { name: 'Replay' }).click();
  await expect(demo.getByText('Step 1 of 3')).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});

test('the setup simulation deals 14 to the dealer and 13 to the others (V7, US3 scenario 4)', async ({
  page,
}) => {
  await open(page, 'm4/m4-l5-dealers-first-turn', 4);
  const next = page.getByRole('group', { name: 'What happens next?' });

  // A step out of order is explained, not accepted.
  await next.getByRole('button', { name: 'Deal the tiles' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
    'Not yet: first shuffle the tiles face down.',
  );

  await next.getByRole('button', { name: 'Shuffle the tiles' }).click();
  await next.getByRole('button', { name: 'Build the wall' }).click();
  await next.getByRole('button', { name: 'Choose the dealer' }).click();
  const dice = page.getByRole('group', { name: 'Who is the dealer?' }).getByRole('button');
  const labels = await dice.allTextContents();
  const totals = labels.map((l) => Number(/= (\d+)/.exec(l)?.[1]));
  await dice.nth(totals.indexOf(Math.max(...totals))).click();
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toContainText(
    'is the dealer',
  );
  for (const step of [
    'Take your seats',
    'Break the wall',
    'Deal the tiles',
    'Replace Flowers and Seasons',
  ]) {
    await next.getByRole('button', { name: step }).click();
  }
  await expect(page.getByRole('status')).toContainText(
    'Flowers and Seasons are set aside face up and replaced',
  );
  await expect(page.getByRole('list', { name: 'Bonus tiles' }).first()).toBeVisible();
  await next.getByRole('button', { name: 'Dealer’s first discard' }).click();

  await expect(page.getByText('Step 8 of 8: all done')).toBeVisible();
  const table = page.getByRole('figure', { name: 'Mahjong table' });
  await expect(table.getByRole('list', { name: 'Your hand' }).getByRole('listitem')).toHaveCount(
    14,
  );
  await expect(table.getByText('13 tiles')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});

test('a Chow from the opposite seat is refused with the rule (V7, US3 scenario 2)', async ({
  page,
}) => {
  await open(page, 'm5/m5-l3-claiming-a-chow', 5);
  await page
    .getByRole('group', { name: 'What do you do?' })
    .getByRole('button', { name: 'Chow' })
    .click();
  const refused = page.getByRole('status').filter({ hasText: 'Not quite' });
  await expect(refused).toContainText('You cannot claim the Five of Bamboo for a Chow.');
  await expect(refused).toContainText('only be claimed from the player just before you');
  await expect(refused.getByRole('link', { name: /Read the rule/ })).toHaveAttribute(
    'href',
    '/rules/chinese-classical#CC-CLAIM-CHOW-FROM-LEFT',
  );
  await expectNoA11yViolations(page);
  await page
    .getByRole('group', { name: 'What do you do?' })
    .getByRole('button', { name: 'Pass' })
    .click();
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
  await expectNoHorizontalScroll(page);
});

test('a Pung claim beats a Chow claim (V7, US3 scenario 3)', async ({ page }) => {
  await open(page, 'm5/m5-l6-priority-and-the-end-of-the-wall', 5);
  const who = page.getByRole('group', { name: 'Who gets the tile?' });
  await who.getByRole('button', { name: 'South gets it' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
    'North gets the Five of Dots for a Pung. A Pung or Kong beats a Chow.',
  );
  await who.getByRole('button', { name: 'North gets it' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});
