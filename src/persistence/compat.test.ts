/**
 * Data saved by feature 001 loads exactly as before (contract HS-1, SC-HK-007). The fixtures were
 * captured from a feature 001 build by scripts/capture-saves.mjs and must never be regenerated.
 */
import { describe, expect, it } from 'vitest';
import game from './fixtures/feature-001/game.json';
import practice from './fixtures/feature-001/practice.json';
import progress from './fixtures/feature-001/progress.json';
import settings from './fixtures/feature-001/settings.json';
import { KEY_PREFIX, memoryStorage } from './storage';
import type { StorageAdapter, StorageKey } from './storage';
import { gameStore, practiceStore, progressStore, settingsStore } from './stores';

function adapterWith(key: StorageKey, envelope: unknown): StorageAdapter {
  const a = memoryStorage(true);
  a.write(key, JSON.stringify(envelope));
  return a;
}

describe('saves from feature 001 (HS-1)', () => {
  it.each([
    ['progress', progress, (a: StorageAdapter) => progressStore(a, progress.data.contentVersion)],
    ['settings', settings, settingsStore],
    ['practice', practice, practiceStore],
    ['game', game, gameStore],
  ] as const)('%s loads unchanged, with no notice', (key, envelope, store) => {
    const loaded = store(adapterWith(key, envelope)).load();
    expect(loaded.notice).toBeUndefined();
    expect(loaded.value).toEqual(envelope.data);
  });

  it('uses the same storage keys as before', () => {
    expect(KEY_PREFIX).toBe('mahjong-academy:');
  });
});
