import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import { HK_EXAMPLES } from './fixtures/worked-examples';

const doc = readFileSync(
  resolve(import.meta.dirname, '../../../../docs/rules/hong-kong.md'),
  'utf8',
);

/** The text of each worked example, by anchor. */
const sections = new Map(
  [
    ...doc.matchAll(/^#### Example \d+: .*\{#(HK-EX-\d+)\}\n([\s\S]*?)(?=^#{2,4} |(?![\s\S]))/gm),
  ].map((m) => [m[1] ?? '', m[2] ?? '']),
);
const sorted = (lines: readonly { ruleId: string; faan: number }[]) =>
  [...lines].sort((a, b) => a.ruleId.localeCompare(b.ruleId) || a.faan - b.faan);

describe('the fixtures are the Hong Kong Rules Reference’s worked examples (HR-2)', () => {
  it('the document has at least 30 worked examples', () => {
    expect(sections.size).toBeGreaterThanOrEqual(30);
  });

  it('has a fixture for every example that scores a hand, in order', () => {
    const scoring = [...sections].filter(([, t]) => /\*\*Hand\*\*:/.test(t)).map(([id]) => id);
    expect(HK_EXAMPLES.map((e) => e.id)).toEqual(scoring);
  });

  for (const ex of HK_EXAMPLES) {
    it(`${ex.id} shows the same patterns, faan, base and payments`, () => {
      const text = sections.get(ex.id) ?? '';
      const lines = [
        ...text.matchAll(/^\| (?!Pattern|\*\*Total)[^|]+\| (\d+)\s*\| (HK-[A-Z0-9-]+)/gm),
      ].map((m) => ({ ruleId: m[2] ?? '', faan: Number(m[1]) }));
      expect(sorted(lines)).toEqual(sorted(ex.expected.lines));
      const total = /^\| \*\*Total\*\*\s*\| \*\*(\d+)\*\*/m.exec(text);
      expect(Number(total?.[1]), 'total faan').toBe(ex.expected.totalFaan);
      const faan =
        /\*\*Total\*\*: (?:\d+ faan, \*\*capped at (\d+) faan\*\*|\*\*(\d+) faan\*\*)/.exec(text);
      expect(Number(faan?.[1] ?? faan?.[2]), 'faan').toBe(ex.expected.faan);
      const below = /below the minimum of 3/.test(text);
      expect(below, 'below the minimum').toBe(!ex.expected.meetsMinimum);
      if (below) {
        expect(text).not.toMatch(/ pays /);
        expect(ex.expected.settlement).toBeUndefined();
        return;
      }
      expect(Number(/\*\*Base\*\*: \*\*(\d+)\*\*/.exec(text)?.[1]), 'base').toBe(ex.expected.base);
      const payments = [...text.matchAll(/^- (\w+) pays (\w+) (\d+) /gm)].map((m) => ({
        from: (m[1] ?? '').toLowerCase(),
        to: (m[2] ?? '').toLowerCase(),
        amount: Number(m[3]),
      }));
      expect(payments).toEqual(ex.expected.settlement?.payments);
      const net = /^- Net: (.*)\.$/m.exec(text)?.[1] ?? '';
      for (const seat of SEATS) {
        const m = new RegExp(`${seat[0]?.toUpperCase()}${seat.slice(1)} ([+-]\\d+)`).exec(net);
        expect(m && Number(m[1]), `${seat} net`).toBe(ex.expected.settlement?.deltas[seat]);
      }
    });
  }
});
