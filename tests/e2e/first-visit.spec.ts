import { expect, test } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

test.describe('first visit (V1, US1 scenario 1)', () => {
  test('the home page explains the app and offers one clear way to start', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Learn to play Mahjong/);
    await expect(page.getByText(/complete beginners/)).toBeVisible();
    await expect(page.getByText(/Chinese Classical Mahjong/).first()).toBeVisible();

    const start = page.getByRole('link', { name: 'Start learning' });
    await expect(start).toHaveCount(1);
    await expect(page.getByRole('link', { name: /^Continue/ })).toHaveCount(0);

    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);

    await start.click();
    await expect(page).toHaveURL(/\/learn\/m1\/m1-l1-what-is-mahjong$/);
    await expect(page.getByRole('heading', { level: 1, name: 'What is Mahjong?' })).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);
  });

  test('primary navigation is the same everywhere and marks the current page', async ({ page }) => {
    for (const [path, current] of [
      ['/', 'Home'],
      ['/learn', 'Learn Mahjong'],
      ['/practice', 'Practice'],
      ['/play', 'Play a Game'],
      ['/progress', 'Progress'],
    ] as const) {
      await page.goto(path);
      const nav = page.getByRole('navigation', { name: 'Main' });
      const menu = nav.getByRole('button', { name: 'Menu' });
      // isVisible() does not wait, so first let the app render its navigation.
      await expect(nav.getByRole('link', { name: 'Mahjong Academy' })).toBeVisible();
      // On narrow screens open the menu; retry in case the click lands before the page hydrates.
      if (await menu.isVisible()) {
        await expect(async () => {
          if ((await menu.getAttribute('aria-expanded')) !== 'true') await menu.click();
          await expect(nav.getByRole('link', { name: 'Progress' })).toBeVisible({ timeout: 1000 });
        }).toPass();
      }
      await expect(nav.getByRole('link')).toHaveText(
        ['Mahjong Academy', 'Home', 'Learn Mahjong', 'Practice', 'Play a Game', 'Progress'].map(
          (s) => new RegExp(s),
        ),
      );
      await expect(nav.locator('[aria-current="page"]')).toHaveText(current);
    }
  });
});

test('a new visitor is not told about a "new version" while the app installs for offline use', async ({
  page,
}) => {
  // On a first visit the service worker is still installing when the second page loads; that is
  // not an update, so no update prompt may appear (regression found in Firefox).
  await page.goto('/learn');
  await expect(page.getByRole('heading', { level: 1, name: 'Learn Mahjong' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Start learning' })).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.getByText('A new version of Mahjong Academy is available.')).toHaveCount(0);
  await page.getByRole('link', { name: 'Start learning' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /What is Mahjong/ })).toBeVisible();
});
