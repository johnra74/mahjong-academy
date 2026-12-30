import { describe, expect, it } from 'vitest';
import { SEATS, kindId, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import { chineseClassical as rules } from '../rulesets/chinese-classical';
import { canKong, canPung, canWinOnDiscard, chowOptions, resolveClaims } from './claims';
import { explainIllegal } from './explainIllegal';
import { legalActions } from './legalActions';
import type { HandState, Player } from './types';

let copies: Record<string, number> = {};
const t = (k: string): TileId => {
  const c = copies[k] ?? 0;
  copies[k] = c + 1;
  return tileId(kindId(k), c);
};
const ts = (s: string) => s.split(' ').map(t);

function table(hands: Partial<Record<Seat, string>>, discard: string, by: Seat): HandState {
  copies = {};
  const tile = t(discard);
  const players = Object.fromEntries(
    SEATS.map((seat): [Seat, Player] => [
      seat,
      {
        seat,
        controller: 'computer',
        concealed: hands[seat] ? ts(hands[seat]) : [],
        melds: [],
        bonus: [],
        discards: [],
        taken: [],
      },
    ]),
  ) as Record<Seat, Player>;
  return {
    ruleSetId: 'chinese-classical',
    roundWind: 'east',
    dealer: 'east',
    players,
    wall: { live: [t('char-9')], loose: [], seed: 1 },
    turn: by,
    phase: 'awaitingClaims',
    lastDiscard: { tile, by },
    pendingClaims: {},
    history: [],
  };
}

const claimsOf = (s: HandState, seat: Seat) =>
  legalActions(s, seat, rules).flatMap((a) =>
    a.type === 'claim' ? [a.claim] : a.type === 'pass' ? ['pass'] : [],
  );

describe('claims (G-4)', () => {
  it('allows a Chow only for the seat after the discarder', () => {
    const s = table(
      { south: 'bam-4 bam-6 dot-1', west: 'bam-4 bam-6 dot-1', north: 'bam-4 bam-6 dot-1' },
      'bam-5',
      'east',
    );
    expect(claimsOf(s, 'south')).toEqual(['chow', 'pass']);
    expect(claimsOf(s, 'west')).toEqual(['pass']);
    const south = s.players.south.concealed;
    const west = s.players.west.concealed;
    expect(
      explainIllegal(
        s,
        {
          type: 'claim',
          seat: 'west',
          claim: 'chow',
          tiles: [west[0] as TileId, west[1] as TileId],
        },
        rules,
      ),
    ).toEqual({
      ruleId: RULE_IDS.CLAIM_CHOW_FROM_LEFT,
      params: { from: 'east' },
    });
    expect(
      explainIllegal(
        s,
        {
          type: 'claim',
          seat: 'south',
          claim: 'chow',
          tiles: [south[0] as TileId, south[1] as TileId],
        },
        rules,
      ),
    ).toBeNull();
  });

  it('allows a Pung or Kong for any seat holding the matching tiles', () => {
    const s = table({ west: 'dot-7 dot-7 dot-7 char-1', north: 'dot-1' }, 'dot-7', 'east');
    expect(claimsOf(s, 'west')).toEqual(['kong', 'pung', 'pass']);
    expect(claimsOf(s, 'north')).toEqual(['pass']);
    expect(canPung(s.players.west.concealed, s.lastDiscard?.tile as TileId)).toBe(true);
    expect(canKong(s.players.west.concealed, s.lastDiscard?.tile as TileId)).toBe(true);
    expect(
      explainIllegal(s, { type: 'claim', seat: 'north', claim: 'pung', tiles: [] }, rules)?.ruleId,
    ).toBe(RULE_IDS.CLAIM_PUNG_ANY);
  });

  it('refuses claims outside the window or on your own discard', () => {
    const s = table({ east: 'dot-5 dot-5' }, 'dot-5', 'east');
    expect(explainIllegal(s, { type: 'pass', seat: 'east' }, rules)?.ruleId).toBe(
      RULE_IDS.CLAIM_WINDOW,
    );
    expect(
      explainIllegal({ ...s, phase: 'awaitingDraw' }, { type: 'pass', seat: 'south' }, rules)
        ?.ruleId,
    ).toBe(RULE_IDS.CLAIM_WINDOW);
  });

  it('allows a winning claim from any seat, even where a Chow would not be allowed', () => {
    const s = table(
      {
        north:
          'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
      },
      'dot-4',
      'east',
    );
    expect(claimsOf(s, 'north')).toEqual(['win', 'pass']);
  });

  it('lists chow shapes once each', () => {
    const hand = ts('bam-3 bam-4 bam-6 bam-7');
    expect(chowOptions(hand, t('bam-5'))).toHaveLength(3);
    expect(chowOptions(hand, t('wind-east'))).toEqual([]);
  });
});

describe('resolveClaims (G-4)', () => {
  const chow = { claim: 'chow' as const, tiles: [] };
  const pung = { claim: 'pung' as const, tiles: [] };
  const win = { claim: 'win' as const, tiles: [] };
  it('puts a Pung before a Chow, and a win before a Pung', () => {
    expect(resolveClaims({ south: chow, north: pung }, 'east', rules)).toMatchObject({
      seat: 'north',
      decision: pung,
    });
    expect(resolveClaims({ south: pung, west: win }, 'east', rules)).toMatchObject({
      seat: 'west',
      decision: win,
    });
  });
  it('gives a contested win to the next in turn order after the discarder', () => {
    expect(resolveClaims({ east: win, north: win }, 'west', rules)).toMatchObject({
      seat: 'north',
    });
    expect(resolveClaims({ east: win, south: win }, 'north', rules)).toMatchObject({
      seat: 'east',
    });
  });
  it('moves play to the next seat when everyone passes', () => {
    expect(
      resolveClaims({ south: { claim: 'pass' }, west: { claim: 'pass' } }, 'east', rules),
    ).toEqual({ kind: 'nextDraw', seat: 'south' });
  });
});

describe('turn actions', () => {
  it('lets only the player whose turn it is act, and only at the right moment', () => {
    const s = {
      ...table({ east: 'dot-1 dot-1 dot-1 dot-1 char-5' }, 'char-9', 'west'),
      phase: 'awaitingAction' as const,
      turn: 'east' as const,
    };
    const acts = legalActions(s, 'east', rules).map((a) => a.type);
    expect(acts).toContain('declareKong');
    expect(acts.filter((a) => a === 'discard')).toHaveLength(5);
    expect(legalActions(s, 'south', rules)).toEqual([]);
    expect(explainIllegal(s, { type: 'draw', seat: 'south' }, rules)?.ruleId).toBe(
      RULE_IDS.TURN_NOT_YOUR_TURN,
    );
    expect(explainIllegal(s, { type: 'draw', seat: 'east' }, rules)?.ruleId).toBe(
      RULE_IDS.TURN_DRAW,
    );
    expect(explainIllegal(s, { type: 'declareWin', seat: 'east' }, rules)?.ruleId).toBe(
      RULE_IDS.HAND_FOUR_SETS_PAIR,
    );
    const noWall = { ...s, wall: { ...s.wall, live: [] } };
    const four = s.players.east.concealed.slice(0, 4);
    expect(
      explainIllegal(noWall, { type: 'declareKong', seat: 'east', tiles: four }, rules)?.ruleId,
    ).toBe(RULE_IDS.KONG_REPLACEMENT);
    expect(
      explainIllegal(s, { type: 'addToPung', seat: 'east', tile: four[0] as TileId }, rules)
        ?.ruleId,
    ).toBe(RULE_IDS.KONG_ADDED);
    expect(
      explainIllegal({ ...s, phase: 'awaitingDraw' }, { type: 'draw', seat: 'east' }, rules),
    ).toBeNull();
    expect(
      explainIllegal({ ...s, phase: 'ended' }, { type: 'draw', seat: 'east' }, rules)?.ruleId,
    ).toBe(RULE_IDS.TURN_ORDER);
  });

  it('allows adding to an exposed Pung', () => {
    const s = {
      ...table({ east: 'dot-3 char-5' }, 'char-9', 'west'),
      phase: 'awaitingAction' as const,
      turn: 'east' as const,
    };
    const pungTiles = [
      tileId(kindId('dot-3'), 1),
      tileId(kindId('dot-3'), 2),
      tileId(kindId('dot-3'), 3),
    ];
    s.players.east.melds = [{ type: 'pung', tiles: pungTiles, concealed: false }];
    expect(legalActions(s, 'east', rules).some((a) => a.type === 'addToPung')).toBe(true);
  });
});

describe('more legality (G-1)', () => {
  const ready =
    'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4';
  it('lets the player whose turn it is draw, and nothing else', () => {
    const s = {
      ...table({ east: 'dot-1' }, 'char-9', 'north'),
      phase: 'awaitingDraw' as const,
      turn: 'east' as const,
    };
    expect(legalActions(s, 'east', rules)).toEqual([{ type: 'draw', seat: 'east' }]);
    expect(legalActions({ ...s, phase: 'ended' }, 'east', rules)).toEqual([]);
    expect(
      legalActions(
        { ...s, phase: 'awaitingClaims', lastDiscard: undefined } as never,
        'east',
        rules,
      ),
    ).toEqual([]);
  });

  it('allows a self-drawn win and refuses discards out of phase or not held', () => {
    const s = {
      ...table({ east: `${ready} dot-4` }, 'char-9', 'north'),
      phase: 'awaitingAction' as const,
      turn: 'east' as const,
    };
    expect(legalActions(s, 'east', rules)[0]).toEqual({ type: 'declareWin', seat: 'east' });
    expect(
      explainIllegal({ ...s, phase: 'awaitingDraw' }, { type: 'declareWin', seat: 'east' }, rules)
        ?.ruleId,
    ).toBe(RULE_IDS.TURN_ORDER);
    expect(
      explainIllegal(
        { ...s, phase: 'awaitingDraw' },
        { type: 'discard', seat: 'east', tile: s.players.east.concealed[0] as TileId },
        rules,
      )?.ruleId,
    ).toBe(RULE_IDS.TURN_DISCARD);
    expect(explainIllegal(s, { type: 'discard', seat: 'east', tile: t('char-9') }, rules)).toEqual({
      ruleId: RULE_IDS.TURN_DISCARD,
      params: { reason: 'notInHand' },
    });
    const four = s.players.east.concealed.slice(9, 12);
    expect(
      explainIllegal(
        { ...s, phase: 'awaitingDraw' },
        { type: 'declareKong', seat: 'east', tiles: four },
        rules,
      )?.ruleId,
    ).toBe(RULE_IDS.KONG_CONCEALED);
    expect(
      explainIllegal(
        { ...s, phase: 'awaitingDraw' },
        { type: 'addToPung', seat: 'east', tile: four[0] as TileId },
        rules,
      )?.ruleId,
    ).toBe(RULE_IDS.KONG_ADDED);
    expect(
      explainIllegal(s, { type: 'declareKong', seat: 'east', tiles: four }, rules)?.ruleId,
    ).toBe(RULE_IDS.KONG_CONCEALED);
  });

  it('checks winning claims against the whole hand, and Kong claims against the wall', () => {
    const s = table({ north: ready, west: 'dot-7 dot-7 dot-7' }, 'dot-4', 'east');
    const hand = s.players.north.concealed;
    expect(canWinOnDiscard(hand, [], s.lastDiscard?.tile as TileId, rules)).toBe(true);
    expect(
      explainIllegal(s, { type: 'claim', seat: 'north', claim: 'win', tiles: hand.slice(1) }, rules)
        ?.ruleId,
    ).toBe(RULE_IDS.CLAIM_WINDOW);
    expect(
      explainIllegal(s, { type: 'claim', seat: 'north', claim: 'win', tiles: [t('char-9')] }, rules)
        ?.ruleId,
    ).toBe(RULE_IDS.CLAIM_WINDOW);
    const noWall = { ...table({ west: 'dot-4 dot-4 dot-4' }, 'dot-4', 'east') };
    noWall.wall = { ...noWall.wall, live: [] };
    const kong = noWall.players.west.concealed;
    expect(
      explainIllegal(noWall, { type: 'claim', seat: 'west', claim: 'kong', tiles: kong }, rules)
        ?.ruleId,
    ).toBe(RULE_IDS.KONG_REPLACEMENT);
    expect(
      explainIllegal(
        noWall,
        { type: 'claim', seat: 'west', claim: 'kong', tiles: kong.slice(0, 2) },
        rules,
      )?.ruleId,
    ).toBe(RULE_IDS.CLAIM_KONG_ANY);
    const losing = table(
      {
        north:
          'char-1 char-5 char-9 bam-1 bam-5 bam-9 dot-1 dot-5 dot-9 wind-east wind-south wind-west wind-north',
      },
      'dot-4',
      'east',
    );
    expect(
      explainIllegal(
        losing,
        { type: 'claim', seat: 'north', claim: 'win', tiles: [...losing.players.north.concealed] },
        rules,
      )?.ruleId,
    ).toBe(RULE_IDS.HAND_FOUR_SETS_PAIR);
  });
});
