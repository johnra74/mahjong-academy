import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

// Seed 33: South (the learner) deals, and West's first discard can be claimed for a Pung.
const URL = '/practice?seed=33&pace=instant';

const rack = (page: Page) => page.getByRole('list', { name: 'Your hand' });
const rackTiles = (page: Page) => rack(page).getByRole('button');
const coach = (page: Page) => page.getByRole('region', { name: /Coach/ });
const claimPrompt = (page: Page) => page.getByRole('region', { name: /You can claim it/ });
const yourTurn = (page: Page) => page.getByText('— your turn: select a tile to discard');

async function names(page: Page): Promise<string[]> {
  const labels = await rackTiles(page).allTextContents();
  return labels.map((l) => l.split(',')[0] ?? '');
}

/** Takes the hint's discard. */
async function discardByHint(page: Page) {
  await page.getByRole('button', { name: /Hint/ }).click();
  await page.getByRole('button', { name: /^Discard / }).click();
}

test('a coached hand: discard, claim prompt, blocked action and hint (V8, US4 scenarios 1–4)', async ({
  page,
}) => {
  await page.goto(URL);
  await expect(yourTurn(page)).toBeVisible();
  await expect(rackTiles(page)).toHaveCount(14);
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  // Hint names a tile and says why.
  await page.getByRole('button', { name: /Hint/ }).click();
  await expect(coach(page).getByText(/^Discard the .+: /)).toBeVisible();
  await page.getByRole('button', { name: /^Discard / }).click();
  await expect(rackTiles(page)).toHaveCount(13);

  // West's discard: the prompt lists the claim with a reason, and waits.
  await expect(claimPrompt(page)).toBeVisible();
  await expect(claimPrompt(page).getByRole('button', { name: 'Pung' })).toBeVisible();
  await expect(claimPrompt(page).getByText('You hold two tiles that match it.')).toBeVisible();
  await expect(claimPrompt(page).getByRole('heading')).toBeFocused();
  await page.waitForTimeout(1000);
  await expect(claimPrompt(page)).toBeVisible();
  await expectNoA11yViolations(page);

  // Discarding now is out of turn: blocked, with the reason.
  await rackTiles(page).first().click();
  await page.getByRole('button', { name: /^Discard / }).click();
  await expect(coach(page).getByText(/It is not your turn/)).toBeVisible();
  await expect(rackTiles(page)).toHaveCount(13);

  await claimPrompt(page).getByRole('button', { name: 'Pass' }).click();
  await expect(claimPrompt(page)).toBeHidden();
  await expect(yourTurn(page)).toBeVisible();
});

test('undo is offered until another player acts (US4 scenario 5)', async ({ page }) => {
  await page.goto('/practice?seed=33');
  await page.getByRole('radio', { name: 'Slow' }).check();
  await expect(yourTurn(page)).toBeVisible();
  await rackTiles(page).first().click();
  await page.getByRole('button', { name: /^Discard / }).click();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(rackTiles(page)).toHaveCount(14);
  await expect(yourTurn(page)).toBeVisible();

  await rackTiles(page).first().click();
  await page.getByRole('button', { name: /^Discard / }).click();
  await expect(page.getByRole('button', { name: 'Undo' })).toBeHidden({ timeout: 5000 });
  await expect(
    page.getByText(/Undo is gone: you can take back a move only until another player acts/),
  ).toBeVisible();
});

