import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { TILE_KINDS, kindId, tileId } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import { chineseClassical } from '../rulesets/chinese-classical';
import { analyzeHand } from './analyzeHand';
import type { Meld } from './types';

const k = (...ids: string[]) => ids.map(kindId);
const hand = (s: string) => k(...s.split(' '));
const analyze = (concealed: TileKindId[], melds: Meld[] = [], visible: TileKindId[] = []) =>
  analyzeHand({ concealed, melds, visible }, chineseClassical);

describe('analyzeHand completeness (R-3)', () => {
  it('recognises a standard complete hand', () => {
    const r = analyze(
      hand(
        'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-7 dot-7 wind-east wind-east wind-east dragon-red dragon-red',
      ),
    );
    expect(r.complete).toBe(true);
    expect(r.decompositions).toHaveLength(1);
    const d = r.decompositions[0]!;
    expect(d.kind === 'standard' && d.pair.kinds).toEqual(k('dragon-red', 'dragon-red'));
    expect(d.kind === 'standard' && d.sets.map((s) => s.type).sort()).toEqual([
      'chow',
      'chow',
      'pung',
      'pung',
    ]);
  });

  it('rejects incomplete hands', () => {
    const r = analyze(
      hand(
        'char-1 char-2 char-4 bam-4 bam-5 bam-6 dot-7 dot-7 dot-7 wind-east wind-east wind-east dragon-red dragon-red',
      ),
    );
    expect(r).toEqual({ complete: false, decompositions: [] });
  });

  it('returns every decomposition', () => {
    const r = analyze(
      hand('dot-1 dot-1 dot-1 dot-2 dot-2 dot-2 dot-3 dot-3 dot-3 bam-7 bam-8 bam-9 char-5 char-5'),
    );
    expect(r.complete).toBe(true);
    const shapes = r.decompositions.map((d) =>
      d.kind === 'standard'
        ? d.sets
            .map((s) => s.type)
            .sort()
            .join(',')
        : '',
    );
    expect(shapes.sort()).toEqual(['chow,chow,chow,chow', 'chow,pung,pung,pung']);
  });

  it('includes exposed melds and declared Kongs as fixed sets', () => {
    const kong: Meld = {
      type: 'kong',
      tiles: k('dragon-green', 'dragon-green', 'dragon-green', 'dragon-green') as never,
      concealed: true,
      kongKind: 'concealed',
    };
    const chow: Meld = {
      type: 'chow',
      tiles: k('dot-1', 'dot-2', 'dot-3') as never,
      concealed: false,
    };
    const r = analyze(hand('char-2 char-3 char-4 bam-9 bam-9 bam-9 wind-north wind-north'), [
      kong,
      chow,
    ]);
    expect(r.complete).toBe(true);
    const d = r.decompositions[0]!;
    expect(d.kind === 'standard' && d.sets.filter((s) => s.fixed).length).toBe(2);
    expect(
      d.kind === 'standard' && d.sets.find((s) => s.type === 'chow' && s.fixed)?.concealed,
    ).toBe(false);
  });

  it('ignores bonus tiles in the concealed hand', () => {
    const r = analyze(
      hand(
        'flower-plum char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-7 dot-7 wind-east wind-east wind-east dragon-red dragon-red',
      ),
    );
    expect(r.complete).toBe(true);
  });
});

