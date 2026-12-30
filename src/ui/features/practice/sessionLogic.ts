/**
 * The practice table's turn flow, as pure functions (T132). The hook in usePracticeSession.ts adds
 * timers and saving; everything that decides what happens next is here, so it can be tested.
 */
import type { Pace } from '@/domain/settings';
import { SEATS } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { beginnerPolicy } from '@/engine/ai/beginnerPolicy';
import { apply } from '@/engine/game/apply';
import { dealHand } from '@/engine/game/deal';
import { legalActions } from '@/engine/game/legalActions';
import { createRng, deriveSeed } from '@/engine/game/rng';
import type { PracticeSession } from '@/engine/game/session';
import type { GameAction, HandState } from '@/engine/game/types';
import type { Result, RuleSet } from '@/engine/rules/types';

export const HUMAN: Seat = 'south';

/** Per-turn time for a computer player: a draw then a discard (SC-012: ≤ 2 s at normal pace). */
export const PACE_MS: Record<Pace | 'instant', { draw: number; discard: number }> = {
  slow: { draw: 1100, discard: 1900 },
  normal: { draw: 600, discard: 1000 },
  fast: { draw: 300, discard: 500 },
  instant: { draw: 0, discard: 0 },
};

export function newSession(
  seed: number,
  rules: RuleSet,
  opts: { pace: Pace; coachingOn: boolean },
): PracticeSession {
  const hand = dealHand(
    { seed, dealer: SEATS[seed % 4] as Seat, roundWind: 'east', humanSeat: HUMAN },
    rules,
  );
  return { hand, handOrder: [...hand.players[HUMAN].concealed], undoStack: [], ...opts };
}

/** Keeps the learner's order for tiles still held; new tiles go at the right-hand end. */
export function syncOrder(order: readonly TileId[], hand: HandState): TileId[] {
  const held = hand.players[HUMAN].concealed;
  const set = new Set(held);
  const kept = order.filter((t) => set.has(t));
  const known = new Set(kept);
  return [...kept, ...held.filter((t) => !known.has(t))];
}

const isComputer = (h: HandState, seat: Seat) => h.players[seat].controller === 'computer';

/** Has the learner a real choice to make right now (anything but a forced pass or draw)? */
export function humanDecision(h: HandState, rules: RuleSet): GameAction[] {
  if (h.phase === 'ended' || h.phase === 'awaitingDraw') return [];
  const legal = legalActions(h, HUMAN, rules);
  return legal.length === 1 && legal[0]?.type === 'pass' ? [] : legal;
}

function computerAct(h: HandState, seat: Seat, rules: RuleSet): HandState {
  const rng = createRng(deriveSeed(h.wall.seed, 1000 + h.history.length));
  const r = apply(h, beginnerPolicy.choose(h, seat, rules, rng), rules);
  if (!r.ok) throw new Error(`computer ${seat} chose an illegal action`);
  return r.value;
}

export interface Step {
  /** Which part of the per-turn budget the step uses. */
  delay: 'draw' | 'discard' | 'none';
  next: PracticeSession;
}

/**
 * The next automatic step, or null when the learner must decide (FR-036: no time limit) or the
 * hand is over. Computer moves clear the undo stack (FR-035); the learner's forced moves (the
 * draw, and a pass when nothing can be claimed) do not.
 */
export function nextStep(s: PracticeSession, rules: RuleSet): Step | null {
  let h = s.hand;
  if (h.phase === 'ended') return null;
  let computerMoved = false;
  let delay: Step['delay'] = 'none';

  if (h.phase === 'awaitingClaims' || h.phase === 'robbingWindow') {
    const d = h.lastDiscard;
    const undecided = SEATS.filter((x) => x !== d?.by && !h.pendingClaims[x]);
    const computers = undecided.filter((x) => isComputer(h, x));
    if (computers.length > 0) {
      for (const seat of computers) {
        if (h.phase !== 'awaitingClaims' && h.phase !== 'robbingWindow') break;
        h = computerAct(h, seat, rules);
      }
      computerMoved = true;
      delay = 'draw';
    }
    const stillClaims = h.phase === 'awaitingClaims' || h.phase === 'robbingWindow';
    if (stillClaims && !h.pendingClaims[HUMAN] && h.lastDiscard?.by !== HUMAN) {
      if (humanDecision(h, rules).length > 0) return computerMoved ? done(s, h, delay, true) : null;
      h = must(apply(h, { type: 'pass', seat: HUMAN }, rules));
    }
    // After the claims settle, the next player's draw belongs to the same pause.
    if (h.phase === 'awaitingDraw' && isComputer(h, h.turn)) {
      h = computerAct(h, h.turn, rules);
      computerMoved = true;
      delay = 'draw';
    }
    return done(s, h, delay, computerMoved);
  }

  if (h.phase === 'awaitingDraw') {
    const human = h.turn === HUMAN;
    h = human
      ? must(apply(h, { type: 'draw', seat: HUMAN }, rules))
      : computerAct(h, h.turn, rules);
    return done(s, h, human ? 'none' : 'draw', !human);
  }

  // awaitingAction
  if (h.turn === HUMAN) return null;
  return done(s, computerAct(h, h.turn, rules), 'discard', true);
}

function must(r: Result<HandState>): HandState {
  if (!r.ok) throw new Error(`forced action refused: ${r.violation.ruleId}`);
  return r.value;
}

function done(
  s: PracticeSession,
  hand: HandState,
  delay: Step['delay'],
  computerMoved: boolean,
): Step {
  return {
    delay,
    next: {
      ...s,
      hand,
      handOrder: syncOrder(s.handOrder, hand),
      undoStack: computerMoved ? [] : s.undoStack,
    },
  };
}

/** A learner action: checked by the engine; on success, the state before it can be undone. */
export function humanAct(
  s: PracticeSession,
  action: GameAction,
  rules: RuleSet,
): Result<PracticeSession> {
  const r = apply(s.hand, action, rules);
  if (!r.ok) return r;
  return {
    ok: true,
    value: {
      ...s,
      hand: r.value,
      handOrder: syncOrder(s.handOrder, r.value),
      undoStack: [...s.undoStack, s.hand],
    },
  };
}

export function undo(s: PracticeSession): PracticeSession {
  const prev = s.undoStack.at(-1);
  if (!prev) return s;
  return {
    ...s,
    hand: prev,
    handOrder: syncOrder(s.handOrder, prev),
    undoStack: s.undoStack.slice(0, -1),
  };
}

export function reorder(order: readonly TileId[], from: number, to: number): TileId[] {
  const next = [...order];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}
