/**
 * HR-3: under Hong Kong rules a complete hand may be won if and only if it is worth at least
 * 3 faan (HK-WIN-MINIMUM-FAAN). Random complete hands, won by self-draw or on a discard.
 */
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { tileId } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { hongKong } from '@/engine/rulesets/hong-kong';
import { apply } from './apply';
import { dealHand } from './deal';
import { evaluateWin } from './evaluateWin';
import { explainIllegal } from './explainIllegal';
import { legalActions } from './legalActions';
import type { GameAction, HandState } from './types';
import type { Meld } from '@/engine/rules/types';

const SUITS = ['char', 'bam', 'dot'] as const;
const HONOURS = [
  'wind-east',
  'wind-south',
  'wind-west',
  'wind-north',
  'dragon-red',
  'dragon-green',
  'dragon-white',
];
const ALL = [
  ...SUITS.flatMap((s) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((r) => `${s}-${r}`)),
  ...HONOURS,
];
const BONUS = [
  'flower-plum',
  'flower-orchid',
  'flower-chrysanthemum',
  'flower-bamboo',
  'season-spring',
  'season-summer',
  'season-autumn',
  'season-winter',
];

const setArb = fc.oneof(
  fc.record({
    type: fc.constant('chow' as const),
    suit: fc.constantFrom(...SUITS),
    start: fc.integer({ min: 1, max: 7 }),
    exposed: fc.boolean(),
  }),
  fc.record({
    type: fc.constant('pung' as const),
    kind: fc.constantFrom(...ALL),
    exposed: fc.boolean(),
  }),
);
const handArb = fc.record({
  sets: fc.array(setArb, { minLength: 4, maxLength: 4 }),
  pair: fc.constantFrom(...ALL),
  bonus: fc.subarray(BONUS),
  /** Which concealed tile is the winning one. */
  pick: fc.nat(),
  byDiscard: fc.boolean(),
});

type HandSpec = typeof handArb extends fc.Arbitrary<infer T> ? T : never;
type Hand = { melds: Meld[]; concealed: TileId[]; bonus: TileId[] };

function build(h: HandSpec): Hand | null {
  const used: Record<string, number> = {};
  const take = (k: string): TileId | null => {
    const n = used[k] ?? 0;
    if (n >= 4 && !k.startsWith('flower') && !k.startsWith('season')) return null;
    used[k] = n + 1;
    return tileId(k as TileKindId, n);
  };
  const melds: Meld[] = [];
  const concealed: TileId[] = [];
  for (const s of h.sets) {
    const kinds =
      s.type === 'chow'
        ? [0, 1, 2].map((i) => `${s.suit}-${s.start + i}`)
        : [s.kind, s.kind, s.kind];
    const tiles = kinds.map(take);
    if (tiles.some((t) => t === null)) return null;
    if (s.exposed) melds.push({ type: s.type, tiles: tiles as TileId[], concealed: false });
    else concealed.push(...(tiles as TileId[]));
  }
  const pair = [take(h.pair), take(h.pair)];
  if (pair.some((t) => t === null)) return null;
  concealed.push(...(pair as TileId[]));
  return { melds, concealed, bonus: h.bonus.map((b: string) => take(b) as TileId) };
}

/** South holds the hand; East has discarded once, so it is no Heavenly or Earthly Hand. */
function table(hand: Hand, winning: TileId, byDiscard: boolean): HandState {
  const base = dealHand({ seed: 11, dealer: 'east', roundWind: 'east' }, hongKong);
  const rest = hand.concealed.filter((t) => t !== winning);
  const s: HandState = structuredClone(base);
  s.players.east.discards = ['char-1#3' as TileId];
  s.players.west.discards = ['char-2#3' as TileId];
  s.players.south = {
    ...s.players.south,
    concealed: byDiscard ? rest : [...rest, winning],
    melds: hand.melds,
    bonus: hand.bonus,
  };
  if (byDiscard) {
    s.phase = 'awaitingClaims';
    s.turn = 'east';
    s.lastDiscard = { tile: winning, by: 'east' };
  } else {
    s.phase = 'awaitingAction';
    s.turn = 'south';
    delete s.lastDiscard;
  }
  return s;
}

describe('the Hong Kong minimum to win (HR-3)', () => {
  it('a complete hand may be won if and only if it is worth at least 3 faan', () => {
    let won = 0;
    let refused = 0;
    fc.assert(
      fc.property(handArb, (h) => {
        const hand = build(h);
        fc.pre(hand !== null);
        if (!hand) return;
        const winning = hand.concealed[h.pick % hand.concealed.length] as TileId;
        const s = table(hand, winning, h.byDiscard);
        const by = h.byDiscard ? 'discard' : 'selfDraw';
        const e = evaluateWin(s, 'south', by, winning, hongKong);
        expect(e.complete).toBe(true);
        const faan = e.breakdown?.faan ?? 0;
        const action = h.byDiscard
          ? legalActions(s, 'south', hongKong).find((a) => a.type === 'claim' && a.claim === 'win')
          : legalActions(s, 'south', hongKong).find((a) => a.type === 'declareWin');
        expect(action !== undefined).toBe(faan >= 3);
        if (faan >= 3) {
          won++;
          return;
        }
        refused++;
        const attempt: GameAction = h.byDiscard
          ? {
              type: 'claim',
              seat: 'south',
              claim: 'win',
              tiles: [...s.players.south.concealed],
            }
          : { type: 'declareWin', seat: 'south' };
        expect(explainIllegal(s, attempt, hongKong)).toEqual({
          ruleId: 'HK-WIN-MINIMUM-FAAN',
          params: { faan: String(faan), minimum: '3' },
        });
        const before = structuredClone(s);
        const r = apply(s, attempt, hongKong);
        expect(r.ok).toBe(false);
        expect(s).toEqual(before);
      }),
      { numRuns: 300, seed: 2026 },
    );
    // Both outcomes must actually be exercised.
    expect(won).toBeGreaterThan(20);
    expect(refused).toBeGreaterThan(20);
  });
});
