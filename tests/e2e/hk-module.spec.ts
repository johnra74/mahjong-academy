import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

// T050 (US2): the Hong Kong module. It is locked until Modules 1–6 are done, it can be completed
// lesson by lesson, and completing it does not change the Chinese Classical course figures.

type Answer =
  | { mcq: string }
  | { win: boolean }
  | { faan: [string[], number] }
  | { pay: [string | RegExp, string][] }
  | { discard: string };

interface LessonPlan {
  path: string;
  title: string;
  exercise: Answer[];
  check: Answer[];
}

const LESSONS: LessonPlan[] = [
  {
    path: 'hk/hk-l1-same-game-new-scoring',
    title: 'Same game, new scoring',
    exercise: [{ win: true }, { win: false }, { win: true }],
    check: [
      { mcq: 'How a winning hand is valued' },
      { mcq: '3 faan' },
      { win: true },
      { win: false },
      { mcq: '10 faan' },
    ],
  },
  {
    path: 'hk/hk-l2-everyday-faan',
    title: 'Everyday faan',
    exercise: [{ faan: [['All Chows', 'Own Flower', 'Concealed hand', 'Self-drawn'], 4] }],
    check: [
      {
        faan: [
          ['Pung of your seat wind', 'Pung of the prevailing wind', 'Own Flower', 'Own Season'],
          4,
        ],
      },
      { faan: [['Pung of your seat wind', 'Concealed hand'], 2] },
      { mcq: 'Yes, 1 faan' },
      { mcq: 'Flower 3, Chrysanthemum' },
      { mcq: '1' },
    ],
  },
  {
    path: 'hk/hk-l3-big-patterns',
    title: 'Big patterns',
    exercise: [
      { faan: [['All Pungs', 'Mixed one suit', 'Pung of Dragons', 'No Flowers or Seasons'], 8] },
    ],
    check: [
      { faan: [['Pure one suit'], 7] },
      { faan: [['Small three Dragons'], 5] },
      { faan: [['All Pungs', 'Mixed terminals and honors'], 4] },
      { mcq: 'Pure one suit, 7 faan' },
      { mcq: '8' },
    ],
  },
  {
    path: 'hk/hk-l4-limit-hands',
    title: 'Limit hands',
    exercise: [{ win: true }, { win: false }, { win: true }],
    check: [
      { win: true },
      { pay: [['Faan', '10']] },
      { mcq: '10' },
      { pay: [['Faan', '5']] },
      { mcq: '2 faan, instead of the 1 for self-drawn' },
    ],
  },
  {
    path: 'hk/hk-l5-who-pays',
    title: 'Who pays',
    exercise: [
      {
        pay: [
          ['Faan', '3'],
          ['Base payment', '8'],
          [/Paid by the player who gave up the tile/, '16'],
        ],
      },
    ],
    check: [
      { pay: [['Base payment', '64']] },
      { pay: [[/Paid by the player who gave up the tile/, '96']] },
      { pay: [[/Paid by each other player/, '16']] },
      { mcq: '24 each' },
      { mcq: 'No: the dealer pays like anyone else' },
    ],
  },
  {
    path: 'hk/hk-l6-dealer-and-claims',
    title: 'The dealer and claims',
    exercise: [{ discard: 'Two of Bamboo' }],
    check: [
      { mcq: 'East again' },
      { mcq: 'The same dealer' },
      { mcq: 'West' },
      { mcq: 'Whether the hand can still reach 3 faan after the claim' },
      { mcq: 'Green Dragon' },
    ],
  },
];

const stepLabel = (page: Page) => page.getByText(/^Step \d+ of \d+:/);

/** Presses Continue until the given part of the lesson shows. */
async function continueTo(page: Page, part: 'Try it' | 'Knowledge check') {
  const target = page.getByText(new RegExp(`of \\d+: ${part}`));
  for (let i = 0; i < 12; i++) {
    await expect(stepLabel(page)).toBeVisible();
    if (await target.isVisible()) return;
    const before = await stepLabel(page).innerText();
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(stepLabel(page)).not.toHaveText(before);
  }
  await expect(target).toBeVisible();
}

async function give(page: Page, a: Answer) {
  if ('mcq' in a) {
    await page
      .getByRole('group', { name: 'Choose one answer' })
      .getByRole('button', { name: a.mcq, exact: true })
      .click();
  } else if ('win' in a) {
    await page
      .getByRole('group', { name: 'Is this a valid win?' })
      .getByRole('button', { name: a.win ? 'Valid win' : 'Not a valid win', exact: true })
      .click();
  } else if ('faan' in a) {
    for (const name of a.faan[0]) await page.getByRole('button', { name, exact: true }).click();
    await page.getByLabel('2. Total faan').fill(String(a.faan[1]));
    await page.getByRole('button', { name: 'Check my answer' }).click();
  } else if ('pay' in a) {
    for (const [label, value] of a.pay) await page.getByLabel(label).fill(value);
    await page.getByRole('button', { name: 'Check my answer' }).click();
  } else {
    await page
      .getByRole('list', { name: /Your hand: select the tile to discard/ })
      .getByRole('button', { name: new RegExp(`^${a.discard}, tile`) })
      .first()
      .click();
    await page.getByRole('button', { name: `Discard the ${a.discard}` }).click();
  }
}

