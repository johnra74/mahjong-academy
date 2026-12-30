import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

/**
 * V12, US7 scenarios 1–3: the Progress screen, the mistakes review and the reset (FR-043 to
 * FR-046). Most tests start from stored progress; the first earns its mistake in a real check.
 */

const KEY = 'mahjong-academy:progress';

/** Two lessons done (one with a slip), one started with two wrong answers, the rest untouched. */
const SEEDED = {
  lessons: {
    'm1-l1-what-is-mahjong': {
      status: 'completed',
      attempts: 1,
      bestScore: 1,
      wrongQuestionIds: [],
    },
    'm1-l2-objective-and-players': {
      status: 'completed',
      attempts: 2,
      bestScore: 0.8,
      wrongQuestionIds: ['m1-l2-q4'],
    },
    'm1-l3-the-table': {
      status: 'inProgress',
      attempts: 1,
      bestScore: 0.6,
      wrongQuestionIds: ['m1-l3-q3', 'm1-l3-q4'],
    },
  },
  modulesTestedOut: [],
  contentVersion: '2026.12.0',
  currentPosition: { lessonId: 'm1-l3-the-table', step: 0 },
};

async function seed(page: Page, data: unknown) {
  await page.goto('/');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    KEY,
    JSON.stringify({ schemaVersion: 1, savedAt: new Date().toISOString(), data }),
  ] as const);
}

const moduleSection = (page: Page, n: number) =>
  page.getByRole('region', { name: new RegExp(`^Module ${n}:`) });

/** The row of a lesson on the Progress screen. */
const lessonRow = (page: Page, title: string) =>
  moduleSection(page, 1).getByRole('listitem').filter({ hasText: title });

const option = (page: Page, text: string | RegExp) =>
  page.getByRole('group', { name: 'Choose one answer' }).getByRole('button', { name: text });

test('a wrong answer in a real check can be reviewed, and the review does not change the score (US7 scenario 2)', async ({
  page,
}) => {
  await page.goto('/learn/m1/m1-l1-what-is-mahjong');
  for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Continue' }).click();
  await option(page, 'Tiles').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  // Four of five right: a pass, with one mistake on record.
  await option(page, 'Two').click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, '144').click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, 'Take one tile and give one tile away').click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, 'Chinese Classical Mahjong').click();
  await page.getByRole('button', { name: 'Next question' }).click();
  await option(page, 'Rummy').click();
  await page.getByRole('button', { name: 'See my results' }).click();
  await expect(page.getByText('You have passed this check.')).toBeVisible();

  await page.goto('/progress');
  const row = lessonRow(page, 'What is Mahjong?');
  await expect(row).toContainText('Completed');
  await expect(row).toContainText('Best score 80%, 1 attempt');
  await page.getByRole('link', { name: 'Review mistakes (1)' }).click();

  await expect(page).toHaveURL(/\/progress\/review$/);
  await expect(page.getByText('From the lesson “What is Mahjong?”')).toBeVisible();
  await expect(page.getByText('How many players does a game of Mahjong have?')).toBeVisible();
  await option(page, 'Four').click();
  await expect(page.getByRole('status').filter({ hasText: 'four players' })).toBeVisible();
  await page.getByRole('button', { name: 'See my results' }).click();
  await expect(page.getByRole('heading', { name: 'Review finished' })).toBeVisible();
  await expect(page.getByText('Your best scores do not change.')).toBeVisible();

  await page.getByRole('button', { name: 'Back to your progress' }).click();
  await expect(page.getByText('No mistakes to review.')).toBeVisible();
  await expect(lessonRow(page, 'What is Mahjong?')).toContainText('Best score 80%, 1 attempt');
});

test('the Progress screen shows statuses with icons and text, best scores and attempts (US7 scenario 1)', async ({
  page,
}) => {
  await seed(page, SEEDED);
  await page.goto('/progress');

  await expect(page.getByRole('heading', { level: 1, name: 'Your progress' })).toBeVisible();
  await expect(page.getByText('complete: 2 of 43 lessons.')).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Overall progress' })).toHaveAttribute(
    'aria-valuenow',
    '5',
  );
  await expect(moduleSection(page, 1)).toContainText('2 of 4 lessons completed');

  const expected: [string, string, string, string][] = [
    ['What is Mahjong?', '✓', 'Completed', 'Best score 100%, 1 attempt'],
    ['The goal and the players', '✓', 'Completed', 'Best score 80%, 2 attempts'],
    ['A tour of the table', '◐', 'In progress', 'Best score 60%, 1 attempt'],
    ['How a game flows', '🔒', 'Locked', 'No score yet'],
  ];
  for (const [title, icon, label, score] of expected) {
    const row = lessonRow(page, title);
    // Every status has an icon and a text label: never color alone.
    await expect(row).toContainText(icon);
    await expect(row).toContainText(label);
    await expect(row).toContainText(score);
  }
  await expect(lessonRow(page, 'How a game flows').getByRole('link')).toHaveCount(0);

  await expect(page.getByRole('link', { name: 'Continue: A tour of the table' })).toHaveAttribute(
    'href',
    '/learn/m1/m1-l3-the-table',
  );
  await expect(page.getByRole('link', { name: 'Review mistakes (3)' })).toBeVisible();
});

