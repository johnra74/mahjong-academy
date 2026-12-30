import { expect, test, type Locator, type Page } from '@playwright/test';

// U-2 / SC-011: every exercise and the practice table can be completed with the keyboard alone.
// This journey uses only keyboard.press: no clicks, no focus() calls.

test.beforeEach(({ browserName: _ }, info) => {
  test.skip(
    !['desktop-chromium', 'desktop-firefox', 'desktop-webkit'].includes(info.project.name),
    'A keyboard journey: desktop projects',
  );
});

/** Presses Tab (or Shift+Tab) until the target has focus. */
async function tabTo(page: Page, target: Locator, { back = false, max = 80 } = {}) {
  const handle = await target.elementHandle();
  if (!handle) throw new Error('tabTo: target not found');
  for (let i = 0; i < max; i++) {
    if (
      await handle.evaluate(
        (el) => el === document.activeElement || el.contains(document.activeElement),
      )
    )
      return;
    await page.keyboard.press(back ? 'Shift+Tab' : 'Tab');
  }
  throw new Error(`tabTo: could not reach ${target.toString()} with the keyboard`);
}

async function activate(page: Page, target: Locator) {
  await tabTo(page, target);
  await page.keyboard.press('Enter');
}

/** Presses Continue until the given part of the lesson shows. */
async function continueTo(page: Page, until: Locator) {
  const stepLabel = page.getByText(/^Step \d+ of \d+:/);
  for (let i = 0; i < 12; i++) {
    // Wait for the current step to render before deciding whether to move on.
    await expect(stepLabel).toBeVisible();
    if (await until.isVisible()) return;
    const before = await stepLabel.innerText();
    await activate(page, page.getByRole('button', { name: 'Continue' }));
    await expect(stepLabel).not.toHaveText(before);
  }
  await expect(until).toBeVisible();
}

const option = (page: Page, text: string) =>
  page.getByRole('group', { name: 'Choose one answer' }).getByRole('button', { name: text });

async function startAt(page: Page, path: string) {
  await page.goto(path);
  // Start from the top of the page, as a keyboard user arriving there would.
  await page.keyboard.press('Tab');
}

test('M1 L1 from start to finish with the keyboard (SC-011)', async ({ page }) => {
  await startAt(page, '/');
  await activate(page, page.getByRole('link', { name: 'Start learning' }));
  await expect(page.getByRole('heading', { level: 1, name: /What is Mahjong/ })).toBeVisible();

  await continueTo(page, page.getByText(/of \d+: Try it/));
  await activate(page, option(page, 'Tiles'));
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toBeVisible();
  await continueTo(page, page.getByText(/of \d+: Knowledge check/));

  const answers = [
    'Four',
    '144',
    'Take one tile and give one tile away',
    'Chinese Classical Mahjong',
    'Rummy',
  ];
  for (const [i, answer] of answers.entries()) {
    await activate(page, option(page, answer));
    const next = i === answers.length - 1 ? 'See my results' : 'Next question';
    await activate(page, page.getByRole('button', { name: next }));
  }
  await expect(page.getByText('You have passed this check.')).toBeVisible();
  await activate(page, page.getByRole('button', { name: 'Continue' }));
  await expect(page.getByText(/You have completed “What is Mahjong\?”/)).toBeVisible();
});

