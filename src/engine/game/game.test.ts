import { describe, expect, it } from 'vitest';
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import { chineseClassical as rules } from '../rulesets/chinese-classical';
import { finishHand, nextHand, standings, startGame } from './game';
import { playOut } from './playOut';
import type { Game, HandOutcome } from './types';

const total = (g: Game) => SEATS.reduce((n, s) => n + g.scores[s], 0);

/** Ends the current hand with a chosen outcome (no play), to test the rotation alone. */
function endWith(g: Game, outcome: HandOutcome): Game {
  const hand = g.currentHand;
  if (!hand) throw new Error('no hand');
  return { ...g, currentHand: { ...hand, phase: 'ended', outcome } };
}
const zero = { east: 0, south: 0, west: 0, north: 0 };
const win = (winner: Seat, deltas: Record<Seat, number> = zero): HandOutcome => ({
  type: 'win',
  winner,
  by: 'selfDraw',
  settlement: { payments: [], deltas },
});
const draw: HandOutcome = { type: 'draw', reason: 'wallExhausted' };

function play(g: Game): Game {
  let game = g;
  while (game.status === 'inProgress') {
    const hand = game.currentHand;
    if (!hand) throw new Error('no hand');
    game = nextHand(finishHand({ ...game, currentHand: playOut(hand, rules) }, rules), rules);
  }
  return game;
}

describe('games (contract G-8)', () => {
  it('starts with every score at the starting score and East dealing hand 1', () => {
    const g = startGame({ seed: 7, length: 'full', humanSeat: 'south' }, rules);
    expect(g.scores).toEqual({ east: 2000, south: 2000, west: 2000, north: 2000 });
    expect([g.handNumber, g.dealer, g.roundWind, g.status]).toEqual([
      1,
      'east',
      'east',
      'inProgress',
    ]);
    expect(g.currentHand?.dealer).toBe('east');
    expect(g.currentHand?.players.south.controller).toBe('human');
  });

  it('applies the settlement and keeps the total', () => {
    let g = startGame({ seed: 7, length: 'full', humanSeat: 'south' }, rules);
    g = finishHand(
      endWith(g, win('west', { east: -80, south: -40, west: 160, north: -40 })),
      rules,
    );
    expect(g.scores).toEqual({ east: 1920, south: 1960, west: 2160, north: 1960 });
    expect(total(g)).toBe(8000);
    expect(g.results).toHaveLength(1);
    expect(g.currentHand).toBeUndefined();
  });

  it('keeps the deal after a dealer win or a draw, and passes it otherwise', () => {
    let g = startGame({ seed: 1, length: 'full', humanSeat: 'south' }, rules);
    g = nextHand(finishHand(endWith(g, win('east')), rules), rules);
    expect([g.dealer, g.dealerPassesInRound, g.handNumber]).toEqual(['east', 0, 2]);
    g = nextHand(finishHand(endWith(g, draw), rules), rules);
    expect(g.dealer).toBe('east');
    g = nextHand(finishHand(endWith(g, win('north')), rules), rules);
    expect([g.dealer, g.dealerPassesInRound]).toEqual(['south', 1]);
    expect(g.currentHand?.dealer).toBe('south');
  });

  it('advances the round wind after four passes and finishes after the last round', () => {
    const passAll = (start: Game, rounds: number) => {
      let g = start;
      for (let i = 0; i < rounds * 4 && g.status === 'inProgress'; i++) {
        g = nextHand(
          finishHand(endWith(g, win(SEATS[(SEATS.indexOf(g.dealer) + 1) % 4] as Seat)), rules),
          rules,
        );
      }
      return g;
    };
    const full = startGame({ seed: 2, length: 'full', humanSeat: 'south' }, rules);
    const afterEast = passAll(full, 1);
    expect([afterEast.roundWind, afterEast.dealer, afterEast.dealerPassesInRound]).toEqual([
      'south',
      'east',
      0,
    ]);
    const done = passAll(full, 4);
    expect(done.status).toBe('finished');
    expect(done.results).toHaveLength(16);
    expect(done.results.at(-1)?.roundWind).toBe('north');
    expect(nextHand(done, rules)).toBe(done);

    const east = passAll(startGame({ seed: 2, length: 'eastOnly', humanSeat: 'south' }, rules), 1);
    expect(east.status).toBe('finished');
    expect(east.results).toHaveLength(4);
  });

  it('refuses to finish a hand still in play, or to deal over one', () => {
    const g = startGame({ seed: 3, length: 'full', humanSeat: 'south' }, rules);
    expect(() => finishHand(g, rules)).toThrow(/has not ended/);
    expect(() => nextHand(g, rules)).toThrow(/finish the current hand/);
    expect(() =>
      finishHand(endWith(g, { type: 'win', winner: 'east', by: 'selfDraw' }), rules),
    ).toThrow(/without a settlement/);
  });

  it('plays a whole East round with the same result for the same seed, keeping the total', () => {
    const a = play(startGame({ seed: 11, length: 'eastOnly', humanSeat: 'south' }, rules));
    const b = play(startGame({ seed: 11, length: 'eastOnly', humanSeat: 'south' }, rules));
    expect(a.status).toBe('finished');
    expect(a.results.length).toBeGreaterThanOrEqual(4);
    expect(total(a)).toBe(8000);
    expect(b).toEqual(a);
    const ranked = standings(a);
    expect(ranked.map((r) => r.score)).toEqual(
      [...ranked.map((r) => r.score)].sort((x, y) => y - x),
    );
  });
});
