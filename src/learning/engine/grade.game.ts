/**
 * Graders for setup and claims (US3): setupStep and claimDecision. Answers come from the game
 * engine (setupSteps, legalActions, explainIllegal, resolveClaims), never from authored data.
 */
import { SEATS, kindOf, tileId } from '@/domain/tiles';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';
import type { Explanation } from '@/coach/explanation';
import { resolveClaims } from '@/engine/game/claims';
import { setupSteps } from '@/engine/game/deal';
import { explainIllegal } from '@/engine/game/explainIllegal';
import { legalActions } from '@/engine/game/legalActions';
import { SETUP_ORDER } from '@/engine/game/types';
import type { ClaimType, GameAction, HandState, Player, SetupStep } from '@/engine/game/types';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import type { RuleId } from '@/engine/rules/types';
import { validateMeld } from '@/engine/rules/validateMeld';

import type { ClaimDecisionExercise, SetupStepExercise, SetupStepId } from '../content/types';
import { registerAnswerKey } from './answerKey';
import { registerGrader } from './grade';
import { DEFAULT_LESSON_RULES } from './lessonRules';

/** These exercises belong to Chinese Classical lessons (Modules 4, 5 and 7). */
const rules = DEFAULT_LESSON_RULES;
import { gradeStrategicClaim, strategicChoice } from './grade.strategy';

export const SEAT_NAME: Record<Seat, string> = {
  east: 'East',
  south: 'South',
  west: 'West',
  north: 'North',
};

// ── Setup ──────────────────────────────────────────────────────────────────

export const STEP_LABEL: Record<SetupStepId, string> = {
  shuffle: 'Shuffle the tiles',
  buildWall: 'Build the wall',
  chooseDealer: 'Choose the dealer',
  assignSeats: 'Take your seats',
  breakWall: 'Break the wall',
  deal: 'Deal the tiles',
  replaceBonus: 'Replace Flowers and Seasons',
  dealerFirstTurn: 'Dealer’s first discard',
};

const STEP_DOING: Record<SetupStepId, string> = {
  shuffle: 'shuffle the tiles face down',
  buildWall: 'build the wall',
  chooseDealer: 'choose the dealer',
  assignSeats: 'take your seats',
  breakWall: 'break the wall',
  deal: 'deal the tiles',
  replaceBonus: 'replace the Flowers and Seasons',
  dealerFirstTurn: 'let the dealer make the first discard',
};

const STEP_WHY: Record<SetupStepId, string> = {
  shuffle: 'Tiles are mixed face down so that nobody knows where any tile is.',
  buildWall: 'The wall must be built from the shuffled tiles before anything can be drawn from it.',
  chooseDealer: 'Seats, and who breaks the wall, depend on who the dealer is.',
  assignSeats: 'Everyone needs their seat wind to know whose turn comes next.',
  breakWall: 'Tiles are dealt from the break, so the wall must be broken first.',
  deal: 'Flowers and Seasons can only be set aside once they have been dealt.',
  replaceBonus: 'Nobody may keep a bonus tile in their hand when play starts.',
  dealerFirstTurn: 'Play starts only when every hand is ready.',
};

export const STEP_RULE: Record<SetupStepId, RuleId> = {
  shuffle: RULE_IDS.SETUP_WALL,
  buildWall: RULE_IDS.SETUP_WALL,
  chooseDealer: RULE_IDS.SETUP_DEALER,
  assignSeats: RULE_IDS.SETUP_DEALER,
  breakWall: RULE_IDS.SETUP_WALL,
  deal: RULE_IDS.SETUP_DEAL,
  replaceBonus: RULE_IDS.SETUP_BONUS_REPLACE,
  dealerFirstTurn: RULE_IDS.SETUP_DEAL,
};

/** The engine's setup steps for an exercise, limited to the ones it asks for, in order. */
export function exerciseSteps(item: SetupStepExercise): SetupStep[] {
  const all = setupSteps(
    { seed: item.seed, dealer: item.dealer ?? 'east', roundWind: 'east', humanSeat: 'east' },
    rules,
  );
  const order = item.steps.map((s) => SETUP_ORDER.indexOf(s));
  if (order.some((n, i) => n === -1 || (i > 0 && n <= (order[i - 1] ?? -1))))
    throw new Error(`Setup steps [${item.steps.join(', ')}] are not in Rules Reference order`);
  return item.steps.map((id) => all.find((s) => s.id === id) as SetupStep);
}

