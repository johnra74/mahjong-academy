/**
 * Typed stores over the storage adapter (contracts/persistence.md).
 * The game store is added in task T160, where Game is defined.
 */
import { DEFAULT_SETTINGS } from '@/domain/settings';
import type { Settings } from '@/domain/settings';
import type { LearnerProgress } from '@/learning/content/types';
import { readEnvelope, writeEnvelope } from './envelope';
import type { Migration, Sanitizer } from './envelope';
import type { StorageAdapter, StorageKey, WriteResult } from './storage';
import type { GameSnapshot, PracticeSession } from '@/engine/game/session';
import type { RuleSetId } from '@/engine/rules/types';
import {
  forRuleSet,
  sanitizeGame,
  sanitizePractice,
  sanitizeProgress,
  sanitizeSettings,
} from './validators';

export type LoadNotice = 'notPersistent' | 'recoveredPartial' | 'reset';

export interface Store<T> {
  load: () => { value: T; notice?: LoadNotice };
  save: (value: T) => WriteResult;
  clear: () => void;
}

export interface StoreOptions<T> {
  schemaVersion: number;
  defaultValue: () => T;
  sanitize: Sanitizer<T>;
  migrations?: Record<number, Migration>;
}

export function createStore<T>(
  adapter: StorageAdapter,
  key: StorageKey,
  opts: StoreOptions<T>,
): Store<T> {
  const backup = (raw: string | null) => {
    if (raw !== null) adapter.write(`corrupt:${key}:${new Date().toISOString()}`, raw);
  };
  return {
    load() {
      const raw = adapter.read(key);
      const outcome = readEnvelope(raw, opts);
      const notPersistent = adapter.persistent ? {} : { notice: 'notPersistent' as const };
      switch (outcome.status) {
        case 'empty':
          return { value: opts.defaultValue(), ...notPersistent };
        case 'ok':
          return { value: outcome.value, ...notPersistent };
        case 'recovered':
          backup(raw);
          return { value: outcome.value, notice: 'recoveredPartial' };
        case 'unreadable':
          backup(raw);
          adapter.remove(key);
          return { value: opts.defaultValue(), notice: 'reset' };
      }
    },
    save(value) {
      // Re-sanitize on save so only documented fields are ever written (S-5).
      const clean = opts.sanitize(value);
      return adapter.write(key, writeEnvelope(opts.schemaVersion, clean ? clean.value : value));
    },
    clear() {
      adapter.remove(key);
    },
  };
}

export const PROGRESS_SCHEMA_VERSION = 1;
export const SETTINGS_SCHEMA_VERSION = 1;

export function progressStore(
  adapter: StorageAdapter,
  contentVersion = 'unknown',
): Store<LearnerProgress> {
  return createStore<LearnerProgress>(adapter, 'progress', {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    defaultValue: () => ({ lessons: {}, modulesTestedOut: [], contentVersion }),
    sanitize: sanitizeProgress(contentVersion),
  });
}

export function settingsStore(adapter: StorageAdapter): Store<Settings> {
  return createStore<Settings>(adapter, 'settings', {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    defaultValue: () => ({ ...DEFAULT_SETTINGS }),
    sanitize: sanitizeSettings,
  });
}

export const PRACTICE_SCHEMA_VERSION = 1;

/** Each rule set's practice hand and game have their own key (FR-HK-019). */
const PRACTICE_KEY: Record<RuleSetId, StorageKey> = {
  'chinese-classical': 'practice',
  'hong-kong': 'practice-hk',
};
const GAME_KEY: Record<RuleSetId, StorageKey> = {
  'chinese-classical': 'game',
  'hong-kong': 'game-hk',
};

/** The practice hand in progress, saved after every action (FR-040, S-6). */
export function practiceStore(
  adapter: StorageAdapter,
  ruleSet: RuleSetId = 'chinese-classical',
): Store<PracticeSession | null> {
  return createStore<PracticeSession | null>(adapter, PRACTICE_KEY[ruleSet], {
    schemaVersion: PRACTICE_SCHEMA_VERSION,
    defaultValue: () => null,
    sanitize: forRuleSet(sanitizePractice, (v) => v?.hand.ruleSetId, ruleSet),
  });
}

export const GAME_SCHEMA_VERSION = 1;

/** The game in progress, saved at the start of every hand (S-6). */
export function gameStore(
  adapter: StorageAdapter,
  ruleSet: RuleSetId = 'chinese-classical',
): Store<GameSnapshot | null> {
  return createStore<GameSnapshot | null>(adapter, GAME_KEY[ruleSet], {
    schemaVersion: GAME_SCHEMA_VERSION,
    defaultValue: () => null,
    // A game saved before feature 002 has no rule-set id: it is Chinese Classical.
    sanitize: forRuleSet(
      sanitizeGame,
      (v) =>
        v ? (v.game.currentHand?.ruleSetId ?? v.game.ruleSetId ?? 'chinese-classical') : undefined,
      ruleSet,
    ),
  });
}
