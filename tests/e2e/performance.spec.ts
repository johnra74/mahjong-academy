import { expect, test } from '@playwright/test';

// U-4 / SC-012 and plan Performance Goals: a tile shows it is selected within 100 ms, and a
// computer player's turn (draw plus discard) at the default "normal" pace takes at most 2 s.
// Times are measured inside the page, from the click to the next painted frame, so test-runner
// overhead does not count.

test.beforeEach(({ browserName: _ }, info) => {
  test.skip(
    !['desktop-chromium', 'mobile-chromium', 'desktop-webkit', 'desktop-firefox'].includes(
      info.project.name,
    ),
    'Timing checks: one phone and three desktop engines',
  );
});

test('tile selection feedback appears within 100 ms (SC-012)', async ({ page }) => {
  await page.goto('/practice?seed=33&pace=instant');
  const rack = page.getByRole('list', { name: 'Your hand' });
  await expect(rack.getByRole('button')).toHaveCount(14);

  // From the click to the next frame after the tile is marked selected. A MutationObserver sees
  // the change as soon as React commits it.
  const times = await rack.evaluate(async (list) => {
    const out: number[] = [];
    for (const i of [0, 4, 9, 13, 2]) {
      const tile = [...list.querySelectorAll<HTMLElement>('[role="button"]')][i];
      if (!tile) continue;
      const t0 = performance.now();
      out.push(
        await new Promise<number>((resolve) => {
          const observer = new MutationObserver(() => {
            if (tile.getAttribute('aria-pressed') !== 'true') return;
            observer.disconnect();
            requestAnimationFrame(() => resolve(performance.now() - t0));
          });
          observer.observe(tile, { attributes: true });
          tile.click();
        }),
      );
      await new Promise((r) => setTimeout(r, 100));
    }
    return out;
  });
  expect(times).toHaveLength(5);
  // The median must be within 100 ms. A single slow frame on a busy test machine is tolerated, but
  // no selection may take more than twice the budget.
  const median = [...times].sort((a, b) => a - b)[2] ?? Infinity;
  expect(median, `median selection feedback ${median.toFixed(0)} ms`).toBeLessThan(100);
  for (const ms of times)
    expect(ms, `selection feedback took ${ms.toFixed(0)} ms`).toBeLessThan(200);
});

test('an opponent turn at the normal pace finishes within 2 s (plan Performance Goals)', async ({
  page,
}) => {
  // Normal is the default pace. Seed 33: the learner deals, so the first move is theirs.
  await page.goto('/practice?seed=33');
  await expect(page.getByRole('radio', { name: 'Normal' })).toBeChecked();
  const rack = page.getByRole('list', { name: 'Your hand' });
  await expect(page.getByText('— your turn: select a tile to discard')).toBeVisible();
  await rack.getByRole('button').last().click();
  const discard = page.getByRole('button', { name: /^Discard / });
  await expect(discard).toBeEnabled();

  // From the learner's discard to the next player's discard landing on the table.
  const ms = await discard.evaluate(
    (button) =>
      new Promise<number>((resolve, reject) => {
        const count = () => document.querySelectorAll('[aria-label="Discards"] li').length;
        const before = count();
        const t0 = performance.now();
        (button as HTMLButtonElement).click();
        const tick = () => {
          const elapsed = performance.now() - t0;
          if (count() >= before + 2) resolve(elapsed);
          else if (elapsed > 10_000) reject(new Error('no opponent discard within 10 s'));
          else requestAnimationFrame(tick);
        };
        tick();
      }),
  );
  expect(ms, `opponent turn took ${ms.toFixed(0)} ms`).toBeLessThanOrEqual(2000);
});