export function stepCaption(step: SetupStep): Explanation {
  const params: Record<string, string> = { ...step.params };
  if (step.id === 'chooseDealer') params.dealer = SEAT_NAME[step.state.dealer];
  if (step.params?.next) params.next = SEAT_NAME[step.params.next as Seat];
  if (step.id === 'replaceBonus') {
    const n = Number(step.params?.count ?? 0);
    params.replaced =
      n === 0
        ? 'Nobody had any this time.'
        : n === 1
          ? '1 tile was replaced.'
          : `${n} tiles were replaced.`;
  }
  return { templateId: step.captionKey, params, ruleId: STEP_RULE[step.id] };
}

registerGrader('setupStep', (item, answer) => {
  const steps = exerciseSteps(item);
  const step = steps[answer.position];
  if (!step) throw new Error(`No setup step at position ${answer.position}`);
  if (answer.choice !== step.id) {
    return {
      correct: false,
      feedback: [
        {
          templateId: 'setup.wrongStep',
          params: { expected: STEP_DOING[step.id], why: STEP_WHY[step.id] },
          ruleId: STEP_RULE[step.id],
        },
      ],
    };
  }
  if (step.id === 'chooseDealer' && answer.seat !== step.state.dealer) {
    return {
      correct: false,
      feedback: [
        {
          templateId: 'setup.wrongDealer',
          params: { dealer: SEAT_NAME[step.state.dealer] },
          ruleId: RULE_IDS.SETUP_DEALER,
        },
      ],
    };
  }
  return { correct: true, feedback: [stepCaption(step)], revealed: step };
});

registerAnswerKey('setupStep', (item) => exerciseSteps(item).map((s) => s.id));

// ── Claims ─────────────────────────────────────────────────────────────────

const HOW: Record<ClaimType | 'pass', string> = {
  chow: 'for a Chow',
  pung: 'for a Pung',
  kong: 'for a Kong',
  win: 'to win',
  pass: 'by passing',
};

const LEGAL_WHY: Record<ClaimType, string> = {
  chow: 'It came from the player just before you, and it completes a run in your hand.',
  pung: 'You hold two matching tiles, and a Pung can be claimed from any player.',
  kong: 'You hold three matching tiles, and a Kong can be claimed from any player. You then draw a loose tile.',
  win: 'It completes your hand, and a winning tile can be claimed from any player.',
};

export const ILLEGAL_WHY: Partial<Record<string, string>> = {
  [RULE_IDS.CLAIM_CHOW_FROM_LEFT]:
    'A Chow can only be claimed from the player just before you in turn order, the one on your left.',
  [RULE_IDS.CLAIM_PUNG_ANY]: 'A Pung needs two tiles in your hand identical to the discard.',
  [RULE_IDS.CLAIM_KONG_ANY]:
    'Claiming a Kong needs three tiles in your hand identical to the discard.',
  [RULE_IDS.HAND_FOUR_SETS_PAIR]:
    'With this tile your hand would still not be four sets and a pair.',
  [RULE_IDS.MELD_CHOW]: 'Your tiles do not make three in a row of one suit with it.',
  [RULE_IDS.MELD_CHOW_NO_WRAP]:
    'Your tiles do not make three in a row with it: ranks do not wrap around.',
  [RULE_IDS.MELD_CHOW_SUITS_ONLY]: 'Winds and Dragons can never be part of a Chow.',
  [RULE_IDS.MELD_SIZE]: 'Your tiles do not make three in a row of one suit with it.',
  [RULE_IDS.KONG_REPLACEMENT]: 'The wall is empty, and a Kong needs a replacement tile.',
  [RULE_IDS.CLAIM_WINDOW]: 'Only the latest discard of another player can be claimed.',
};

const PASS_WHY = 'Nothing in your hand can use it.';

/** Gives each kind a distinct physical copy, so scripted hands are valid tiles. */
function allocator() {
  const used: Record<string, number> = {};
  const id = (k: TileKindId): TileId => {
    const n = used[k] ?? 0;
    used[k] = n + 1;
    return tileId(k, n);
  };
  return { id, used };
}