test('"Review mistakes" replays every wrong question with explanations (US7 scenario 2)', async ({
  page,
}) => {
  await seed(page, SEEDED);
  await page.goto('/progress');
  await page.getByRole('link', { name: 'Review mistakes (3)' }).click();

  await expect(page.getByText('Question 1 of 3')).toBeVisible();
  await expect(page.getByText('From the lesson “The goal and the players”')).toBeVisible();
  await expect(page.getByText('Which seat sits on East’s right?')).toBeVisible();
  // The question's hints are on hand in the review too.
  await page.getByRole('button', { name: 'Show a hint' }).click();
  await expect(page.getByText('It plays straight after East.')).toBeVisible();
  await option(page, 'South').click();
  await page.getByRole('button', { name: 'Next question' }).click();

  // Wrong again: the explanation is shown and the question stays on the list.
  await expect(page.getByText('How many tiles does each player normally hold?')).toBeVisible();
  await option(page, '10').click();
  await expect(
    page.getByRole('status').filter({ hasText: 'Each player holds 13 tiles' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Next question' }).click();

  await option(page, 'East').click();
  await page.getByRole('button', { name: 'See my results' }).click();
  await expect(page.getByText('2 of 3')).toBeVisible();
  await expect(page.getByText('Each player holds 13 tiles')).toBeVisible();

  await page.getByRole('button', { name: 'Review the rest (1)' }).click();
  await expect(page.getByText('Question 1 of 1')).toBeVisible();
  await expect(page.getByText('How many tiles does each player normally hold?')).toBeVisible();

  await page.goto('/progress');
  await expect(page.getByRole('link', { name: 'Review mistakes (1)' })).toBeVisible();
  // Reviewing never changes a best score.
  await expect(lessonRow(page, 'A tour of the table')).toContainText('Best score 60%, 1 attempt');
});

test('reset needs confirmation and returns everything to the start (US7 scenario 3, FR-046)', async ({
  page,
}) => {
  await seed(page, SEEDED);
  await page.goto('/progress');
  const opener = page.getByRole('button', { name: 'Reset progress' });
  const dialog = page.getByRole('dialog', { name: 'Reset all progress?' });

  // Cancelling with Escape keeps everything, and focus goes back to the button.
  await opener.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Keep my progress' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Yes, reset everything' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Keep my progress' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Yes, reset everything' })).toBeFocused();
  await expectNoA11yViolations(page);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByText('complete: 2 of 43 lessons.')).toBeVisible();

  // "Keep my progress" also cancels.
  await opener.click();
  await dialog.getByRole('button', { name: 'Keep my progress' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('complete: 2 of 43 lessons.')).toBeVisible();

  await opener.click();
  await dialog.getByRole('button', { name: 'Yes, reset everything' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('status').filter({ hasText: 'has been reset' })).toBeVisible();
  await expect(page.getByText('complete: 0 of 43 lessons.')).toBeVisible();
  await expect(page.getByText('No mistakes to review.')).toBeVisible();

  // Back to the initial state, and it stays that way after a reload: only M1 L1 is open.
  await page.reload();
  await expect(page.getByText('complete: 0 of 43 lessons.')).toBeVisible();
  await expect(lessonRow(page, 'What is Mahjong?')).toContainText('Not started');
  await expect(lessonRow(page, 'The goal and the players')).toContainText('Locked');
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();
});

test('the progress screens pass accessibility checks and fit a 320 px screen', async ({ page }) => {
  await seed(page, SEEDED);
  for (const path of ['/progress', '/progress/review']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);
  }
  await page.goto('/progress/review');
  await option(page, 'South').click();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  // With nothing to review, the review page says so.
  await seed(page, { ...SEEDED, lessons: {} });
  await page.goto('/progress/review');
  await expect(page.getByText('There is nothing to review.')).toBeVisible();
  await expectNoA11yViolations(page);
});