test('a sort exercise (sortIntoGroups) with the keyboard', async ({ page }) => {
  // Twenty tiles, each reached with Tab and placed with Enter: WebKit takes about 30 s for this.
  test.setTimeout(60_000);
  await startAt(page, '/learn/m2/m2-l4-dots?unlock=all');
  await continueTo(page, page.getByText(/of \d+: Try it/));
  const tray = page.getByRole('list', { name: 'Tiles to place' });
  for (let i = 0; i < 20 && (await tray.getByRole('button').count()) > 0; i++) {
    const tile = tray.getByRole('button').first();
    const name = (await tile.getAttribute('aria-label')) ?? (await tile.innerText());
    const suit = /Bamboo/.test(name) ? 'Bamboo' : /Characters/.test(name) ? 'Characters' : 'Dots';
    await activate(page, tile);
    await activate(page, page.getByRole('button', { name: new RegExp(`Put it in ${suit}`) }));
  }
  await expect(page.getByRole('status').filter({ hasText: 'Correct' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
});

test('a set-building exercise (buildMeld) with the keyboard', async ({ page }) => {
  await startAt(page, '/learn/m3/m3-l5-valid-or-not?unlock=all');
  await continueTo(page, page.getByText(/of \d+: Try it/));
  const tray = page.getByRole('list', { name: 'Tiles to choose from' });
  for (const name of ['Four of Bamboo', 'Five of Bamboo', 'Six of Bamboo']) {
    await activate(page, tray.getByRole('button', { name }).first());
    await activate(page, page.getByRole('button', { name: /Put it in Your set/ }));
  }
  await activate(page, page.getByRole('button', { name: 'Check set' }));
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toContainText(
    'make a Chow',
  );
  for (let i = 0; i < 3; i++) {
    await activate(page, tray.getByRole('button', { name: 'Two of Characters' }).first());
    await activate(page, page.getByRole('button', { name: /Put it in Your set/ }));
  }
  await activate(page, page.getByRole('button', { name: 'Check set' }));
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
});

test('a find-the-waits exercise (findWaits) with the keyboard', async ({ page }) => {
  await startAt(page, '/learn/m6/m6-l4-waits?unlock=all');
  await continueTo(page, page.getByText(/of \d+: Try it/));
  const dots = page.getByRole('list', { name: 'Dots to choose from' });
  await activate(page, dots.getByRole('button', { name: /^Two of Dots/ }));
  await activate(page, dots.getByRole('button', { name: /^Five of Dots/ }));
  await expect(dots.getByRole('button', { name: /^Five of Dots/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await activate(page, page.getByRole('button', { name: 'Check my answer' }));
  await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toContainText(
    'Both waits found',
  );
});

test('the practice table: a discard and a claim decision with the keyboard', async ({ page }) => {
  // Seed 33: the learner deals, and West's first discard can be claimed for a Pung.
  await startAt(page, '/practice?seed=33&pace=instant');
  const rack = page.getByRole('list', { name: 'Your hand' });
  await expect(rack.getByRole('button')).toHaveCount(14);
  await expect(page.getByText('— your turn: select a tile to discard')).toBeVisible();

  // Into the rack (one tab stop), then arrow keys within it.
  await tabTo(page, rack);
  await page.keyboard.press('End');
  const last = rack.getByRole('button').last();
  await expect(last).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(rack.getByRole('button').nth(12)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(rack.getByRole('button').nth(12)).toHaveAttribute('aria-pressed', 'true');
  await activate(page, page.getByRole('button', { name: /^Discard / }));
  await expect(rack.getByRole('button')).toHaveCount(13);

  // The claim prompt takes focus; the learner decides with the keyboard.
  const prompt = page.getByRole('region', { name: /You can claim it/ });
  await expect(prompt).toBeVisible();
  await expect(prompt.getByRole('heading')).toBeFocused();
  await activate(page, prompt.getByRole('button', { name: 'Pung' }));
  await expect(prompt).toBeHidden();
  // The Pung is exposed (two tiles left the hand) and it is the learner's turn to discard.
  await expect(rack.getByRole('button')).toHaveCount(11);
  await expect(page.getByText('— your turn: select a tile to discard')).toBeVisible();
});

test('counting faan in a Hong Kong lesson with the keyboard (T075)', async ({ page }) => {
  await startAt(page, '/learn/hk/hk-l2-everyday-faan?unlock=all');
  await continueTo(page, page.getByText(/of \d+: Try it/));
  for (const name of ['All Chows', 'Own Flower', 'Concealed hand', 'Self-drawn']) {
    const chip = page.getByRole('button', { name, exact: true });
    await tabTo(page, chip);
    await page.keyboard.press('Space');
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
  }
  await tabTo(page, page.getByLabel('2. Total faan'));
  await page.keyboard.type('4');
  await activate(page, page.getByRole('button', { name: 'Check my answer' }));
  await expect(page.getByText(/4 faan in all/)).toBeVisible();
});

test('choosing Hong Kong and starting a game with the keyboard (T075)', async ({ page }) => {
  await startAt(page, '/play?seed=7&pace=instant');
  const hk = page.getByRole('group', { name: 'Rules' }).getByRole('radio', { name: 'Hong Kong' });
  await tabTo(page, page.getByRole('group', { name: 'Rules' }).getByRole('radio').first());
  await page.keyboard.press('ArrowRight');
  await expect(hk).toBeChecked();
  await activate(page, page.getByRole('button', { name: 'Start: East round only' }));
  await expect(
    page.getByRole('heading', { level: 1, name: 'East round · Hong Kong rules' }),
  ).toBeVisible();
});
