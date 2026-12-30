/**
 * Chinese Classical scoring (Rules Reference "Scoring, settlement and rotation", FR-041).
 * Points, then doubles, then the limit. Every line names the rule it comes from.
 */
import { SEATS, describeTile, getKind, kindIndex, kindOf, toCounts } from '@/domain/tiles';
import type { Seat, TileId, TileKindId } from '@/domain/tiles';
import { analyzeHand } from '@/engine/rules/analyzeHand';
import { RULE_IDS } from '@/engine/rules/ruleIds';
import type {
  DecomposedSet,
  Decomposition,
  LimitHandDefinition,
  LoserHand,
  Meld,
  MeldType,
  RuleId,
  ScoreBreakdown,
  ScoreLine,
  ScoringContext,
} from '@/engine/rules/types';
import { LIMIT_HANDS } from './limitHands';

export const LIMIT = 1000;
export const STARTING_SCORE = 2000;

const R = RULE_IDS;
const SET_NAME: Record<MeldType, string> = {
  pair: 'Pair',
  chow: 'Chow',
  pung: 'Pung',
  kong: 'Kong',
};

type Kind = ReturnType<typeof getKind>;
const isHonour = (k: Kind) => k.category === 'honor';
const isBig = (k: Kind) => isHonour(k) || (k.category === 'suit' && (k.rank === 1 || k.rank === 9));
const name = (k: TileKindId) => describeTile(k).nameEn;
const seatNumber = (seat: Seat) => SEATS.indexOf(seat) + 1;

/** Points for a Pung or Kong (CC-SCORE-PUNG, CC-SCORE-KONG). */
function setPoints(type: 'pung' | 'kong', kind: TileKindId, concealed: boolean): number {
  const big = isBig(getKind(kind));
  const pung = big ? 4 : 2;
  return (type === 'kong' ? pung * 4 : pung) * (concealed ? 2 : 1);
}

/** Points for a pair (CC-SCORE-PAIR-VALUE): Dragons 2; seat wind 2; prevailing wind 2. */
function pairPoints(kind: TileKindId, seatWind: Seat, roundWind: Seat): number {
  const k = getKind(kind);
  if (k.category !== 'honor') return 0;
  if (k.honorType === 'dragon') return 2;
  return (k.honor === seatWind ? 2 : 0) + (k.honor === roundWind ? 2 : 0);
}

/** Doubles for a Pung or Kong of honours (CC-DOUBLE-DRAGON, -SEAT-WIND, -PREVAILING-WIND). */
function honourDoubles(
  type: MeldType,
  kind: TileKindId,
  seatWind: Seat,
  roundWind: Seat,
): ScoreLine[] {
  const k = getKind(kind);
  if ((type !== 'pung' && type !== 'kong') || k.category !== 'honor') return [];
  const what = `${SET_NAME[type]} of ${name(kind)}`;
  if (k.honorType === 'dragon') return [double('dragon', what, 1, R.DOUBLE_DRAGON)];
  const out: ScoreLine[] = [];
  if (k.honor === seatWind)
    out.push(double('seatWind', `${what}: your seat wind`, 1, R.DOUBLE_SEAT_WIND));
  if (k.honor === roundWind)
    out.push(double('prevailingWind', `${what}: the prevailing wind`, 1, R.DOUBLE_PREVAILING_WIND));
  return out;
}

/** Points and doubles for Flowers and Seasons (CC-SCORE-BONUS-TILE, CC-DOUBLE-OWN-*, -ALL-*). */
function bonusLines(bonus: readonly (TileId | TileKindId)[], seatWind: Seat): ScoreLine[] {
  const kinds = bonus.map((t) => getKind(kindOf(t)));
  const lines: ScoreLine[] = kinds.map((k) => ({
    element: 'bonus',
    label: k.nameEn,
    points: 4,
    ruleId: R.SCORE_BONUS_TILE,
  }));
  for (const type of ['flower', 'season'] as const) {
    const mine = kinds.filter((k) => k.category === 'bonus' && k.bonusType === type);
    const Type = type === 'flower' ? 'Flower' : 'Season';
    if (mine.some((k) => k.category === 'bonus' && k.seatNumber === seatNumber(seatWind)))
      lines.push(
        double(
          `own${Type}`,
          `Your own ${Type}`,
          1,
          type === 'flower' ? R.DOUBLE_OWN_FLOWER : R.DOUBLE_OWN_SEASON,
        ),
      );
    if (mine.length === 4)
      lines.push(
        double(
          `all${Type}s`,
          `All four ${Type}s`,
          1,
          type === 'flower' ? R.DOUBLE_ALL_FLOWERS : R.DOUBLE_ALL_SEASONS,
        ),
      );
  }
  return lines;
}

