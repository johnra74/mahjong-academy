/**
 * Turning a saved game into a table session and back (T160). Pure, so it can be tested.
 */
import type { Pace } from '@/domain/settings';
import { finishHand, nextHand, startGame } from '@/engine/game/game';
import type { GameSnapshot, PracticeSession } from '@/engine/game/session';
import type { Game, HandState } from '@/engine/game/types';
import type { RuleSet } from '@/engine/rules/types';
import { HUMAN } from '@/ui/features/practice/sessionLogic';

/** A new game, saved as at the start of its first hand. */
export function newGame(seed: number, length: Game['length'], rules: RuleSet): GameSnapshot {
  return snapshotOf(startGame({ seed, length, humanSeat: HUMAN }, rules));
}

/** The snapshot for the start of the game's current hand (none once the game is over). */
export function snapshotOf(game: Game): GameSnapshot {
  return { game, handOrder: [...(game.currentHand?.players[HUMAN].concealed ?? [])] };
}

/** The table session for the snapshot's hand: no undo in games (FR-038). */
export function tableOf(snap: GameSnapshot, pace: Pace): PracticeSession | null {
  const hand = snap.game.currentHand;
  if (!hand) return null;
  return { hand, handOrder: snap.handOrder, undoStack: [], coachingOn: false, pace };
}

/** After a hand ends: the game with this hand's result applied and the next hand dealt. */
export function afterHand(game: Game, ended: HandState, rules: RuleSet): Game {
  return nextHand(finishHand({ ...game, currentHand: ended }, rules), rules);
}
