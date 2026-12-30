import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import { kindId, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import type { RuleId, RuleSet } from '@/engine/rules/types';
import { chineseClassical as rules } from '@/engine/rulesets/chinese-classical';
import { apply } from './apply';
import { dealHand } from './deal';
import { evaluateWin } from './evaluateWin';
import { explainIllegal } from './explainIllegal';
import { scoreWin } from './scoreOutcome';
import { legalActions } from './legalActions';
import { createRng, deriveSeed } from './rng';
import type { GameAction, HandState } from './types';

interface Played {
  seed: number;
  end: HandState;
  /** The state just before the winning action, and that action. */
  before?: HandState;
  winning?: GameAction;
}

function play(seed: number): Played {
  let s = dealHand({ seed, dealer: SEATS[seed % 4] as Seat, roundWind: 'east' }, rules);
  const rng = createRng(deriveSeed(seed, 99));
  let before: HandState | undefined;
  let winning: GameAction | undefined;
  while (s.phase !== 'ended') {
    const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0) as Seat;
    const action = beginnerPolicy.choose(s, seat, rules, rng);
    const r = apply(s, action, rules);
    if (!r.ok) throw new Error('illegal');
    if (r.value.phase === 'ended' && r.value.outcome?.type === 'win') {
      before = s;
      winning = action;
    }
    s = r.value;
  }
  return { seed, end: s, ...(before ? { before } : {}), ...(winning ? { winning } : {}) };
}

const hands = Array.from({ length: 200 }, (_, i) => play(i + 1));

describe('Chinese Classical scoring through the game (SC-HK-007)', () => {
  it('scores every simulated win exactly as feature 001 did', () => {
    const scored = hands.flatMap(({ seed, end }) =>
      end.outcome?.type === 'win'
        ? [
            {
              seed,
              by: end.outcome.by,
              finalScore: end.outcome.breakdown?.finalScore,
              lines: end.outcome.breakdown?.lines.map((l) => l.element),
              deltas: end.outcome.settlement?.deltas,
            },
          ]
        : [],
    );
    expect(scored.length).toBeGreaterThan(100);
    expect(scored).toMatchSnapshot();
  });
});

/** The win `before` → `end` as evaluateWin sees it beforehand. */
function evaluateBefore({ before, winning, end }: Played) {
  if (!before || !winning || end.outcome?.type !== 'win') throw new Error('not a win');
  const seat = end.outcome.winner;
  if (end.outcome.by === 'selfDraw')
    return evaluateWin(
      before,
      seat,
      'selfDraw',
      before.players[seat].concealed.at(-1) as TileId,
      rules,
    );
  const tile = before.lastDiscard?.tile;
  if (!tile) throw new Error('no discard');
  return evaluateWin(before, seat, end.outcome.by, tile, rules);
}

describe('evaluateWin (research R2)', () => {
  const wins = hands.filter((h) => h.end.outcome?.type === 'win' && h.before);

  it('gives, before the win, the breakdown the hand is scored with after it', () => {
    expect(wins.length).toBeGreaterThan(100);
    for (const h of wins) {
      const e = evaluateBefore(h);
      expect(e.complete, `seed ${h.seed}`).toBe(true);
      expect(e.meetsMinimum).toBe(true);
      expect(e.breakdown, `seed ${h.seed}`).toEqual(
        h.end.outcome?.type === 'win' ? h.end.outcome.breakdown : undefined,
      );
    }
  });

  it('Chinese Classical has no minimum: every breakdown is points and meets it', () => {
    expect(rules.minimumToWin).toBe(0);
    for (const h of wins) {
      const b = evaluateBefore(h).breakdown;
      expect(b?.unit).toBe('points');
      expect(b?.meetsMinimum).toBe(true);
    }
  });

  it('reports an incomplete hand as not complete and not meeting the minimum', () => {
    const s = dealHand({ seed: 5, dealer: 'east', roundWind: 'east' }, rules);
    const e = evaluateWin(s, 'south', 'discard', s.players.east.concealed[0] as TileId, rules);
    expect(e).toEqual({ complete: false, meetsMinimum: false });
  });
});

