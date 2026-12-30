import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

/**
 * Walks every step of every available lesson up to its exercise and checks accessibility and
 * narrow-screen layout (U-1, U-3). Chromium desktop and mobile only, to keep the run short.
 */
const LESSONS = [
  'm1/m1-l1-what-is-mahjong',
  'm1/m1-l2-objective-and-players',
  'm1/m1-l3-the-table',
  'm1/m1-l4-how-a-game-flows',
  'm2/m2-l1-tile-families',
  'm2/m2-l2-characters',
  'm2/m2-l3-bamboo',
  'm2/m2-l4-dots',
  'm2/m2-l5-honors',
  'm2/m2-l6-bonus-tiles',
  'm3/m3-l1-pairs',
  'm3/m3-l2-pungs',
  'm3/m3-l3-chows',
  'm3/m3-l4-kongs',
  'm3/m3-l5-valid-or-not',
  'm4/m4-l1-shuffle-and-build-the-wall',
  'm4/m4-l2-dealer-and-seats',
  'm4/m4-l3-breaking-and-dealing',
  'm4/m4-l4-bonus-tiles-at-the-deal',
  'm4/m4-l5-dealers-first-turn',
  'm5/m5-l1-draw-and-discard',
  'm5/m5-l2-claiming-a-discard',
  'm5/m5-l3-claiming-a-chow',
  'm5/m5-l4-claiming-a-pung',
  'm5/m5-l5-kongs-in-play',
  'm5/m5-l6-priority-and-the-end-of-the-wall',
  'm6/m6-l1-four-sets-and-a-pair',
  'm6/m6-l2-reading-a-complete-hand',
  'm6/m6-l3-almost-there',
  'm6/m6-l4-waits',
  'm6/m6-l5-concealed-and-exposed',
  'm6/m6-l6-self-draw-or-discard',
  'm8/m8-l1-how-scoring-works',
  'm8/m8-l2-points-for-sets',
  'm8/m8-l3-pairs-and-bonus-tiles',
  'm8/m8-l4-doubles',
  'm8/m8-l5-limit-hands',
  'm8/m8-l6-dealer-and-settlement',
];

for (const path of LESSONS) {
  test(`lesson ${path} passes accessibility checks at every step`, async ({ page }, info) => {
    test.skip(
      !['desktop-chromium', 'mobile-chromium'].includes(info.project.name),
      'Chromium only',
    );
    await page.goto(`/learn/${path}?unlock=all`);
    for (let step = 0; step < 12; step++) {
      await expectNoA11yViolations(page);
      await expectNoHorizontalScroll(page);
      const next = page.getByRole('button', { name: 'Continue' });
      if (!(await next.isVisible()) || !(await next.isEnabled())) break;
      await next.click();
    }
    await expect(page.getByText(/Try it/)).toBeVisible();
  });
}

test('curriculum, glossary and rules pages pass accessibility checks', async ({ page }, info) => {
  test.skip(!['desktop-chromium', 'mobile-chromium'].includes(info.project.name), 'Chromium only');
  for (const path of [
    '/learn',
    '/glossary',
    '/rules',
    '/rules/chinese-classical',
    '/rules/hong-kong',
    '/rules/compare',
    '/learn/m1/test-out',
    '/learn/m3/test-out',
    '/learn/m4/test-out',
    '/learn/m5/test-out',
    '/learn/m6/test-out',
    '/learn/m8/test-out',
    '/practice',
    '/play',
    '/progress',
    '/nope',
  ]) {
    await page.goto(path);
    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);
  }
});
