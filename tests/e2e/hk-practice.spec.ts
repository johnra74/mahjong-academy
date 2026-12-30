import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

// T033 (HU-1 – HU-3, US1). Seed 60 under Hong Kong rules: by the learner's 15th decision their
// hand is complete but worth under 3 faan, and playing on by the Hint ends in a self-drawn win.
const START = '/practice?seed=60&pace=instant';

const rack = (page: Page) => page.getByRole('list', { name: 'Your hand' }).getByRole('button');
const coach = (page: Page) => page.getByRole('region', { name: /Coach/ });
const claimPrompt = (page: Page) => page.getByRole('region', { name: /You can claim it/ });
const yourTurn = (page: Page) => page.getByText('— your turn: select a tile to discard');
const over = (page: Page) => page.getByRole('heading', { name: 'Hand over' });
const heading = (page: Page, rules: string) =>
  page.getByRole('heading', { level: 1, name: `Practice table · ${rules} rules` });

async function chooseHongKong(page: Page) {
  await page.goto(START);
  await expect(heading(page, 'Chinese Classical')).toBeVisible();
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await expect(heading(page, 'Hong Kong')).toBeVisible();
  await expect(rack(page)).toHaveCount(14);
}

/** Waits until the learner has a decision (or the hand is over) and the computers are idle. */
async function settle(page: Page) {
  await expect(over(page).or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
  // Computer moves run on zero-length timers at instant pace: let any pending one finish.
  await page.waitForTimeout(150);
  await expect(over(page).or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
}

/** One decision, as the seed search made it: win when possible, pass claims, discard by Hint. */
async function decide(page: Page) {
  await settle(page);
  if (await claimPrompt(page).isVisible()) {
    const win = claimPrompt(page).getByRole('button', { name: 'Win (Mahjong!)' });
    if (await win.isVisible()) await win.click();
    else await claimPrompt(page).getByRole('button', { name: 'Pass' }).click();
  } else {
    const declare = page.getByRole('button', { name: 'Declare win' });
    if (await declare.isEnabled()) await declare.click();
    else {
      await page.getByRole('button', { name: /Hint/ }).click();
      await page.getByRole('button', { name: /^Discard / }).click();
    }
  }
  await settle(page);
}

test('choose Hong Kong, meet the minimum and win with faan payments (HU-1 – HU-3)', async ({
  page,
}) => {
  await chooseHongKong(page);
  await expectNoA11yViolations(page);
  await expect(coach(page).getByText(/^Faan check: /)).toBeVisible();

  // Play to the below-minimum moment: complete, but not a win.
  const short = coach(page).getByText(
    /^Your hand is complete, but only \d faan; you need 3\. Keep playing/,
  );
  await settle(page);
  for (let i = 0; i < 14 && !(await short.isVisible()); i++) await decide(page);
  await expect(short).toBeVisible();
  await expect(page.getByRole('button', { name: 'Declare win' })).toBeDisabled();
  await page.getByRole('button', { name: 'Why can’t I…?' }).click();
  await expect(
    coach(page)
      .getByText(/complete, but only \d faan; you need 3/)
      .first(),
  ).toBeVisible();
  await expect(
    coach(page).getByText('This follows rule HK-WIN-MINIMUM-FAAN.', { exact: false }).first(),
  ).toBeAttached();
  await expectNoA11yViolations(page);

  // Play continues to a win, scored in faan.
  for (let i = 0; i < 40 && !(await over(page).isVisible()); i++) await decide(page);
  await expect(over(page)).toBeVisible();
  await expect(page.getByText(/^You won! by drawing the winning tile/)).toBeVisible();
  const score = page.getByRole('region', { name: 'The winner’s score' });
  await expect(score).toContainText(/Total: \d+ faan/);
  await expect(score).toContainText('Minimum 3 met');
  await expect(score.getByRole('link', { name: /^Why\? HK-/ }).first()).toBeVisible();
  const settlement = page.getByRole('region', { name: 'Settlement' });
  await expect(settlement.getByText(/self-drawn win: everyone pays double/)).toHaveCount(3);
  await expect(heading(page, 'Hong Kong')).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  // A "Why?" link lands on its Hong Kong section (T046).
  await score
    .getByRole('link', { name: /^Why\? HK-/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/rules\/hong-kong#HK-/);
  const id = decodeURIComponent(new URL(page.url()).hash.slice(1));
  await expect(page.locator(`[id="${id}"]`)).toBeVisible();
});

test('each rule set keeps its own hand: reload, switch away and back (HU-2, US1 scenarios 4–5)', async ({
  page,
}) => {
  await chooseHongKong(page);
  // Play until it is the learner's turn again, a settled moment to save and resume.
  await decide(page);
  for (let i = 0; i < 5 && !(await yourTurn(page).isVisible()); i++) await decide(page);
  await expect(yourTurn(page)).toBeVisible();
  const held = await rack(page).allTextContents();

  // A reload resumes the Hong Kong hand.
  await page.reload();
  await expect(heading(page, 'Hong Kong')).toBeVisible();
  await page.getByRole('button', { name: 'Resume your hand' }).click();
  await expect(yourTurn(page)).toBeVisible();
  expect(await rack(page).allTextContents()).toEqual(held);

  // While the learner is playing, the choice is locked (as in Play).
  const choice = page.getByRole('group', { name: 'Rules' });
  await expect(choice.getByRole('radio', { name: 'Chinese Classical' })).toBeDisabled();
  await expect(
    choice.getByText('Finish this hand or start a new one to change the rules'),
  ).toBeVisible();

  // After a reload, the resume screen offers the choice. Chinese Classical starts its own hand;
  // switching back resumes the Hong Kong one.
  await page.reload();
  await page.getByRole('radio', { name: 'Chinese Classical' }).check();
  await expect(heading(page, 'Chinese Classical')).toBeVisible();
  await expect(rack(page)).toHaveCount(14);
  await expect(coach(page).getByText(/^Faan check/)).toHaveCount(0);
  await page.getByRole('radio', { name: 'Hong Kong' }).check();
  await expect(heading(page, 'Hong Kong')).toBeVisible();
  await expect(yourTurn(page)).toBeVisible();
  expect(await rack(page).allTextContents()).toEqual(held);
  const stored = await page.evaluate(() =>
    Object.keys(localStorage).filter((k) => k.startsWith('mahjong-academy:practice')),
  );
  expect(stored.sort()).toEqual(['mahjong-academy:practice', 'mahjong-academy:practice-hk']);
});

test('the Hong Kong table fits a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await chooseHongKong(page);
  await expectNoHorizontalScroll(page);
  await expectNoA11yViolations(page);
});