const points = (element: string, label: string, n: number, ruleId: RuleId): ScoreLine => ({
  element,
  label,
  points: n,
  ruleId,
});
const double = (element: string, label: string, n: number, ruleId: RuleId): ScoreLine => ({
  element,
  label,
  doubles: n,
  ruleId,
});

function total(lines: ScoreLine[], decomposition: Decomposition): ScoreBreakdown {
  const basePoints = lines.reduce((n, l) => n + (l.points ?? 0), 0);
  const totalDoubles = lines.reduce((n, l) => n + (l.doubles ?? 0), 0);
  const rawScore = basePoints * 2 ** totalDoubles;
  return {
    unit: 'points',
    lines,
    basePoints,
    totalDoubles,
    rawScore,
    limitApplied: rawScore > LIMIT,
    meetsMinimum: true,
    finalScore: Math.min(rawScore, LIMIT),
    decompositionUsed: decomposition,
  };
}

function limitScore(
  id: string,
  label: string,
  ruleId: RuleId,
  decomposition: Decomposition,
): ScoreBreakdown {
  return {
    unit: 'points',
    lines: [{ element: `limit:${id}`, label: `${label}: a limit hand`, ruleId }],
    basePoints: 0,
    totalDoubles: 0,
    rawScore: LIMIT,
    limitApplied: true,
    meetsMinimum: true,
    finalScore: LIMIT,
    decompositionUsed: decomposition,
  };
}

/**
 * Which set the winning discard completed (CC-SCORE-PUNG Decision: that set counts as exposed).
 * When the tile could have completed several, the reading kindest to the winner is used: the pair,
 * then a Chow, then a Pung.
 */
function setTakenByDiscard(
  sets: readonly DecomposedSet[],
  tile: TileKindId,
): DecomposedSet | undefined {
  const order: MeldType[] = ['pair', 'chow', 'pung'];
  const candidates = sets.filter((s) => !s.fixed && s.kinds.includes(tile));
  return [...candidates].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))[0];
}

/** CC-SCORE-SINGLE-WAIT: only one kind of tile could have completed the hand. */
function isSingleWait(
  sets: readonly DecomposedSet[],
  melds: readonly Meld[],
  tile: TileKindId,
): boolean {
  const concealed = sets.filter((s) => !s.fixed).flatMap((s) => s.kinds);
  concealed.splice(concealed.indexOf(tile), 1);
  const waits = analyzeHand({ concealed, melds }, { limitHands: LIMIT_HANDS }).waits;
  return waits?.kinds.length === 1;
}

