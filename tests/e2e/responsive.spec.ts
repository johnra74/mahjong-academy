import { expect, test, type Page } from '@playwright/test';

// U-3 / FR-053: no horizontal page scrolling on any route at the smallest phone size or in phone
// landscape; the practice hand wraps instead of scrolling. V13: with reduced motion on, the
// demonstrations change step without moving tiles.

test.beforeEach(({ browserName: _ }, info) => {
  test.skip(
    !['desktop-chromium', 'desktop-webkit', 'desktop-firefox'].includes(info.project.name),
    'Sizes are set by the test; one run per engine',
  );
});

const ROUTES = [
  '/',
  '/learn',
  '/learn/m1/m1-l3-the-table',
  '/learn/m3/m3-l5-valid-or-not',
  '/learn/m8/m8-l3-pairs-and-bonus-tiles',
  '/learn/m4/m4-l3-breaking-and-dealing',
  '/learn/m2/test-out',
  '/tiles',
  '/glossary',
  '/rules',
  '/rules/chinese-classical',
  '/rules/hong-kong',
  '/rules/compare',
  '/learn/hk/hk-l2-everyday-faan?unlock=all',
  '/learn/hk/hk-l5-who-pays?unlock=all',
  '/learn/hk/test-out?unlock=all',
  '/practice?seed=33&pace=instant',
  '/play',
  '/progress',
  '/progress/review',
  '/no-such-page',
];

const SIZES = [
  { name: 'phone portrait', width: 320, height: 640 },
  { name: 'phone landscape', width: 640, height: 360 },
];

async function overflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

for (const size of SIZES) {
  test(`no horizontal scrolling on any route, ${size.name} (${size.width}×${size.height})`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const route of ROUTES) {
      const sep = route.includes('?') ? '&' : '?';
      await page.goto(`${route}${sep}unlock=all`);
      await expect(page.locator('main h1, main h2').first()).toBeVisible();
      // Walk a lesson forward a few steps too: demonstrations and exercises are wider.
      if (route.startsWith('/learn/m')) {
        for (let i = 0; i < 5; i++) {
          const next = page.getByRole('button', { name: 'Continue' });
          if ((await next.count()) === 0 || !(await next.isEnabled())) break;
          await next.click();
          expect(await overflow(page), `${route}, step ${i + 2}`).toBeLessThanOrEqual(0);
        }
      }
      expect(await overflow(page), route).toBeLessThanOrEqual(0);
    }
  });
}

test('the practice hand wraps onto two rows at 320 px instead of scrolling (FR-053)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/practice?seed=33&pace=instant');
  const tiles = page.getByRole('list', { name: 'Your hand' }).getByRole('button');
  await expect(tiles).toHaveCount(14);
  const tops = await tiles.evaluateAll((els) =>
    els.map((el) => Math.round(el.getBoundingClientRect().top)),
  );
  expect(new Set(tops).size, 'rows of tiles in the hand').toBeGreaterThanOrEqual(2);
  const rack = page.getByRole('list', { name: 'Your hand' });
  const scrolls = await rack.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(scrolls, 'the hand scrolls sideways').toBe(false);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

/**
 * Moves the demonstration one step on and reports whether any tile slid across the screen.
 * Motion measures a layout change by first writing each tile's starting offset as an inline
 * transform. Then it either animates through in-between offsets (movement) or, with reduced
 * motion, jumps straight to `none`. So a tile moved if it took more than one offset. Watching the
 * style changes, rather than sampling frames, also works when a busy machine draws few frames.
 */
async function tilesMovedOnNextStep(page: Page): Promise<boolean> {
  const demo = page.getByRole('region', { name: 'Demonstration' });
  await expect(demo.getByRole('button', { name: /Next/ })).toBeEnabled();
  return demo.evaluate(
    (root) =>
      new Promise<boolean>((resolve) => {
        const offsets = new Map<Element, Set<string>>();
        const observer = new MutationObserver((records) => {
          for (const r of records) {
            if (!(r.target instanceof HTMLElement) || r.target.tagName !== 'LI') continue;
            const t = r.target.style.transform;
            if (t === '' || t === 'none') continue;
            const seen = offsets.get(r.target) ?? new Set<string>();
            seen.add(t);
            offsets.set(r.target, seen);
          }
        });
        observer.observe(root, { subtree: true, attributes: true, attributeFilter: ['style'] });
        const next = [...root.querySelectorAll('button')].find((b) =>
          /Next/.test(b.textContent ?? ''),
        );
        next?.click();
        setTimeout(() => {
          observer.disconnect();
          resolve([...offsets.values()].some((seen) => seen.size > 1));
        }, 800);
      }),
  );
}

async function openPungDemo(page: Page) {
  await page.goto('/learn/m3/m3-l2-pungs?unlock=all');
  for (let i = 0; i < 8; i++) {
    // Wait for each step to render before looking at it.
    await expect(page.getByText(new RegExp(`^Step ${i + 1} of \\d+:`))).toBeVisible();
    if (await page.getByRole('region', { name: 'Demonstration' }).isVisible()) break;
    await page.getByRole('button', { name: 'Continue' }).click();
  }
  await expect(page.getByRole('region', { name: 'Demonstration' })).toBeVisible();
}

test('demonstrations move tiles normally, and not at all with reduced motion (V13)', async ({
  page,
  browser,
  baseURL,
}) => {
  await openPungDemo(page);
  expect(await tilesMovedOnNextStep(page), 'tiles animate without reduced motion').toBe(true);

  // A fresh browser profile, so the lesson starts from the beginning again rather than resuming.
  const context = await browser.newContext({
    reducedMotion: 'reduce',
    ...(baseURL ? { baseURL } : {}),
  });
  const reduced = await context.newPage();
  await openPungDemo(reduced);
  expect(await tilesMovedOnNextStep(reduced), 'tiles animate with reduced motion').toBe(false);
  await expect(reduced.getByText('Three North Winds: a Pung.')).toBeVisible();
  await context.close();
});
