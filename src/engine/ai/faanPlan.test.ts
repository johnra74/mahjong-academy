import { describe, expect, it } from 'vitest';
import { SEATS, kindId, parseShorthand, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { apply } from '@/engine/game/apply';
import { dealHand } from '@/engine/game/deal';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import { seatWindOf } from '@/engine/game/seats';
import type { HandState } from '@/engine/game/types';
import type { Meld } from '@/engine/rules/types';
import { hongKong as rules } from '@/engine/rulesets/hong-kong';
import { beginnerPolicy } from './beginnerPolicy';
import { faanOutlook, legalWaitCount } from './faanPlan';
import { visibleTo } from './policy';

let copies: Record<string, number> = {};
const t = (k: string): TileId => {
  const c = copies[k] ?? 0;
  copies[k] = c + 1;
  return tileId(kindId(k), c);
};
const hand = (s: string) => parseShorthand(s).map((k) => t(k));
const meld = (type: Meld['type'], s: string): Meld => ({
  type,
  tiles: hand(s),
  concealed: false,
});
const outlook = (concealed: string, melds: Meld[] = [], bonus = '', seat: Seat = 'south') => {
  const o = faanOutlook(
    {
      concealed: hand(concealed),
      melds,
      bonus: bonus ? bonus.split(' ').map((b) => t(b)) : [],
      roundWind: 'east',
    },
    seat,
    rules,
  );
  copies = {};
  return { ...o, ids: o.routes.map((r) => r.patternId) };
};

describe('faanOutlook (T029)', () => {
  it('counts Pungs to come from pairs of Dragons and of the seat wind', () => {
    const o = outlook('Rd Rd S S c1 c2 c3 b4 b5 b6 d7 d8 d9');
    expect(o.ids.filter((id) => id === 'honourPung')).toHaveLength(2);
    expect(o.bestReachable).toBeGreaterThanOrEqual(3);
  });

  it('a pair of the seat wind in the East round counts once; East seat gets the double wind', () => {
    expect(
      outlook('E E c1 c2 c3 c5 c6 c7 b2 b3 b4 d6 d9', [], 'flower-chrysanthemum', 'east').routes,
    ).toContainEqual({
      patternId: 'honourPung',
      faan: 2,
    });
  });

  it('sees a dominant suit as Mixed or Pure one suit', () => {
    expect(outlook('b1 b2 b3 b4 b5 b6 b7 N N N b9 b9 d3', [], 'flower-plum').ids).toContain(
      'mixedOneSuit',
    );
    expect(outlook('b1 b2 b3 b4 b5 b6 b7 b8 b9 b9 b2 b3 d3').ids).toContain('pureOneSuit');
    // Too many tiles of other suits to throw away: no one-suit route.
    const mixed = outlook('b1 b2 b3 b4 b5 c6 c7 c8 d2 d3 d4 N N').ids;
    expect(mixed).not.toContain('mixedOneSuit');
    expect(mixed).not.toContain('pureOneSuit');
  });

  it('sees an All Pungs shape', () => {
    expect(outlook('c2 c2 b5 b5 b5 d7 d7 d9 d9 c8 c4 b1 N').ids).toContain('allPungs');
  });

  it('sees a concealed All Chows hand without bonus tiles', () => {
    const o = outlook('c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 d5');
    expect(o.ids).toEqual(expect.arrayContaining(['allChows', 'concealed', 'noBonus']));
    expect(o.bestReachable).toBeGreaterThanOrEqual(3);
  });

  it('finds no route for an exposed, mixed hand with no honours and other seats’ flowers', () => {
    const o = outlook(
      'c2 c3 b6 b7 d5 d5 d8',
      [meld('chow', 'c4 c5 c6'), meld('chow', 'b1 b2 b3')],
      'flower-plum',
    );
    expect(o.bestReachable).toBeLessThan(3);
  });
});

/** Plays seeded Hong Kong hands, calling `check` before every computer decision. */
function play(seeds: number, check: (s: HandState, seat: Seat, took: () => HandState) => void) {
  for (let seed = 1; seed <= seeds; seed++) {
    let s = dealHand({ seed, dealer: SEATS[seed % 4] as Seat, roundWind: 'east' }, rules);
    const rng = createRng(deriveSeed(seed, 99));
    while (s.phase !== 'ended') {
      const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0) as Seat;
      const before = s;
      const r = apply(s, beginnerPolicy.choose(s, seat, rules, rng), rules);
      if (!r.ok) throw new Error(`seed ${seed}: illegal`);
      s = r.value;
      const after = s;
      check(before, seat, () => after);
    }
  }
}

const routeOf = (s: HandState, seat: Seat) => {
  const p = s.players[seat];
  return faanOutlook(
    {
      concealed: p.concealed,
      melds: p.melds,
      bonus: p.bonus,
      roundWind: s.roundWind,
      visible: visibleTo(s, seat),
    },
    seatWindOf(seat, s.dealer),
    rules,
  ).bestReachable;
};

describe('the beginner policy under Hong Kong rules (T029, T039)', () => {
  it('never claims a set after which no route to 3 faan is left, when there was one before', () => {
    let claims = 0;
    play(60, (before, seat, took) => {
      const after = took();
      const claimed = after.players[seat].melds.length > before.players[seat].melds.length;
      if (!claimed || (before.phase !== 'awaitingClaims' && before.phase !== 'robbingWindow'))
        return;
      claims++;
      if (routeOf(before, seat) >= 3) expect(routeOf(after, seat)).toBeGreaterThanOrEqual(3);
    });
    expect(claims).toBeGreaterThan(10);
    // 60 whole hands: allow for coverage instrumentation.
  }, 30_000);

  it('never claims away a ready hand that can already win legally', () => {
    play(40, (before, seat, took) => {
      if (before.phase !== 'awaitingClaims') return;
      const after = took();
      if (after.players[seat].melds.length === before.players[seat].melds.length) return;
      const p = before.players[seat];
      expect(legalWaitCount(before, seat, p.concealed, rules)).toBe(0);
    });
  });

  it('decides in at most 10 ms (median and 95th percentile over 40 hands)', () => {
    const times: number[] = [];
    for (let seed = 1; seed <= 40; seed++) {
      let s = dealHand({ seed, dealer: SEATS[seed % 4] as Seat, roundWind: 'east' }, rules);
      const rng = createRng(deriveSeed(seed, 99));
      while (s.phase !== 'ended') {
        const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0) as Seat;
        const t0 = performance.now();
        const a = beginnerPolicy.choose(s, seat, rules, rng);
        times.push(performance.now() - t0);
        const r = apply(s, a, rules);
        if (!r.ok) throw new Error('illegal');
        s = r.value;
      }
    }
    times.sort((a, b) => a - b);
    expect(times[Math.floor(times.length / 2)]).toBeLessThanOrEqual(10);
    expect(times[Math.floor(times.length * 0.95)]).toBeLessThanOrEqual(10);
  });
});
