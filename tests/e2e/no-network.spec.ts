import { expect, test, type Page } from '@playwright/test';

// FR-047, contracts/persistence.md S-5, V16: the app never talks to anyone but its own site, and
// what it stores on the device is only progress, game and settings fields.

// Requests served by the service worker would bypass page.route, so keep it out of this test.
test.use({ serviceWorkers: 'block' });

const KEY_PREFIX = 'mahjong-academy:';

// The documented fields (data-model.md; the same allow-list as persistence.test.ts, S-5).
// Progress and settings are checked exactly; the practice hand is checked against the field
// names of the engine's state types (HandState, Player, Wall, actions, melds and outcomes).
const PROGRESS_FIELDS = ['contentVersion', 'currentPosition', 'lessons', 'modulesTestedOut'];
const LESSON_FIELDS = ['attempts', 'bestScore', 'lastStep', 'status', 'wrongQuestionIds'];
const POSITION_FIELDS = ['lessonId', 'step'];
const SETTINGS_FIELDS = ['coachingInPlay', 'pace', 'reducedMotionOverride', 'ruleSets'];
const RULE_SET_FIELDS = ['play', 'practice'];
const ENVELOPE_FIELDS = ['data', 'savedAt', 'schemaVersion'];
const SEATS = ['east', 'south', 'west', 'north'];
const ENGINE_FIELDS = new Set([
  ...SEATS,
  // PracticeSession / GameSnapshot / Game
  'hand',
  'handOrder',
  'undoStack',
  'coachingOn',
  'pace',
  'game',
  'id',
  'length',
  'seed',
  'humanSeat',
  'roundWind',
  'dealer',
  'handNumber',
  'dealerPassesInRound',
  'scores',
  'results',
  'currentHand',
  'status',
  'outcome',
  // HandState, Player, Wall
  'ruleSetId',
  'players',
  'wall',
  'turn',
  'phase',
  'lastDiscard',
  'pendingClaims',
  'history',
  'kongReplacement',
  'seat',
  'controller',
  'concealed',
  'melds',
  'bonus',
  'discards',
  'taken',
  'live',
  'loose',
  'by',
  'tile',
  // Actions, claims, melds and outcomes
  'type',
  'kind',
  'tiles',
  'claimedTile',
  'claimedFrom',
  'from',
  'exposed',
  'winner',
  'winBy',
  'discarder',
  'reason',
  'meld',
  'decision',
  'claim',
  'drawn',
  'source',
  'replacement',
  'breakdown',
  'settlement',
  'payments',
  'total',
  'lines',
  'points',
  'doubles',
  'limit',
  // Feature 002 (HS-4): the rule set of a hand or game, and a faan score.
  'unit',
  'faan',
  'totalFaan',
  'meetsMinimum',
]);

function collectKeys(value: unknown, out: Set<string>): void {
  if (Array.isArray(value)) value.forEach((v) => collectKeys(v, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      out.add(k);
      collectKeys(v, out);
    }
  }
}

async function storedValues(page: Page): Promise<Record<string, string>> {
  return page.evaluate((prefix) => {
    const out: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(prefix)) out[k.slice(prefix.length)] = localStorage.getItem(k) ?? '';
    }
    return out;
  }, KEY_PREFIX);
}