describe('the minimum to win (FR-HK-008), with a stand-in rule set', () => {
  // Chinese Classical with a minimum: a hand "meets" it only above 1,000 points, which none do.
  const MIN = 'TEST-WIN-MINIMUM' as RuleId;
  const withMinimum = (id: RuleId | undefined): RuleSet => ({
    ...rules,
    minimumToWin: 3,
    ruleIds: id ? { ...rules.ruleIds, WIN_MINIMUM_FAAN: id } : rules.ruleIds,
    scoreHand: (ctx) => ({ ...rules.scoreHand(ctx), faan: 2, meetsMinimum: false }),
  });
  const win = hands.find((h) => h.end.outcome?.type === 'win' && h.winning && h.before);

  it('refuses a complete hand below the minimum, citing the rule with the faan and minimum', () => {
    if (!win?.before || !win.winning) throw new Error('no win');
    expect(explainIllegal(win.before, win.winning, rules)).toBeNull();
    expect(explainIllegal(win.before, win.winning, withMinimum(MIN))).toEqual({
      ruleId: MIN,
      params: { faan: '2', minimum: '3' },
    });
    expect(
      legalActions(win.before, win.winning.seat, withMinimum(MIN)).some(
        (a) => a.type === 'declareWin' || (a.type === 'claim' && a.claim === 'win'),
      ),
    ).toBe(false);
  });

  it('fails loudly when a rule set has a minimum but no rule id for it', () => {
    if (!win?.before || !win.winning) throw new Error('no win');
    expect(() =>
      explainIllegal(win.before as HandState, win.winning as GameAction, withMinimum(undefined)),
    ).toThrow(/no rule id/);
  });
});

describe('choosing the best reading', () => {
  // 1-1-1 2-2-2 3-3-3 of Bamboo reads as three Pungs or three Chows.
  const kinds = [
    'bam-1',
    'bam-1',
    'bam-1',
    'bam-2',
    'bam-2',
    'bam-2',
    'bam-3',
    'bam-3',
    'bam-3',
    'dot-5',
    'dot-5',
    'dot-5',
    'char-9',
    'char-9',
  ];
  const copies: Record<string, number> = {};
  const hand = kinds.map((k) => tileId(kindId(k), (copies[k] = (copies[k] ?? -1) + 1)));
  const base = dealHand({ seed: 5, dealer: 'east', roundWind: 'east' }, rules);
  const s: HandState = {
    ...base,
    players: {
      ...base.players,
      east: { ...base.players.east, concealed: hand, melds: [], bonus: [] },
    },
  };
  const pungs = (d: Parameters<RuleSet['scoreHand']>[0]['decomposition']) =>
    d.kind === 'standard' ? d.sets.filter((x) => x.type === 'pung').length : 0;
  const byFaan = (faan: (n: number) => number, score: (n: number) => number): RuleSet => ({
    ...rules,
    scoreHand: (ctx) => ({
      ...rules.scoreHand(ctx),
      faan: faan(pungs(ctx.decomposition)),
      finalScore: score(pungs(ctx.decomposition)),
    }),
  });
  const last = hand.at(-1) as TileId;

  it('prefers more faan, whatever the score', () => {
    const e = evaluateWin(
      s,
      'east',
      'selfDraw',
      last,
      byFaan(
        (n) => n,
        (n) => 100 - n,
      ),
    );
    expect(e.breakdown?.faan).toBe(4);
  });

  it('breaks a faan tie by the higher score', () => {
    const e = evaluateWin(
      s,
      'east',
      'selfDraw',
      last,
      byFaan(
        () => 3,
        (n) => (n === 1 ? 50 : 10),
      ),
    );
    expect(e.breakdown?.finalScore).toBe(50);
  });
});

describe('scoreWin', () => {
  it('returns nothing for a hand that is not over, or a win with an incomplete hand', () => {
    const s = dealHand({ seed: 5, dealer: 'east', roundWind: 'east' }, rules);
    expect(scoreWin(s, rules)).toBeNull();
    const bogus: HandState = {
      ...s,
      phase: 'ended',
      outcome: { type: 'win', winner: 'south', by: 'selfDraw' },
    };
    expect(scoreWin(bogus, rules)).toBeNull();
  });
});
