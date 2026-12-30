import { describe, expect, it } from 'vitest';
import { SEATS, createTileSet, getKind, kindOf } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { chineseClassical } from '../rulesets/chinese-classical';
import { dealHand, isBonus, must, setupSteps } from './deal';
import { buildWall, drawLive, drawLoose, liveCount } from './wall';
import type { HandState } from './types';

const rules = chineseClassical;
const all = (s: HandState): TileId[] => [
  ...s.wall.live,
  ...s.wall.loose,
  ...SEATS.flatMap((x) => [
    ...s.players[x].concealed,
    ...s.players[x].bonus,
    ...s.players[x].discards,
  ]),
];

describe('dealHand (G-2, G-9)', () => {
  it('deals 14 to the dealer and 13 to everyone else, with no bonus tile left in a hand, for 500 seeds', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const dealer = SEATS[seed % 4] as Seat;
      const s = dealHand({ seed, dealer, roundWind: 'east' }, rules);
      for (const seat of SEATS) {
        const p = s.players[seat];
        expect(p.concealed).toHaveLength(seat === dealer ? 14 : 13);
        expect(p.concealed.some(isBonus)).toBe(false);
        expect(p.bonus.every(isBonus)).toBe(true);
      }
      const tiles = all(s);
      expect(tiles).toHaveLength(144);
      expect(new Set(tiles)).toEqual(new Set(createTileSet()));
      expect(s.wall.loose).toHaveLength(rules.deadWallSize);
      const bonusCount = SEATS.reduce((n, x) => n + s.players[x].bonus.length, 0);
      expect(s.wall.live).toHaveLength(144 - 53 - rules.deadWallSize - bonusCount);
      expect(s.phase).toBe('awaitingAction');
      expect(s.turn).toBe(dealer);
    }
  });

  it('keeps replacing when a replacement is itself a bonus tile', () => {
    let chains = 0;
    for (let seed = 1; seed <= 2000 && chains === 0; seed++) {
      const steps = setupSteps({ seed, dealer: 'east', roundWind: 'east' }, rules);
      const dealt = steps.find((x) => x.id === 'deal')?.state;
      const done = steps.find((x) => x.id === 'replaceBonus')?.state;
      if (!dealt || !done) throw new Error('missing steps');
      for (const seat of SEATS) {
        const before = dealt.players[seat].concealed.filter(isBonus).length;
        if (done.players[seat].bonus.length > before) {
          chains++;
          expect(done.players[seat].concealed.some(isBonus)).toBe(false);
        }
      }
    }
    expect(chains).toBeGreaterThan(0);
  });

  it('gives the same hand for the same seed', () => {
    const opts = {
      seed: 42,
      dealer: 'south' as const,
      roundWind: 'east' as const,
      humanSeat: 'east' as const,
    };
    expect(dealHand(opts, rules)).toEqual(dealHand(opts, rules));
    expect(dealHand(opts, rules)).not.toEqual(dealHand({ ...opts, seed: 43 }, rules));
    expect(dealHand(opts, rules).players.east.controller).toBe('human');
  });
});

describe('wall', () => {
  it('matches the wall the deal starts from', () => {
    const w = buildWall(7, rules, 'west');
    const steps = setupSteps({ seed: 7, dealer: 'west', roundWind: 'east' }, rules);
    expect(steps.find((x) => x.id === 'breakWall')?.state.wall).toEqual(w);
    expect(w.loose).toHaveLength(14);
    expect(liveCount(w)).toBe(130);
  });

  it('tops the dead wall up after a loose tile, until the live wall is empty', () => {
    let w = buildWall(3, rules, 'east');
    const d = drawLoose(w);
    expect(d?.wall.loose).toHaveLength(14);
    expect(d?.wall.live).toHaveLength(129);
    w = { ...w, live: [] };
    const e = drawLoose(w);
    expect(e?.wall.loose).toHaveLength(13);
    expect(drawLive(w)).toBeUndefined();
    expect(drawLoose({ ...w, loose: [] })).toBeUndefined();
    expect(liveCount(w)).toBe(0);
  });

  it('only ever contains real tiles', () => {
    const w = buildWall(11, rules, 'north');
    for (const t of [...w.live, ...w.loose]) expect(getKind(kindOf(t))).toBeDefined();
  });
});

describe('must', () => {
  it('passes values through and throws on undefined', () => {
    expect(must(3, 'x')).toBe(3);
    expect(() => must(undefined, 'gone')).toThrow('gone');
  });
});