test('a full journey makes no outside requests and stores only documented fields (V16)', async ({
  page,
  baseURL,
}) => {
  const own = new URL(baseURL ?? 'http://localhost:4173').origin;
  const outside: string[] = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('data:') || url.startsWith('blob:') || new URL(url).origin === own) {
      return route.continue();
    }
    outside.push(url);
    return route.abort('blockedbyclient');
  });

  // Dashboard → M1 L1.
  await page.goto('/');
  await page.getByRole('link', { name: 'Start learning' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /What is Mahjong/ })).toBeVisible();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Continue' }).click();

  // Tile gallery: open a tile's details.
  await page.goto('/tiles');
  await page.getByRole('button', { name: /^Red Dragon, tile 1 of/ }).click();
  await expect(page.getByRole('dialog', { name: 'Red Dragon' })).toBeVisible();
  await page.keyboard.press('Escape');

  // Practice: a few turns.
  await page.goto('/practice?seed=33&pace=instant');
  const rack = page.getByRole('list', { name: 'Your hand' }).getByRole('button');
  await expect(rack).toHaveCount(14);
  for (let turn = 0; turn < 3; turn++) {
    const pass = page.getByRole('region', { name: /You can claim it/ }).getByRole('button', {
      name: 'Pass',
    });
    if (await pass.isVisible()) await pass.click();
    await expect(page.getByText('— your turn: select a tile to discard')).toBeVisible();
    await rack.last().click();
    await page.getByRole('button', { name: /^Discard / }).click();
  }

  // Feature 002 (HS-4, T076): a Hong Kong practice hand, a Hong Kong lesson and the rules pages.
  // The choice is locked mid-hand, so switch from the resume screen after a reload.
  await page.reload();
  await page
    .getByRole('group', { name: 'Rules' })
    .getByRole('radio', { name: 'Hong Kong' })
    .check();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Practice table · Hong Kong rules' }),
  ).toBeVisible();
  // At instant pace a claim prompt can appear at any moment: wait for a decision, then act.
  const claim = page.getByRole('region', { name: /You can claim it/ });
  const myTurn = page.getByText('— your turn: select a tile to discard');
  for (let discards = 0, i = 0; discards < 3 && i < 30; i++) {
    await expect(claim.or(myTurn)).toBeVisible();
    await page.waitForTimeout(150);
    if (await claim.isVisible()) await claim.getByRole('button', { name: 'Pass' }).click();
    else if (await myTurn.isVisible()) {
      await rack.last().click();
      await page.getByRole('button', { name: /^Discard / }).click();
      discards++;
    }
  }
  await page.goto('/learn/hk/hk-l2-everyday-faan?unlock=all');
  await expect(page.getByRole('heading', { level: 1, name: 'Everyday faan' })).toBeVisible();
  await page.goto('/rules/compare');
  await expect(page.getByRole('heading', { level: 1, name: /what differs/i })).toBeVisible();

  // Progress.
  await page.goto('/progress');
  await expect(page.getByRole('heading', { level: 1, name: 'Your progress' })).toBeVisible();

  expect(outside, 'requests to other sites').toEqual([]);

  // What is stored: only the documented keys and fields.
  const stored = await storedValues(page);
  expect(Object.keys(stored).sort()).toEqual(
    expect.arrayContaining(['practice', 'practice-hk', 'progress', 'settings']),
  );
  for (const [key, raw] of Object.entries(stored)) {
    expect(
      ['progress', 'practice', 'game', 'practice-hk', 'game-hk', 'settings'],
      `storage key ${key}`,
    ).toContain(key);
    const envelope = JSON.parse(raw) as Record<string, unknown>;
    expect(Object.keys(envelope).sort()).toEqual(ENVELOPE_FIELDS);
    const data = envelope.data as Record<string, unknown>;
    if (key === 'progress') {
      for (const k of Object.keys(data)) expect(PROGRESS_FIELDS).toContain(k);
      for (const rec of Object.values(data.lessons as Record<string, object>))
        for (const k of Object.keys(rec)) expect(LESSON_FIELDS).toContain(k);
      if (data.currentPosition)
        for (const k of Object.keys(data.currentPosition)) expect(POSITION_FIELDS).toContain(k);
    } else if (key === 'settings') {
      for (const k of Object.keys(data)) expect(SETTINGS_FIELDS).toContain(k);
      if (data.ruleSets) expect(Object.keys(data.ruleSets).sort()).toEqual(RULE_SET_FIELDS);
    } else {
      const keys = new Set<string>();
      collectKeys(data, keys);
      // The walk really reached the hand (so the check below means something).
      expect([...keys]).toEqual(expect.arrayContaining(['players', 'history', 'wall']));
      const unknown = [...keys].filter((k) => !ENGINE_FIELDS.has(k));
      expect(unknown, `undocumented fields in ${key}`).toEqual([]);
    }
  }
});
