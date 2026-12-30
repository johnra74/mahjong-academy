import { expect, test, type Page } from '@playwright/test';
import { expectNoA11yViolations } from './fixtures/axe';

// U-1 / SC-013: every route in contracts/ui-routes.md passes axe (WCAG 2.1 AA) at phone and
// desktop sizes. U-5: the primary navigation is on every route, with the current item marked.
// (Each story's own spec also runs axe on its screens in their interactive states.)

interface RouteCase {
  path: string;
  /** The primary navigation item marked as the current page, if any. */
  nav: string | null;
  /** Something that shows the screen has rendered. */
  ready: (page: Page) => ReturnType<Page['getByRole']>;
}

const h1 = (name: RegExp) => (page: Page) => page.getByRole('heading', { level: 1, name });

const ROUTES: RouteCase[] = [
  { path: '/', nav: 'Home', ready: (p) => p.getByRole('link', { name: 'Start learning' }) },
  { path: '/learn', nav: 'Learn Mahjong', ready: h1(/Learn Mahjong|Curriculum/) },
  { path: '/learn/m1/m1-l1-what-is-mahjong', nav: 'Learn Mahjong', ready: h1(/What is Mahjong/) },
  { path: '/learn/m2/test-out', nav: 'Learn Mahjong', ready: h1(/test/i) },
  { path: '/tiles', nav: 'Learn Mahjong', ready: h1(/tile/i) },
  { path: '/glossary', nav: 'Learn Mahjong', ready: h1(/Glossary/) },
  { path: '/rules', nav: 'Learn Mahjong', ready: h1(/Rules/) },
  // Feature 002 (T075): the rules pages, the Hong Kong module and its test-out.
  { path: '/rules/chinese-classical', nav: 'Learn Mahjong', ready: h1(/Rules Reference/) },
  { path: '/rules/hong-kong', nav: 'Learn Mahjong', ready: h1(/Hong Kong/) },
  { path: '/rules/compare', nav: 'Learn Mahjong', ready: h1(/what differs/i) },
  { path: '/learn/hk/hk-l2-everyday-faan', nav: 'Learn Mahjong', ready: h1(/Everyday faan/) },
  { path: '/learn/hk/test-out', nav: 'Learn Mahjong', ready: h1(/test/i) },
  {
    path: '/practice?seed=33&pace=instant',
    nav: 'Practice',
    ready: (p) => p.getByRole('list', { name: 'Your hand' }),
  },
  {
    path: '/play',
    nav: 'Play a Game',
    ready: (p) => p.getByRole('button', { name: /^Start/ }).first(),
  },
  { path: '/progress', nav: 'Progress', ready: h1(/Your progress/) },
  { path: '/progress/review', nav: 'Progress', ready: h1(/Review/) },
  { path: '/no-such-page', nav: null, ready: h1(/not found|can.t find/i) },
];

test.beforeEach(({ browserName: _ }, info) => {
  test.skip(
    !['desktop-chromium', 'mobile-chromium', 'desktop-webkit', 'mobile-webkit'].includes(
      info.project.name,
    ),
    'Run at phone and desktop sizes',
  );
});

async function expectCurrentNav(page: Page, label: string | null) {
  // The links may sit in the collapsed phone menu, so look at the markup, not the visible items.
  const nav = page.locator('nav[aria-label="Main"]');
  const current = nav.locator('a[aria-current="page"]');
  if (label === null) {
    await expect(current).toHaveCount(0);
  } else {
    await expect(current).toHaveCount(1);
    await expect(current).toHaveText(label);
  }
  // The same five items everywhere (U-5).
  await expect(nav.locator('ul a')).toHaveText([
    'Home',
    'Learn Mahjong',
    'Practice',
    'Play a Game',
    'Progress',
  ]);
}

for (const route of ROUTES) {
  test(`${route.path} has no accessibility violations and marks the current page`, async ({
    page,
  }) => {
    const sep = route.path.includes('?') ? '&' : '?';
    await page.goto(`${route.path}${sep}unlock=all`);
    await expect(route.ready(page).first()).toBeVisible();
    await expectCurrentNav(page, route.nav);
    await expectNoA11yViolations(page);
  });
}

test('the Hong Kong practice table and the Play choice have no accessibility violations (T075)', async ({
  page,
}) => {
  await page.goto('/practice?seed=33&pace=instant');
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Practice table · Hong Kong rules' }),
  ).toBeVisible();
  await expect(page.getByRole('list', { name: 'Your hand' })).toBeVisible();
  await expectNoA11yViolations(page);
  await page.goto('/play?seed=7&pace=instant');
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
  await expect(page.getByText('Applies to your next game')).toBeVisible();
  await expectNoA11yViolations(page);
});

test('the game table has no accessibility violations', async ({ page }) => {
  await page.goto('/play?seed=7&pace=instant');
  await page.getByRole('button', { name: 'Start: East round only' }).click();
  await expect(page.getByText(/East round · Hand 1/)).toBeVisible();
  await expect(page).toHaveURL(/\/play\/game/);
  await expectCurrentNav(page, 'Play a Game');
  await expectNoA11yViolations(page);
});
