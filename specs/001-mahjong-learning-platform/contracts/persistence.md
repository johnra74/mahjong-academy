# Contract: On-Device Persistence

**Folder**: `src/persistence/`. **Consumers**: the app providers (`src/app/`) only. The
learning and engine layers never import this module.

```ts
export interface StorageAdapter {
  read(key: StorageKey): string | null;
  write(key: StorageKey, value: string): 'ok' | 'quotaExceeded' | 'unavailable';
  remove(key: StorageKey): void;
  readonly persistent: boolean;               // false for the in-memory fallback
}
export function createStorage(): StorageAdapter; // localStorage if it works, otherwise in-memory (research R10)

export type StorageKey = 'progress' | 'practice' | 'game' | 'settings'; // stored with the "mahjong-academy:" prefix
export interface Envelope<T> { schemaVersion: number; savedAt: string; data: T }

export interface Store<T> {
  load(): { value: T; notice?: 'notPersistent' | 'recoveredPartial' | 'reset' };
  save(value: T): 'ok' | 'quotaExceeded' | 'unavailable';
  clear(): void;                                 // FR-046 (reset progress)
}
export function progressStore(a: StorageAdapter): Store<LearnerProgress>;
export function practiceStore(a: StorageAdapter): Store<PracticeSession | null>;
export function gameStore(a: StorageAdapter): Store<Game | null>;
export function settingsStore(a: StorageAdapter): Store<Settings>;
```

## Stored format (version 1)

```json
{
  "schemaVersion": 1,
  "savedAt": "2026-12-28T10:15:00.000Z",
  "data": {
    "lessons": { "m1-l1-what-is-mahjong": { "status": "completed", "bestScore": 1, "attempts": 1, "wrongQuestionIds": [] } },
    "modulesTestedOut": [],
    "currentPosition": { "lessonId": "m1-l2-objective", "step": 0 },
    "contentVersion": "2026.12.0"
  }
}
```

## Guarantees

| # | Guarantee | Spec |
|---|-----------|------|
| S-1 | A value saved and then loaded is identical (property test). | FR-044, SC-010 |
| S-2 | If `localStorage` is missing or throws, the app keeps working, `persistent` is `false`, and the UI shows a notice saying progress will not be saved. | Edge case |
| S-3 | Invalid JSON or a failed validation never throws to the UI. The raw value is copied to `mahjong-academy:corrupt:<iso>`, the valid parts are kept, and `notice: 'recoveredPartial'` (or `'reset'`) is returned. | Edge case |
| S-4 | A value stored at an older `schemaVersion` is migrated step by step. There is a test fixture for every version that has ever shipped. | Edge case |
| S-5 | Stored data contains no personal information and is never sent over the network. | FR-047, VII.5 |
| S-6 | `practice` is saved after every learner action. `game` is saved at the start of every hand. | FR-040 |
