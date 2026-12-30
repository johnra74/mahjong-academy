/**
 * The single authoritative definition of every Mahjong tile kind (FR-008, constitution VI.4).
 * 42 kinds: 27 suit kinds, 4 winds, 3 dragons, 4 flowers and 4 seasons. Listed in the standard
 * sort order (FR-011).
 */

export type TileKindId = string & { readonly __brand: 'TileKindId' };
export type Suit = 'characters' | 'bamboo' | 'dots';
export type Seat = 'east' | 'south' | 'west' | 'north';
export type Wind = Seat;
export type Dragon = 'red' | 'green' | 'white';
export type Flower = 'plum' | 'orchid' | 'chrysanthemum' | 'bamboo';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type SeatNumber = 1 | 2 | 3 | 4;

interface KindBase {
  id: TileKindId;
  /** Position in the standard sort order, 0–41. Playable kinds are 0–33. */
  order: number;
  nameEn: string;
  nameZh: string;
  description: string;
  isTerminal: boolean;
  isSimple: boolean;
}

export interface SuitKind extends KindBase {
  category: 'suit';
  suit: Suit;
  rank: Rank;
  copies: 4;
}

export interface HonorKind extends KindBase {
  category: 'honor';
  honorType: 'wind' | 'dragon';
  /** The wind or dragon this tile shows. */
  honor: Wind | Dragon;
  copies: 4;
}

export interface BonusKind extends KindBase {
  category: 'bonus';
  bonusType: 'flower' | 'season';
  bonus: Flower | Season;
  /** 1–4: the tile "belongs" to East, South, West, North respectively. */
  seatNumber: SeatNumber;
  copies: 1;
}

export type TileKind = SuitKind | HonorKind | BonusKind;

export const SEATS: readonly Seat[] = ['east', 'south', 'west', 'north'];
export const SUITS: readonly Suit[] = ['characters', 'bamboo', 'dots'];

