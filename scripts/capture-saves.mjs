/**
 * Captures what a feature 001 build saves, for the compatibility test HS-1
 * (specs/002-hong-kong-rules/tasks.md T002). Run it once against a build of the code *before*
 * feature 002 changes anything, then keep the output:
 *
 *   npm run build:e2e && npm run preview   # in another terminal
 *   node scripts/capture-saves.mjs [http://localhost:4173]
 *
 * It plays a little of a lesson, a seeded practice hand and a seeded East-round game, turns
 * coaching on, then writes every `mahjong-academy:*` key to src/persistence/fixtures/feature-001/.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4173';
const out = new URL('../src/persistence/fixtures/feature-001/', import.meta.url);
const PREFIX = 'mahjong-academy:';

const browser = await chromium.launch();
const page = await browser.newPage();

// A lesson in progress.
await page.goto(`${base}/`);
await page.getByRole('link', { name: 'Start learning' }).first().click();
for (let i = 0; i < 2; i++) {
  const label = await page.getByText(/^Step \d+ of \d+:/).textContent();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page
    .getByText(/^Step \d+ of \d+:/)
    .filter({ hasNotText: label ?? '' })
    .waitFor();
}

// A practice hand after one discard (seed 33: the learner deals).
await page.goto(`${base}/practice?seed=33&pace=instant`);
await page.getByText('— your turn: select a tile to discard').waitFor();
await page.getByRole('button', { name: /Hint/ }).click();
await page.getByRole('button', { name: /^Discard / }).click();
await page.getByRole('list', { name: 'Your hand' }).getByRole('button').nth(12).waitFor();

// A game in progress with coaching turned on (a saved setting).
await page.goto(`${base}/play?seed=21&pace=instant`);
await page.getByRole('button', { name: 'Start: East round only' }).click();
await page.getByRole('checkbox', { name: 'Coaching on' }).check();
await page.getByText('— your turn: select a tile to discard').waitFor({ timeout: 15_000 });
await page.getByRole('button', { name: /Hint/ }).click();
await page.getByRole('button', { name: /^Discard / }).click();
await page.waitForTimeout(500);

const saved = await page.evaluate((prefix) => {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k?.startsWith(prefix)) o[k.slice(prefix.length)] = localStorage.getItem(k);
  }
  return o;
}, PREFIX);
await browser.close();

mkdirSync(out, { recursive: true });
for (const [key, raw] of Object.entries(saved)) {
  writeFileSync(new URL(`${key}.json`, out), JSON.stringify(JSON.parse(raw), null, 2) + '\n');
  console.log(`wrote ${key}.json`);
}
for (const k of ['progress', 'settings', 'practice', 'game'])
  if (!(k in saved)) throw new Error(`nothing saved under ${PREFIX}${k}`);
