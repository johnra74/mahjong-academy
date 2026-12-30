/** Set (meld) validation (contract R-2, FR-022, Rules Reference "Sets"). */
import { getKind, kindOf } from '@/domain/tiles';
import type { SuitKind, TileId, TileKind, TileKindId } from '@/domain/tiles';
import { CC_RULE_TABLE } from './ruleIds';
import { fail, ok } from './types';
import type { MeldType, Result, RuleIdTable } from './types';

const SIZE: Record<MeldType, number> = { pair: 2, chow: 3, pung: 3, kong: 4 };

function sameKind(kinds: readonly TileKind[]): boolean {
  return kinds.every((k) => k.id === kinds[0]?.id);
}

function checkChow(kinds: readonly TileKind[], RULE_IDS: RuleIdTable): Result<{ type: MeldType }> {
  const suited = kinds.filter((k): k is SuitKind => k.category === 'suit');
  if (suited.length !== kinds.length) return fail(RULE_IDS.MELD_CHOW_SUITS_ONLY);
  if (new Set(suited.map((k) => k.suit)).size !== 1)
    return fail(RULE_IDS.MELD_CHOW, { reason: 'mixedSuits' });
  const ranks = suited.map((k) => k.rank).sort((x, y) => x - y);
  const [a = 0, b = 0, c = 0] = ranks;
  if (b === a + 1 && c === b + 1) return ok({ type: 'chow' });
  // 8-9-1 and 9-1-2 would be consecutive only if ranks wrapped past 9.
  const key = ranks.join(',');
  if (key === '1,8,9' || key === '1,2,9') return fail(RULE_IDS.MELD_CHOW_NO_WRAP);
  return fail(RULE_IDS.MELD_CHOW, { reason: 'notConsecutive' });
}

/**
 * Checks whether the tiles form the requested set, or (with no type) any set. Each failure names
 * the specific rule broken, so lessons and the coach can explain it.
 */
export function validateMeld(
  tiles: readonly (TileId | TileKindId)[],
  type?: MeldType,
  /** The rule set's ids to cite; Chinese Classical's unless a rule set is given. */
  RULE_IDS: RuleIdTable = CC_RULE_TABLE,
): Result<{ type: MeldType }> {
  const kinds = tiles.map((t) => getKind(kindOf(t)));
  if (kinds.some((k) => k.category === 'bonus')) return fail(RULE_IDS.MELD_NO_BONUS);

  if (type) {
    if (kinds.length !== SIZE[type])
      return fail(RULE_IDS.MELD_SIZE, { type, size: String(kinds.length) });
    if (type === 'chow') return checkChow(kinds, RULE_IDS);
    return sameKind(kinds) ? ok({ type }) : fail(RULE_IDS.MELD_SAME_KIND, { type });
  }

  switch (kinds.length) {
    case 2:
      return sameKind(kinds)
        ? ok({ type: 'pair' })
        : fail(RULE_IDS.MELD_SAME_KIND, { type: 'pair' });
    case 3:
      return sameKind(kinds) ? ok({ type: 'pung' }) : checkChow(kinds, RULE_IDS);
    case 4:
      return sameKind(kinds)
        ? ok({ type: 'kong' })
        : fail(RULE_IDS.MELD_SAME_KIND, { type: 'kong' });
    default:
      return fail(RULE_IDS.MELD_SIZE, { size: String(kinds.length) });
  }
}
