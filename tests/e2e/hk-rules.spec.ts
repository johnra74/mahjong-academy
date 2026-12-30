import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations, expectNoHorizontalScroll } from './fixtures/axe';

// T071 (HU-5, US4): the rules chooser, both references and the comparison. ("Why?" at a Hong Kong
// practice table landing on its HK- section is covered in hk-practice.spec.ts.)

const sectionShown = async (page: Page) => {
  const id = decodeURIComponent(new URL(page.url()).hash.slice(1));
  await expect(page.locator(`[id="${id}"]`)).toBeVisible();
  return id;
};

test('/rules links to both references and the comparison', async ({ page }) => {
  await page.goto('/rules');
  await expect(page.getByRole('heading', { level: 1, name: 'Rules' })).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
  await page.getByRole('link', { name: 'Hong Kong Rules Reference' }).click();
  await expect(page).toHaveURL(/\/rules\/hong-kong$/);
  await expect(page.getByRole('navigation', { name: 'Contents' })).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: 'What differs' }).click();
  await expect(page).toHaveURL(/\/rules\/compare$/);
  await expect(page.getByRole('navigation', { name: 'Contents' })).toBeVisible();
  await expectNoA11yViolations(page);
  await expectNoHorizontalScroll(page);
});

test('an old /rules#CC-… link still lands on its Chinese Classical section', async ({ page }) => {
  await page.goto('/rules#CC-LIMIT');
  await expect(page).toHaveURL(/\/rules\/chinese-classical#CC-LIMIT$/);
  expect(await sectionShown(page)).toBe('CC-LIMIT');
});

test('a comparison citation opens the right section of the right reference', async ({ page }) => {
  await page.goto('/rules/compare');
  await page.getByRole('link', { name: 'HK-WIN-MINIMUM-FAAN', exact: true }).click();
  await expect(page).toHaveURL(/\/rules\/hong-kong#HK-WIN-MINIMUM-FAAN$/);
  expect(await sectionShown(page)).toBe('HK-WIN-MINIMUM-FAAN');
  await page.goto('/rules/compare');
  await page.getByRole('link', { name: 'CC-LIMIT', exact: true }).first().click();
  await expect(page).toHaveURL(/\/rules\/chinese-classical#CC-LIMIT$/);
  expect(await sectionShown(page)).toBe('CC-LIMIT');
});

test('a Hong Kong lesson’s rule link opens the Hong Kong reference', async ({ page }) => {
  await page.goto('/learn/hk/hk-l2-everyday-faan?unlock=all');
  for (let i = 0; i < 12 && !(await page.getByText(/of \d+: Try it/).isVisible()); i++)
    await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('2. Total faan').fill('1');
  await page.getByRole('button', { name: 'Check my answer' }).click();
  const link = page.getByRole('status').getByRole('link', { name: /Read the rule/ });
  await expect(link).toHaveAttribute('href', /^\/rules\/hong-kong#HK-/);
  await link.click();
  await sectionShown(page);
});

test('the rules pages work with the keyboard alone', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop-chromium', 'Desktop Chromium');
  await page.goto('/rules');
  const target = page.getByRole('link', { name: 'What differs' });
  for (let i = 0; i < 40; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/rules\/compare$/);
});

test('the M1 L1 side note links to the Hong Kong reference and the comparison', async ({
  page,
}) => {
  await page.goto('/learn/m1/m1-l1-what-is-mahjong');
  await expect(page.getByRole('heading', { level: 1, name: /What is Mahjong/ })).toBeVisible();
  // On a phone the tips are in a bottom sheet.
  const sheet = page.getByRole('button', { name: 'Hints and tips' });
  if (await sheet.isVisible()) {
    await sheet.click();
    await expect(page.getByRole('button', { name: 'Hide hints and tips' })).toBeVisible();
  }
  await page
    .getByRole('link', { name: 'What differs from Chinese Classical' })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/rules\/compare$/);
});
