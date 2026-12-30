import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import { SCORING_EXAMPLES } from './fixtures/scoring-examples';

const doc = readFileSync(
  resolve(import.meta.dirname, '../../../../docs/rules/chinese-classical.md'),
  'utf8',
);

/** The text of each worked example, by anchor. */
const sections = new Map(
  [
    ...doc.matchAll(/^#### Example \d+: .*\{#(CC-EX-\d+)\}\n([\s\S]*?)(?=^#{2,4} |(?![\s\S]))/gm),
  ].map((m) => [m[1], m[2] ?? '']),
);
const num = (s: string) => Number(s.replace(/,/g, ''));

describe('the fixtures are the Rules Reference’s worked examples', () => {
  it('has a fixture for every scoring example in the document', () => {
    const scoring = [...sections]
      .filter(([, text]) => /\*\*Settlement\*\*: losers/.test(text))
      .map(([id]) => id);
    expect(SCORING_EXAMPLES.map((e) => e.id)).toEqual(scoring);
  });

  for (const ex of SCORING_EXAMPLES) {
    it(`${ex.id} shows the same total and settlement`, () => {
      const text = sections.get(ex.id) ?? '';
      const total =
        /\*\*Total\*\*: .*\*\*([\d,]+)\*\*/.exec(text) ??
        /the winner scores the limit, \*\*([\d,]+)\*\*/.exec(text);
      expect(total && num(total[1] ?? ''), 'final score').toBe(ex.expected.finalScore);
      const payments = [...text.matchAll(/^- (\w+) pays (\w+) ([\d,]+) /gm)].map((m) => ({
        from: (m[1] ?? '').toLowerCase(),
        to: (m[2] ?? '').toLowerCase(),
        amount: num(m[3] ?? ''),
      }));
      expect(payments).toEqual(ex.expected.settlement.payments);
      const net = /^- Net: (.*)\.$/m.exec(text)?.[1] ?? '';
      for (const seat of SEATS) {
        const m = new RegExp(`${seat[0]?.toUpperCase()}${seat.slice(1)} ([+-][\\d,]+)`).exec(net);
        expect(m && num(m[1] ?? ''), `${seat} net`).toBe(ex.expected.settlement.deltas[seat]);
      }
    });
  }
});
