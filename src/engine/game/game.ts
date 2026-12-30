/**
 * Multi-hand games (FR-037, FR-037a; contract G-8). Pure functions over a JSON-serialisable Game:
 * each hand's seed is derived from the game's, so the same seed always gives the same game.
 */
import { SEATS } from '@/domain/tiles';
import type { Seat } from '@/domain/tiles';
import type { RuleSet } from '@/engine/rules/types';
import { dealHand } from './deal';
import { deriveSeed } from './rng';
import { nextSeat } from './seats';
import type { Game } from './types';

/** The last round of each length: play ends when this round finishes. */
const LAST_ROUND: Record<Game['length'], Seat> = { eastOnly: 'east', full: 'north' };

function deal(game: Game, rules: RuleSet): Game {
  return {
    ...game,
    currentHand: dealHand(
      {
        seed: deriveSeed(game.seed, game.handNumber),
        dealer: game.dealer,
        roundWind: game.roundWind,
        humanSeat: game.humanSeat,
      },
      rules,
    ),
  };
}

export function startGame(
  opts: { seed: number; length: Game['length']; humanSeat: Seat },
  rules: RuleSet,
): Game {
  const game: Game = {
    id: `game-${opts.seed}`,
    ruleSetId: rules.id,
    length: opts.length,
    seed: opts.seed,
    humanSeat: opts.humanSeat,
    roundWind: 'east',
    dealer: 'east',
    handNumber: 1,
    dealerPassesInRound: 0,
    scores: Object.fromEntries(SEATS.map((s) => [s, rules.startingScore])) as Record<Seat, number>,
    results: [],
    status: 'inProgress',
  };
  return deal(game, rules);
}

/**
 * Ends the current hand: applies its settlement to the running scores, records the result, and
 * rotates the deal and the round wind (CC-ROTATION). The game is finished once its last round is.
 */
export function finishHand(game: Game, rules: RuleSet): Game {
  const hand = game.currentHand;
  const outcome = hand?.outcome;
  if (!hand || hand.phase !== 'ended' || !outcome)
    throw new Error('finishHand: the hand has not ended');
  const scores = { ...game.scores };
  if (outcome.type === 'win') {
    if (!outcome.settlement) throw new Error('finishHand: a win without a settlement');
    for (const s of SEATS) scores[s] += outcome.settlement.deltas[s];
  }
  const results = [
    ...game.results,
    { handNumber: game.handNumber, roundWind: game.roundWind, dealer: game.dealer, outcome },
  ];
  const summary =
    outcome.type === 'win'
      ? { type: 'win' as const, winner: outcome.winner }
      : { type: 'draw' as const };
  const { currentHand: _done, ...rest } = game;
  const next: Game = { ...rest, scores, results };
  if (rules.dealerRotation(game.dealer, summary) === 'dealerStays') return next;

  const passes = game.dealerPassesInRound + 1;
  if (passes < 4) return { ...next, dealer: nextSeat(game.dealer), dealerPassesInRound: passes };
  if (game.roundWind === LAST_ROUND[game.length]) return { ...next, status: 'finished' };
  return {
    ...next,
    dealer: nextSeat(game.dealer),
    dealerPassesInRound: 0,
    roundWind: nextSeat(game.roundWind),
  };
}

/** Deals the next hand, or returns a finished game unchanged. */
export function nextHand(game: Game, rules: RuleSet): Game {
  if (game.status === 'finished') return game;
  if (game.currentHand) throw new Error('nextHand: finish the current hand first');
  return deal({ ...game, handNumber: game.handNumber + 1 }, rules);
}

/** Players ranked by score, highest first (ties keep turn order). */
export function standings(game: Game): { seat: Seat; score: number }[] {
  return SEATS.map((seat) => ({ seat, score: game.scores[seat] })).sort(
    (a, b) => b.score - a.score,
  );
}
