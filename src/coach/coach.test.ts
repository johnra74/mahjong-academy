import { describe, expect, it } from 'vitest';
import { SEATS, kindId, kindOf, tileId } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { dealHand } from '@/engine/game/deal';
import { legalActions } from '@/engine/game/legalActions';
import type { HandState, Player } from '@/engine/game/types';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import { chineseClassical as rules } from '@/engine/rulesets/chinese-classical';
import { hint } from './hint';
import { chowShape, coachMoments } from './moments';
import { TEMPLATES, renderExplanation } from './templates/en';
import { whyIllegal } from './whyIllegal';

let copies: Record<string, number> = {};
const t = (k: string): TileId => {
  const c = copies[k] ?? 0;
  copies[k] = c + 1;
  return tileId(kindId(k), c);
};
const ts = (s: string) => (s ? s.split(' ').map(t) : []);

function table(
  hand: string,
  phase: HandState['phase'],
  discard?: { tile: string; by: Seat },
): HandState {
  copies = {};
  const d = discard ? { tile: t(discard.tile), by: discard.by } : undefined;
  const players = Object.fromEntries(
    SEATS.map((x): [Seat, Player] => [
      x,
      {
        seat: x,
        controller: x === 'south' ? 'human' : 'computer',
        concealed: x === 'south' ? ts(hand) : [],
        melds: [],
        bonus: [],
        discards: d && x === d.by ? [d.tile] : [],
        taken: [],
      },
    ]),
  ) as Record<Seat, Player>;
  return {
    ruleSetId: 'chinese-classical',
    roundWind: 'east',
    dealer: 'east',
    players,
    wall: { live: [t('char-9')], loose: [t('char-9')], seed: 0 },
    turn: d ? d.by : 'south',
    phase,
    pendingClaims: {},
    history: [],
    ...(d ? { lastDiscard: d } : {}),
  };
}

const ids = (s: HandState) => coachMoments(s, 'south', rules).map((e) => e.templateId);

describe('coachMoments (FR-034)', () => {
  it('points out a Pung when an opponent discards a tile matching a pair', () => {
    const s = table('dot-5 dot-5 char-1 char-4 bam-7 wind-west dragon-red', 'awaitingClaims', {
      tile: 'dot-5',
      by: 'north',
    });
    expect(ids(s)).toContain('coach.claim.pungAvailable');
    const text = renderExplanation(coachMoments(s, 'south', rules)[0] as never);
    expect(text).toMatch(
      /^Your opponent discarded a tile that matches two tiles in your hand .*You may claim it to form a Pung\.$/,
    );
  });

  it('points out three consecutive suit tiles, in the brief’s words', () => {
    const s = table('bam-3 bam-4 bam-5 char-1 dot-9 wind-west dragon-red', 'awaitingDraw');
    const m = coachMoments(s, 'south', rules).find((e) => e.templateId === 'coach.hand.chowShape');
    expect(m && renderExplanation(m)).toBe(
      'You have three consecutive Bamboo tiles. Keeping these together may help you form a Chow.',
    );
  });

  it('says when the hand is ready, with the waits', () => {
    const s = table(
      'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
      'awaitingDraw',
    );
    const m = coachMoments(s, 'south', rules).find((e) => e.templateId === 'coach.hand.ready');
    expect(m?.tiles).toEqual([kindId('dot-4')]);
  });

  it('says when a win is available, on a discard or on a self-draw', () => {
    const claim = table(
      'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
      'awaitingClaims',
      { tile: 'dot-4', by: 'west' },
    );
    expect(ids(claim)[0]).toBe('coach.win.available');
    const self = table(
      'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4 dot-4',
      'awaitingAction',
    );
    expect(ids(self)).toEqual(['coach.win.available']);
  });

  it('mentions Kongs, Chows and robbing, and is silent once the hand is over', () => {
    expect(
      ids(table('dot-5 dot-5 dot-5 char-1', 'awaitingClaims', { tile: 'dot-5', by: 'north' })),
    ).toEqual(['coach.claim.kongAvailable', 'coach.claim.pungAvailable']);
    expect(
      ids(table('bam-3 bam-4 char-1 dot-9', 'awaitingClaims', { tile: 'bam-5', by: 'east' })),
    ).toEqual(['coach.claim.chowAvailable']);
    const rob = table(
      'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
      'robbingWindow',
      { tile: 'dot-4', by: 'west' },
    );
    expect(ids(rob)).toEqual(['coach.claim.robAvailable']);
    expect(ids({ ...rob, phase: 'ended' })).toEqual([]);
  });
});

