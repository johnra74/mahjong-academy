/**
 * Hong Kong scoring (docs/rules/hong-kong.md "Faan", "The limit" and "Faan to points", v1.0):
 * limit hands first; otherwise every faan pattern, less the ones another includes, summed and
 * capped at the limit. The breakdown's `finalScore` is the hand's base payment.
 */
import { kindOf } from '@/domain/tiles';
import { HK_RULES } from '@/engine/rules/ruleIds';
import type {
  Decomposition,
  RuleId,
  ScoreBreakdown,
  ScoreLine,
  ScoringContext,
} from '@/engine/rules/types';
import { LIMIT_HANDS } from './limitHands';
import { FAAN_PATTERNS } from './patterns';
import type { StandardDecomposition } from './patterns';

/** HK-LIMIT. */
export const LIMIT = 10;
/** HK-WIN-MINIMUM-FAAN. */
export const MINIMUM_FAAN = 3;
/** HK-SCORE-START. */
export const STARTING_SCORE = 0;

/** HK-FAAN-TABLE: the base payment for each faan (the half-spicy table, D3). */
export const FAAN_TABLE: readonly number[] = [1, 2, 4, 8, 16, 24, 32, 48, 64, 96, 128];

export const baseFor = (faan: number): number =>
  FAAN_TABLE[Math.max(0, Math.min(faan, LIMIT))] as number;

const R = HK_RULES;

function breakdown(
  lines: ScoreLine[],
  totalFaan: number,
  decomposition: Decomposition,
): ScoreBreakdown {
  const faan = Math.min(totalFaan, LIMIT);
  const finalScore = baseFor(faan);
  return {
    unit: 'faan',
    lines,
    basePoints: 0,
    totalDoubles: 0,
    rawScore: finalScore,
    totalFaan,
    faan,
    limitApplied: totalFaan > LIMIT,
    meetsMinimum: faan >= MINIMUM_FAAN,
    finalScore,
    decompositionUsed: decomposition,
  };
}

function limitHand(
  id: string,
  label: string,
  ruleId: RuleId,
  decomposition: Decomposition,
): ScoreBreakdown {
  return breakdown(
    [{ element: `limit:${id}`, label: `${label}: a limit hand`, faan: LIMIT, ruleId }],
    LIMIT,
    decomposition,
  );
}

/**
 * HK-LIMIT-FOUR-CONCEALED-PUNGS: four concealed Pungs or Kongs. A winning discard (or robbed
 * tile) must complete the pair, not a Pung.
 */
function isFourConcealedPungs(ctx: ScoringContext, d: StandardDecomposition): boolean {
  if (!d.sets.every((s) => (s.type === 'pung' || s.type === 'kong') && s.concealed)) return false;
  if (ctx.winBy === 'selfDraw') return true;
  return d.pair.kinds.includes(kindOf(ctx.winningTile));
}

/** Scores one way of reading the winning hand. */
export function scoreHand(ctx: ScoringContext): ScoreBreakdown {
  const d = ctx.decomposition;
  if (d.kind === 'limitHand') {
    const def = LIMIT_HANDS.find((l) => l.id === d.limitHandId);
    if (!def) throw new Error(`Unknown Hong Kong limit hand "${d.limitHandId}"`);
    return limitHand(def.id, def.name, def.ruleId, d);
  }
  if (ctx.flags?.heavenly) return limitHand('heavenly', 'Heavenly Hand', R.LIMIT_HEAVENLY, d);
  if (ctx.flags?.earthly) return limitHand('earthly', 'Earthly Hand', R.LIMIT_EARTHLY, d);
  if (isFourConcealedPungs(ctx, d))
    return limitHand('fourConcealedPungs', 'Four concealed Pungs', R.LIMIT_FOUR_CONCEALED_PUNGS, d);

  const found = FAAN_PATTERNS.map((p) => ({ p, n: p.applies(ctx, d) })).filter((x) => x.n > 0);
  const excluded = new Set(found.flatMap((x) => x.p.excludes));
  const lines: ScoreLine[] = found
    .filter((x) => !excluded.has(x.p.id))
    .flatMap(({ p, n }) =>
      Array.from({ length: n }, () => ({
        element: p.id,
        label: p.name.en,
        faan: p.faan,
        ruleId: p.ruleId,
      })),
    );
  const totalFaan = lines.reduce((n, l) => n + (l.faan ?? 0), 0);
  return breakdown(lines, totalFaan, d);
}

/** The better of two readings: more faan, then the higher base; the earlier one on a tie. */
export function better(a: ScoreBreakdown, b: ScoreBreakdown): boolean {
  const fa = a.faan ?? 0;
  const fb = b.faan ?? 0;
  if (fa !== fb) return fa > fb;
  return a.finalScore > b.finalScore;
}

/** Scores every reading of the hand and keeps the best (HK-FAAN-COUNTING). */
export function bestScore(
  decompositions: readonly Decomposition[],
  ctx: Omit<ScoringContext, 'decomposition'>,
): ScoreBreakdown {
  let best: ScoreBreakdown | undefined;
  for (const decomposition of decompositions) {
    const s = scoreHand({ ...ctx, decomposition });
    if (!best || better(s, best)) best = s;
  }
  if (!best) throw new Error('bestScore needs at least one decomposition');
  return best;
}
