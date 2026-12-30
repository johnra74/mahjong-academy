import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createRng, deriveSeed, shuffle } from './rng';

describe('rng', () => {
  it('gives the same sequence for the same seed', () => {
    const a = createRng(123);
    const b = createRng(123);
    const seqA = Array.from({ length: 5 }, a);
    expect(Array.from({ length: 5 }, b)).toEqual(seqA);
    expect(Array.from({ length: 5 }, createRng(124))).not.toEqual(seqA);
  });

  it('returns numbers in [0, 1)', () => {
    const r = createRng(7);
    for (let i = 0; i < 1000; i++) {
      const x = r();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it('shuffle is a permutation and reproducible (property)', () => {
    fc.assert(
      fc.property(fc.array(fc.integer()), fc.integer(), (items, seed) => {
        const s = shuffle(items, createRng(seed));
        expect([...s].sort()).toEqual([...items].sort());
        expect(shuffle(items, createRng(seed))).toEqual(s);
      }),
    );
  });

  it('deriveSeed is deterministic and varies with n', () => {
    expect(deriveSeed(42, 3)).toBe(deriveSeed(42, 3));
    expect(deriveSeed(42, 3)).not.toBe(deriveSeed(42, 4));
    expect(Number.isInteger(deriveSeed(1, 0))).toBe(true);
  });
});
