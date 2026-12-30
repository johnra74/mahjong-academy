import { describe, expect, it } from 'vitest';
import { SEATS, kindId, kindOf, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { dealHand } from '@/engine/game/deal';
import { createRng } from '@/engine/game/rng';
import { legalActions } from '@/engine/game/legalActions';
import type { HandState, Player } from '@/engine/game/types';
import { chineseClassical as rules } from '../rulesets/chinese-classical';
import { beginnerPolicy, seatWind } from './beginnerPolicy';
import { shanten } from './shanten';
import { tileUsefulness } from './usefulness';

let copies: Record<string, number> = {};
const t = (k: string): TileId => {
  const c = copies[k] ?? 0;
  copies[k] = c + 1;
  return tileId(kindId(k), c);
};
const ts = (s: string) => (s ? s.split(' ').map(t) : []);

function claimTable(hand: string, discard: string, by: Seat, seat: Seat): HandState {
  copies = {};
  const tile = t(discard);
  const players = Object.fromEntries(
    SEATS.map((x): [Seat, Player] => [
      x,
      {
        seat: x,
        controller: 'computer',
        concealed: x === seat ? ts(hand) : [],
        melds: [],
        bonus: [],
        discards: x === by ? [tile] : [],
        taken: [],
      },
    ]),
  ) as Record<Seat, Player>;
  return {
    ruleSetId: 'chinese-classical',
    roundWind: 'east',
    dealer: 'east',
    players,
    wall: { live: [t('char-9')], loose: [], seed: 0 },
    turn: by,
    phase: 'awaitingClaims',
    lastDiscard: { tile, by },
    pendingClaims: {},
    history: [],
  };
}

const choose = (s: HandState, seat: Seat, r = 0.99) =>
  beginnerPolicy.choose(s, seat, rules, () => r);

describe('beginnerPolicy (G-7)', () => {
  it('always takes a win', () => {
    const s = claimTable(
      'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
      'dot-4',
      'west',
      'south',
    );
    expect(choose(s, 'south')).toMatchObject({ type: 'claim', claim: 'win' });
  });

  it('claims Pungs of Dragons and of seat or prevailing winds, even when unlucky', () => {
    expect(
      choose(
        claimTable('dragon-red dragon-red char-1 char-5 bam-9', 'dragon-red', 'west', 'north'),
        'north',
      ),
    ).toMatchObject({ claim: 'pung' });
    expect(
      choose(
        claimTable('wind-east wind-east char-1 char-5 bam-9', 'wind-east', 'west', 'north'),
        'north',
      ),
    ).toMatchObject({ claim: 'pung' });
    expect(
      choose(
        claimTable('wind-north wind-north char-1 char-5 bam-9', 'wind-north', 'west', 'north'),
        'north',
      ),
    ).toMatchObject({ claim: 'pung' });
    // South is neither North's seat wind nor the prevailing wind: a coin flip, lost here.
    expect(
      choose(
        claimTable('wind-south wind-south char-1 char-5 bam-9', 'wind-south', 'west', 'north'),
        'north',
      ),
    ).toEqual({ type: 'pass', seat: 'north' });
    expect(
      choose(
        claimTable('wind-south wind-south char-1 char-5 bam-9', 'wind-south', 'west', 'north'),
        'north',
        0.1,
      ),
    ).toMatchObject({ claim: 'pung' });
  });

  it('claims a Chow only when it does not leave the hand further from winning', () => {
    // 4-6 of Bamboo plus a 5 helps; a hand already complete in Bamboo would be broken by it.
    const helps = claimTable(
      'bam-4 bam-6 char-1 char-2 char-3 dot-7 dot-8 dot-9 wind-east wind-east wind-east dragon-red dragon-green',
      'bam-5',
      'east',
      'south',
    );
    expect(choose(helps, 'south')).toMatchObject({ claim: 'chow' });
    const hurts = claimTable(
      'bam-3 bam-4 bam-5 bam-6 bam-7 bam-8 char-1 char-1 char-1 dot-2 dot-2 wind-west wind-north',
      'bam-5',
      'east',
      'south',
    );
    const r = choose(hurts, 'south');
    expect(legalActions(hurts, 'south', rules)).toContainEqual(r);
  });

  it('discards an isolated honor before a connected simple', () => {
    copies = {};
    const hand = ts(
      'char-2 char-3 bam-5 bam-6 dot-4 dot-4 dot-4 char-7 char-8 bam-2 bam-3 dot-6 dot-7 wind-north',
    );
    const s = {
      ...claimTable('', 'char-9', 'west', 'east'),
      phase: 'awaitingAction' as const,
      turn: 'east' as const,
      lastDiscard: undefined,
    } as unknown as HandState;
    s.players.east.concealed = hand;
    const a = choose(s, 'east', 0.5);
    expect(a.type === 'discard' && kindOf(a.tile)).toBe('wind-north');
  });

  it('is deterministic for the same rng', () => {
    const s = dealHand({ seed: 9, dealer: 'east', roundWind: 'east' }, rules);
    const a = beginnerPolicy.choose(s, 'east', rules, createRng(1));
    const b = beginnerPolicy.choose(s, 'east', rules, createRng(1));
    expect(a).toEqual(b);
  });

  it('knows seat winds relative to the dealer', () => {
    expect(seatWind('south', 'south')).toBe('east');
    expect(seatWind('east', 'south')).toBe('north');
  });
});

describe('usefulness and shanten', () => {
  it('orders the usefulness bands', () => {
    copies = {};
    const hand = ts('wind-east char-1 bam-8 bam-2 bam-3 char-7 char-7 dot-1 dot-2 dot-3');
    const by = Object.fromEntries(tileUsefulness(hand).map((u) => [kindOf(u.tile), u]));
    expect(by['wind-east']?.reason).toBe('isolatedHonor');
    expect(by['char-1']?.reason).toBe('isolatedTerminal');
    expect(by['bam-8']?.reason).toBe('isolatedSimple');
    expect(by['bam-2']?.reason).toBe('partial');
    expect(by['char-7']?.reason).toBe('partial');
    expect(by['dot-2']?.reason).toBe('complete');
    const order = ['wind-east', 'char-1', 'bam-8', 'bam-2', 'dot-2'].map(
      (k) => by[k]?.usefulness ?? 0,
    );
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    const dead = tileUsefulness(ts('wind-south'), ts('wind-south wind-south wind-south'));
    expect(dead[0]?.reason).toBe('dead');
  });

  it('measures distance from ready', () => {
    copies = {};
    expect(
      shanten(
        ts(
          'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4 dot-4',
        ),
        0,
      ),
    ).toBe(-1);
    copies = {};
    expect(
      shanten(
        ts(
          'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
        ),
        0,
      ),
    ).toBe(0);
    copies = {};
    expect(
      shanten(
        ts(
          'char-1 char-2 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4 dragon-red',
        ),
        0,
      ),
    ).toBe(1);
    copies = {};
    expect(
      shanten(ts('bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4'), 1),
    ).toBe(0);
  });

  it('handles the ends of a suit and gaps', () => {
    copies = {};
    const ends = Object.fromEntries(
      tileUsefulness(ts('char-9 char-7 bam-1 bam-3 dot-1 dot-2 dot-3')).map((u) => [
        kindOf(u.tile),
        u.reason,
      ]),
    );
    expect(ends).toMatchObject({
      'char-9': 'partial',
      'bam-1': 'partial',
      'dot-1': 'complete',
      'dot-3': 'complete',
    });
    copies = {};
    expect(tileUsefulness(ts('char-1'))[0]?.reason).toBe('isolatedTerminal');
    copies = {};
    expect(
      shanten(
        ts(
          'char-8 char-9 dot-1 dot-3 bam-9 bam-9 wind-east wind-east wind-east dragon-red dragon-red dragon-red wind-west',
        ),
        0,
      ),
    ).toBe(1);
    copies = {};
    expect(shanten(ts('char-7 char-8 char-9 dot-1 dot-1 dot-1 dot-1'), 2)).toBe(0);
  });
});
