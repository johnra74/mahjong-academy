import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

type Mode = 'mouse' | 'keyboard';

async function openExercise(page: Page) {
  await page.goto('/learn/m3/m3-l5-valid-or-not?unlock=all');
  await expect(page.getByRole('heading', { level: 1, name: 'Valid or not?' })).toBeVisible();
  // Objectives, two explanation steps and the demonstration come before the exercise.
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(/Try it/)).toBeVisible();
}

async function press(page: Page, mode: Mode, target: ReturnType<Page['getByRole']>) {
  if (mode === 'mouse') return target.click();
  await target.focus();
  await page.keyboard.press('Enter');
}

async function build(page: Page, mode: Mode, tiles: string[]) {
  const tray = page.getByRole('list', { name: 'Tiles to choose from' });
  for (const name of tiles) {
    await press(page, mode, tray.getByRole('button', { name }).first());
    await press(page, mode, page.getByRole('button', { name: /Put it in Your set/ }));
  }
  await press(page, mode, page.getByRole('button', { name: 'Check set' }));
}

for (const mode of ['mouse', 'keyboard'] as const) {
  test(`building sets is checked by the rules, with reasons (${mode}) (V4, US2 scenarios 1-2)`, async ({
    page,
  }) => {
    await openExercise(page);

    await build(page, mode, ['Four of Bamboo', 'Five of Bamboo', 'Six of Bamboo']);
    await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toContainText(
      'Four of Bamboo, Five of Bamboo and Six of Bamboo make a Chow: three numbers in a row of one suit.',
    );
    await expect(page.getByRole('list', { name: 'Concealed Chow' })).toBeVisible();

    await build(page, mode, ['Eight of Dots', 'Nine of Dots', 'One of Dots']);
    await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
      'ranks do not wrap around',
    );
    await press(page, mode, page.getByRole('button', { name: 'Put the tiles back' }));

    await build(page, mode, ['East Wind', 'South Wind', 'West Wind']);
    await expect(page.getByRole('status').filter({ hasText: 'Not quite' })).toContainText(
      'Winds and Dragons have no numbers',
    );
    await press(page, mode, page.getByRole('button', { name: 'Put the tiles back' }));

    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);

    await build(page, mode, ['Two of Characters', 'Two of Characters', 'Two of Characters']);
    await expect(page.getByRole('status').filter({ hasText: 'Correct' })).toContainText(
      'make a Pung',
    );
    await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });
}
