import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '@/domain/settings';
import type { LearnerProgress } from '@/learning/content/types';
import { createStore } from './stores';
import { practiceStore, progressStore, settingsStore } from './stores';
import { dealHand } from '@/engine/game/deal';
import type { PracticeSession } from '@/engine/game/session';
import { chineseClassical } from '@/engine/rulesets/chinese-classical';
import { hongKong } from '@/engine/rulesets/hong-kong';
import type { RuleSet } from '@/engine/rules/types';
import { KEY_PREFIX, createStorage, memoryStorage } from './storage';
import type { StorageAdapter, StorageKey } from './storage';

const progress = (overrides: Partial<LearnerProgress> = {}): LearnerProgress => ({
  lessons: {},
  modulesTestedOut: [],
  contentVersion: 'test',
  ...overrides,
});

function throwingStorage(on: 'none' | 'access' | 'setItem' | 'quota'): Storage {
  const data = new Map<string, string>();
  const quota = () => {
    const e = new Error('quota');
    e.name = 'QuotaExceededError';
    throw e;
  };
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    getItem: (k: string) => {
      if (on === 'access') throw new Error('denied');
      return data.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (on === 'setItem') throw new Error('denied');
      if (on === 'quota' && !k.includes('probe')) quota();
      data.set(k, v);
    },
    removeItem: (k: string) => void data.delete(k),
  };
}

describe('createStorage (S-2)', () => {
  it('uses localStorage when it works', () => {
    const storage = throwingStorage('none');
    const adapter = createStorage(storage);
    expect(adapter.persistent).toBe(true);
    expect(adapter.write('settings', 'x')).toBe('ok');
    expect(storage.getItem(`${KEY_PREFIX}settings`)).toBe('x');
    expect(adapter.keys()).toEqual(['settings']);
    adapter.remove('settings');
    expect(adapter.read('settings')).toBeNull();
  });

  it('falls back to memory when localStorage throws on access or setItem', () => {
    for (const mode of ['access', 'setItem'] as const) {
      const adapter = createStorage(throwingStorage(mode));
      expect(adapter.persistent).toBe(false);
      expect(adapter.write('progress', 'v')).toBe('ok');
      expect(adapter.read('progress')).toBe('v');
    }
  });

  it('falls back to memory when there is no localStorage at all', () => {
    expect(createStorage(undefined).persistent).toBe(false);
  });

  it('reports quotaExceeded', () => {
    const adapter = createStorage(throwingStorage('quota'));
    expect(adapter.persistent).toBe(true);
    expect(adapter.write('progress', 'v')).toBe('quotaExceeded');
  });
});

