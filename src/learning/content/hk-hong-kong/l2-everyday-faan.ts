import { HK_RULES } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { countQ, hkHand } from './shared';

/** Concealed, self-drawn, all Chows, with South's own Flower (Orchid, 2): 4 faan. */
const SELF_DRAWN = {
  hand: 'c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9',
  win: 'd8',
  by: 'selfDraw',
  seat: 'south',
  bonus: ['flower-orchid'],
} as const;

/** East's Pung of East Wind (seat and prevailing wind), plus East's own Flower and Season. */
const DOUBLE_EAST = {
  hand: 'c7 c8 c9 d1 d2 d3 b6 b7 b8 Gd Gd',
  exposed: ['E E E'],
  win: 'c9',
  seat: 'east',
  bonus: ['flower-plum', 'season-spring'],
} as const;

/** South's Pung of South Wind, concealed, on a discard, with West's Season: 2 faan. */
const SEAT_PUNG = {
  hand: 'c2 c3 c4 d5 d6 d7 b3 b4 b5 S S S Wd Wd',
  win: 'b5',
  seat: 'south',
  bonus: ['season-autumn'],
} as const;

const EVERYDAY = [
  'allChows',
  'dragon',
  'seatWind',
  'prevailingWind',
  'ownFlower',
  'ownSeason',
  'noBonus',
  'concealed',
  'selfDrawn',
];

export const lesson: Lesson = {
  id: 'hk-l2-everyday-faan',
  moduleId: 'hk',
  order: 2,
  ruleSet: 'hong-kong',
  title: 'Everyday faan',
  objectives: [
    'Find the 1-faan patterns that most winning hands are built from',
    'Count a hand’s faan by adding its patterns',
  ],
  explanation: [
    {
      text: 'Same: you still win with four sets and a pair, and Flowers and Seasons are still set aside and replaced. Different: these everyday patterns each earn faan, and most winning hands reach 3 faan by stacking a few of them.',
    },
    {
      text: 'How you play: a {term:self-draw} win earns 1 faan. A {term:concealed-hand}, with no set exposed before the winning tile, earns 1, whether you self-draw or win on a discard. {term:all-chows} earns 1: every set is a Chow, and the pair can be anything.',
    },
    {
      text: 'Flowers and Seasons: {term:no-flowers} earns 1. Holding your {term:own-flower} earns 1 (East 1, South 2, West 3, North 4), and the same goes for your own Season. All four Flowers, or all four Seasons, earn 2 instead: {term:all-four-flowers}.',
    },
    {
      text: 'Honor Pungs: each {term:dragon-pung-faan} earns 1. A {term:wind-pung-faan} earns 1 for your seat wind and 1 for the prevailing wind. In the East round, East’s Pung of East Wind earns both: 2 faan.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: hkHand(SELF_DRAWN) },
        caption:
          'All Chows 1, own Flower (Orchid is 2, South’s number) 1, concealed 1, self-drawn 1: 4 faan.',
      },
      {
        state: { kind: 'score', scored: hkHand(DOUBLE_EAST) },
        caption:
          'East’s Pung of East Wind earns 2 (seat and prevailing wind), plus East’s own Flower and own Season: 4 faan.',
      },
      {
        state: { kind: 'score', scored: hkHand(SEAT_PUNG) },
        caption:
          'A Pung of South Wind and a concealed hand make only 2 faan. Autumn (3) is not South’s Season.',
      },
    ],
  },
  exercise: {
    kind: 'countFaan',
    prompt: 'Pick the patterns this hand shows, then count its faan.',
    hints: [
      'How was it won? Is anything exposed?',
      'Look at the Flower: is it South’s own number, 2?',
    ],
    ...hkHand(SELF_DRAWN),
    choices: EVERYDAY,
    expected: { patterns: ['allChows', 'ownFlower', 'concealed', 'selfDrawn'], faan: 4 },
    successText: 'Four everyday patterns: 4 faan.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      countQ(
        'hk-l2-q1',
        DOUBLE_EAST,
        EVERYDAY,
        { patterns: ['seatWind', 'prevailingWind', 'ownFlower', 'ownSeason'], faan: 4 },
        [
          'East is both the seat wind and the prevailing wind.',
          'Plum is Flower 1; Spring is Season 1.',
        ],
      ),
      countQ('hk-l2-q2', SEAT_PUNG, EVERYDAY, { patterns: ['seatWind', 'concealed'], faan: 2 }, [
        'Autumn is Season 3. Whose number is that?',
      ]),
      mcq(
        'hk-l2-q3',
        'You win on a discard with a concealed hand. Do you earn the concealed-hand faan?',
        ['The rule is about exposing sets, not about how you won.'],
        ['Yes, 1 faan', true, 'Right: no set was exposed before the winning tile.'],
        ['No, only a self-drawn hand earns it', false, 'It counts on a discard win too.'],
      ),
      mcq(
        'hk-l2-q4',
        'You are West. Which Flower is your own?',
        ['East 1, South 2, West 3, North 4.'],
        ['Flower 3, Chrysanthemum', true, 'Right: West is seat 3.'],
        ['Flower 1, Plum', false, 'Plum is East’s Flower.'],
        ['Every Flower', false, 'Only the Flower with your seat number earns a faan.'],
      ),
      mcq(
        'hk-l2-q5',
        'How many faan does a Pung of Green Dragons earn?',
        ['Every Dragon Pung counts the same.'],
        ['1', true, 'Right: 1 faan for each Dragon Pung.'],
        ['2', false, 'A Dragon Pung earns 1.'],
        ['None, unless it is concealed', false, 'Exposed or concealed, it earns 1.'],
      ),
    ],
  },
  introducesTerms: [
    'concealed-hand',
    'all-chows',
    'no-flowers',
    'own-flower',
    'all-four-flowers',
    'dragon-pung-faan',
    'wind-pung-faan',
  ],
  ruleRefs: [
    HK_RULES.FAAN_SELF_DRAWN,
    HK_RULES.FAAN_CONCEALED,
    HK_RULES.FAAN_ALL_CHOWS,
    HK_RULES.FAAN_NO_BONUS,
    HK_RULES.FAAN_OWN_FLOWER,
    HK_RULES.FAAN_OWN_SEASON,
    HK_RULES.FAAN_ALL_FLOWERS,
    HK_RULES.FAAN_ALL_SEASONS,
    HK_RULES.FAAN_DRAGON,
    HK_RULES.FAAN_SEAT_WIND,
    HK_RULES.FAAN_PREVAILING_WIND,
  ],
};
