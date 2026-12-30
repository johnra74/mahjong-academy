import { RULE_IDS } from '@/engine/rules/ruleIds';
import { t, mcq } from '../helpers';
import type { Lesson } from '../types';
import { hand, scoreQ } from './shared';

const BONUS_HAND = hand({
  hand: 'b4 b5 b6 d6 d7 d8 c7 c8 c9 Rd Rd',
  exposed: ['c1 c2 c3'],
  win: 'Rd',
  seat: 'west',
  bonus: ['flower-chrysanthemum', 'season-spring'],
});

export const lesson: Lesson = {
  id: 'm8-l3-pairs-and-bonus-tiles',
  moduleId: 'm8',
  order: 3,
  title: 'Valuable pairs and bonus tiles',
  objectives: [
    'Score pairs of Dragons and of your winds',
    'Score Flowers and Seasons',
    'Spot your own Flower and Season',
  ],
  explanation: [
    {
      text: 'Most pairs score nothing. A pair of Dragons scores 2. So does a pair of your {term:seat-wind}, and a pair of the {term:prevailing-wind}. If your seat wind is also the prevailing wind, the pair scores 4.',
    },
    {
      text: 'Every {term:flower} and {term:season} you collected scores 4 points, even though it is not part of a set.',
    },
    {
      text: 'Each seat has its own Flower and Season, numbered 1 to 4: East 1, South 2, West 3, North 4. Holding your own Flower earns a {term:double}; so does your own Season. Collecting all four Flowers, or all four Seasons, earns another.',
      visual: {
        kind: 'tray',
        groups: [
          {
            label: 'Flowers 1 to 4',
            tiles: t('flower-plum', 'flower-orchid', 'flower-chrysanthemum', 'flower-bamboo'),
          },
          {
            label: 'Seasons 1 to 4',
            tiles: t('season-spring', 'season-summer', 'season-autumn', 'season-winter'),
          },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: BONUS_HAND, stepped: true },
        caption:
          'West wins on a Red Dragon, the only tile that could finish the pair. Chrysanthemum is Flower 3, West’s own: a double. 32 × 2 = 64.',
        claims: { score: 64 },
      },
    ],
  },
  exercise: scoreQ(
    'm8-l3-ex',
    hand({
      hand: 'c3 c4 c5 b6 b7 b8 b2 b3 b4 S S',
      exposed: ['d2 d2 d2'],
      win: 'b4',
      seat: 'south',
      bonus: ['flower-orchid', 'season-winter'],
    }),
    { basePoints: 32, totalDoubles: 1, finalScore: 64 },
    [
      'South Wind is South’s seat wind.',
      'Orchid is Flower 2. Which seat is number 2?',
      'Two bonus tiles score 4 each.',
    ],
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm8-l3-q1',
        'How many points does a pair of Red Dragons score?',
        ['Dragons are always valuable.'],
        ['2', true, 'Right.'],
        ['0', false, 'A pair of Dragons scores 2.'],
        ['4', false, '4 is for a pair that is both your seat wind and the prevailing wind.'],
      ),
      mcq(
        'm8-l3-q2',
        'You sit East and East is the prevailing wind. How much is a pair of East Wind worth?',
        ['It counts once for each wind it matches.'],
        ['4', true, 'Right: 2 for your seat wind and 2 for the prevailing wind.'],
        ['2', false, 'It matches both winds, so it scores 2 twice.'],
      ),
      mcq(
        'm8-l3-q3',
        'Which Flower is North’s own?',
        ['North is seat number 4.'],
        ['Bamboo (Flower 4)', true, 'Right.', t('flower-bamboo')],
        ['Plum (Flower 1)', false, 'Plum is East’s.', t('flower-plum')],
        ['Orchid (Flower 2)', false, 'Orchid is South’s.', t('flower-orchid')],
      ),
      scoreQ(
        'm8-l3-q4',
        hand({
          hand: 'c4 c5 c6 b7 b8 b9 c1 c2 c3 E E',
          exposed: ['d1 d2 d3'],
          win: 'c6',
          seat: 'east',
          round: 'south',
          bonus: ['flower-plum'],
        }),
        { finalScore: 52 },
        ['East is your seat wind.', 'Plum is Flower 1: whose is it?'],
      ),
      scoreQ(
        'm8-l3-q5',
        hand({
          hand: 'd4 d5 d6 c6 c7 c8 b5 b6 b7 N N',
          exposed: ['b3 b3 b3'],
          win: 'b7',
          seat: 'west',
          bonus: ['season-spring', 'season-summer'],
        }),
        { basePoints: 30 },
        ['North is not West’s wind, nor the prevailing wind.', 'Each bonus tile scores 4.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [
    RULE_IDS.SCORE_PAIR_VALUE,
    RULE_IDS.SCORE_BONUS_TILE,
    RULE_IDS.DOUBLE_OWN_FLOWER,
    RULE_IDS.DOUBLE_OWN_SEASON,
    RULE_IDS.DOUBLE_ALL_FLOWERS,
    RULE_IDS.DOUBLE_ALL_SEASONS,
  ],
};
