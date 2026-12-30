# Contract: Persistence Changes for Hong Kong

Extends [feature 001's persistence contract](../../001-mahjong-learning-platform/contracts/persistence.md).
Keys and fields are in [data-model.md](../data-model.md) §5.

## Changes

- `StorageKey` adds `'practice-hk' | 'game-hk'`.
- `practiceStore(adapter, ruleSet)` and `gameStore(adapter, ruleSet)` choose the key:
  `practice`/`game` for Chinese Classical and `practice-hk`/`game-hk` for Hong Kong. Existing
  callers default to Chinese Classical.
- `Settings.ruleSets` is optional. The sanitizer accepts only known `RuleSetId` values and drops
  anything else (S-3).
- `sanitizeHandState` accepts both rule-set ids. A store rejects a value whose rule set doesn't
  match its key, with the usual corrupt-copy and `reset` notice (S-3).

## Guarantees (tested)

| # | Guarantee | Spec |
|---|-----------|------|
| HS-1 | Values saved by feature 001 load exactly as before: Chinese Classical practice hand, game, progress and settings. Fixtures taken from feature 001 builds are kept as test data. | SC-HK-007 |
| HS-2 | A Hong Kong practice hand and a Chinese Classical practice hand can both be saved, and each resumes from its own key. The same holds for games. | FR-HK-019 |
| HS-3 | The rule-set choice for Practice and for Play is saved in settings and restored after a reload. | FR-HK-019 |
| HS-4 | S-5 still holds: the allow-list (unit and end-to-end) includes only the new documented fields. | FR-HK-021 |
| HS-5 | A `practice-hk` value whose `hand.ruleSetId` is `chinese-classical` (or the reverse) is set aside as corrupt and never played under the wrong rules. | FR-HK-007 |