describe('waits (R-4)', () => {
  const base = 'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-7 dot-7';
  const waits = (rest: string, visible: TileKindId[] = []) =>
    analyze(hand(`${base} ${rest}`), [], visible).waits;

  it('two-sided wait (multiple)', () => {
    expect(waits('dot-3 dot-4 wind-east wind-east')).toEqual({
      kinds: k('dot-2', 'dot-5'),
      type: 'multiple',
    });
  });
  it('edge wait (single)', () => {
    expect(waits('bam-1 bam-2 wind-east wind-east')).toEqual({ kinds: k('bam-3'), type: 'single' });
  });
  it('middle wait (single)', () => {
    expect(waits('char-6 char-8 wind-east wind-east')).toEqual({
      kinds: k('char-7'),
      type: 'single',
    });
  });
  it('pair wait (single)', () => {
    expect(waits('char-4 char-5 char-6 dragon-white')).toEqual({
      kinds: k('dragon-white'),
      type: 'single',
    });
  });
  it('multi-sided wait', () => {
    const r = analyze(
      hand('char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-2 dot-3 dot-4 dot-5 dot-6 dot-7 dot-8'),
    );
    expect(r.waits).toEqual({ kinds: k('dot-2', 'dot-5', 'dot-8'), type: 'multiple' });
  });
  it('excludes kinds whose four copies are all visible', () => {
    expect(waits('dot-3 dot-4 wind-east wind-east', k('dot-5', 'dot-5', 'dot-5', 'dot-5'))).toEqual(
      { kinds: k('dot-2'), type: 'single' },
    );
    // Copies in the player's own hand count as visible too: one South held plus three seen.
    expect(waits('wind-east wind-east wind-east wind-south')).toEqual({
      kinds: k('wind-south'),
      type: 'single',
    });
    expect(
      waits(
        'wind-east wind-east wind-east wind-south',
        k('wind-south', 'wind-south', 'wind-south'),
      ),
    ).toBeUndefined();
  });
  it('gives no waits for a complete hand or one that is too far off', () => {
    expect(analyze(hand(`${base} dot-3 dot-4 dot-5 wind-east wind-east`)).waits).toBeUndefined();
    expect(analyze(hand(`${base} dot-3 wind-west wind-east dragon-red`)).waits).toBeUndefined();
  });
});

// ── property test ─────────────────────────────────────────────────────────
const playable = TILE_KINDS.filter((x) => x.category !== 'bonus');
const suitKinds = TILE_KINDS.filter((x) => x.category === 'suit' && x.rank <= 7);
const setArb = fc.oneof(
  fc.constantFrom(...playable).map((x) => [x.id, x.id, x.id]),
  fc.constantFrom(...suitKinds).map((x) => {
    const [suit, rank] = x.id.split('-') as [string, string];
    return [x.id, kindId(`${suit}-${Number(rank) + 1}`), kindId(`${suit}-${Number(rank) + 2}`)];
  }),
);
const handArb = fc
  .tuple(
    fc.array(setArb, { minLength: 4, maxLength: 4 }),
    fc.constantFrom(...playable).map((x) => [x.id, x.id]),
  )
  .map(([sets, pair]) => [...sets.flat(), ...pair] as TileKindId[])
  .filter((tiles) => playable.every((x) => tiles.filter((t) => t === x.id).length <= 4));

describe('property: complete hands', () => {
  it('four random sets plus a pair are complete, and removing a tile makes it a wait', () => {
    fc.assert(
      fc.property(handArb, fc.nat(13), (tiles, i) => {
        expect(analyze(tiles).complete).toBe(true);
        const removed = tiles[i]!;
        const short = tiles.filter((_, j) => j !== i);
        expect(analyze(short).waits?.kinds).toContain(removed);
      }),
      { numRuns: 300 },
    );
  });
});

describe('limit hands and defaults', () => {
  // A made-up limit hand for the test: all thirteen terminals and honors plus one more.
  const orphans = hand(
    'char-1 char-9 bam-1 bam-9 dot-1 dot-9 wind-east wind-south wind-west wind-north dragon-red dragon-green dragon-white',
  );
  const rules = Object.create(chineseClassical, {
    limitHands: {
      value: [
        {
          id: 'test-orphans',
          name: 'Test Orphans',
          ruleId: 'CC-HAND-FOUR-SETS-PAIR',
          matches: (counts: readonly number[]) => {
            const at = orphans.map((o) => counts[TILE_KINDS.findIndex((x) => x.id === o)] ?? 0);
            return at.every((c) => c >= 1) && at.reduce((a, b) => a + b, 0) === 14;
          },
        },
      ],
    },
  }) as typeof chineseClassical;

  it('reports a limit hand from the rule set, and its waits', () => {
    const r = analyzeHand({ concealed: [...orphans, kindId('char-1')], melds: [] }, rules);
    expect(r.complete).toBe(true);
    expect(r.decompositions).toEqual([
      { kind: 'limitHand', limitHandId: 'test-orphans', name: 'Test Orphans' },
    ]);
    expect(analyzeHand({ concealed: orphans, melds: [] }, rules).waits?.kinds).toHaveLength(13);
  });

  it('treats a missing visible list as nothing seen', () => {
    expect(
      analyzeHand(
        {
          concealed: hand(
            'char-1 char-1 char-1 bam-2 bam-3 bam-4 dot-5 dot-5 dot-5 wind-east wind-east wind-east dragon-red',
          ),
          melds: [],
        },
        chineseClassical,
      ).waits?.kinds,
    ).toEqual([kindId('dragon-red')]);
  });
});

