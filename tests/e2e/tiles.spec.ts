import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

const count = (page: Page, list: string) =>
  page.getByRole('list', { name: `${list} tiles` }).getByRole('button');

async function expectRedDragonDetails(page: Page) {
  const panel = page.getByRole('dialog', { name: 'Red Dragon' });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('紅中');
  await expect(panel).toContainText('Honor (Dragon)');
  await expect(panel).toContainText('4 copies');
  await expect(panel).toContainText(/Dragons have no numbers/);
  return panel;
}

test.describe('tile gallery (V2, US1 scenarios 2 and 4)', () => {
  test('shows all 144 tiles in the right groups', async ({ page }) => {
    await page.goto('/tiles');
    await expect(count(page, 'Characters')).toHaveCount(36);
    await expect(count(page, 'Bamboo')).toHaveCount(36);
    await expect(count(page, 'Dots')).toHaveCount(36);
    await expect(count(page, 'Winds')).toHaveCount(16);
    await expect(count(page, 'Dragons')).toHaveCount(12);
    await expect(count(page, 'Flowers')).toHaveCount(4);
    await expect(count(page, 'Seasons')).toHaveCount(4);
    await expect(page.getByText('Total 144')).toBeVisible();
    await expectNoA11yViolations(page);
    await expectNoHorizontalScroll(page);
  });

  test('opens tile details with the mouse', async ({ page }) => {
    await page.goto('/tiles');
    await page.getByRole('button', { name: /^Red Dragon, tile 1 of/ }).click();
    await expectRedDragonDetails(page);
    await expectNoA11yViolations(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Red Dragon' })).toHaveCount(0);
  });

  test('opens tile details with the keyboard', async ({ page }) => {
    await page.goto('/tiles');
    const dragons = page.getByRole('list', { name: 'Dragons tiles' });
    await dragons.getByRole('button').first().focus();
    // Arrow along the rack to a Red Dragon, then press Enter.
    for (let i = 0; i < 12; i++) {
      const name = await page.evaluate(() => document.activeElement?.textContent ?? '');
      if (name.startsWith('Red Dragon')) break;
      await page.keyboard.press('ArrowRight');
    }
    await page.keyboard.press('Enter');
    await expectRedDragonDetails(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator(':focus')).toHaveAccessibleName(/^Red Dragon/);
  });
});
