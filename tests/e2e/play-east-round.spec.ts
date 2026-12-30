import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

const SEED = 21;
const over = (page: Page) => page.getByRole('heading', { name: 'Hand over' });
const yourTurn = (page: Page) => page.getByText('— your turn: select a tile to discard');
const claimPrompt = (page: Page) => page.getByRole('region', { name: /You can claim it/ });
const standings = (page: Page) => page.getByRole('heading', { name: 'Final standings' });

/** The four totals as shown, without this hand's change. */
async function totals(page: Page, name: string): Promise<string[]> {
  const items = await page.getByRole('region', { name }).getByRole('listitem').allTextContents();
  return items.map((t) =>
    t
      .replace(/\([+-][\d,]+\)/g, '')
      .replace(/\(.*?\)/, '')
      .trim(),
  );
}

/** Plays the learner's turns until the hand is over: win when possible, pass claims, discard by hint. */
async function playHand(page: Page) {
  for (let i = 0; i < 120; i++) {
    const win = page.getByRole('button', { name: 'Declare win' });
    await expect(over(page).or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
    if (await over(page).isVisible()) return;
    if (await claimPrompt(page).isVisible()) {
      const claimWin = claimPrompt(page).getByRole('button', { name: /win/i });
      if (await claimWin.count()) await claimWin.first().click();
      else await claimPrompt(page).getByRole('button', { name: 'Pass' }).click();
    } else if (await win.isEnabled()) {
      await win.click();
    } else {
      await page.getByRole('button', { name: /Hint/ }).click();
      const discard = page.getByRole('button', { name: /^Discard / });
      // The hint selects a tile to discard, unless its advice is to declare a Kong.
      if (await discard.isEnabled()) await discard.click();
      else
        await page
          .getByRole('button', { name: /^Declare Kong of / })
          .first()
          .click();
    }
  }
  throw new Error('the hand did not end');
}

test('an East-round game: between-hands screen, resume after reload, final standings (V9, US4 scenarios 9–10)', async ({
  page,
}, info) => {
  test.skip(!['desktop-chromium', 'mobile-chromium'].includes(info.project.name), 'Chromium only');
  test.setTimeout(300_000);
  await page.goto(`/play?seed=${SEED}&pace=instant`);
  await expectNoA11yViolations(page);
  await page.getByRole('button', { name: 'Start: East round only' }).click();
  await expect(page.getByText(/East round · Hand 1 · Dealer: Ming/)).toBeVisible();
  // Coaching is off by default in a game, and there is no undo.
  await expect(page.getByRole('checkbox', { name: 'Coaching on' })).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
  await expectNoA11yViolations(page);

  let reloaded = false;
  for (let hand = 1; hand < 40; hand++) {
    await playHand(page);
    await expect(page.getByText(/won |A drawn hand/).first()).toBeVisible();
    const after = await totals(page, 'Totals after this hand');
    const next = page.getByRole('button', { name: 'Next hand' });
    if (!(await next.isVisible())) break;
    await expect(page.getByText(/^Next: hand \d+, East round\./)).toBeVisible();
    if (!reloaded) {
      await expectNoA11yViolations(page);
      await expectNoHorizontalScroll(page);
      // Reloading between hands resumes at the start of the next hand, totals intact.
      await page.reload();
      await expect(page.getByText(new RegExp(`East round · Hand ${hand + 1} ·`))).toBeVisible();
      expect(await totals(page, 'Running scores')).toEqual(after);
      reloaded = true;
    } else {
      await next.click();
    }
  }
  expect(reloaded).toBe(true);
  await page.getByRole('button', { name: 'See the final standings' }).click();
  await expect(standings(page)).toBeVisible();
  const ranked = page.getByRole('region', { name: 'Final standings' }).getByRole('listitem');
  await expect(ranked).toHaveCount(4);
  await expect(ranked.first()).toContainText('1st');
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  // A finished game is not offered for resuming.
  await page.goto('/play');
  await expect(page.getByRole('heading', { name: /game in progress/ })).toHaveCount(0);
});

test('the game table fits a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`/play?seed=${SEED}&pace=instant`);
  await page.getByRole('button', { name: 'Start: Full game' }).click();
  await expect(page.getByText(/East round · Hand 1/)).toBeVisible();
  await expect(yourTurn(page).or(claimPrompt(page))).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectNoA11yViolations(page);
});
