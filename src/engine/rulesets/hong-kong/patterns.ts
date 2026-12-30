/**
 * The Hong Kong faan patterns, exactly as docs/rules/hong-kong.md ("Faan", v1.0) lists them
 * (data-model §2). Limit hands are separate (limitHands.ts, scoring.ts).
 */
import { SEATS, getKind, kindOf } from '@/domain/tiles';
import type { Seat, TileKindId } from '@/domain/tiles';
import { HK_RULES } from '@/engine/rules/ruleIds';
import type { DecomposedSet, RuleId, ScoringContext } from '@/engine/rules/types';

const R = HK_RULES;

export type StandardDecomposition = {
  kind: 'standard';
  sets: DecomposedSet[];
  pair: DecomposedSet;
};

export interface FaanPattern {
  id: string;
  name: { en: string; zh: string };
  /** What it is worth each time it applies. */
  faan: number;
  ruleId: RuleId;
  /** How many times the pattern applies to this reading of the hand (0: not at all). */
  applies(ctx: ScoringContext, d: StandardDecomposition): number;
  /** Patterns this one includes or replaces: they are not counted when this one applies. */
  excludes: readonly string[];
}

type Kind = ReturnType<typeof getKind>;
const kindsIn = (d: StandardDecomposition): Kind[] =>
  [...d.sets, d.pair].flatMap((s) => s.kinds).map(getKind);
const isPungLike = (s: DecomposedSet) => s.type === 'pung' || s.type === 'kong';
const pungKinds = (d: StandardDecomposition): Kind[] =>
  d.sets.filter(isPungLike).map((s) => getKind(s.kinds[0] as TileKindId));
const isDragon = (k: Kind) => k.category === 'honor' && k.honorType === 'dragon';
const isWind = (k: Kind) => k.category === 'honor' && k.honorType === 'wind';
const windOf = (k: Kind): Seat | undefined =>
  k.category === 'honor' && k.honorType === 'wind' ? (k.honor as Seat) : undefined;
const suitsOf = (kinds: Kind[]) =>
  new Set(kinds.flatMap((k) => (k.category === 'suit' ? [k.suit] : [])));
const hasHonour = (kinds: Kind[]) => kinds.some((k) => k.category === 'honor');
const pairKind = (d: StandardDecomposition) => getKind(d.pair.kinds[0] as TileKindId);
const seatNumber = (seat: Seat) => SEATS.indexOf(seat) + 1;

function bonusOf(ctx: ScoringContext, type: 'flower' | 'season'): Kind[] {
  return ctx.bonus
    .map((t) => getKind(kindOf(t)))
    .filter((k) => k.category === 'bonus' && k.bonusType === type);
}
const ownBonus = (ctx: ScoringContext, type: 'flower' | 'season') =>
  bonusOf(ctx, type).some((k) => k.category === 'bonus' && k.seatNumber === seatNumber(ctx.seat))
    ? 1
    : 0;

const one = (b: boolean) => (b ? 1 : 0);

const pattern = (
  id: string,
  en: string,
  zh: string,
  faan: number,
  ruleId: RuleId,
  applies: FaanPattern['applies'],
  excludes: string[] = [],
): FaanPattern => ({ id, name: { en, zh }, faan, ruleId, applies, excludes });

