import { describe, expect, it } from 'vitest';
import { RULE_IDS } from './ruleIds';
import { fail, ok } from './types';

describe('Result helpers', () => {
  it('ok wraps a value', () => {
    expect(ok(3)).toEqual({ ok: true, value: 3 });
  });

  it('fail carries the rule id and optional params', () => {
    expect(fail(RULE_IDS.MELD_CHOW)).toEqual({ ok: false, violation: { ruleId: 'CC-MELD-CHOW' } });
    expect(fail(RULE_IDS.MELD_CHOW, { tile: 'dot-9' })).toEqual({
      ok: false,
      violation: { ruleId: 'CC-MELD-CHOW', params: { tile: 'dot-9' } },
    });
  });
});
