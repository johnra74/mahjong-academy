/** Glossary of every Mahjong term the curriculum introduces (FR-014). Filled in by each module. */
import type { GlossaryTerm } from './types';

export const GLOSSARY: GlossaryTerm[] = [
  // Module 1
  {
    id: 'tile',
    term: 'Tile',
    zh: '牌',
    introducedIn: 'm1-l1-what-is-mahjong',
    definition:
      'One of the 144 small blocks Mahjong is played with. Each tile has a picture on its face.',
  },
  {
    id: 'hand',
    term: 'Hand',
    introducedIn: 'm1-l1-what-is-mahjong',
    definition:
      'The tiles a player holds, normally 13. "A hand" also means one round of play, from the deal until someone wins or the wall runs out.',
  },
  {
    id: 'set',
    term: 'Set',
    introducedIn: 'm1-l2-objective-and-players',
    definition:
      'A group of three tiles that belong together, such as three identical tiles or three numbers in a row of the same suit. Four identical tiles also count as a set.',
  },
  {
    id: 'pair',
    term: 'Pair',
    introducedIn: 'm1-l2-objective-and-players',
    definition: 'Two identical tiles. A complete hand has exactly one pair.',
  },
  {
    id: 'seat-wind',
    term: 'Seat wind',
    introducedIn: 'm1-l2-objective-and-players',
    definition:
      'The wind a player’s seat is named after: East, South, West or North. The dealer is always East.',
  },
  {
    id: 'wall',
    term: 'Wall',
    introducedIn: 'm1-l3-the-table',
    definition:
      'The square of face-down tiles built at the start of a hand. Players draw new tiles from it.',
  },
  {
    id: 'discard',
    term: 'Discard',
    introducedIn: 'm1-l3-the-table',
    definition:
      'A tile a player gives away at the end of their turn, placed face up for everyone to see. Also the act of giving it away.',
  },
  {
    id: 'exposed-set',
    term: 'Exposed set',
    introducedIn: 'm1-l3-the-table',
    definition: 'A finished set shown face up on the table, so every player can see it.',
  },
  {
    id: 'dealer',
    term: 'Dealer',
    introducedIn: 'm1-l3-the-table',
    definition: 'The player in the East seat, who takes 14 tiles in the deal and plays first.',
  },
  {
    id: 'deal',
    term: 'Deal',
    introducedIn: 'm1-l4-how-a-game-flows',
    definition:
      'Handing out the starting tiles from the wall: 13 to each player, and 14 to the dealer.',
  },
  {
    id: 'draw',
    term: 'Draw',
    introducedIn: 'm1-l4-how-a-game-flows',
    definition: 'To take the next tile from the wall at the start of your turn.',
  },
  {
    id: 'drawn-hand',
    term: 'Drawn hand',
    introducedIn: 'm1-l4-how-a-game-flows',
    definition: 'A hand that ends with nobody winning, because the wall ran out first.',
  },
  // Module 2
  {
    id: 'suit',
    term: 'Suit',
    introducedIn: 'm2-l1-tile-families',
    definition:
      'One of the three families of numbered tiles: Characters (萬子), Bamboo (索子) and Dots (筒子). Each suit has ranks 1 to 9, four copies of each.',
  },
  {
    id: 'honor-tile',
    term: 'Honor tile',
    introducedIn: 'm2-l1-tile-families',
    definition:
      'A Wind or Dragon tile. Honor tiles have no number, so they can only be grouped as identical tiles.',
  },
  {
    id: 'bonus-tile',
    term: 'Bonus tile',
    introducedIn: 'm2-l1-tile-families',
    definition:
      'A Flower or Season tile. There is one of each. Bonus tiles are set aside face up and replaced; they add to your score but are never part of a set.',
  },
  {
    id: 'rank',
    term: 'Rank',
    introducedIn: 'm2-l2-characters',
    definition: 'The number on a suit tile, from 1 to 9.',
  },
  {
    id: 'terminal',
    term: 'Terminal',
    zh: '么九',
    introducedIn: 'm2-l3-bamboo',
    definition: 'A 1 or a 9 of any suit: the tiles at the ends of a suit.',
  },
  {
    id: 'simple',
    term: 'Simple',
    introducedIn: 'm2-l3-bamboo',
    definition: 'A suit tile ranked 2 to 8.',
  },
  {
    id: 'wind',
    term: 'Wind',
    zh: '風',
    introducedIn: 'm2-l5-honors',
    definition:
      'One of four honor tiles: East 東, South 南, West 西 and North 北. Four copies of each.',
  },
  {
    id: 'dragon',
    term: 'Dragon',
    zh: '三元',
    introducedIn: 'm2-l5-honors',
    definition:
      'One of three honor tiles: Red 中, Green 發 and White (a blank tile, often drawn with a blue frame). Four copies of each.',
  },
  {
    id: 'flower',
    term: 'Flower',
    zh: '花',
    introducedIn: 'm2-l6-bonus-tiles',
    definition:
      'One of four bonus tiles: plum 梅, orchid 蘭, chrysanthemum 菊 and bamboo 竹, numbered 1 to 4 to match the seats.',
  },
  {
    id: 'season',
    term: 'Season',
    zh: '季',
    introducedIn: 'm2-l6-bonus-tiles',
    definition:
      'One of four bonus tiles: spring 春, summer 夏, autumn 秋 and winter 冬, numbered 1 to 4 to match the seats.',
  },
  // Module 3
  {
    id: 'pung',
    term: 'Pung',
    zh: '碰',
    introducedIn: 'm3-l2-pungs',
    definition: 'A set of three identical tiles, from any suit or honor.',
  },
  {
    id: 'chow',
    term: 'Chow',
    zh: '吃',
    introducedIn: 'm3-l3-chows',
    definition:
      'A set of three suit tiles of the same suit with numbers in a row, such as 4-5-6 of Bamboo. Chows never wrap round from 9 to 1, and honors cannot form them.',
  },
  {
    id: 'kong',
    term: 'Kong',
    zh: '槓',
    introducedIn: 'm3-l4-kongs',
    definition:
      'A set of four identical tiles. It counts as one set, and the player takes a replacement tile.',
  },
  // Module 4
  {
    id: 'prevailing-wind',
    term: 'Prevailing wind',
    zh: '圈風',
    introducedIn: 'm4-l2-dealer-and-seats',
    definition:
      'The wind of the whole round. A game starts in the East round; it matters for scoring.',
  },
  {
    id: 'loose-tiles',
    term: 'Loose tiles',
    introducedIn: 'm4-l3-breaking-and-dealing',
    definition:
      'The 14 tiles kept apart behind the break in the wall, used only as replacements for Flowers, Seasons and Kongs.',
  },
  // Module 5
  {
    id: 'claim',
    term: 'Claim',
    introducedIn: 'm5-l2-claiming-a-discard',
    definition:
      'To take the latest discard straight away to complete a set (or to win). The set it completes is exposed.',
  },
  // Module 6
  {
    id: 'ready-hand',
    term: 'Ready hand',
    zh: '聽牌',
    introducedIn: 'm6-l3-almost-there',
    definition: 'A hand that needs just one more tile to be complete.',
  },
  {
    id: 'wait',
    term: 'Wait',
    introducedIn: 'm6-l4-waits',
    definition:
      'A tile that would complete a ready hand. A single wait has one such kind of tile; a multiple wait has two or more.',
  },
  {
    id: 'concealed',
    term: 'Concealed',
    introducedIn: 'm6-l5-concealed-and-exposed',
    definition:
      'Kept hidden in your hand. A concealed set is made only from tiles you drew yourself.',
  },
  {
    id: 'exposed',
    term: 'Exposed',
    introducedIn: 'm6-l5-concealed-and-exposed',
    definition:
      'Shown face up on the table. A set completed with a claimed discard must be exposed.',
  },
  {
    id: 'self-draw',
    term: 'Self-draw',
    zh: '自摸',
    introducedIn: 'm6-l6-self-draw-or-discard',
    definition:
      'Winning with a tile you drew from the wall yourself, rather than one another player discarded.',
  },
  // Module 7
  {
    id: 'partial-set',
    term: 'Partial set',
    introducedIn: 'm7-l1-useful-combinations',
    definition:
      'Two tiles that need just one more to become a set: a pair (5-5), two in a row (4-5) or two with a gap (4-6).',
  },
  {
    id: 'dead-tile',
    term: 'Dead tile',
    introducedIn: 'm7-l4-reading-the-table',
    definition:
      'A tile in your hand whose other three copies are all visible on the table, so it can never become a pair or a Pung.',
  },
  // Module 8
  {
    id: 'base-points',
    variant: 'chinese-classical',
    term: 'Base points',
    introducedIn: 'm8-l1-how-scoring-works',
    definition:
      'The points a hand adds up before doubling: 20 for going out (plus 2 for a self-draw or a single wait), and points for Pungs, Kongs, valuable pairs and bonus tiles.',
  },
  {
    id: 'double',
    variant: 'chinese-classical',
    term: 'Double',
    introducedIn: 'm8-l1-how-scoring-works',
    definition:
      'A special feature of a hand, such as a Pung of Dragons. Each double multiplies the base points by 2.',
  },
  {
    id: 'limit',
    variant: 'chinese-classical',
    term: 'Limit',
    introducedIn: 'm8-l1-how-scoring-works',
    definition: 'The most any hand can score: 1,000. Higher scores are capped at the limit.',
  },
  {
    id: 'limit-hand',
    variant: 'chinese-classical',
    term: 'Limit hand',
    introducedIn: 'm8-l5-limit-hands',
    definition:
      'One of six very rare hands, such as Thirteen Orphans, that score the limit outright without counting.',
  },
  // Hong Kong module (feature 002): each term belongs to the Hong Kong rules and has its Chinese name.
  {
    id: 'faan',
    term: 'Faan',
    zh: '番',
    variant: 'hong-kong',
    introducedIn: 'hk-l1-same-game-new-scoring',
    definition:
      'The unit a Hong Kong hand is valued in. Each pattern the hand shows is worth some faan, and the faan add up to the hand’s total.',
  },
  {
    id: 'minimum-faan',
    term: 'Minimum faan',
    zh: '三番起糊',
    variant: 'hong-kong',
    introducedIn: 'hk-l1-same-game-new-scoring',
    definition:
      'In the Hong Kong rules taught here, a complete hand must be worth at least 3 faan to be declared a win.',
  },
  {
    id: 'chicken-hand',
    term: 'Chicken hand',
    zh: '雞糊',
    variant: 'hong-kong',
    introducedIn: 'hk-l1-same-game-new-scoring',
    definition:
      'A complete hand worth too few faan to win. Under the Hong Kong rules taught here it is not a win; you keep playing.',
  },
  {
    id: 'hk-limit',
    term: 'Limit (Hong Kong)',
    zh: '滿貫',
    variant: 'hong-kong',
    introducedIn: 'hk-l1-same-game-new-scoring',
    definition: 'The most faan a Hong Kong hand can be worth: 10. A hand worth more counts as 10.',
  },
  {
    id: 'concealed-hand',
    term: 'Concealed hand',
    zh: '門前清',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition:
      '1 faan: you exposed no set before the winning tile. Concealed Kongs do not spoil it.',
  },
  {
    id: 'all-chows',
    term: 'All Chows',
    zh: '平糊',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition: '1 faan: every set in the winning hand is a Chow. The pair can be any tile.',
  },
  {
    id: 'no-flowers',
    term: 'No Flowers or Seasons',
    zh: '無花',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition: '1 faan: the winner has no bonus tile at all.',
  },
  {
    id: 'own-flower',
    term: 'Own Flower',
    zh: '正花',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition:
      '1 faan: the Flower (or Season) with your seat number: East 1, South 2, West 3, North 4.',
  },
  {
    id: 'all-four-flowers',
    term: 'All four Flowers',
    zh: '一台花',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition: '2 faan: all four Flowers (or all four Seasons). It replaces the Own Flower faan.',
  },
  {
    id: 'dragon-pung-faan',
    term: 'Pung of Dragons',
    zh: '箭刻',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition: '1 faan for each Pung or Kong of Dragons in a Hong Kong hand.',
  },
  {
    id: 'wind-pung-faan',
    term: 'Pung of your wind',
    zh: '門風、圈風',
    variant: 'hong-kong',
    introducedIn: 'hk-l2-everyday-faan',
    definition:
      '1 faan for a Pung or Kong of your seat wind, and 1 for one of the prevailing wind. When they are the same wind, one Pung earns both.',
  },
  {
    id: 'all-pungs',
    term: 'All Pungs',
    zh: '對對糊',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition: '3 faan: every set is a Pung or Kong.',
  },
  {
    id: 'mixed-one-suit',
    term: 'Mixed one suit',
    zh: '混一色',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition: '3 faan: every tile is from one suit or is an honor, with some of each.',
  },
  {
    id: 'pure-one-suit',
    term: 'Pure one suit',
    zh: '清一色',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition: '7 faan: every tile is from one suit, with no honors.',
  },
  {
    id: 'mixed-terminals',
    term: 'Mixed terminals and honors',
    zh: '混么九',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition:
      '1 faan: every tile is a 1, a 9 or an honor, with both kinds present. Such a hand is always All Pungs too.',
  },
  {
    id: 'small-three-dragons',
    term: 'Small three Dragons',
    zh: '小三元',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition:
      '5 faan: Pungs of two Dragons and a pair of the third. It includes the two Dragon Pungs’ faan.',
  },
  {
    id: 'great-three-dragons',
    term: 'Great three Dragons',
    zh: '大三元',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition: '8 faan: Pungs of all three Dragons, including their three Dragon faan.',
  },
  {
    id: 'small-four-winds',
    term: 'Small four Winds',
    zh: '小四喜',
    variant: 'hong-kong',
    introducedIn: 'hk-l3-big-patterns',
    definition:
      '6 faan: Pungs of three Winds and a pair of the fourth. It includes Mixed one suit.',
  },
  {
    id: 'hk-limit-hand',
    term: 'Limit hand (Hong Kong)',
    zh: '例牌',
    variant: 'hong-kong',
    introducedIn: 'hk-l4-limit-hands',
    definition:
      'One of the rare Hong Kong hands, such as Thirteen Orphans or Great four Winds, worth the limit, 10 faan, outright and nothing more.',
  },
  {
    id: 'last-tile-win',
    term: 'Winning on the last tile',
    zh: '海底撈月',
    variant: 'hong-kong',
    introducedIn: 'hk-l4-limit-hands',
    definition:
      '1 faan: winning with the last tile of the wall, or with the discard made after it.',
  },
  {
    id: 'replacement-win',
    term: 'Winning on a replacement tile',
    zh: '槓上開花',
    variant: 'hong-kong',
    introducedIn: 'hk-l4-limit-hands',
    definition:
      '2 faan: winning with the tile drawn after declaring a Kong. It includes the self-drawn faan.',
  },
  {
    id: 'half-spicy',
    term: 'Half-spicy table',
    zh: '半辣',
    variant: 'hong-kong',
    introducedIn: 'hk-l5-who-pays',
    definition:
      'The table that turns a Hong Kong hand’s faan into its base payment: 3 faan is 8 points, 4 is 16, up to 128 for 10.',
  },
  {
    id: 'half-shooter',
    term: 'Half-shooter',
    zh: '半銃',
    variant: 'hong-kong',
    introducedIn: 'hk-l5-who-pays',
    definition:
      'The Hong Kong way of paying: the player who gave up the winning tile pays double the base and the other two pay the base. After a self-drawn win all three pay double.',
  },
  {
    id: 'head-bump',
    term: 'Head bump',
    zh: '截糊',
    variant: 'hong-kong',
    introducedIn: 'hk-l6-dealer-and-claims',
    definition:
      'When two players could win on the same discard, only the one next in turn after the discarder wins.',
  },
];

export function findTerm(id: string): GlossaryTerm | undefined {
  return GLOSSARY.find((t) => t.id === id);
}