/** In the order a breakdown lists them: the hand's shape first, then how it was won. */
export const FAAN_PATTERNS: readonly FaanPattern[] = [
  pattern(
    'greatDragons',
    'Great three Dragons',
    '大三元',
    8,
    R.FAAN_GREAT_DRAGONS,
    (_c, d) => one(pungKinds(d).filter(isDragon).length === 3),
    ['dragon', 'smallDragons'],
  ),
  pattern('pureOneSuit', 'Pure one suit', '清一色', 7, R.FAAN_PURE_ONE_SUIT, (_c, d) => {
    const kinds = kindsIn(d);
    return one(suitsOf(kinds).size === 1 && !hasHonour(kinds));
  }),
  pattern(
    'smallWinds',
    'Small four Winds',
    '小四喜',
    6,
    R.FAAN_SMALL_WINDS,
    (_c, d) => one(pungKinds(d).filter(isWind).length === 3 && isWind(pairKind(d))),
    ['mixedOneSuit'],
  ),
  pattern(
    'smallDragons',
    'Small three Dragons',
    '小三元',
    5,
    R.FAAN_SMALL_DRAGONS,
    (_c, d) => one(pungKinds(d).filter(isDragon).length === 2 && isDragon(pairKind(d))),
    ['dragon'],
  ),
  pattern('allPungs', 'All Pungs', '對對糊', 3, R.FAAN_ALL_PUNGS, (_c, d) =>
    one(d.sets.every(isPungLike)),
  ),
  pattern('mixedOneSuit', 'Mixed one suit', '混一色', 3, R.FAAN_MIXED_ONE_SUIT, (_c, d) => {
    const kinds = kindsIn(d);
    return one(suitsOf(kinds).size === 1 && hasHonour(kinds));
  }),
  pattern(
    'mixedOrphans',
    'Mixed terminals and honors',
    '混么九',
    1,
    R.FAAN_MIXED_ORPHANS,
    (_c, d) => {
      const kinds = kindsIn(d);
      return one(
        kinds.every((k) => k.category === 'honor' || k.isTerminal) &&
          hasHonour(kinds) &&
          kinds.some((k) => k.category === 'suit'),
      );
    },
  ),
  pattern('allChows', 'All Chows', '平糊', 1, R.FAAN_ALL_CHOWS, (_c, d) =>
    one(d.sets.every((s) => s.type === 'chow')),
  ),
  pattern(
    'dragon',
    'Pung of Dragons',
    '箭刻',
    1,
    R.FAAN_DRAGON,
    (_c, d) => pungKinds(d).filter(isDragon).length,
  ),
  pattern('seatWind', 'Pung of your seat wind', '門風', 1, R.FAAN_SEAT_WIND, (c, d) =>
    one(pungKinds(d).some((k) => windOf(k) === c.seat)),
  ),
  pattern(
    'prevailingWind',
    'Pung of the prevailing wind',
    '圈風',
    1,
    R.FAAN_PREVAILING_WIND,
    (c, d) => one(pungKinds(d).some((k) => windOf(k) === c.roundWind)),
  ),
  pattern(
    'allFlowers',
    'All four Flowers',
    '一台花',
    2,
    R.FAAN_ALL_FLOWERS,
    (c) => one(bonusOf(c, 'flower').length === 4),
    ['ownFlower'],
  ),
  pattern(
    'allSeasons',
    'All four Seasons',
    '一台花',
    2,
    R.FAAN_ALL_SEASONS,
    (c) => one(bonusOf(c, 'season').length === 4),
    ['ownSeason'],
  ),
  pattern('ownFlower', 'Own Flower', '正花', 1, R.FAAN_OWN_FLOWER, (c) => ownBonus(c, 'flower')),
  pattern('ownSeason', 'Own Season', '正花', 1, R.FAAN_OWN_SEASON, (c) => ownBonus(c, 'season')),
  pattern('noBonus', 'No Flowers or Seasons', '無花', 1, R.FAAN_NO_BONUS, (c) =>
    one(c.bonus.length === 0),
  ),
  pattern('concealed', 'Concealed hand', '門前清', 1, R.FAAN_CONCEALED, (c) =>
    one(c.melds.every((m) => m.concealed)),
  ),
  pattern(
    'kongReplacement',
    'Winning on a replacement tile',
    '槓上開花',
    2,
    R.FAAN_KONG_REPLACEMENT,
    (c) => one(c.winBy === 'selfDraw' && !!c.flags?.looseTile),
    ['selfDrawn'],
  ),
  pattern('selfDrawn', 'Self-drawn', '自摸', 1, R.FAAN_SELF_DRAWN, (c) =>
    one(c.winBy === 'selfDraw'),
  ),
  pattern('robbingKong', 'Robbing the Kong', '搶槓', 1, R.FAAN_ROBBING_KONG, (c) =>
    one(c.winBy === 'robbingKong'),
  ),
  pattern('lastTile', 'Winning on the last tile', '海底撈月', 1, R.FAAN_LAST_TILE, (c) =>
    one(!!c.flags?.lastTile),
  ),
];

export const patternById = (id: string): FaanPattern | undefined =>
  FAAN_PATTERNS.find((p) => p.id === id);
