/**
 * Turns a Hong Kong worked example (fixtures/worked-examples.ts) into engine input: physical
 * tiles, declared melds and the concealed hand, and scores it. Used by the scoring and settlement
 * tests, and by the Hong Kong lessons, so they all score exactly the document's examples.
 */
import { tileId } from '@/domain/tiles';
import type { TileId, TileKindId } from '@/domain/tiles';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import type { Meld, ScoreBreakdown, ScoringContext } from '@/engine/rules/types';
import type { HkExample } from './fixtures/worked-examples';
import { LIMIT_HANDS } from './limitHands';
import { bestScore } from './scoring';

export interface HkScoredExample {
  score: ScoreBreakdown;
  complete: boolean;
  context: Omit<ScoringContext, 'decomposition'>;
  melds: Meld[];
  concealed: TileId[];
}

export function exampleTiles(ex: Pick<HkExample, 'sets' | 'bonus'>) {
  const used: Record<string, number> = {};
  const take = (k: TileKindId): TileId => {
    const n = used[k] ?? 0;
    used[k] = n + 1;
    return tileId(k, n);
  };
  const melds: Meld[] = [];
  const concealed: TileId[] = [];
  for (const s of ex.sets) {
    const tiles = s.kinds.map(take);
    if (s.meld && s.type !== 'single')
      melds.push({
        type: s.type,
        tiles,
        concealed: s.concealed,
        ...(s.type === 'kong'
          ? { kongKind: s.concealed ? ('concealed' as const) : ('claimed' as const) }
          : {}),
      });
    else concealed.push(...tiles);
  }
  return { melds, concealed, bonus: ex.bonus.map(take) };
}

export function scoreHkExample(ex: HkExample): HkScoredExample {
  const { melds, concealed, bonus } = exampleTiles(ex);
  const analysis = analyzeHand({ concealed, melds }, { limitHands: LIMIT_HANDS });
  const winning = concealed.find((t) => t.startsWith(`${ex.winningTile}#`));
  if (!winning) throw new Error(`${ex.id}: the winning tile is not in the concealed hand`);
  const context: Omit<ScoringContext, 'decomposition'> = {
    melds,
    bonus,
    winningTile: winning,
    winBy: ex.winBy,
    seat: ex.seatWind,
    roundWind: ex.roundWind,
    isDealer: ex.seatWind === 'east',
    flags: ex.flags,
  };
  return {
    score: bestScore(analysis.decompositions, context),
    complete: analysis.complete,
    context,
    melds,
    concealed,
  };
}