it('counts exposed meld tiles as seen when finding waits', () => {
  const pung: Meld = {
    type: 'pung',
    tiles: k('dot-9', 'dot-9', 'dot-9') as never,
    concealed: false,
  };
  const r = analyzeHand(
    {
      concealed: hand('char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 wind-east wind-east'),
      melds: [pung],
    },
    chineseClassical,
  );
  // Three 9s of Dots are seen in the exposed Pung; the fourth is still live, so 9 is a wait.
  expect(r.waits?.kinds).toEqual(k('dot-6', 'dot-9'));
});

describe('Chinese Classical limit hands (T140)', () => {
  const kinds = (s: string) => s.split(' ').map((k) => kindId(k));
  const limitIds = (concealed: string, melds: Meld[] = []) =>
    analyzeHand({ concealed: kinds(concealed), melds }, chineseClassical).decompositions.flatMap(
      (d) => (d.kind === 'limitHand' ? [d.name] : []),
    );
  const kong = (k: string, concealed = false): Meld => ({
    type: 'kong',
    tiles: [0, 1, 2, 3].map((c) => tileId(kindId(k), c)),
    concealed,
    kongKind: concealed ? 'concealed' : 'claimed',
  });
  const pung = (k: string): Meld => ({
    type: 'pung',
    tiles: [0, 1, 2].map((c) => tileId(kindId(k), c)),
    concealed: false,
  });

  it('recognises Thirteen Orphans, which is not four sets and a pair', () => {
    const hand =
      'char-1 char-9 bam-1 bam-9 dot-1 dot-9 wind-east wind-south wind-west wind-north dragon-red dragon-green dragon-white dragon-red';
    expect(analyzeHand({ concealed: kinds(hand), melds: [] }, chineseClassical).complete).toBe(
      true,
    );
    expect(limitIds(hand)).toEqual(['Thirteen Orphans']);
    expect(limitIds(hand.replace('dragon-white', 'char-2'))).toEqual([]);
  });

  it('recognises Four Kongs', () => {
    const melds = [kong('char-2'), kong('bam-7'), kong('dot-4', true), kong('dragon-green')];
    expect(limitIds('dot-9 dot-9', melds)).toEqual(['Four Kongs']);
    expect(limitIds('dot-9 dot-9 dot-9 char-5 char-5', melds.slice(1))).toEqual([]);
  });

  it('recognises All Honours, with or without exposed sets', () => {
    expect(
      limitIds(
        'wind-north wind-north wind-north dragon-red dragon-red dragon-red wind-south wind-south',
        [pung('wind-east'), pung('dragon-white')],
      ),
    ).toEqual(['All Honours']);
    expect(
      limitIds(
        'wind-north wind-north wind-north dragon-red dragon-red dragon-red wind-south wind-south',
        [pung('wind-east'), pung('char-1')],
      ),
    ).toEqual([]);
  });

  it('recognises Nine Gates with any ninth tile, and only fully concealed', () => {
    const gates = 'bam-1 bam-1 bam-1 bam-2 bam-3 bam-4 bam-5 bam-6 bam-7 bam-8 bam-9 bam-9 bam-9';
    for (const extra of ['bam-1', 'bam-5', 'bam-9'])
      expect(limitIds(`${gates} ${extra}`)).toContain('Nine Gates');
    // Only two 1s: not the gates.
    expect(
      limitIds(`${gates.replace('bam-1 bam-1 bam-1', 'bam-1 bam-1 bam-2')} bam-5`),
    ).not.toContain('Nine Gates');
    // With an exposed set it is not fully concealed.
    expect(
      limitIds('bam-2 bam-3 bam-4 bam-5 bam-6 bam-7 bam-8 bam-9 bam-9 bam-9 bam-5', [
        pung('bam-1'),
      ]),
    ).not.toContain('Nine Gates');
  });
});
