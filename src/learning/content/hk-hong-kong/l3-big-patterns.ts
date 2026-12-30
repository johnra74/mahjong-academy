import { HK_RULES } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { countQ, h, hkHand } from './shared';

/** All Pungs and mixed one suit (Bamboo with honors), with an exposed Pung of Green Dragons. */
export const BAMBOO_PUNGS = {
  hand: 'b2 b2 b2 b5 b5 b5 b8 b8 b8 E E',
  exposed: ['Gd Gd Gd'],
  win: 'b8',
  seat: 'south',
} as const;

/** Pure one suit in Dots, with a Pung exposed and East's Flower on West's rack: 7 faan. */
const PURE_DOTS = {
  hand: 'd1 d2 d3 d4 d5 d6 d7 d8 d9 d2 d2',
  exposed: ['d5 d5 d5'],
  win: 'd9',
  seat: 'west',
  bonus: ['flower-plum'],
} as const;

/** Pungs of Red and Green, a pair of White: Small three Dragons, 5 faan. */
const SMALL_DRAGONS = {
  hand: 'Rd Rd Rd Gd Gd Gd Wd Wd c2 c3 c4',
  exposed: ['b7 b8 b9'],
  win: 'Wd',
  seat: 'north',
  bonus: ['flower-plum'],
} as const;

/** Pungs of 1s, 9s and North Wind, a pair of White: All Pungs and mixed terminals and honors. */
const ORPHAN_PUNGS = {
  hand: 'c1 c1 c1 b9 b9 b9 N N N Wd Wd',
  exposed: ['d9 d9 d9'],
  win: 'Wd',
  seat: 'south',
  bonus: ['flower-plum'],
} as const;

const BIG = [
  'allPungs',
  'mixedOneSuit',
  'pureOneSuit',
  'mixedOrphans',
  'smallDragons',
  'greatDragons',
  'dragon',
  'seatWind',
  'noBonus',
  'concealed',
];

export const lesson: Lesson = {
  id: 'hk-l3-big-patterns',
  moduleId: 'hk',
  order: 3,
  ruleSet: 'hong-kong',
  title: 'Big patterns',
  objectives: [
    'Recognise the patterns worth 3 faan or more',
    'Know which patterns include others, so they are not counted twice',
  ],
  explanation: [
    {
      text: 'Same: the sets are the Pairs, Chows, Pungs and Kongs you know. Different: some shapes of the whole hand are worth a lot of faan, and one of them alone reaches the minimum of 3.',
    },
    {
      text: '{term:all-pungs}: every set a Pung or Kong, 3 faan. {term:mixed-one-suit}: one suit plus honors, 3 faan. {term:pure-one-suit}: one suit and nothing else, 7 faan. {term:mixed-terminals}: only 1s, 9s and honors, 1 faan; such a hand is always All Pungs as well.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Concealed', tiles: hkHand(BAMBOO_PUNGS).hand },
          { label: 'Exposed', tiles: h('Gd Gd Gd'), meld: 'exposed' },
        ],
        caption: 'All Pungs, and every tile is Bamboo or an honor.',
      },
    },
    {
      text: 'Dragons and Winds: {term:small-three-dragons} is Pungs of two Dragons and a pair of the third, 5 faan. {term:great-three-dragons} is Pungs of all three, 8 faan. {term:small-four-winds} is Pungs of three Winds and a pair of the fourth, 6 faan.',
    },
    {
      text: 'Some patterns include others. Small and Great three Dragons already count their Dragon Pungs, and Small four Winds already counts Mixed one suit, so you do not add those again. The other big patterns stack: All Pungs plus Mixed one suit is 6 faan.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: hkHand(BAMBOO_PUNGS) },
        caption:
          'All Pungs 3, mixed one suit 3, the Green Dragon Pung 1, no Flowers or Seasons 1: 8 faan.',
      },
      {
        state: { kind: 'score', scored: hkHand(PURE_DOTS) },
        caption: 'Every tile a Dot: pure one suit, 7 faan, even with a Pung exposed.',
      },
      {
        state: { kind: 'score', scored: hkHand(SMALL_DRAGONS) },
        caption:
          'Small three Dragons: 5 faan, which already include the Red and Green Dragon Pungs.',
      },
    ],
  },
  exercise: {
    kind: 'countFaan',
    prompt: 'Pick the patterns this hand shows, then count its faan.',
    hints: ['Look at every set: what kind is each one?', 'Which suits and honors appear?'],
    ...hkHand(BAMBOO_PUNGS),
    choices: BIG,
    expected: { patterns: ['allPungs', 'mixedOneSuit', 'dragon', 'noBonus'], faan: 8 },
    successText: 'Big patterns stack: 8 faan.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      countQ('hk-l3-q1', PURE_DOTS, BIG, { patterns: ['pureOneSuit'], faan: 7 }, [
        'Is there anything but Dots?',
        'Plum is East’s Flower, not West’s.',
      ]),
      countQ('hk-l3-q2', SMALL_DRAGONS, BIG, { patterns: ['smallDragons'], faan: 5 }, [
        'Two Dragon Pungs and a Dragon pair.',
        'Does the big pattern include the Dragon Pungs?',
      ]),
      countQ('hk-l3-q3', ORPHAN_PUNGS, BIG, { patterns: ['allPungs', 'mixedOrphans'], faan: 4 }, [
        'Every tile is a 1, a 9 or an honor.',
        'What kind is every set?',
      ]),
      mcq(
        'hk-l3-q4',
        'A hand is all Characters with no honors. Which pattern is it?',
        ['Mixed means honors too.'],
        ['Pure one suit, 7 faan', true, 'Right: one suit and nothing else.'],
        ['Mixed one suit, 3 faan', false, 'Mixed one suit has honors as well as the suit.'],
      ),
      mcq(
        'hk-l3-q5',
        'Pungs of Red, Green and White Dragons. How many faan for the Dragons?',
        ['Great three Dragons includes the Dragon Pungs.'],
        ['8', true, 'Right: Great three Dragons is 8, with the three Dragon faan inside it.'],
        ['11', false, 'The three Dragon Pungs are already inside the 8; do not add them again.'],
        ['3', false, 'Three Pungs of Dragons make Great three Dragons, 8 faan.'],
      ),
    ],
  },
  introducesTerms: [
    'all-pungs',
    'mixed-one-suit',
    'pure-one-suit',
    'mixed-terminals',
    'small-three-dragons',
    'great-three-dragons',
    'small-four-winds',
  ],
  ruleRefs: [
    HK_RULES.FAAN_ALL_PUNGS,
    HK_RULES.FAAN_MIXED_ONE_SUIT,
    HK_RULES.FAAN_PURE_ONE_SUIT,
    HK_RULES.FAAN_MIXED_ORPHANS,
    HK_RULES.FAAN_SMALL_DRAGONS,
    HK_RULES.FAAN_GREAT_DRAGONS,
    HK_RULES.FAAN_SMALL_WINDS,
  ],
};