async function completeLesson(page: Page, plan: LessonPlan) {
  await page.goto(`/learn/${plan.path}?unlock=all`);
  await expect(page.getByRole('heading', { level: 1, name: plan.title })).toBeVisible();
  await continueTo(page, 'Try it');
  for (const [i, a] of plan.exercise.entries()) {
    await give(page, a);
    if (i < plan.exercise.length - 1) await page.getByRole('button', { name: 'Next hand' }).click();
  }
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
  await continueTo(page, 'Knowledge check');
  for (const [i, a] of plan.check.entries()) {
    await give(page, a);
    const next = i === plan.check.length - 1 ? 'See my results' : 'Next question';
    await page.getByRole('button', { name: next }).click();
  }
  await expect(page.getByText('You have passed this check.')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(`You have completed “${plan.title}”`)).toBeVisible();
}

const chromiumOnly = (name: string) => !['desktop-chromium', 'mobile-chromium'].includes(name);

test('the Hong Kong module is locked until Modules 1–6 are done (FR-HK-013)', async ({ page }) => {
  await page.goto('/learn');
  const other = page.getByRole('region', { name: 'Other rule sets' });
  await expect(other.getByRole('heading', { name: /Hong Kong Mahjong/ })).toBeVisible();
  await expect(other.getByText(/Finish Modules 1–6 to unlock, or test out of them/)).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  await page.goto('/learn/hk/hk-l1-same-game-new-scoring');
  await expect(page.getByText(/unlocks when you finish Modules 1–6/)).toBeVisible();
});

test('a wrong faan count and a below-minimum hand get specific feedback', async ({ page }) => {
  await page.goto('/learn/hk/hk-l2-everyday-faan?unlock=all');
  await continueTo(page, 'Try it');
  await give(page, { faan: [['All Chows', 'Concealed hand', 'Self-drawn'], 3] });
  await expect(page.getByText(/you missed Own Flower, worth 1 faan here/)).toBeVisible();
  await page.getByRole('button', { name: 'Own Flower', exact: true }).click();
  await page.getByLabel('2. Total faan').fill('5');
  await page.getByRole('button', { name: 'Check my answer' }).click();
  await expect(page.getByText(/add up to 1 \+ 1 \+ 1 \+ 1 = 4 faan/)).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);

  await page.goto('/learn/hk/hk-l1-same-game-new-scoring?unlock=all');
  await continueTo(page, 'Try it');
  await give(page, { win: true });
  await page.getByRole('button', { name: 'Next hand' }).click();
  await give(page, { win: true });
  await expect(page.getByText(/but only 1 faan; you need 3\. Not a valid win\./)).toBeVisible();
  await expectNoA11yViolations(page);
});

test('all six lessons can be completed, and the core course figures do not change (US2)', async ({
  page,
}, info) => {
  test.skip(chromiumOnly(info.project.name), 'A long journey: Chromium only');
  test.setTimeout(180_000);
  for (const plan of LESSONS) await completeLesson(page, plan);

  await page.goto('/progress');
  await expect(page.getByText(/0% complete: 0 of 43 lessons/)).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('0 of 43 lessons completed')).toBeVisible();
});

test('every Hong Kong lesson passes accessibility checks at every step', async ({ page }, info) => {
  test.skip(chromiumOnly(info.project.name), 'Chromium only');
  test.setTimeout(180_000);
  for (const plan of LESSONS) {
    await page.goto(`/learn/${plan.path}?unlock=all`);
    for (let step = 0; step < 12; step++) {
      await expectNoA11yViolations(page);
      await expectNoHorizontalScroll(page);
      const next = page.getByRole('button', { name: 'Continue' });
      if (!(await next.isVisible()) || !(await next.isEnabled())) break;
      await next.click();
    }
    await expect(page.getByText(/of \d+: Try it/)).toBeVisible();
  }
  await page.goto('/learn/hk/test-out');
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});

test('counting faan works with the keyboard alone', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Desktop Chromium');
  await page.goto('/learn/hk/hk-l2-everyday-faan?unlock=all');
  await continueTo(page, 'Try it');
  const focusAndPress = async (name: string, key = 'Enter') => {
    const target = page.getByRole('button', { name, exact: true });
    for (let i = 0; i < 80; i++) {
      if (await target.evaluate((el) => el === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await page.keyboard.press(key);
  };
  for (const name of ['All Chows', 'Own Flower', 'Concealed hand', 'Self-drawn'])
    await focusAndPress(name, 'Space');
  await expect(page.getByRole('button', { name: 'Self-drawn', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('2. Total faan')).toBeFocused();
  await page.keyboard.type('4');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByText(/4 faan in all/)).toBeVisible();
});

test('Module 6 still grades completeness only after choosing Hong Kong in Practice (FR-HK-012)', async ({
  page,
}) => {
  await page.goto('/practice');
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Practice table · Hong Kong rules' }),
  ).toBeVisible();

  // Under Hong Kong rules this hand would be worth too few faan; Module 6 asks only "complete?".
  await page.goto('/learn/m6/m6-l1-four-sets-and-a-pair?unlock=all');
  await continueTo(page, 'Try it');
  await expect(page.getByRole('group', { name: 'Is this hand complete?' })).toBeVisible();
  await page
    .getByRole('group', { name: 'Is this hand complete?' })
    .getByRole('button', { name: 'Complete', exact: true })
    .click();
  await expect(page.getByRole('status').filter({ hasText: /faan/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Continue' })).toBeEnabled();
});