/** A table where `discard` has just been thrown and the given hands may claim it. */
export function claimTable(item: ClaimDecisionExercise): HandState {
  const { id, used } = allocator();
  const tile = id(item.discard.tile);
  const hands: Partial<Record<Seat, TileKindId[]>> = { [item.seat]: item.hand };
  for (const c of item.contest ?? []) hands[c.seat] = c.hand;
  const players = Object.fromEntries(
    SEATS.map((seat): [Seat, Player] => {
      const melds =
        seat === item.seat
          ? (item.exposed ?? []).map((g) => {
              const r = validateMeld(g);
              if (!r.ok) throw new Error(`Exposed group [${g.join(', ')}] is not a valid set`);
              return { type: r.value.type, tiles: g.map(id), concealed: false };
            })
          : [];
      const concealed = (hands[seat] ?? []).map(id);
      return [
        seat,
        { seat, controller: 'computer', concealed, melds, bonus: [], discards: [], taken: [] },
      ];
    }),
  ) as Record<Seat, Player>;
  // One tile left in the wall, of a kind with a spare copy, so Kongs are possible.
  const spare = (['dot-1', 'char-1', 'bam-1'] as TileKindId[]).find(
    (k) => (used[k] ?? 0) < 4,
  ) as TileKindId;
  return {
    ruleSetId: rules.id,
    roundWind: 'east',
    dealer: 'east',
    players,
    wall: { live: [id(spare)], loose: [], seed: 0 },
    turn: item.discard.by,
    phase: 'awaitingClaims',
    lastDiscard: { tile, by: item.discard.by },
    pendingClaims: {},
    history: [],
  };
}

const RANK: (ClaimType | 'pass')[] = ['win', 'kong', 'pung', 'chow', 'pass'];

/** The claims the learner may make, strongest first (a Kong and a Pung are equally good). */
export function allowedClaims(state: HandState, seat: Seat): (ClaimType | 'pass')[] {
  const legal = legalActions(state, seat, rules).map((a) =>
    a.type === 'claim' ? a.claim : 'pass',
  );
  return RANK.filter((c) => legal.includes(c));
}

/** The answers counted as right: the strongest allowed claim (Kong or Pung count as one). */
export function bestClaims(state: HandState, seat: Seat): (ClaimType | 'pass')[] {
  const allowed = allowedClaims(state, seat);
  const top = allowed[0] ?? 'pass';
  return top === 'kong' || top === 'pung'
    ? allowed.filter((c) => c === 'kong' || c === 'pung')
    : [top];
}

function candidate(state: HandState, seat: Seat, claim: ClaimType): GameAction {
  const legal = legalActions(state, seat, rules).find(
    (a) => a.type === 'claim' && a.claim === claim,
  );
  if (legal) return legal;
  // Not allowed: build the attempt from the most plausible tiles, to explain why.
  const hand = state.players[seat].concealed;
  const d = state.lastDiscard?.tile as TileId;
  const same = hand.filter((t) => kindOf(t) === kindOf(d));
  const tiles =
    claim === 'win'
      ? [...hand]
      : claim === 'chow'
        ? hand.filter((t) => kindOf(t) !== kindOf(d)).slice(0, 2)
        : same.slice(0, claim === 'pung' ? 2 : 3);
  if (claim === 'chow') {
    // Prefer two tiles that do make a run, so the only problem shown is the real one.
    const runs = legalActionsIgnoringSeat(state, seat);
    if (runs) return { type: 'claim', seat, claim, tiles: runs };
  }
  return { type: 'claim', seat, claim, tiles };
}

/** Two tiles that would make a Chow with the discard if the seat were allowed one. */
function legalActionsIgnoringSeat(state: HandState, seat: Seat): TileId[] | undefined {
  const d = state.lastDiscard;
  if (!d) return undefined;
  const asNext: HandState = {
    ...state,
    lastDiscard: { ...d, by: SEATS[(SEATS.indexOf(seat) + 3) % 4] as Seat },
  };
  const a = legalActions(asNext, seat, rules).find((x) => x.type === 'claim' && x.claim === 'chow');
  return a?.type === 'claim' ? a.tiles : undefined;
}

