/** Device storage behind an adapter (research R10, contracts/persistence.md). */

export const KEY_PREFIX = 'mahjong-academy:';

export type StorageKey =
  'progress' | 'practice' | 'game' | 'practice-hk' | 'game-hk' | 'settings' | `corrupt:${string}`;
export type WriteResult = 'ok' | 'quotaExceeded' | 'unavailable';

export interface StorageAdapter {
  read: (key: StorageKey) => string | null;
  write: (key: StorageKey, value: string) => WriteResult;
  remove: (key: StorageKey) => void;
  /** Keys currently stored (without the prefix). */
  keys: () => string[];
  /** False for the in-memory fallback: nothing survives a reload. */
  readonly persistent: boolean;
}

/** In-memory storage. `persistent` is false for the real fallback; tests may pass true. */
export function memoryStorage(persistent = false): StorageAdapter {
  const data = new Map<string, string>();
  return {
    persistent,
    read: (key) => data.get(key) ?? null,
    write: (key, value) => {
      data.set(key, value);
      return 'ok';
    },
    remove: (key) => void data.delete(key),
    keys: () => [...data.keys()],
  };
}

function isQuotaError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  );
}

/**
 * Uses the given Storage (normally window.localStorage) if it can be read and written; otherwise
 * falls back to memory, for example in some private-browsing modes or when storage is disabled.
 */
export function createStorage(storage: Storage | undefined = safeLocalStorage()): StorageAdapter {
  if (!storage) return memoryStorage();
  try {
    const probe = `${KEY_PREFIX}probe`;
    storage.setItem(probe, '1');
    storage.getItem(probe);
    storage.removeItem(probe);
  } catch (err) {
    if (!isQuotaError(err)) return memoryStorage();
  }
  return {
    persistent: true,
    read: (key) => {
      try {
        return storage.getItem(KEY_PREFIX + key);
      } catch {
        return null;
      }
    },
    write: (key, value) => {
      try {
        storage.setItem(KEY_PREFIX + key, value);
        return 'ok';
      } catch (err) {
        return isQuotaError(err) ? 'quotaExceeded' : 'unavailable';
      }
    },
    remove: (key) => {
      try {
        storage.removeItem(KEY_PREFIX + key);
      } catch {
        /* ignore */
      }
    },
    keys: () => {
      const out: string[] = [];
      try {
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k?.startsWith(KEY_PREFIX)) out.push(k.slice(KEY_PREFIX.length));
        }
      } catch {
        /* ignore */
      }
      return out;
    },
  };
}

function safeLocalStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}