const SUIT_PREFIX: Record<Suit, string> = { characters: 'char', bamboo: 'bam', dots: 'dot' };
const SUIT_NAME_EN: Record<Suit, string> = {
  characters: 'Characters',
  bamboo: 'Bamboo',
  dots: 'Dots',
};
const SUIT_NAME_ZH: Record<Suit, string> = { characters: '萬', bamboo: '索', dots: '筒' };
const RANK_EN = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'] as const;
const RANK_ZH = ['一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;

const SUIT_LOOK: Record<Suit, string> = {
  characters:
    'The Chinese numeral at the top gives the rank; the red character 萬 below means "ten thousand".',
  bamboo: 'Count the bamboo sticks to read the rank.',
  dots: 'Count the circles (often called coins) to read the rank.',
};

function suitDescription(suit: Suit, rank: Rank): string {
  const base = `A numbered tile from the ${SUIT_NAME_EN[suit]} suit. ${SUIT_LOOK[suit]}`;
  const use =
    rank === 1 || rank === 9
      ? ` As a ${rank}, it sits at the end of the suit: it can be part of three identical tiles, or start or end a run of three in a row (only ${rank === 1 ? '1-2-3' : '7-8-9'}).`
      : ` It can be part of three identical tiles, or of a run of three in a row in the same suit.`;
  return base + use;
}

const WINDS: readonly { id: Wind; en: string; zh: string }[] = [
  { id: 'east', en: 'East Wind', zh: '東風' },
  { id: 'south', en: 'South Wind', zh: '南風' },
  { id: 'west', en: 'West Wind', zh: '西風' },
  { id: 'north', en: 'North Wind', zh: '北風' },
];

const DRAGONS: readonly { id: Dragon; en: string; zh: string; look: string }[] = [
  { id: 'red', en: 'Red Dragon', zh: '紅中', look: 'It shows a red 中 ("centre").' },
  { id: 'green', en: 'Green Dragon', zh: '發財', look: 'It shows a green 發 ("prosperity").' },
  {
    id: 'white',
    en: 'White Dragon',
    zh: '白板',
    look: 'It shows an empty blue frame ("blank board").',
  },
];

const FLOWERS: readonly { id: Flower; en: string; zh: string }[] = [
  { id: 'plum', en: 'Plum', zh: '梅' },
  { id: 'orchid', en: 'Orchid', zh: '蘭' },
  { id: 'chrysanthemum', en: 'Chrysanthemum', zh: '菊' },
  { id: 'bamboo', en: 'Bamboo', zh: '竹' },
];

const SEASONS: readonly { id: Season; en: string; zh: string }[] = [
  { id: 'spring', en: 'Spring', zh: '春' },
  { id: 'summer', en: 'Summer', zh: '夏' },
  { id: 'autumn', en: 'Autumn', zh: '秋' },
  { id: 'winter', en: 'Winter', zh: '冬' },
];

const SEAT_EN = ['East', 'South', 'West', 'North'] as const;

function build(): TileKind[] {
  const kinds: TileKind[] = [];
  let order = 0;
  for (const suit of SUITS) {
    for (let r = 1; r <= 9; r++) {
      const rank = r as Rank;
      kinds.push({
        id: `${SUIT_PREFIX[suit]}-${rank}` as TileKindId,
        order: order++,
        category: 'suit',
        suit,
        rank,
        copies: 4,
        nameEn: `${RANK_EN[rank - 1]} of ${SUIT_NAME_EN[suit]}`,
        nameZh: `${RANK_ZH[rank - 1]}${SUIT_NAME_ZH[suit]}`,
        description: suitDescription(suit, rank),
        isTerminal: rank === 1 || rank === 9,
        isSimple: rank >= 2 && rank <= 8,
      });
    }
  }
  for (const w of WINDS) {
    kinds.push({
      id: `wind-${w.id}` as TileKindId,
      order: order++,
      category: 'honor',
      honorType: 'wind',
      honor: w.id,
      copies: 4,
      nameEn: w.en,
      nameZh: w.zh,
      description: `One of the four Wind tiles. Winds have no numbers, so they can only be grouped as identical tiles, never in a run. A set of your own seat's wind, or of the round's wind, is worth extra.`,
      isTerminal: false,
      isSimple: false,
    });
  }
  for (const d of DRAGONS) {
    kinds.push({
      id: `dragon-${d.id}` as TileKindId,
      order: order++,
      category: 'honor',
      honorType: 'dragon',
      honor: d.id,
      copies: 4,
      nameEn: d.en,
      nameZh: d.zh,
      description: `One of the three Dragon tiles. ${d.look} Dragons have no numbers, so they can only be grouped as identical tiles. A set of three Dragons is always worth extra.`,
      isTerminal: false,
      isSimple: false,
    });
  }
  const bonus = (
    type: 'flower' | 'season',
    list: readonly { id: Flower | Season; en: string; zh: string }[],
  ) => {
    list.forEach((b, i) => {
      const seatNumber = (i + 1) as SeatNumber;
      kinds.push({
        id: `${type}-${b.id}` as TileKindId,
        order: order++,
        category: 'bonus',
        bonusType: type,
        bonus: b.id,
        seatNumber,
        copies: 1,
        nameEn: `${b.en} (${type === 'flower' ? 'Flower' : 'Season'} ${seatNumber})`,
        nameZh: b.zh,
        description: `A bonus tile. It is never part of your hand: set it aside face up as soon as you get it, then draw a replacement tile. It adds to your score, and more if it is number ${seatNumber}, the ${SEAT_EN[i]} seat's own ${type}.`,
        isTerminal: false,
        isSimple: false,
      });
    });
  };
  bonus('flower', FLOWERS);
  bonus('season', SEASONS);
  return kinds;
}

export const TILE_KINDS: readonly TileKind[] = Object.freeze(build());

const BY_ID = new Map<string, TileKind>(TILE_KINDS.map((k) => [k.id, k]));

export function isTileKindId(id: string): id is TileKindId {
  return BY_ID.has(id);
}

/** Returns the kind for an id. Throws on an unknown id, which is always a programming error. */
export function getKind(id: TileKindId): TileKind {
  const kind = BY_ID.get(id);
  if (!kind) throw new Error(`Unknown tile kind: ${id}`);
  return kind;
}

/** Casts a known literal such as "dot-5" to a TileKindId, checking it exists. */
export function kindId(id: string): TileKindId {
  if (!isTileKindId(id)) throw new Error(`Unknown tile kind: ${id}`);
  return id;
}