registerGrader('claimDecision', (item, answer) => {
  const state = claimTable(item);
  const discard = [item.discard.tile];

  if ('winner' in answer) {
    if (!item.contest) throw new Error('This exercise asks what to claim, not who gets it');
    const res = contestResult(item, state);
    const why =
      res.decision.claim === 'win'
        ? item.contest.filter((c) => c.claim === 'win').length > 1
          ? 'Two players want it to win, so it goes to the first of them in turn order after the discarder.'
          : 'A claim to win beats every other claim.'
        : res.decision.claim === 'chow'
          ? 'Nobody else claims it.'
          : 'A Pung or Kong beats a Chow.';
    const ruleId =
      res.decision.claim === 'win' && item.contest.filter((c) => c.claim === 'win').length > 1
        ? RULE_IDS.CLAIM_MULTIPLE_WIN
        : RULE_IDS.CLAIM_PRIORITY;
    return {
      correct: answer.winner === res.seat,
      feedback: [
        {
          templateId: 'claim.priority',
          tiles: discard,
          params: { winner: SEAT_NAME[res.seat], how: HOW[res.decision.claim], why },
          ruleId,
        },
      ],
      revealed: { winner: res.seat },
    };
  }

  const best = bestClaims(state, item.seat);
  const top = best[0] ?? 'pass';
  const allowed = allowedClaims(state, item.seat);
  const c = answer.claim;
  if (item.strategic && allowed.includes(c)) return gradeStrategicClaim(state, item.seat, c);
  let feedback: Explanation;
  if (best.includes(c)) {
    feedback =
      c === 'pass'
        ? { templateId: 'claim.passOk', tiles: discard, params: { why: passWhy(state, item.seat) } }
        : {
            templateId: 'claim.ok',
            tiles: discard,
            params: { how: HOW[c], why: LEGAL_WHY[c] },
            ruleId: CLAIM_RULE[c],
          };
  } else if (c === 'pass') {
    feedback = {
      templateId: 'claim.missed',
      tiles: discard,
      params: { best: HOW[top], why: LEGAL_WHY[top as ClaimType] },
      ruleId: CLAIM_RULE[top as ClaimType],
    };
  } else if (allowed.includes(c)) {
    feedback = {
      templateId: 'claim.better',
      params: {
        how: HOW[c],
        best: HOW[top],
        why: 'A claim to win comes before a Pung or Kong, and those come before a Chow.',
      },
      ruleId: RULE_IDS.CLAIM_PRIORITY,
    };
  } else {
    const v = explainIllegal(state, candidate(state, item.seat, c), rules);
    const ruleId = v?.ruleId ?? RULE_IDS.CLAIM_WINDOW;
    feedback = {
      templateId: 'claim.illegal',
      tiles: discard,
      params: { how: HOW[c], why: ILLEGAL_WHY[ruleId] ?? '' },
      ruleId,
    };
  }
  return { correct: best.includes(c), feedback: [feedback], revealed: { best, allowed } };
});

const CLAIM_RULE: Record<ClaimType, RuleId> = {
  chow: RULE_IDS.CLAIM_CHOW_FROM_LEFT,
  pung: RULE_IDS.CLAIM_PUNG_ANY,
  kong: RULE_IDS.CLAIM_KONG_ANY,
  win: RULE_IDS.CLAIM_PRIORITY,
};

/** Why passing was right: the most relevant thing that would have stopped a claim. */
function passWhy(state: HandState, seat: Seat): string {
  const d = state.lastDiscard;
  if (d && legalActionsIgnoringSeat(state, seat))
    return ILLEGAL_WHY[RULE_IDS.CLAIM_CHOW_FROM_LEFT] ?? PASS_WHY;
  return PASS_WHY;
}

function contestResult(item: ClaimDecisionExercise, state: HandState) {
  const pending: HandState['pendingClaims'] = {};
  for (const c of item.contest ?? []) {
    const a = legalActions(state, c.seat, rules).find(
      (x) => x.type === 'claim' && x.claim === c.claim,
    );
    if (!a || a.type !== 'claim')
      throw new Error(`${SEAT_NAME[c.seat]} cannot claim this discard ${HOW[c.claim]}`);
    pending[c.seat] = { claim: c.claim, tiles: a.tiles };
  }
  const res = resolveClaims(pending, item.discard.by, rules);
  if (res.kind !== 'claim') throw new Error('Nobody claims the discard in this contest');
  return res;
}

registerAnswerKey('claimDecision', (item) => {
  const state = claimTable(item);
  if (item.contest) return contestResult(item, state).seat;
  return item.strategic ? [strategicChoice(state, item.seat).choice] : bestClaims(state, item.seat);
});
