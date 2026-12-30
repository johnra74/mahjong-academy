import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RULE_SETS } from './registry';
import { ALL_RULE_IDS, CC_RULES, HK_RULES, HK_RULE_TABLE, isRuleId } from './ruleIds';

const root = resolve(import.meta.dirname, '../../..');
const anchorsOf = (path: string) =>
  new Set(
    [...readFileSync(resolve(root, path), 'utf8').matchAll(/\{#([A-Z0-9-]+)\}/g)].map((m) => m[1]),
  );
const anchors = anchorsOf('docs/rules/chinese-classical.md');

describe('rule ids (contract R-7)', () => {
  it('every RULE_IDS value has a section in the Rules Reference', () => {
    const missing = ALL_RULE_IDS.filter((id) => !anchors.has(id));
    expect(missing).toEqual([]);
  });

  it('ids are unique and well formed', () => {
    expect(new Set(ALL_RULE_IDS).size).toBe(ALL_RULE_IDS.length);
    for (const id of ALL_RULE_IDS) expect(id).toMatch(/^CC-[A-Z0-9-]+$/);
  });

  it('recognises known ids', () => {
    expect(isRuleId('CC-MELD-CHOW')).toBe(true);
    expect(isRuleId('CC-NOPE')).toBe(false);
  });
});

describe('rule ids per rule set (research R7, contract HR-4)', () => {
  it("every rule set's ids have a section in its own Rules Reference", () => {
    for (const r of RULE_SETS) {
      const own = anchorsOf(r.rulesDocument);
      const missing = Object.values(r.ruleIds).filter((id) => !own.has(id));
      expect(missing, r.id).toEqual([]);
    }
  });

  // Hong Kong is not in RULE_SETS until its rule set exists (Phase 4), so its document is
  // checked directly: every id has a section, and every section has an id.
  it('the Hong Kong ids match the sections of docs/rules/hong-kong.md one to one', () => {
    const own = [...anchorsOf('docs/rules/hong-kong.md')].filter(
      (a): a is string => a !== undefined && !a.startsWith('HK-EX-'),
    );
    const ids = Object.values(HK_RULES);
    expect(ids.filter((id) => !own.includes(id))).toEqual([]);
    expect(own.filter((a) => !(ids as string[]).includes(a))).toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(HK_RULE_TABLE.WIN_MINIMUM_FAAN).toBe('HK-WIN-MINIMUM-FAAN');
  });

  it('no table holds another variant’s ids', () => {
    expect(Object.values(HK_RULES).filter((id) => !id.startsWith('HK-'))).toEqual([]);
    expect(Object.values(CC_RULES).filter((id) => !id.startsWith('CC-'))).toEqual([]);
  });

  it('every rule set with a minimum to win names the rule for it', () => {
    for (const r of RULE_SETS)
      if (r.minimumToWin > 0) expect(r.ruleIds.WIN_MINIMUM_FAAN, r.id).toBeDefined();
  });

  it('the Chinese Classical ids are exactly those of feature 001', () => {
    expect(CC_RULES).toMatchSnapshot();
  });
});
