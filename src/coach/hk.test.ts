/**
 * The coach at a Hong Kong table (T030, FR-HK-011, FR-HK-007): the faan outlook, the claim
 * warning and the below-minimum refusal, all from hk.* templates and citing only HK- ids.
 */
import { describe, expect, it } from 'vitest';
import { SEATS, kindId, parseShorthand, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import { apply } from '@/engine/game/apply';
import { dealHand } from '@/engine/game/deal';
import { explainIllegal } from '@/engine/game/explainIllegal';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import type { HandState, Player } from '@/engine/game/types';
import type { Meld, RuleSet } from '@/engine/rules/types';
import { chineseClassical } from '@/engine/rulesets/chinese-classical';
import { hongKong as rules } from '@/engine/rulesets/hong-kong';
import type { Explanation } from './explanation';
import { hint } from './hint';
import { coachMoments } from './moments';
import { renderExplanation } from './templates/en';
import { whyIllegal } from './whyIllegal';

let copies: Record<string, number> = {};
const t = (k: string): TileId => {
  const c = copies[k] ?? 0;
  copies[k] = c + 1;
  return tileId(kindId(k), c);
};
/** Full kind ids ("bam-9") or shorthand ("b9", "N"). */
const ts = (s: string) =>
  s ? s.split(' ').map((x) => (x.includes('-') ? t(x) : t(parseShorthand(x)[0] as string))) : [];

function table(
  hand: string,
  phase: HandState['phase'],
  opts: { discard?: { tile: string; by: Seat }; melds?: Meld[]; bonus?: string } = {},
): HandState {
  const d = opts.discard ? { tile: t(opts.discard.tile), by: opts.discard.by } : undefined;
  const players = Object.fromEntries(
    SEATS.map((x): [Seat, Player] => [
      x,
      {
        seat: x,
        controller: x === 'south' ? 'human' : 'computer',
        concealed: x === 'south' ? ts(hand) : [],
        melds: x === 'south' ? (opts.melds ?? []) : [],
        bonus: x === 'south' ? ts(opts.bonus ?? '') : [],
        // East has discarded, so no hand here is a Heavenly or Earthly Hand.
        discards: d && x === d.by ? [d.tile] : x === 'east' ? [t('char-9')] : [],
        taken: [],
      },
    ]),
  ) as Record<Seat, Player>;
  const s: HandState = {
    ruleSetId: 'hong-kong',
    roundWind: 'east',
    dealer: 'east',
    players,
    wall: { live: [t('char-9'), t('char-9')], loose: [t('dot-9')], seed: 0 },
    turn: d ? d.by : 'south',
    phase,
    pendingClaims: {},
    history: [],
    ...(d ? { lastDiscard: d } : {}),
  };
  copies = {};
  return s;
}

const exposed = (type: Meld['type'], hand: string): Meld => ({
  type,
  tiles: ts(hand),
  concealed: false,
});
const text = (es: Explanation[]) => es.map(renderExplanation);
const cited = (es: Explanation[]) => es.flatMap((e) => (e.ruleId ? [e.ruleId] : []));

describe('the coach at a Hong Kong table (T030)', () => {
  it('gives the faan outlook on your turn', () => {
    const s = table('c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 N', 'awaitingAction');
    const m = coachMoments(s, 'south', rules);
    const outlook = m.find((e) => e.templateId === 'hk.outlook');
    expect(outlook).toBeDefined();
    expect(renderExplanation(outlook as Explanation)).toMatch(
      /^Faan check: your hand can reach about \d+ faan, through .*You need at least 3 to win\.$/,
    );
  });

  it('warns when a claim would leave no route to 3 faan', () => {
    // Concealed, All Chows, no bonus tiles: 3 faan. A Pung of 9 Bamboo would end all three.
    const s = table('c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 b9 b9', 'awaitingClaims', {
      discard: { tile: 'bam-9', by: 'north' },
    });
    const m = coachMoments(s, 'south', rules);
    const ids = m.map((e) => e.templateId);
    expect(ids).toContain('coach.claim.pungAvailable');
    expect(ids).toContain('hk.claimWarning');
    expect(text(m).join(' ')).toMatch(
      /Careful: claiming the Nine of Bamboo for a Pung would expose your hand and leave no clear way to 3 faan/,
    );
    // And the Hint advises passing.
    expect(hint(s, 'south', rules)?.action).toMatchObject({ type: 'pass' });
  });

  it('explains a complete hand worth less than 3 faan, and refuses its win', () => {
    // All Chows and self-drawn: 2 faan. Flower 3 is not South's own.
    const s = table('c1 c2 c3 b4 b5 b6 d2 d3 d4 b5 b5', 'awaitingAction', {
      melds: [exposed('chow', 'dot-6 dot-7 dot-8')],
      bonus: 'flower-chrysanthemum',
    });
    expect(legalActions(s, 'south', rules).some((a) => a.type === 'declareWin')).toBe(false);
    const m = coachMoments(s, 'south', rules);
    expect(text(m)).toContain(
      'Your hand is complete, but only 2 faan; you need 3. Keep playing and build a pattern worth more faan.',
    );
    const v = explainIllegal(s, { type: 'declareWin', seat: 'south' }, rules);
    expect(v?.ruleId).toBe('HK-WIN-MINIMUM-FAAN');
    expect(renderExplanation(whyIllegal(v as NonNullable<typeof v>))).toBe(
      'Your hand is complete, but only 2 faan; you need 3. Keep playing and build a pattern worth more faan.',
    );
  });

  it('names the faan of a win in the Hint', () => {
    const s = table('c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9', 'awaitingAction');
    const h = hint(s, 'south', rules);
    expect(h?.action).toMatchObject({ type: 'declareWin' });
    expect(text(h?.why ?? [])[0]).toMatch(/worth \d+ faan, at least the 3 you need/);
  });
});

/** Every coach message on every decision of `seeds` computer-played hands. */
function sweep(r: RuleSet, seeds: number, each: (es: Explanation[]) => void) {
  for (let seed = 1; seed <= seeds; seed++) {
    let s = dealHand({ seed, dealer: SEATS[seed % 4] as Seat, roundWind: 'east' }, r);
    const rng = createRng(deriveSeed(seed, 99));
    while (s.phase !== 'ended') {
      for (const seat of SEATS) {
        each(coachMoments(s, seat, r));
        const h = hint(s, seat, r);
        if (h) each(h.why);
        for (const a of legalActions(s, seat, r).slice(0, 3)) {
          const v = explainIllegal(s, { ...a, seat: SEATS.find((x) => x !== seat) as Seat }, r);
          if (v) each([whyIllegal(v)]);
        }
      }
      const seat = SEATS.find((x) => legalActions(s, x, r).length > 0) as Seat;
      const next = apply(s, beginnerPolicy.choose(s, seat, r, rng), r);
      if (!next.ok) throw new Error('illegal');
      s = next.value;
    }
  }
}

describe('coach messages cite only their own variant (HR-4)', () => {
  it('Hong Kong: every message renders and cites an HK- id', () => {
    let n = 0;
    sweep(rules, 6, (es) => {
      for (const e of es) {
        expect(() => renderExplanation(e)).not.toThrow();
        n++;
      }
      for (const id of cited(es)) expect(id).toMatch(/^HK-/);
    });
    expect(n).toBeGreaterThan(100);
  });

  it('Chinese Classical: no faan message appears and every id is CC-', () => {
    sweep(chineseClassical, 4, (es) => {
      for (const e of es) expect(e.templateId).not.toMatch(/^hk\./);
      for (const id of cited(es)) expect(id).toMatch(/^CC-/);
    });
  });
});