/** Scores one way of reading the winning hand. */
export function scoreHand(ctx: ScoringContext): ScoreBreakdown {
  const d = ctx.decomposition;
  if (d.kind === 'limitHand') {
    const def = LIMIT_HANDS.find((l) => l.id === d.limitHandId) as LimitHandDefinition;
    return limitScore(def.id, def.name, def.ruleId, d);
  }
  if (ctx.flags?.heavenly) return limitScore('heavenly', 'Heavenly Hand', R.LIMIT_HEAVENLY, d);
  if (ctx.flags?.earthly) return limitScore('earthly', 'Earthly Hand', R.LIMIT_EARTHLY, d);

  const win = kindOf(ctx.winningTile);
  const all = [...d.sets, d.pair];
  const taken = ctx.winBy === 'selfDraw' ? undefined : setTakenByDiscard(all, win);
  const lines: ScoreLine[] = [points('mahjong', 'Going out (Mah Jong)', 20, R.SCORE_MAHJONG)];
  if (ctx.winBy === 'selfDraw') lines.push(points('selfDraw', 'Self-draw', 2, R.SCORE_SELF_DRAW));
  if (isSingleWait(all, ctx.melds, win))
    lines.push(points('singleWait', 'Winning on the only possible tile', 2, R.SCORE_SINGLE_WAIT));

  const doubles: ScoreLine[] = [];
  for (const s of d.sets) {
    const kind = s.kinds[0] as TileKindId;
    if (s.type === 'chow') {
      lines.push(points('chow', `Chow ${s.kinds.map(name).join(', ')}`, 0, R.SCORE_CHOW));
      continue;
    }
    const type = s.type === 'kong' ? 'kong' : 'pung';
    const concealed = s.concealed && s !== taken;
    lines.push(
      points(
        type,
        `${SET_NAME[type]} of ${name(kind)} (${concealed ? 'concealed' : 'exposed'})`,
        setPoints(type, kind, concealed),
        type === 'kong' ? R.SCORE_KONG : R.SCORE_PUNG,
      ),
    );
    doubles.push(...honourDoubles(type, kind, ctx.seat, ctx.roundWind));
  }
  const pairKind = d.pair.kinds[0] as TileKindId;
  const pp = pairPoints(pairKind, ctx.seat, ctx.roundWind);
  if (pp > 0) lines.push(points('pair', `Pair of ${name(pairKind)}`, pp, R.SCORE_PAIR_VALUE));

  const bonus = bonusLines(ctx.bonus, ctx.seat);
  lines.push(...bonus.filter((l) => l.points));
  doubles.push(...bonus.filter((l) => l.doubles));

  // Whole-hand doubles: winner only.
  if (d.sets.every((s) => s.type === 'pung' || s.type === 'kong'))
    doubles.push(double('allPungs', 'All Pungs (no Chows)', 1, R.DOUBLE_ALL_PUNGS));
  if (ctx.melds.every((m) => m.concealed))
    doubles.push(double('concealed', 'Fully concealed hand', 1, R.DOUBLE_CONCEALED));
  const kinds = all.flatMap((s) => s.kinds).map(getKind);
  const suits = new Set(kinds.flatMap((k) => (k.category === 'suit' ? [k.suit] : [])));
  if (suits.size === 1) {
    if (kinds.some(isHonour))
      doubles.push(double('oneSuitHonours', 'One suit plus honours', 1, R.DOUBLE_ONE_SUIT_HONOURS));
    else doubles.push(double('oneSuit', 'One suit only', 3, R.DOUBLE_ONE_SUIT));
  }
  if (ctx.flags?.lastTile)
    doubles.push(double('lastTile', 'Winning on the last tile of the wall', 1, R.DOUBLE_LAST_TILE));
  if (ctx.flags?.looseTile)
    doubles.push(double('looseTile', 'Winning on a loose tile', 1, R.DOUBLE_LOOSE_TILE));
  if (ctx.winBy === 'robbingKong')
    doubles.push(double('robbingKong', 'Robbing the Kong', 1, R.DOUBLE_ROBBING_KONG));

  return total([...lines, ...doubles], d);
}

/** Scores every reading of the hand and keeps the best (FR-041). */
export function bestScore(
  decompositions: readonly Decomposition[],
  ctx: Omit<ScoringContext, 'decomposition'>,
): ScoreBreakdown {
  const scored = decompositions.map((decomposition) => scoreHand({ ...ctx, decomposition }));
  const best = scored.reduce<ScoreBreakdown | undefined>(
    (b, s) => (!b || s.finalScore > b.finalScore ? s : b),
    undefined,
  );
  if (!best) throw new Error('bestScore needs at least one decomposition');
  return best;
}

/**
 * A loser's own score (CC-SCORE-LOSERS): sets, valuable pairs and bonus tiles, with the honour-set
 * and bonus-tile doubles only; capped at the limit.
 */
export function scoreLoserHand(hand: LoserHand): ScoreBreakdown {
  const lines: ScoreLine[] = [];
  const doubles: ScoreLine[] = [];
  const addSet = (type: 'pung' | 'kong', kind: TileKindId, concealed: boolean) => {
    lines.push(
      points(
        type,
        `${SET_NAME[type]} of ${name(kind)}`,
        setPoints(type, kind, concealed),
        type === 'kong' ? R.SCORE_KONG : R.SCORE_PUNG,
      ),
    );
    doubles.push(...honourDoubles(type, kind, hand.seatWind, hand.roundWind));
  };
  for (const m of hand.melds)
    if (m.type === 'pung' || m.type === 'kong')
      addSet(m.type, kindOf(m.tiles[0] as TileId), m.concealed);
  const counts = toCounts(hand.concealed);
  const kinds = [...new Set(hand.concealed.map((t) => kindOf(t)))].sort(
    (a, b) => kindIndex(a) - kindIndex(b),
  );
  for (const k of kinds) {
    const n = counts[kindIndex(k)] ?? 0;
    if (n >= 3) addSet('pung', k, true);
    else if (n === 2) {
      const pp = pairPoints(k, hand.seatWind, hand.roundWind);
      if (pp > 0) lines.push(points('pair', `Pair of ${name(k)}`, pp, R.SCORE_PAIR_VALUE));
    }
  }
  const bonus = bonusLines(hand.bonus, hand.seatWind);
  return total(
    [...lines, ...bonus.filter((l) => l.points), ...doubles, ...bonus.filter((l) => l.doubles)],
    {
      kind: 'standard',
      sets: [],
      pair: { type: 'pair', kinds: [], fixed: false, concealed: true },
    },
  );
}
