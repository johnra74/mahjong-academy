import { describe, expect, it } from 'vitest';
import { kindOf, parseShorthand as h } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import { bestDiscards, compareDiscards, explainBest, rankDiscards } from './rankDiscards';
import type { RankedDiscard } from './rankDiscards';
import { TEMPLATES, renderExplanation } from './templates/en';

const rank = (hand: string, discards = '', exposed: string[] = []) =>
  rankDiscards(
    { concealed: h(hand), melds: [] },
    { discards: h(discards), exposed: exposed.map(h) },
  );
const of = (r: RankedDiscard[], k: string) =>
  r.find((x) => kindOf(x.tile) === (h(k)[0] as TileKindId)) as RankedDiscard;
const text = renderExplanation;

// The brief's example: everything else is in sets, a pair or two in a row.
const BRIEF = 'c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 W W b9 d5';

describe('rankDiscards (US6)', () => {
  it('ranks an isolated 9 of Bamboo below a 5 of Dots, and explains why with both tiles', () => {
    const r = rank(BRIEF);
    expect(kindOf(r[0]?.tile as TileKindId)).toBe('bam-9');
    expect(of(r, 'b9').usefulness).toBeLessThan(of(r, 'd5').usefulness);
    const why = text(compareDiscards(of(r, 'b9'), of(r, 'd5')));
    expect(why).toMatch(/Nine of Bamboo/);
    expect(why).toMatch(/Five of Dots/);
    expect(why).toMatch(
      /9 of Bamboo can only join a Chow as 7-8-9|Nine of Bamboo can only join a Chow as 7-8-9/,
    );
    expect(why).toMatch(/fits three different Chows \(3-4-5, 4-5-6, 5-6-7\)/);
    expect(text(explainBest(r) as never)).toMatch(/^The Nine of Bamboo is the better discard/);
  });

  it('ranks a 5 of Dots with a neighbour above an isolated 9 of Bamboo', () => {
    const r = rank('c1 c2 c3 c5 c6 b2 b3 b4 W W E b9 d5 d6');
    expect(of(r, 'b9').usefulness).toBeLessThan(of(r, 'd5').usefulness);
    expect(text(of(r, 'd5').about)).toMatch(/Five of Dots already works with your Six of Dots/);
  });

  it('ranks dead tiles (every other copy visible) lower', () => {
    const live = rank('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 b8 b8 E N');
    const dead = rank('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 b8 b8 E N', 'N N', ['N']);
    expect(kindOf(dead[0]?.tile as TileKindId)).toBe('wind-north');
    expect(dead[0]?.reason).toBe('dead');
    expect(text(dead[0]?.about as never)).toMatch(/every other North Wind is already visible/);
    expect(of(dead, 'N').usefulness).toBeLessThan(of(live, 'N').usefulness);
  });

  it('prefers the discard that leaves more waits when the hand becomes ready', () => {
    // Discarding the 9 keeps 2-3 of Dots (waits 1 and 4); discarding the 1 keeps 3-9 (no Chow).
    const r = rank('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3 d9');
    expect(kindOf(r[0]?.tile as TileKindId)).toBe('dot-9');
    expect(r[0]?.shantenAfter).toBe(0);
    expect(r[0]?.waits).toEqual(h('d1 d4'));
    expect(r[0]?.accepts).toBe(8);
    expect(text(r[0]?.why as never)).toMatch(
      /discarding the Nine of Dots leaves your hand ready, waiting for One of Dots or Four of Dots \(8 tiles left\)/,
    );
    const why = text(compareDiscards(r[0] as RankedDiscard, of(r, 'E')));
    expect(why).toMatch(/Nine of Dots/);
    expect(why).toMatch(/East Wind/);
  });

  it('counts live tiles only', () => {
    const fresh = rank('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3 d9');
    const seen = rank('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3 d9', 'd1 d1 d4');
    expect(fresh[0]?.accepts).toBe(8);
    expect(of(seen, 'd9').accepts).toBe(5);
  });

  it('is deterministic and gives every tile a reason', () => {
    const hand = 'c1 c4 c7 b2 b5 b8 d3 d6 d9 E S W N Rd';
    const a = rank(hand);
    const b = rank(hand);
    expect(a).toEqual(b);
    expect(a).toHaveLength(14);
    for (const x of a) {
      expect(TEMPLATES[x.why.templateId]).toBeDefined();
      expect(text(x.why)).not.toMatch(/\{|\}/);
      expect(text(x.about)).not.toMatch(/\{|\}/);
    }
    // Ties: four isolated winds and a dragon, all equally weak.
    expect(bestDiscards(a).map((x) => kindOf(x.tile))).toEqual(h('E S W N Rd'));
    expect(text(explainBest(a) as never)).toMatch(/^Discard the East Wind: an isolated East Wind/);
  });

  it('describes pairs, partial and complete sets, and ignores bonus tiles', () => {
    const r = rankDiscards({
      concealed: [...h('c1 c1 c4 c5 c6 d2 d4 b7 b8 b9 E S N'), 'flower-plum' as TileKindId],
      melds: [],
    });
    expect(r).toHaveLength(13);
    expect(text(of(r, 'c1').about)).toMatch(/is already a pair/);
    expect(text(of(r, 'd2').about)).toMatch(/Two of Dots already works with your Four of Dots/);
    expect(text(of(r, 'c5').about)).toMatch(/part of a complete set/);
    expect(text(of(r, 'c5').about)).toMatch(/Five of Characters/);
    expect(explainBest([])).toBeUndefined();
    expect(bestDiscards([])).toEqual([]);
  });

  it('compares by waits when both discards leave a ready hand, and by help when that is all that differs', () => {
    const r = rank('c1 c2 c3 b4 b5 b6 d7 d8 d9 E E d3 d4 d6');
    const ready = r.filter((x) => x.shantenAfter === 0);
    expect(ready.length).toBeGreaterThan(1);
    expect(text(compareDiscards(ready[0] as RankedDiscard, ready[1] as RankedDiscard))).toMatch(
      /leaves your hand ready.*while discarding the .* leaves your hand ready/,
    );
    const s = rank('c1 c4 c7 b2 b5 b8 d3 d6 d9 E S W N Rd');
    const simples = s.filter((x) => x.reason === 'isolatedSimple');
    const [x, y] = [...simples].sort((p, q) => q.accepts - p.accepts);
    if (x && y && x.accepts !== y.accepts) {
      expect(text(compareDiscards(x, y))).toMatch(/tiles left in play would improve your hand/);
    }
  });
});