describe('hint (FR-035)', () => {
  it('always returns a legal action with at least one reason', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = dealHand({ seed, dealer: 'east', roundWind: 'east' }, rules);
      const h = hint(s, 'east', rules);
      expect(h && legalActions(s, 'east', rules)).toContainEqual(h?.action);
      expect(h?.why.length).toBeGreaterThan(0);
      for (const e of h?.why ?? []) expect(renderExplanation(e)).not.toMatch(/\{|\}/);
    }
  });

  it('discards an isolated honor and says why', () => {
    const s = table(
      'bam-3 bam-4 bam-5 char-1 char-2 char-3 dot-4 dot-5 dot-6 dot-8 dot-8 char-7 char-8 wind-north',
      'awaitingAction',
    );
    const h = hint(s, 'south', rules);
    expect(h?.action.type === 'discard' && kindOf(h.action.tile)).toBe('wind-north');
    expect(renderExplanation(h?.why[0] as never)).toMatch(
      /^Discard the North Wind: discarding the North Wind leaves your hand ready, waiting for Six of Characters or Nine of Characters \(8 tiles left\), while your Eight of Characters/,
    );
  });

  it('wins, draws, claims valuable Pungs and passes on useless tiles', () => {
    expect(
      hint(
        table(
          'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east wind-east dot-4',
          'awaitingClaims',
          { tile: 'dot-4', by: 'west' },
        ),
        'south',
        rules,
      )?.action,
    ).toMatchObject({ claim: 'win' });
    expect(hint(table('char-1', 'awaitingDraw'), 'south', rules)?.action.type).toBe('draw');
    expect(
      hint(
        table('dragon-red dragon-red char-1 char-5 bam-9', 'awaitingClaims', {
          tile: 'dragon-red',
          by: 'north',
        }),
        'south',
        rules,
      )?.action,
    ).toMatchObject({ claim: 'pung' });
    expect(
      hint(
        table('char-1 char-5 bam-9', 'awaitingClaims', { tile: 'dragon-red', by: 'north' }),
        'south',
        rules,
      )?.why[0]?.templateId,
    ).toBe('coach.hint.passNothing');
    expect(
      hint(
        table(
          'char-1 char-2 char-3 bam-4 bam-5 bam-6 dot-7 dot-8 dot-9 wind-east wind-east dragon-red dragon-green',
          'awaitingClaims',
          { tile: 'bam-5', by: 'east' },
        ),
        'south',
        rules,
      )?.action.type,
    ).toBe('pass');
    expect(
      hint(table('dot-5 dot-5 dot-5 dot-5 char-1', 'awaitingAction'), 'south', rules)?.action.type,
    ).toBe('declareKong');
    expect(hint({ ...table('char-1', 'awaitingDraw'), phase: 'ended' }, 'south', rules)).toBeNull();
  });
});

describe('whyIllegal', () => {
  it('maps every rule ID to a template, preferring a reason-specific one', () => {
    // Scoring rules never refuse an action, so they have no "why can't I" template.
    const actionRules = Object.values(RULE_IDS).filter(
      (id) => !/^CC-(SCORE|DOUBLE|LIMIT|SETTLE|ROTATION)/.test(id),
    );
    for (const ruleId of actionRules) {
      const e = whyIllegal({ ruleId, params: {} });
      expect(TEMPLATES[e.templateId], ruleId).toBeDefined();
      expect(e.ruleId).toBe(ruleId);
    }
    expect(
      whyIllegal({ ruleId: RULE_IDS.CLAIM_WINDOW, params: { reason: 'ownDiscard' } }).templateId,
    ).toBe('illegal.CC-CLAIM-WINDOW.ownDiscard');
    expect(
      whyIllegal({ ruleId: RULE_IDS.CLAIM_WINDOW, params: { reason: 'noDiscard' } }).templateId,
    ).toBe('illegal.CC-CLAIM-WINDOW');
  });
});

describe('hint and moments, more cases', () => {
  it('suggests a Chow that helps, an added Kong, and a Kong of a valuable honor', () => {
    const chow = hint(
      table(
        'bam-4 bam-6 char-1 char-2 char-3 dot-7 dot-8 dot-9 wind-east wind-east wind-east dragon-red dragon-green',
        'awaitingClaims',
        { tile: 'bam-5', by: 'east' },
      ),
      'south',
      rules,
    );
    expect(chow?.action).toMatchObject({ claim: 'chow' });
    expect(chow?.why[0]?.ruleId).toBe(RULE_IDS.CLAIM_CHOW_FROM_LEFT);

    const added = table('dot-5 char-1 char-2', 'awaitingAction');
    added.players.south.melds.push({
      type: 'pung',
      tiles: [t('dot-5'), t('dot-5'), t('dot-5')],
      concealed: false,
    });
    expect(hint(added, 'south', rules)?.action.type).toBe('addToPung');

    const kong = hint(
      table('dragon-red dragon-red dragon-red char-1', 'awaitingClaims', {
        tile: 'dragon-red',
        by: 'north',
      }),
      'south',
      rules,
    );
    expect(kong?.action).toMatchObject({ claim: 'kong' });
    expect(renderExplanation(kong?.why[0] as never)).toMatch(/scores extra/);
  });

  it('finds Chow shapes at the top of a suit and ignores honors', () => {
    const s = table('wind-east wind-east char-7 char-8 char-9 dot-8 dot-9', 'awaitingDraw');
    const m = coachMoments(s, 'south', rules).find((e) => e.templateId === 'coach.hand.chowShape');
    expect(m?.params).toEqual({ suit: 'Character' });
    expect(chowShape(ts('dot-8 dot-9 wind-east'))).toBeNull();
  });
});
