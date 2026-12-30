import { describe, expect, it } from 'vitest';
import { chineseClassical } from '@/engine/rulesets/chinese-classical';
import { RULE_SETS, getRuleSet, isRuleSetId } from './registry';
import type { RuleSetId } from './types';

describe('rule-set registry (research R1)', () => {
  it('returns the Chinese Classical rule set by its id', () => {
    expect(getRuleSet('chinese-classical')).toBe(chineseClassical);
  });

  it('lists the rule sets in display order, Chinese Classical first, ids unique', () => {
    expect(RULE_SETS[0]).toBe(chineseClassical);
    expect(new Set(RULE_SETS.map((r) => r.id)).size).toBe(RULE_SETS.length);
  });

  it('throws for an id it does not offer', () => {
    expect(() => getRuleSet('riichi' as RuleSetId)).toThrow(/No rule set/);
    expect(isRuleSetId('riichi')).toBe(false);
    expect(isRuleSetId('chinese-classical')).toBe(true);
  });

  it('every rule set has a valid minimum (data-model §1)', () => {
    for (const r of RULE_SETS) {
      expect(r.minimumToWin).toBeGreaterThanOrEqual(0);
      expect(r.minimumToWin).toBeLessThanOrEqual(r.limit);
      if (r.minimumToWin > 0) expect(r.ruleIds.WIN_MINIMUM_FAAN).toBeDefined();
    }
  });
});

describe('Hong Kong in the registry (T026)', () => {
  it('is registered by id, after Chinese Classical', () => {
    expect(RULE_SETS.map((r) => r.id)).toEqual(['chinese-classical', 'hong-kong']);
    expect(getRuleSet('hong-kong').scoringUnit).toBe('faan');
    expect(getRuleSet('hong-kong').minimumToWin).toBe(3);
    expect(isRuleSetId('hong-kong')).toBe(true);
    expect(isRuleSetId('riichi')).toBe(false);
  });
});
