import { describe, expect, it } from 'vitest';
import { flagsEnabled, readDevFlags } from './devFlags';

describe('dev flags', () => {
  it('reads seed, pace and unlock when enabled', () => {
    expect(readDevFlags('?seed=42&pace=instant&unlock=all', true)).toEqual({
      seed: 42,
      pace: 'instant',
      unlockAll: true,
    });
  });

  it('ignores malformed values', () => {
    expect(readDevFlags('?seed=abc&pace=fast&unlock=some', true)).toEqual({});
  });

  it('returns nothing when disabled (production)', () => {
    expect(readDevFlags('?seed=42&unlock=all', false)).toEqual({});
  });

  it('is enabled only in dev or e2e builds', () => {
    expect(flagsEnabled({ DEV: false })).toBe(false);
    expect(flagsEnabled({ DEV: false, VITE_E2E: 'true' })).toBe(true);
    expect(flagsEnabled({ DEV: true })).toBe(true);
  });
});
