import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

async function buildFrom(page: Page, tiles: string[]) {
  const tray = page.getByRole('list', { name: 'Tiles to choose from' });
  for (const name of tiles) {
    await tray.getByRole('button', { name }).first().click();
    await page.getByRole('button', { name: /Put it in Your set/ }).click();
  }
  await page.getByRole('button', { name: 'Check set' }).click();
}

/** A lesson row on the curriculum page (the innermost list item holding the lesson's link). */
const row = (page: Page, title: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: title, exact: true }) })
    .last();

const option = (page: Page, text: string | RegExp) =>
  page.getByRole('group', { name: 'Choose one answer' }).getByRole('button', { name: text });

/** Answers the five Pairs questions; `wrong` makes the two build questions wrong. */
async function takeCheck(page: Page, wrong: boolean) {
  await buildFrom(
    page,
    wrong ? ['Two of Bamboo', 'Three of Bamboo'] : ['North Wind', 'North Wind'],
  );
  await page.getByRole('button', { name: 'Next question' }).click();
  await buildFrom(
    page,
    wrong ? ['Six of Characters', 'Six of Dots'] : ['Six of Dots', 'Six of Dots'],
  );
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, /Red Dragon Red Dragon/).click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, 'Exactly one').click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, 'No').click();
  await page.getByRole('button', { name: 'See my results' }).click();
}

test('progress is saved: fail, retry, pass, unlock, and restore in a new session (V6, US2 scenarios 5-7)', async ({
  page,
  browser,
}) => {
  // A long journey: two knowledge checks, two accessibility scans and a second browser session.
  test.setTimeout(90_000);
  await page.goto('/learn/m3/m3-l1-pairs?unlock=all');
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Continue' }).click();
  await buildFrom(page, ['South Wind', 'South Wind']);
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();

  // A hint mid-question does not reset the tiles already chosen (FR-018).
  const tray = page.getByRole('list', { name: 'Tiles to choose from' });
  await tray.getByRole('button', { name: 'Two of Bamboo' }).click();
  await page.getByRole('button', { name: /Put it in Your set/ }).click();
  // On small screens hints live in a bottom sheet.
  const sheet = page.getByRole('button', { name: 'Hints and tips' });
  if (await sheet.isVisible()) await sheet.click();
  await page.getByRole('button', { name: 'Show a hint' }).filter({ visible: true }).click();
  await expect(page.getByText('Find two identical tiles.').filter({ visible: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Your set, 1 tile' })).toBeVisible();
  await page.getByRole('button', { name: 'Put the tiles back' }).click();

  await takeCheck(page, true);
  await expect(page.getByRole('heading', { name: 'Nearly there' })).toBeVisible();
  await expect(page.getByText('You answered 3 of 5 correctly.')).toBeVisible();
  const review = page.getByRole('heading', { name: 'Questions to review' }).locator('..');
  await expect(review.getByRole('listitem')).toHaveCount(2);
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  await page.getByRole('button', { name: 'Try again' }).click();
  await takeCheck(page, false);
  await expect(page.getByRole('heading', { name: 'Well done!' })).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
  await page.getByRole('button', { name: 'Continue' }).click();

  // Without the unlock flag, the next lesson is now open and the one after it is still locked.
  await page.goto('/learn');
  const pairs = row(page, 'Pairs');
  await expect(pairs).toContainText('Completed');
  await expect(pairs).toContainText('Best score 100%');
  const pungs = row(page, 'Pungs');
  await expect(pungs).toContainText('Not started');
  await expect(page.getByRole('listitem').filter({ hasText: /^🔒LockedChows$/ })).toBeVisible();

  // Stop part-way into Pungs.
  await page.getByRole('link', { name: 'Pungs', exact: true }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Pungs can be made from any suit tile/)).toBeVisible();

  // A brand-new browser context with the same saved storage.
  const state = await page.context().storageState();
  await page.context().close();
  const context = await browser.newContext({ storageState: state });
  const again = await context.newPage();
  await again.goto('/learn');
  const pairs2 = row(again, 'Pairs');
  await expect(pairs2).toContainText('Completed');
  await expect(pairs2).toContainText('Best score 100%');
  await expect(row(again, 'Pungs')).toContainText('In progress');
  await again.goto('/');
  await again.getByRole('link', { name: 'Continue: Pungs' }).click();
  await expect(again.getByText(/Pungs can be made from any suit tile/)).toBeVisible();
  await context.close();
});
