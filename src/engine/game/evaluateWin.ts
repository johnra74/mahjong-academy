/**
 * Whether a seat may win now, and what the win is worth (research R2, contract rules-engine-hk).
 * This is the only place the scoring context for a win is built (seat and round winds, and the
 * situations that depend on how the hand was won: the last tile, a loose tile, Heavenly and
 * Earthly Hands), so legality and scoring always agree. A rule set with a minimum to win
 * (`minimumToWin > 0`) refuses a complete hand worth less.
 */
import { SEATS } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { RuleSet, ScoreBreakdown, ScoringContext, WinMethod } from '@/engine/rules/types';
import { seatWindOf } from './seats';
import type { HandState } from './types';

export interface WinEvaluation {
  complete: boolean;
  /** The best reading's score; present when the hand is complete. */
  breakdown?: ScoreBreakdown;
  /** Complete and worth at least the rule set's minimum. */
  meetsMinimum: boolean;
}

/** More faan first (faan rule sets), then the higher score; the earlier reading on a tie. */
function better(a: ScoreBreakdown, b: ScoreBreakdown): boolean {
  const fa = a.faan ?? 0;
  const fb = b.faan ?? 0;
  return fa !== fb ? fa > fb : a.finalScore > b.finalScore;
}

/**
 * Scores `concealed` (the whole hand, winning tile included) as a win by `seat` in `state`.
 * `state` is the table as it stands when the win is made or was made: the flags read only parts
 * of it that winning does not change.
 */
export function evaluateHand(
  state: HandState,
  seat: Seat,
  winBy: WinMethod,
  concealed: readonly TileId[],
  winningTile: TileId,
  rules: RuleSet,
  /** Who discarded the winning tile; defaults to the discard on the table. */
  from: Seat | undefined = state.lastDiscard?.by,
): WinEvaluation {
  const p = state.players[seat];
  const analysis = analyzeHand({ concealed, melds: p.melds }, rules);
  if (!analysis.complete) return { complete: false, meetsMinimum: false };

  const discards = SEATS.reduce((n, x) => n + state.players[x].discards.length, 0);
  const noClaims = SEATS.every((x) => state.players[x].melds.every((m) => m.concealed));
  const flags: Record<string, boolean> = {};
  if (state.wall.live.length === 0) flags.lastTile = true;
  if (winBy === 'selfDraw' && state.kongReplacement) flags.looseTile = true;
  if (seat === state.dealer && winBy === 'selfDraw' && discards === 0) flags.heavenly = true;
  if (
    seat !== state.dealer &&
    winBy === 'discard' &&
    from === state.dealer &&
    discards === 1 &&
    noClaims
  )
    flags.earthly = true;

  const ctx: Omit<ScoringContext, 'decomposition'> = {
    melds: p.melds,
    bonus: p.bonus,
    winningTile,
    winBy,
    seat: seatWindOf(seat, state.dealer),
    roundWind: state.roundWind,
    isDealer: seat === state.dealer,
    flags,
  };
  const breakdown = analysis.decompositions
    .map((decomposition) => rules.scoreHand({ ...ctx, decomposition }))
    .reduce((best, b) => (better(b, best) ? b : best));
  return { complete: true, breakdown, meetsMinimum: breakdown.meetsMinimum };
}

/**
 * Evaluates a win `seat` could make now: by self-draw with the tiles it holds (`tile` is the
 * drawn tile), or on the discard or robbed Kong tile `tile`.
 */
export function evaluateWin(
  state: HandState,
  seat: Seat,
  winBy: WinMethod,
  tile: TileId,
  rules: RuleSet,
): WinEvaluation {
  const held = state.players[seat].concealed;
  const concealed = winBy === 'selfDraw' ? held : [...held, tile];
  return evaluateHand(state, seat, winBy, concealed, tile, rules);
}