test('a reload resumes the hand, and the hand can be rearranged (US4 scenarios 6–7)', async ({
  page,
}) => {
  await page.goto(URL);
  await expect(yourTurn(page)).toBeVisible();
  const before = await names(page);
  expect(new Set(before).size).toBeGreaterThan(5);

  // Keyboard: Alt+→ moves the focused tile one place right.
  await rackTiles(page).first().focus();
  await page.keyboard.press('Alt+ArrowRight');
  const moved = await names(page);
  expect(moved[1]).toBe(before[0]);
  expect(moved[0]).toBe(before[1]);

  // Pointer: drag the first tile onto the fourth.
  const from = await rackTiles(page).nth(0).boundingBox();
  const to = await rackTiles(page).nth(3).boundingBox();
  if (!from || !to) throw new Error('no tile boxes');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2, { steps: 3 });
  await page.mouse.move(to.x + to.width / 2 + 4, to.y + to.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect.poll(async () => (await names(page)).indexOf(moved[0] as string)).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Sort hand' }).click();
  const sorted = await names(page);

  await discardByHint(page);
  await expect(rackTiles(page)).toHaveCount(13);
  const held = await names(page);
  await page.reload();
  await page.getByRole('button', { name: 'Resume your hand' }).click();
  await expect(rackTiles(page)).toHaveCount(13);
  expect(await names(page)).toEqual(held);
  expect(sorted.length).toBe(14);
});

test('play to the end and see the outcome; lesson progress is unchanged (US4 scenario 8, P-4)', async ({
  page,
}) => {
  await page.goto(URL);
  const progressBefore = await page.evaluate(() =>
    localStorage.getItem('mahjong-academy:progress'),
  );
  const over = page.getByRole('heading', { name: 'Hand over' });
  for (let i = 0; i < 80; i++) {
    await expect(over.or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
    if (await over.isVisible()) break;
    if (await claimPrompt(page).isVisible()) {
      await claimPrompt(page).getByRole('button', { name: 'Pass' }).click();
    } else if (await yourTurn(page).isVisible()) {
      await discardByHint(page);
    }
  }
  await expect(over).toBeVisible();
  await expect(page.getByText(/won|draw/).first()).toBeVisible();
  // A win shows the winner's score and who pays whom (US5); a drawn hand scores nothing.
  const score = page.getByRole('region', { name: 'The winner’s score' });
  if (await page.getByText(/won /).first().isVisible()) {
    await expect(score).toContainText('Score:');
    await expect(page.getByRole('region', { name: 'Settlement' })).toContainText('pays');
  } else {
    await expect(score).toHaveCount(0);
  }
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
  expect(await page.evaluate(() => localStorage.getItem('mahjong-academy:progress'))).toBe(
    progressBefore,
  );

  await page.getByRole('button', { name: 'Play another hand' }).click();
  await expect(rackTiles(page)).toHaveCount(14);
});

test('the practice table fits a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(URL);
  await expect(yourTurn(page)).toBeVisible();
  await expectNoHorizontalScroll(page);
  await discardByHint(page);
  await expect(claimPrompt(page)).toBeVisible();
  await expectNoHorizontalScroll(page);
  await expectNoA11yViolations(page);
});

test('exposed sets in the side seats still fit a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(URL);
  const over = page.getByRole('heading', { name: 'Hand over' });
  // The right-hand seat is the one whose sets could push past the edge of the screen.
  const opponentSets = page
    .locator('[data-place="right"]')
    .getByRole('list', { name: 'Exposed set' });
  for (let i = 0; i < 80; i++) {
    await expect(over.or(claimPrompt(page)).or(yourTurn(page))).toBeVisible();
    if ((await opponentSets.count()) > 0 || (await over.isVisible())) break;
    if (await claimPrompt(page).isVisible()) {
      await claimPrompt(page).getByRole('button', { name: 'Pass' }).click();
    } else {
      await discardByHint(page);
    }
  }
  expect(await opponentSets.count()).toBeGreaterThan(0);
  // A set must stay inside its seat: a Kong poking out of the right seat scrolls the page.
  const overhang = await page.locator('[data-place="right"]').evaluate((seat) => {
    const edge = seat.getBoundingClientRect().right;
    return Math.max(
      ...[...seat.querySelectorAll('ul[aria-label="Exposed set"]')].map(
        (u) => u.getBoundingClientRect().right - edge,
      ),
    );
  });
  expect(overhang).toBeLessThanOrEqual(0);
  await expectNoHorizontalScroll(page);
});
