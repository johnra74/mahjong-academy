/**
 * The Chinese Classical computer-player baseline for FR-HK-018 (specs/002-hong-kong-rules
 * baseline.md, contract HR-8). The simulation is deterministic, so the figures are pinned: a
 * change here means Chinese Classical play changed, which SC-HK-007 forbids.
 */
import { describe, expect, it } from 'vitest';
import { chineseClassical } from '@/engine/rulesets/chinese-classical';
import { CC_BASELINE, measureStrength } from './metrics';

describe('Chinese Classical computer-player baseline (seeds 1–1000)', () => {
  it('matches the recorded ready-hand conversion and draw rate', () => {
    const m = measureStrength(chineseClassical, { from: 1, to: 1000 });
    expect({ readySeats: m.readySeats, readyWins: m.readyWins, draws: m.draws }).toEqual(
      CC_BASELINE,
    );
  }, 300_000);
});