describe('progressStore', () => {
  it('round-trips any valid progress value (S-1, property)', () => {
    const record = fc.record(
      {
        status: fc.constantFrom('inProgress' as const, 'completed' as const),
        bestScore: fc.double({ min: 0, max: 1, noNaN: true }),
        attempts: fc.nat(50),
        wrongQuestionIds: fc.array(fc.string({ minLength: 1, maxLength: 8 })),
        lastStep: fc.nat(20),
      },
      { requiredKeys: ['status', 'attempts', 'wrongQuestionIds'] },
    );
    fc.assert(
      fc.property(fc.dictionary(fc.stringMatching(/^m[1-8]-l\d-[a-z]+$/), record), (lessons) => {
        const store = progressStore(memoryStorage(true));
        const value = progress({ lessons, currentPosition: { lessonId: 'm1-l1-x', step: 2 } });
        expect(store.save(value)).toBe('ok');
        expect(store.load()).toEqual({ value });
      }),
    );
  });

  it('returns the default with no notice when nothing is stored', () => {
    const store = progressStore(memoryStorage(true), 'v1');
    expect(store.load()).toEqual({ value: progress({ contentVersion: 'v1' }) });
  });

  it('adds a notPersistent notice for the in-memory fallback', () => {
    const store = progressStore(createStorage(undefined), 'v1');
    expect(store.load().notice).toBe('notPersistent');
  });

  it('backs up invalid JSON and resets (S-3)', () => {
    const adapter = memoryStorage(true);
    adapter.write('progress', '{not json');
    const store = progressStore(adapter, 'v1');
    const loaded = store.load();
    expect(loaded.notice).toBe('reset');
    expect(loaded.value).toEqual(progress({ contentVersion: 'v1' }));
    expect(adapter.keys().some((k) => k.startsWith('corrupt:progress:'))).toBe(true);
  });

  it('keeps the valid parts of partly invalid data (S-3)', () => {
    const adapter = memoryStorage(true);
    adapter.write(
      'progress',
      JSON.stringify({
        schemaVersion: 1,
        savedAt: new Date().toISOString(),
        data: {
          lessons: {
            'm1-l1-a': { status: 'completed', bestScore: 1, attempts: 1, wrongQuestionIds: [] },
            'm1-l2-b': { status: 'bogus', attempts: 'x' },
          },
          modulesTestedOut: ['m1', 'm99'],
          contentVersion: 'v1',
        },
      }),
    );
    const loaded = progressStore(adapter, 'v1').load();
    expect(loaded.notice).toBe('recoveredPartial');
    expect(Object.keys(loaded.value.lessons)).toEqual(['m1-l1-a']);
    expect(loaded.value.modulesTestedOut).toEqual(['m1']);
    expect(adapter.keys().some((k) => k.startsWith('corrupt:progress:'))).toBe(true);
  });

  it('only stores documented fields; unknown keys are rejected (S-5)', () => {
    const adapter = memoryStorage(true);
    const store = progressStore(adapter, 'v1');
    const sneaky = { ...progress(), email: 'someone@example.com' } as LearnerProgress;
    store.save(sneaky);
    const raw = JSON.parse(adapter.read('progress') ?? '{}') as { data: Record<string, unknown> };
    expect(Object.keys(raw.data).sort()).toEqual(['contentVersion', 'lessons', 'modulesTestedOut']);
    const lessonExtra = progress({
      lessons: {
        'm1-l1-a': { status: 'completed', attempts: 1, wrongQuestionIds: [], name: 'x' } as never,
      },
    });
    store.save(lessonExtra);
    const raw2 = JSON.parse(adapter.read('progress') ?? '{}') as {
      data: { lessons: Record<string, Record<string, unknown>> };
    };
    expect(Object.keys(raw2.data.lessons['m1-l1-a'] ?? {}).sort()).toEqual([
      'attempts',
      'status',
      'wrongQuestionIds',
    ]);
  });

  it('clear() removes saved progress (FR-046)', () => {
    const adapter = memoryStorage(true);
    const store = progressStore(adapter, 'v1');
    store.save(progress({ modulesTestedOut: ['m1'] }));
    store.clear();
    expect(store.load().value.modulesTestedOut).toEqual([]);
  });
});

describe('settingsStore', () => {
  it('round-trips settings and defaults when missing', () => {
    const store = settingsStore(memoryStorage(true));
    expect(store.load().value).toEqual(DEFAULT_SETTINGS);
    store.save({ pace: 'slow', coachingInPlay: true });
    expect(store.load().value).toEqual({ pace: 'slow', coachingInPlay: true });
  });
});

describe('migrations (S-4)', () => {
  it('migrates an older schema version step by step', () => {
    const adapter: StorageAdapter = memoryStorage(true);
    const key: StorageKey = 'settings';
    adapter.write(
      key,
      JSON.stringify({ schemaVersion: 1, savedAt: '2026-01-01T00:00:00.000Z', data: { a: 1 } }),
    );
    const store = createStore<{ a: number; b: number; c: number }>(adapter, key, {
      schemaVersion: 3,
      defaultValue: () => ({ a: 0, b: 0, c: 0 }),
      sanitize: (d) => {
        const v = d as { a?: unknown; b?: unknown; c?: unknown };
        return typeof v.a === 'number' && typeof v.b === 'number' && typeof v.c === 'number'
          ? { value: { a: v.a, b: v.b, c: v.c }, dropped: false }
          : null;
      },
      migrations: {
        1: (d) => ({ ...(d as object), b: 2 }),
        2: (d) => ({ ...(d as object), c: 3 }),
      },
    });
    expect(store.load()).toEqual({ value: { a: 1, b: 2, c: 3 } });
  });

  it('treats data from a newer app version as unreadable', () => {
    const adapter = memoryStorage(true);
    adapter.write('progress', JSON.stringify({ schemaVersion: 99, savedAt: 'x', data: {} }));
    expect(progressStore(adapter, 'v1').load().notice).toBe('reset');
  });
});

