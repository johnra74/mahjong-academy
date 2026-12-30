/**
 * Turns a worked example (fixtures/scoring-examples.ts) into engine input: physical tiles,
 * declared melds and the concealed hand. Used by the scoring and settlement tests, and by the
 * Module 8 lessons, so they all score exactly the document's examples.
 */
import { tileId } from '@/domain/tiles';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { LoserHand, Meld, ScoreBreakdown, ScoringContext } from '@/engine/rules/types';
import type { FixtureSet, ScoringExample } from './fixtures/scoring-examples';
import { LIMIT_HANDS } from './limitHands';
import { bestScore, scoreLoserHand } from './scoring';

/** Hands out physical copies of each kind, so a fixture never uses a fifth copy. */
export function tileAllocator() {
  const used: Record<string, number> = {};
  return (k: TileKindId): TileId => {
    const n = used[k] ?? 0;
    used[k] = n + 1;
    return tileId(k, n);
  };
}

function split(sets: readonly FixtureSet[], take: (k: TileKindId) => TileId) {
  const melds: Meld[] = [];
  const concealed: TileId[] = [];
  for (const s of sets) {
    const tiles = s.kinds.map(take);
    if (s.meld && s.type !== 'single') {
      melds.push({
        type: s.type,
        tiles,
        concealed: s.concealed,
        ...(s.type === 'kong'
          ? { kongKind: s.concealed ? ('concealed' as const) : ('claimed' as const) }
          : {}),
      });
    } else concealed.push(...tiles);
  }
  return { melds, concealed };
}

export interface ScoredExample {
  score: ScoreBreakdown;
  complete: boolean;
  limitHandIds: string[];
  loserScores: Partial<Record<Seat, number>>;
  context: Omit<ScoringContext, 'decomposition'>;
}

export function scoreExample(ex: ScoringExample): ScoredExample {
  const take = tileAllocator();
  const { melds, concealed } = split(ex.sets, take);
  const analysis = analyzeHand({ concealed, melds }, { limitHands: LIMIT_HANDS });
  const winning = concealed.find((t) => t.startsWith(`${ex.winningTile}#`));
  if (!winning) throw new Error(`${ex.id}: the winning tile is not in the concealed hand`);
  const context: Omit<ScoringContext, 'decomposition'> = {
    melds,
    bonus: ex.bonus.map(take),
    winningTile: winning,
    winBy: ex.winBy,
    seat: ex.seatWind,
    roundWind: ex.roundWind,
    isDealer: ex.seatWind === 'east',
    flags: ex.flags,
  };
  const loserScores: Partial<Record<Seat, number>> = {};
  for (const [seat, v] of Object.entries(ex.losers) as [Seat, ScoringExample['losers'][Seat]][]) {
    if (typeof v === 'number' || v === undefined) {
      loserScores[seat] = v ?? 0;
      continue;
    }
    const hand = split(v.sets, take);
    const loser: LoserHand = {
      ...hand,
      bonus: v.bonus.map(take),
      seatWind: seat,
      roundWind: ex.roundWind,
    };
    loserScores[seat] = scoreLoserHand(loser).finalScore;
  }
  return {
    score: bestScore(analysis.decompositions, context),
    complete: analysis.complete,
    limitHandIds: analysis.decompositions.flatMap((d) =>
      d.kind === 'limitHand' ? [d.limitHandId] : [],
    ),
    loserScores,
    context,
  };
}
