import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

// T066 (HK-V6, US3): a Hong Kong East-round game at instant pace. Each between-hands screen shows
// the faan, the payments and the totals (from 0); the dealer stays after a draw or a dealer win;
// a reload between hands resumes; a Chinese Classical game is kept and resumed separately.

const SEED = Number(process.env.HK_PLAY_SEED ?? 21);
const START = `/play?seed=${SEED}&pace=instant`;
const over = (page: Page) => page.getByRole('heading', { name: 'Hand over' });
const yourTurn = (page: Page) => page.getByText('— your turn: select a tile to discard');
const claimPrompt = (page: Page) => page.getByRole('region', { name: /You can claim it/ });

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
  for (let i = 0; i < 150; i++) {
    const win = page.getByRole('button', { name: 'Declare win' });
    await expect(over(page).or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
    // Computer moves run on zero-length timers at instant pace: let a pending one finish.
    await page.waitForTimeout(150);
    await expect(over(page).or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
    if (await over(page).isVisible()) return;
    if (await claimPrompt(page).isVisible()) {
      const claimWin = claimPrompt(page).getByRole('button', { name: /win/i });
      if ((await claimWin.count()) && (await claimWin.first().isEnabled()))
        await claimWin.first().click();
      else await claimPrompt(page).getByRole('button', { name: 'Pass' }).click();
    } else if (await win.isEnabled()) {
      await win.click();
    } else {
      await page.getByRole('button', { name: /Hint/ }).click();
      const discard = page.getByRole('button', { name: /^Discard / });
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

test('a Hong Kong East-round game: faan, payments, rotation, resume and standings (HK-V6)', async ({
  page,
}, info) => {
  test.skip(!['desktop-chromium', 'mobile-chromium'].includes(info.project.name), 'Chromium only');
  test.setTimeout(420_000);

  // A Chinese Classical game started first is kept while the Hong Kong one is played.
  await page.goto(START);
  await page.getByRole('button', { name: 'Start: Full game' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Full game · Chinese Classical rules' }),
  ).toBeVisible();

  await page.goto(START);
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await expect(page.getByText('The new game uses the Hong Kong rules.')).toBeVisible();
  await expectNoA11yViolations(page);
  await page.getByRole('button', { name: 'Start: East round only' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'East round · Hong Kong rules' }),
  ).toBeVisible();
  // While the game is open the choice is locked.
  const choice = page.getByRole('group', { name: 'Rules' });
  await expect(choice.getByRole('radio', { name: 'Chinese Classical' })).toBeDisabled();
  await expect(choice.getByText('Applies to your next game')).toBeVisible();
  // Totals start at 0 (HK-SCORE-START).
  const start = await totals(page, 'Running scores');
  expect(start).toHaveLength(4);
  for (const t of start) expect(t).toMatch(/\s0$/);

  let reloaded = false;
  let draws = 0;
  for (let hand = 1; hand < 40; hand++) {
    await playHand(page);
    const won = page.getByText(/won (by self-draw|on a discard|by robbing a Kong)/);
    const drawn = page.getByText(/^A drawn hand/);
    await expect(won.or(drawn)).toBeVisible();
    if (await won.isVisible()) {
      await expect(page.getByRole('region', { name: 'The winner’s score' })).toContainText('faan');
    } else draws++;
    const next = page.getByRole('button', { name: 'Next hand' });
    if (!(await next.isVisible())) break;
    if (await drawn.isVisible())
      await expect(page.getByText(/keeps the deal after a draw/)).toBeVisible();
    const after = await totals(page, 'Totals after this hand');
    if (!reloaded) {
      await expectNoA11yViolations(page);
      await expectNoHorizontalScroll(page);
      await page.reload();
      await expect(page.getByText(new RegExp(`East round · Hand ${hand + 1} ·`))).toBeVisible();
      expect(await totals(page, 'Running scores')).toEqual(after);
      reloaded = true;
    } else {
      await next.click();
    }
  }
  expect(reloaded).toBe(true);
  expect(draws, `seed ${SEED} should include a drawn hand`).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'See the final standings' }).click();
  await expect(page.getByText(/hands played under the Hong Kong rules\./)).toBeVisible();
  await expect(
    page.getByRole('region', { name: 'Final standings' }).getByRole('listitem'),
  ).toHaveCount(4);
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  // The finished Hong Kong game is gone; the Chinese Classical one is still there and resumes.
  await page.goto(START);
  await expect(page.getByRole('heading', { name: 'Hong Kong game in progress' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Resume the Chinese Classical game' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Full game · Chinese Classical rules' }),
  ).toBeVisible();
});

test('the Play page lists a game for each rule set and fits 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(START);
  await page.getByRole('button', { name: 'Start: East round only' }).click();
  await expect(
    page.getByRole('heading', { level: 1, name: /Chinese Classical rules/ }),
  ).toBeVisible();
  await page.goto(START);
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await page.getByRole('button', { name: 'Start: East round only' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Hong Kong rules/ })).toBeVisible();
  await expectNoHorizontalScroll(page);
  await page.goto(START);
  await expect(
    page.getByRole('heading', { name: 'Chinese Classical game in progress' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hong Kong game in progress' })).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
  await page.getByRole('button', { name: 'Resume the Hong Kong game' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Hong Kong rules/ })).toBeVisible();
  await expect(page).toHaveURL(/rules=hong-kong/);
});