describe('practiceStore (FR-040)', () => {
  const session = (): PracticeSession => {
    const hand = dealHand(
      { seed: 4, dealer: 'east', roundWind: 'east', humanSeat: 'south' },
      chineseClassical,
    );
    return {
      hand,
      handOrder: [...hand.players.south.concealed].reverse(),
      undoStack: [],
      coachingOn: true,
      pace: 'normal',
    };
  };

  it('round-trips a session, keeping the learner’s tile order', () => {
    const a = memoryStorage(true);
    const s = session();
    practiceStore(a).save(s);
    expect(practiceStore(a).load().value).toEqual(s);
    practiceStore(a).clear();
    expect(practiceStore(a).load().value).toBeNull();
  });

  it('drops a hand that does not hold the 144 tiles, and repairs a stale order', () => {
    const a = memoryStorage(true);
    const s = session();
    const broken = structuredClone(s);
    broken.hand.players.south.concealed.push(broken.hand.players.south.concealed[0] as never);
    a.write('practice', JSON.stringify({ schemaVersion: 1, savedAt: '', data: broken }));
    expect(practiceStore(a).load()).toMatchObject({ value: null, notice: 'reset' });
    a.write(
      'practice',
      JSON.stringify({
        schemaVersion: 1,
        savedAt: '',
        data: { ...s, handOrder: ['x'], pace: 'warp' },
      }),
    );
    const r = practiceStore(a).load();
    expect(r.notice).toBe('recoveredPartial');
    expect(r.value?.handOrder).toEqual(s.hand.players.south.concealed);
    expect(r.value?.pace).toBe('normal');
  });
});

describe('gameStore (S-6)', () => {
  it('round-trips a game snapshot and drops a broken one', async () => {
    const { gameStore } = await import('./stores');
    const { startGame } = await import('@/engine/game/game');
    const { sanitizeGame } = await import('./validators');
    const game = startGame({ seed: 4, length: 'full', humanSeat: 'south' }, chineseClassical);
    const snap = { game, handOrder: [...(game.currentHand?.players.south.concealed ?? [])] };
    const a = memoryStorage(true);
    expect(gameStore(a).load().value).toBeNull();
    gameStore(a).save(snap);
    expect(gameStore(a).load().value).toEqual(snap);
    expect(sanitizeGame(null)).toEqual({ value: null, dropped: false });
    expect(sanitizeGame({ game: { ...snap.game, scores: { east: 'x' } } })).toBeNull();
    expect(sanitizeGame({ game: { ...snap.game, dealerPassesInRound: 4 } })).toBeNull();
    expect(sanitizeGame('nope')).toBeNull();
    // A damaged hand or tile order is repaired, and the problem reported.
    const order = sanitizeGame({ ...snap, handOrder: ['x'] });
    expect(order?.dropped).toBe(true);
    expect(order?.value?.handOrder).toEqual(snap.handOrder);
    const noHand = sanitizeGame({
      game: { ...snap.game, currentHand: { broken: true }, results: 'x' },
      handOrder: [],
    });
    expect(noHand?.dropped).toBe(true);
    expect(noHand?.value?.game.currentHand).toBeUndefined();
    expect(noHand?.value?.game.results).toEqual([]);
  });
});

