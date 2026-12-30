import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { SEATS, createTileSet, kindId, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import { chineseClassical as rules } from '../rulesets/chinese-classical';
import { apply, heldCount } from './apply';
import { scoreWin } from './scoreOutcome';
import { dealHand } from './deal';
import { legalActions } from './legalActions';
import type { GameAction, HandState, Player } from './types';

const allTiles = (s: HandState): TileId[] => [
  ...s.wall.live,
  ...s.wall.loose,
  ...SEATS.flatMap((x) => {
    const p = s.players[x];
    const taken = new Set(p.taken);
    return [
      ...p.concealed,
      ...p.bonus,
      ...p.melds.flatMap((m) => m.tiles),
      ...p.discards.filter((_, i) => !taken.has(i)),
    ];
  }),
];

/** G-3 and the tile-count invariant. */
export function checkInvariants(s: HandState): void {
  const tiles = allTiles(s);
  expect(tiles).toHaveLength(144);
  expect(new Set(tiles).size).toBe(144);
  if (s.phase === 'ended') return;
  for (const seat of SEATS) {
    const { tiles: n, kongs } = heldCount(s, seat);
    const extra = s.phase === 'awaitingAction' && s.turn === seat ? 1 : 0;
    expect(n, `${seat} in ${s.phase}`).toBe(13 + kongs + extra);
  }
}

const unwrap = (r: ReturnType<typeof apply>): HandState => {
  if (!r.ok) throw new Error(`illegal: ${r.violation.ruleId}`);
  return r.value;
};

describe('apply (G-1, G-3)', () => {
  it('accepts exactly the legal actions along random games, keeping every tile', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 2 ** 30 }),
        fc.array(fc.nat(), { minLength: 200, maxLength: 200 }),
        (seed, picks) => {
          let s = dealHand({ seed, dealer: SEATS[seed % 4] as Seat, roundWind: 'east' }, rules);
          checkInvariants(s);
          for (const pick of picks) {
            if (s.phase === 'ended') break;
            const seat = SEATS.find((x) => legalActions(s, x, rules).length > 0) as Seat;
            const legal = legalActions(s, seat, rules);
            // Some illegal attempts must fail, and leave the state unchanged.
            for (const other of SEATS.filter((x) => x !== seat)) {
              if (legalActions(s, other, rules).length === 0) {
                expect(apply(s, { type: 'draw', seat: other }, rules).ok).toBe(false);
              }
            }
            const a = legal[pick % legal.length] as GameAction;
            s = unwrap(apply(s, a, rules));
            checkInvariants(s);
          }
        },
      ),
      { numRuns: 60 },
    );
  });
});

// ── Scripted tables ────────────────────────────────────────────────────────
let copies: Record<string, number> = {};
const t = (k: string): TileId => {
  const c = copies[k] ?? 0;
  copies[k] = c + 1;
  return tileId(kindId(k), c);
};
const ts = (s: string) => (s ? s.split(' ').map(t) : []);

/** A legal 144-tile state built from hand descriptions; the remaining tiles form the wall. */
function scripted(
  hands: Record<Seat, string>,
  turn: Seat,
  phase: HandState['phase'],
  live?: number,
): HandState {
  copies = {};
  const players = Object.fromEntries(
    SEATS.map((seat): [Seat, Player] => [
      seat,
      {
        seat,
        controller: 'computer',
        concealed: ts(hands[seat]),
        melds: [],
        bonus: [],
        discards: [],
        taken: [],
      },
    ]),
  ) as Record<Seat, Player>;
  const used = new Set(SEATS.flatMap((x) => players[x].concealed));
  const rest = createTileSet().filter(
    (x) => !used.has(x) && !x.startsWith('flower') && !x.startsWith('season'),
  );
  const bonus = createTileSet().filter((x) => x.startsWith('flower') || x.startsWith('season'));
  players.east.bonus = bonus; // keep bonus tiles out of the wall so draws are predictable
  const loose = rest.slice(rest.length - 14);
  const liveAll = rest.slice(0, rest.length - 14);
  return {
    ruleSetId: 'chinese-classical',
    roundWind: 'east',
    dealer: 'east',
    players,
    wall: { live: live === undefined ? liveAll : liveAll.slice(0, live), loose, seed: 0 },
    turn,
    phase,
    pendingClaims: {},
    history: [],
  };
}

const H13 = {
  a: 'char-1 char-2 char-3 char-4 char-5 char-6 char-7 char-8 char-9 bam-1 bam-1 bam-1 bam-2',
  b: 'dot-1 dot-2 dot-3 dot-4 dot-5 dot-6 dot-7 dot-8 dot-9 bam-9 bam-9 bam-9 bam-3',
  c: 'wind-east wind-east wind-east wind-south wind-south wind-south wind-west wind-west wind-west dragon-red dragon-red dragon-red bam-4',
  d: 'dragon-green dragon-green dragon-green dragon-white dragon-white dragon-white wind-north wind-north wind-north bam-5 bam-5 bam-6 bam-6',
};

