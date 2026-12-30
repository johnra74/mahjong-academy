/**
 * The brief's topics for each module (spec FR-012, brief §4), each mapped to the lessons that
 * teach it. The content lint (L-1) fails if a topic of an available module has no lesson.
 */
import type { LessonId, ModuleId } from './types';

export const COVERAGE_MAP: Record<ModuleId, Record<string, LessonId[]>> = {
  m1: {
    'what Mahjong is': ['m1-l1-what-is-mahjong'],
    'objective of the game': ['m1-l2-objective-and-players'],
    'number of players': ['m1-l1-what-is-mahjong', 'm1-l2-objective-and-players'],
    'overview of a Mahjong table': ['m1-l3-the-table'],
    'how a typical game progresses': ['m1-l4-how-a-game-flows'],
    'what it means to complete a winning hand': [
      'm1-l2-objective-and-players',
      'm1-l4-how-a-game-flows',
    ],
  },
  m2: {
    'the three numbered suits': ['m2-l2-characters', 'm2-l3-bamboo', 'm2-l4-dots'],
    'ranks 1 to 9 and four copies of each tile': ['m2-l2-characters', 'm2-l3-bamboo', 'm2-l4-dots'],
    'honor tiles: winds': ['m2-l5-honors'],
    'honor tiles: dragons': ['m2-l5-honors'],
    'bonus tiles: flowers and seasons': ['m2-l6-bonus-tiles'],
    'English and Chinese names': ['m2-l2-characters', 'm2-l5-honors', 'm2-l6-bonus-tiles'],
    'category and purpose of every tile': ['m2-l1-tile-families', 'm2-l6-bonus-tiles'],
    'numbered vs honor tiles': ['m2-l1-tile-families', 'm2-l5-honors'],
  },
  m3: {
    pair: ['m3-l1-pairs'],
    pung: ['m3-l2-pungs'],
    chow: ['m3-l3-chows'],
    kong: ['m3-l4-kongs'],
    'valid and invalid combinations': ['m3-l3-chows', 'm3-l5-valid-or-not'],
  },
  m4: {
    'preparing and shuffling the tiles': ['m4-l1-shuffle-and-build-the-wall'],
    'building the wall': ['m4-l1-shuffle-and-build-the-wall', 'm4-l3-breaking-and-dealing'],
    'determining the dealer': ['m4-l2-dealer-and-seats'],
    'seating and wind assignments': ['m4-l2-dealer-and-seats'],
    'dealing tiles': ['m4-l3-breaking-and-dealing', 'm4-l4-bonus-tiles-at-the-deal'],
    'initial hand composition': ['m4-l3-breaking-and-dealing', 'm4-l5-dealers-first-turn'],
    "the dealer's first turn": ['m4-l5-dealers-first-turn'],
  },
  m5: {
    'drawing from the wall': ['m5-l1-draw-and-discard'],
    'discarding tiles': ['m5-l1-draw-and-discard'],
    'claiming a discard': ['m5-l2-claiming-a-discard'],
    'when a Chow can be claimed': ['m5-l3-claiming-a-chow'],
    'when a Pung can be claimed': ['m5-l4-claiming-a-pung'],
    'when a Kong can be declared': ['m5-l5-kongs-in-play'],
    'what happens when the wall runs out': ['m5-l6-priority-and-the-end-of-the-wall'],
  },
  m6: {
    'four sets and one pair': ['m6-l1-four-sets-and-a-pair', 'm6-l2-reading-a-complete-hand'],
    'evaluating an incomplete hand': ['m6-l3-almost-there'],
    'waiting for a tile': ['m6-l3-almost-there', 'm6-l4-waits'],
    'single and multiple waits': ['m6-l4-waits'],
    'concealed and exposed sets': ['m6-l5-concealed-and-exposed'],
    'winning by self-draw': ['m6-l6-self-draw-or-discard'],
    'winning by claiming a discard': ['m6-l6-self-draw-or-discard'],
  },
  m7: {
    'recognizing useful tile combinations': ['m7-l1-useful-combinations'],
    'which tiles to keep': ['m7-l2-what-to-keep'],
    'deciding what to discard': ['m7-l1-useful-combinations', 'm7-l2-what-to-keep'],
    'avoiding unnecessary exposure': ['m7-l3-dont-expose-too-early'],
    'observing discarded tiles': ['m7-l4-reading-the-table'],
    "understanding opponents' visible sets": ['m7-l4-reading-the-table'],
    'identifying opportunities to complete a hand': ['m7-l5-spotting-your-chance'],
  },
  m8: {
    'basic winning conditions': ['m8-l1-how-scoring-works', 'm8-l2-points-for-sets'],
    'common scoring patterns': ['m8-l2-points-for-sets', 'm8-l4-doubles'],
    'bonus tiles': ['m8-l3-pairs-and-bonus-tiles'],
    'special hands': ['m8-l5-limit-hands'],
    'dealer considerations': ['m8-l6-dealer-and-settlement'],
    'how a winning hand is evaluated': ['m8-l1-how-scoring-works', 'm8-l4-doubles'],
  },
  hk: {
    'what stays the same': ['hk-l1-same-game-new-scoring'],
    'faan and the minimum of 3': ['hk-l1-same-game-new-scoring'],
    'the limit of 10': ['hk-l1-same-game-new-scoring', 'hk-l4-limit-hands'],
    'everyday faan': ['hk-l2-everyday-faan'],
    'big patterns': ['hk-l3-big-patterns'],
    'limit hands': ['hk-l4-limit-hands'],
    'half-shooter payment': ['hk-l5-who-pays'],
    'dealer rotation and the head bump': ['hk-l6-dealer-and-claims'],
    'aiming for faan when claiming': ['hk-l6-dealer-and-claims'],
  },
};