describe('stores for each rule set (HS-2, HS-3, HS-5)', () => {
  const sessionFor = (r: RuleSet, seed: number): PracticeSession => {
    const hand = dealHand({ seed, dealer: 'east', roundWind: 'east', humanSeat: 'south' }, r);
    return {
      hand,
      handOrder: [...hand.players.south.concealed],
      undoStack: [],
      coachingOn: true,
      pace: 'normal',
    };
  };

  it('keeps a Hong Kong and a Chinese Classical practice hand side by side (HS-2)', () => {
    const a = memoryStorage(true);
    const cc = sessionFor(chineseClassical, 4);
    const hk = sessionFor(hongKong, 5);
    practiceStore(a).save(cc);
    practiceStore(a, 'hong-kong').save(hk);
    expect(a.keys().sort()).toEqual(['practice', 'practice-hk']);
    expect(practiceStore(a).load().value).toEqual(cc);
    expect(practiceStore(a, 'chinese-classical').load().value).toEqual(cc);
    expect(practiceStore(a, 'hong-kong').load().value).toEqual(hk);
  });

  it('keeps a game for each rule set (HS-2)', async () => {
    const { gameStore } = await import('./stores');
    const { startGame } = await import('@/engine/game/game');
    const a = memoryStorage(true);
    const snap = (r: RuleSet) => {
      const game = startGame({ seed: 7, length: 'eastOnly', humanSeat: 'south' }, r);
      return { game, handOrder: [...(game.currentHand?.players.south.concealed ?? [])] };
    };
    const cc = snap(chineseClassical);
    const hk = snap(hongKong);
    gameStore(a).save(cc);
    gameStore(a, 'hong-kong').save(hk);
    expect(gameStore(a).load().value).toEqual(cc);
    expect(gameStore(a, 'hong-kong').load().value).toEqual(hk);
    expect(hk.game.ruleSetId).toBe('hong-kong');
    expect(cc.game.ruleSetId).toBe('chinese-classical');
    // Between games the hand is gone: the game's own rule set still files it (HS-2).
    const { currentHand: _h, ...finished } = hk.game;
    const over = { game: { ...finished, status: 'finished' as const }, handOrder: [] };
    gameStore(a, 'hong-kong').save(over);
    expect(gameStore(a, 'hong-kong').load().value).toEqual(over);
    gameStore(a, 'hong-kong').save(hk);
    // A game filed under the other rule set is set aside, never played (HS-5).
    a.write('game', a.read('game-hk') ?? '');
    expect(gameStore(a).load()).toMatchObject({ value: null, notice: 'reset' });
  });

  it('sets aside a hand saved under the other rule set (HS-5)', () => {
    const a = memoryStorage(true);
    const envelope = (data: unknown) => JSON.stringify({ schemaVersion: 1, savedAt: '', data });
    a.write('practice-hk', envelope(sessionFor(chineseClassical, 4)));
    expect(practiceStore(a, 'hong-kong').load()).toMatchObject({ value: null, notice: 'reset' });
    a.write('practice', envelope(sessionFor(hongKong, 4)));
    expect(practiceStore(a).load()).toMatchObject({ value: null, notice: 'reset' });
    expect(a.keys().filter((k) => k.startsWith('corrupt:'))).toHaveLength(2);
    // An unknown rule set is not a hand at all.
    const odd = sessionFor(hongKong, 4);
    a.write('practice-hk', envelope({ ...odd, hand: { ...odd.hand, ruleSetId: 'riichi' } }));
    expect(practiceStore(a, 'hong-kong').load().value).toBeNull();
  });

  it('saves the rule-set choice and drops unknown ones (HS-3, S-3)', () => {
    const a = memoryStorage(true);
    const choice = {
      ...DEFAULT_SETTINGS,
      ruleSets: { practice: 'hong-kong', play: 'chinese-classical' },
    } as const;
    settingsStore(a).save(choice);
    expect(settingsStore(a).load().value).toEqual(choice);
    // The Play choice survives a reload: a new store on the same storage reads it back (HS-3).
    settingsStore(a).save({
      ...choice,
      ruleSets: { practice: 'chinese-classical', play: 'hong-kong' },
    });
    expect(settingsStore(a).load().value.ruleSets?.play).toBe('hong-kong');
    settingsStore(a).save(choice);
    a.write(
      'settings',
      JSON.stringify({
        schemaVersion: 1,
        savedAt: '',
        data: { ...choice, ruleSets: { practice: 'riichi', play: 'hong-kong' } },
      }),
    );
    const r = settingsStore(a).load();
    expect(r.notice).toBe('recoveredPartial');
    expect(r.value.ruleSets).toEqual({ practice: 'chinese-classical', play: 'hong-kong' });
    expect(settingsStore(memoryStorage(true)).load().value.ruleSets).toBeUndefined();
  });
});