describe('scripted hands', () => {
  it('a concealed Kong draws exactly one loose tile', () => {
    let s = scripted(
      { east: `${H13.a} bam-1`, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingAction',
    );
    // east holds 4 × bam-1 after the extra bam-1
    const four = s.players.east.concealed.filter((x) => x.startsWith('bam-1#'));
    expect(four).toHaveLength(4);
    const looseBefore = s.wall.loose.length;
    const liveBefore = s.wall.live.length;
    s = unwrap(apply(s, { type: 'declareKong', seat: 'east', tiles: four }, rules));
    expect(s.players.east.melds[0]).toMatchObject({
      type: 'kong',
      concealed: true,
      kongKind: 'concealed',
    });
    expect(s.wall.loose).toHaveLength(looseBefore);
    expect(s.wall.live).toHaveLength(liveBefore - 1);
    expect(s.phase).toBe('awaitingAction');
    checkInvariants(s);
  });

  it('a claimed Kong draws one loose tile and the claimer then discards', () => {
    let s = scripted(
      {
        east: `${H13.c.replace('bam-4', 'bam-9')} dot-1`.replace('dot-1', 'char-9'),
        south: H13.a,
        west: H13.b,
        north: H13.d,
      },
      'east',
      'awaitingAction',
    );
    s = unwrap(
      apply(
        s,
        {
          type: 'discard',
          seat: 'east',
          tile: s.players.east.concealed.find((x) => x.startsWith('bam-9')) as TileId,
        },
        rules,
      ),
    );
    expect(s.phase).toBe('awaitingClaims');
    const nines = s.players.west.concealed.filter((x) => x.startsWith('bam-9'));
    s = unwrap(apply(s, { type: 'pass', seat: 'south' }, rules));
    s = unwrap(apply(s, { type: 'claim', seat: 'west', claim: 'kong', tiles: nines }, rules));
    s = unwrap(apply(s, { type: 'pass', seat: 'north' }, rules));
    expect(s.turn).toBe('west');
    expect(s.phase).toBe('awaitingAction');
    expect(s.players.west.melds[0]).toMatchObject({
      type: 'kong',
      kongKind: 'claimed',
      claimedFrom: 'east',
    });
    expect(s.players.east.taken).toEqual([0]);
    checkInvariants(s);
  });

  it('an added Kong opens a robbing window, and can be robbed', () => {
    let s = robbable(rules);
    expect(s.phase).toBe('robbingWindow');
    expect(legalActions(s, 'west', rules)).toEqual([{ type: 'pass', seat: 'west' }]);
    expect(apply(s, { type: 'claim', seat: 'west', claim: 'pung', tiles: [] }, rules).ok).toBe(
      false,
    );
    const eastWin = legalActions(s, 'east', rules).find((a) => a.type === 'claim');
    expect(eastWin).toMatchObject({ claim: 'win' });
    s = unwrap(apply(s, eastWin as GameAction, rules));
    s = unwrap(apply(s, { type: 'pass', seat: 'west' }, rules));
    s = unwrap(apply(s, { type: 'pass', seat: 'north' }, rules));
    expect(s.outcome).toMatchObject({
      type: 'win',
      winner: 'east',
      by: 'robbingKong',
      from: 'south',
    });
    const lines = s.outcome?.type === 'win' ? (s.outcome.breakdown?.lines ?? []) : [];
    expect(lines.map((l) => l.ruleId)).toContain('CC-DOUBLE-ROBBING-KONG');
    expect(s.players.south.melds[0]?.type).toBe('pung');
    expect(analyzeHand({ concealed: s.players.east.concealed, melds: [] }, rules).complete).toBe(
      true,
    );
  });

  it('a draw from an empty live wall ends the hand as a draw', () => {
    const s = scripted(
      { east: H13.a, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingDraw',
      0,
    );
    const r = unwrap(apply(s, { type: 'draw', seat: 'east' }, rules));
    expect(r.outcome).toEqual({ type: 'draw', reason: 'wallExhausted' });
  });

  it('after the last discard only a win may be claimed, and if all pass the hand is drawn', () => {
    let s = scripted(
      { east: `${H13.c} bam-9`, south: H13.a, west: H13.b, north: H13.d },
      'east',
      'awaitingAction',
      0,
    );
    s = unwrap(
      apply(
        s,
        { type: 'discard', seat: 'east', tile: s.players.east.concealed.at(-1) as TileId },
        rules,
      ),
    );
    expect(legalActions(s, 'west', rules)).toEqual([{ type: 'pass', seat: 'west' }]);
    for (const seat of ['south', 'west', 'north'] as const)
      s = unwrap(apply(s, { type: 'pass', seat }, rules));
    expect(s.outcome).toEqual({ type: 'draw', reason: 'wallExhausted' });
  });

  it('blocks out-of-turn discards and false self-draw wins', () => {
    const s = scripted(
      {
        east: `${H13.a} wind-north`,
        south: H13.b,
        west: H13.c,
        north: H13.d.replace('wind-north wind-north wind-north', 'wind-north wind-north char-1'),
      },
      'east',
      'awaitingAction',
    );
    const r = apply(
      s,
      { type: 'discard', seat: 'south', tile: s.players.south.concealed[0] as TileId },
      rules,
    );
    expect(r.ok ? null : r.violation.ruleId).toBe(RULE_IDS.TURN_NOT_YOUR_TURN);
    const w = apply(s, { type: 'declareWin', seat: 'east' }, rules);
    expect(w.ok ? null : w.violation.ruleId).toBe(RULE_IDS.HAND_FOUR_SETS_PAIR);
  });

  it('a self-drawn win ends the hand', () => {
    const s = scripted(
      { east: `${H13.a} bam-2`, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingAction',
    );
    const o = unwrap(apply(s, { type: 'declareWin', seat: 'east' }, rules)).outcome;
    expect(o).toMatchObject({ type: 'win', winner: 'east', by: 'selfDraw' });
    // East wins before anyone has discarded: a Heavenly Hand, the limit (CC-LIMIT-HEAVENLY).
    expect(o?.type === 'win' && o.breakdown?.lines[0]?.ruleId).toBe('CC-LIMIT-HEAVENLY');
    // Each loser pays East 2,000 (the limit, doubled for the dealer); the losers then settle
    // their own hands' differences among themselves.
    const deltas = o?.type === 'win' ? o.settlement?.deltas : undefined;
    expect(deltas?.east).toBe(6000);
    expect(Object.values(deltas ?? {}).reduce((a, b) => a + b, 0)).toBe(0);
  });

  it('a Chow or Pung claim makes the claimer discard next, skipping seats', () => {
    let s = scripted(
      { east: `${H13.a} wind-north`, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingAction',
    );
    s = unwrap(
      apply(
        s,
        { type: 'discard', seat: 'east', tile: s.players.east.concealed.at(-1) as TileId },
        rules,
      ),
    );
    const pung = legalActions(s, 'north', rules).find(
      (a) => a.type === 'claim' && a.claim === 'pung',
    );
    expect(pung).toBeDefined();
    for (const a of [
      { type: 'pass', seat: 'south' },
      { type: 'pass', seat: 'west' },
      pung,
    ] as GameAction[])
      s = unwrap(apply(s, a, rules));
    expect(s.turn).toBe('north');
    expect(s.phase).toBe('awaitingAction');
    checkInvariants(s);
    expect(apply(s, { type: 'pass', seat: 'south' }, rules).ok).toBe(false);
  });
});

/** South has an exposed Pung of bam-1 and adds the fourth; East is waiting on bam-1. */
function robbable(rs: typeof rules): HandState {
  const s = scripted(
    {
      east: 'char-2 char-3 char-4 dot-2 dot-3 dot-4 wind-east wind-east wind-east dragon-red dragon-red bam-2 bam-3',
      south:
        'bam-1 char-6 char-7 char-8 dot-6 dot-7 dot-8 wind-south wind-south wind-west wind-west',
      west: H13.b,
      north: H13.d,
    },
    'south',
    'awaitingAction',
  );
  const pung = [t('bam-1'), t('bam-1'), t('bam-1')];
  s.players.south.melds.push({ type: 'pung', tiles: pung, concealed: false });
  s.players.south.concealed.push(s.wall.live.shift() as TileId);
  s.wall.live = s.wall.live.filter((x) => !pung.includes(x));
  const fourth = s.players.south.concealed[0] as TileId;
  checkInvariantsLoose(s);
  return unwrap(apply(s, { type: 'addToPung', seat: 'south', tile: fourth }, rs));
}

describe('more reducer paths', () => {
  it('when everyone passes on the added Kong, the Kong stands and its owner draws a loose tile', () => {
    let s = robbable(rules);
    const loose = s.wall.loose.length;
    for (const seat of ['west', 'north', 'east'] as const)
      s = unwrap(apply(s, { type: 'pass', seat }, rules));
    expect(s.players.south.melds[0]).toMatchObject({ type: 'kong', kongKind: 'added' });
    expect(s).toMatchObject({ phase: 'awaitingAction', turn: 'south' });
    expect(s.wall.loose).toHaveLength(loose);
  });

  it('without robbing, an added Kong draws its loose tile at once', () => {
    const s = robbable(
      // The scoring fields throw until US5, so override without spreading them.
      Object.create(rules, { allowRobbingKong: { value: false } }) as typeof rules,
    );
    expect(s).toMatchObject({ phase: 'awaitingAction', turn: 'south' });
  });

  it('a Flower drawn during play is set aside and replaced from the loose tiles', () => {
    const s = scripted(
      { east: H13.a, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingDraw',
    );
    const flower = s.players.east.bonus.pop() as TileId;
    s.wall.live.unshift(flower);
    const r = unwrap(apply(s, { type: 'draw', seat: 'east' }, rules));
    expect(r.players.east.bonus).toContain(flower);
    expect(r.players.east.concealed).toHaveLength(14);
    checkInvariants(r);
  });

  it('a Kong with no loose tile left ends the hand as a draw', () => {
    const s = scripted(
      { east: `${H13.a} bam-1`, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingAction',
    );
    s.wall.loose = [];
    const four = s.players.east.concealed.filter((x) => x.startsWith('bam-1#'));
    const r = unwrap(apply(s, { type: 'declareKong', seat: 'east', tiles: four }, rules));
    expect(r.outcome).toEqual({ type: 'draw', reason: 'wallExhausted' });
  });

  it('a bonus tile drawn with an empty loose wall ends the hand as a draw', () => {
    const s = scripted(
      { east: H13.a, south: H13.b, west: H13.c, north: H13.d },
      'east',
      'awaitingDraw',
    );
    s.wall.live.unshift(s.players.east.bonus.pop() as TileId);
    s.wall.loose = [];
    expect(unwrap(apply(s, { type: 'draw', seat: 'east' }, rules)).outcome).toEqual({
      type: 'draw',
      reason: 'wallExhausted',
    });
  });
});

/** The robbing fixture moves tiles around by hand; it only needs uniqueness. */
function checkInvariantsLoose(s: HandState) {
  const tiles = allTiles(s);
  expect(new Set(tiles).size).toBe(tiles.length);
}

describe('scoreWin: situations read from the state (US5)', () => {
  const hands = { east: H13.b, south: `${H13.a} bam-2`, west: H13.c, north: H13.d };
  const ids = (s: HandState) => scoreWin(s, rules)?.breakdown.lines.map((l) => l.ruleId) ?? [];
  const discard = tileId(kindId('dot-1'), 3);

  it('scores only won hands', () => {
    const s = scripted(hands, 'south', 'awaitingAction');
    expect(scoreWin(s, rules)).toBeNull();
    expect(
      scoreWin({ ...s, outcome: { type: 'draw', reason: 'wallExhausted' } }, rules),
    ).toBeNull();
  });

  it('doubles a win on the last tile, or on a loose tile after a Kong', () => {
    const last = scripted(hands, 'south', 'awaitingAction', 0);
    last.players.west.discards = [discard];
    last.outcome = { type: 'win', winner: 'south', by: 'selfDraw' };
    expect(ids(last)).toContain(RULE_IDS.DOUBLE_LAST_TILE);
    expect(ids(last)).not.toContain(RULE_IDS.DOUBLE_LOOSE_TILE);

    const loose = scripted(hands, 'south', 'awaitingAction');
    loose.players.west.discards = [discard];
    loose.kongReplacement = true;
    loose.outcome = { type: 'win', winner: 'south', by: 'selfDraw' };
    expect(ids(loose)).toContain(RULE_IDS.DOUBLE_LOOSE_TILE);
    expect(ids(loose)).not.toContain(RULE_IDS.DOUBLE_LAST_TILE);
  });

  it('recognises an Earthly Hand, and scores each loser’s own hand', () => {
    const s = scripted(hands, 'south', 'awaitingClaims');
    s.players.east.discards = [discard];
    s.outcome = { type: 'win', winner: 'south', by: 'discard', from: 'east' };
    const r = scoreWin(s, rules);
    expect(r?.breakdown.lines[0]?.ruleId).toBe(RULE_IDS.LIMIT_EARTHLY);
    expect(Object.keys(r?.loserScores ?? {}).sort()).toEqual(['east', 'north', 'west']);
    // West holds concealed Pungs of honours; North the same plus a pair of Dragons.
    expect(r?.loserScores.west).toBeGreaterThan(0);
    // A claim before the win means it is no longer an Earthly Hand.
    const w = s.players.west;
    w.melds = [{ type: 'pung', tiles: w.concealed.splice(0, 3), concealed: false }];
    expect(ids(s)).not.toContain(RULE_IDS.LIMIT_EARTHLY);
  });
});
