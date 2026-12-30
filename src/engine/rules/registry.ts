/**
 * Every rule set the app offers, by id (research R1). Code that doesn't know the variant in
 * advance (a saved hand, a lesson, the learner's choice) looks its rule set up here rather than
 * importing one directly.
 */
import { chineseClassical } from '@/engine/rulesets/chinese-classical';
import { hongKong } from '@/engine/rulesets/hong-kong';
import type { RuleSet, RuleSetId } from './types';

/** In display order. */
export const RULE_SETS: readonly RuleSet[] = [chineseClassical, hongKong];

export function getRuleSet(id: RuleSetId): RuleSet {
  const found = RULE_SETS.find((r) => r.id === id);
  if (!found) throw new Error(`No rule set "${id}"`);
  return found;
}

export function isRuleSetId(id: unknown): id is RuleSetId {
  return RULE_SETS.some((r) => r.id === id);
}
