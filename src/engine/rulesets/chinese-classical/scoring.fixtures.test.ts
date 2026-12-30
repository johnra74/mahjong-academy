import { describe, expect, it } from 'vitest';
import { ALL_RULE_IDS } from '@/engine/rules/ruleIds';
import { scoreExample } from './fixtureHand';
import { SCORING_EXAMPLES } from './fixtures/scoring-examples';

const sortLines = (lines: { ruleId: string; points?: number; doubles?: number }[]) =>
  lines.map((l) => `${l.ruleId}:${l.points ?? ''}:${l.doubles ?? ''}`).sort();

describe('scoring matches every worked example in the Rules Reference (R-5, SC-009)', () => {
  it('has at least 30 examples', () => {
    expect(SCORING_EXAMPLES.length).toBeGreaterThanOrEqual(30);
  });

  for (const ex of SCORING_EXAMPLES) {
    it(`${ex.id}: ${ex.title}`, () => {
      const r = scoreExample(ex);
      expect(r.complete, 'the hand is complete').toBe(true);
      if (ex.limitHand) expect(r.limitHandIds).toContain(ex.limitHand);
      expect(sortLines(r.score.lines)).toEqual(sortLines(ex.expected.lines));
      expect(r.score.basePoints).toBe(ex.expected.basePoints);
      expect(r.score.totalDoubles).toBe(ex.expected.totalDoubles);
      expect(r.score.finalScore).toBe(ex.expected.finalScore);
    });
  }

  it('uses every scoring, double and limit rule at least once', () => {
    // Section headings, not scoring elements: the calculation and the list of doubles. The
    // starting score is tested with the rule set (index.test.ts).
    const sections = new Set(['CC-SCORE-CALCULATION', 'CC-SCORE-DOUBLES', 'CC-SCORE-START']);
    const used = new Set(
      SCORING_EXAMPLES.flatMap((e) => [...e.uses, ...e.expected.lines.map((l) => l.ruleId)]),
    );
    const missing = ALL_RULE_IDS.filter(
      (id) => /^CC-(SCORE|DOUBLE|LIMIT)/.test(id) && !sections.has(id) && !used.has(id),
    );
    expect(missing).toEqual([]);
  });
});
