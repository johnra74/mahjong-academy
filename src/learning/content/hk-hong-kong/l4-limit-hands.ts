import { HK_RULES } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { hkHand, payQ, validWinQ, winHand } from './shared';

/** Thirteen Orphans, self-drawn: the limit, 10 faan. */
const ORPHANS = {
  hand: 'c1 c9 b1 b9 d1 d9 E S W N Rd Gd Wd Rd',
  win: 'Rd',
  by: 'selfDraw',
  seat: 'south',
} as const;

/** Pungs of all four Winds: Great four Winds, the limit. */
const FOUR_WINDS = {
  hand: 'E E E S S S W W W N N N c5 c5',
  win: 'c5',
  seat: 'west',
} as const;

/** Great three Dragons, mixed one suit and more: 14 faan, capped at 10. */
export const OVER_THE_TOP = {
  hand: 'Rd Rd Rd Gd Gd Gd Wd Wd Wd b2 b2 b3 b4 b5',
  win: 'b5',
  by: 'selfDraw',
  seat: 'south',
  bonus: ['flower-orchid'],
} as const;

/** Concealed all Chows, self-drawn with the last tile of the wall: 5 faan. */
const LAST_TILE = {
  hand: 'c2 c3 c4 c5 c6 c7 b2 b3 b4 d3 d4 d5 d8 d8',
  win: 'd8',
  by: 'selfDraw',
  seat: 'south',
  flags: { lastTile: true },
} as const;

/** Exposed all Chows with a stranger's Flower: 1 faan, below the minimum. */
const ONE_FAAN = {
  hand: 'c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9',
  exposed: ['c4 c5 c6'],
  win: 'd8',
  seat: 'south',
  bonus: ['flower-chrysanthemum'],
} as const;

export const lesson: Lesson = {
  id: 'hk-l4-limit-hands',
  moduleId: 'hk',
  order: 4,
  ruleSet: 'hong-kong',
  title: 'Limit hands',
  objectives: [
    'Recognise the hands worth the limit outright',
    'Apply the cap of 10 faan',
    'Count the faan for how a hand was won',
  ],
  explanation: [
    {
      text: 'Same: the rare hands you met before, such as Thirteen Orphans and Nine Gates, are still the hardest to make. Different: under the Hong Kong rules each is worth the {term:hk-limit}, 10 faan, and a few new ones join them.',
    },
    {
      text: 'A {term:hk-limit-hand} is worth 10 faan outright and earns nothing else. They are Thirteen Orphans, Great four Winds (Pungs of all four Winds), All honors, All terminals (only 1s and 9s), Nine Gates, Four concealed Pungs, All Kongs, and the Heavenly and Earthly Hands.',
      visual: {
        kind: 'tray',
        groups: [{ tiles: winHand(FOUR_WINDS).hand, claims: { complete: true } }],
        caption: 'Great four Winds: the limit, 10 faan.',
      },
    },
    {
      text: 'Any other hand adds up its patterns. If they come to more than 10, the hand is capped: it counts as 10.',
    },
    {
      text: 'Some faan come from how the hand was won: {term:last-tile-win} earns 1, {term:replacement-win} earns 2 (instead of the self-drawn faan), and robbing a Kong earns 1.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: hkHand(ORPHANS) },
        caption: 'Thirteen Orphans is worth the limit, 10 faan, with nothing added.',
      },
      {
        state: { kind: 'score', scored: hkHand(OVER_THE_TOP) },
        caption: 'Great three Dragons and more add up to 14 faan, so the hand is capped at 10.',
      },
      {
        state: { kind: 'score', scored: hkHand(LAST_TILE) },
        caption:
          'An ordinary hand won with the last tile of the wall: the last tile adds 1, making 5 faan.',
      },
    ],
  },
  exercise: {
    kind: 'isHandComplete',
    checkMinimum: true,
    prompt: 'Is each hand a valid win under the Hong Kong rules?',
    hints: [
      'A limit hand is always worth enough.',
      'For any other hand, count its faan: is it at least 3?',
    ],
    ...winHand(ORPHANS),
    extra: [winHand(ONE_FAAN), winHand(FOUR_WINDS)],
    expected: [true, false, true],
    successText: 'Limit hands always win; other hands need 3 faan.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      validWinQ('hk-l4-q1', FOUR_WINDS, true, ['Look at the four Pungs.']),
      payQ('hk-l4-q2', OVER_THE_TOP, { faan: 10 }, [
        'Add up the patterns.',
        'Is the total over the limit?',
      ]),
      mcq(
        'hk-l4-q3',
        'A Thirteen Orphans hand also has your own Flower. How many faan?',
        ['A limit hand earns nothing else.'],
        ['10', true, 'Right: a limit hand is worth 10 and nothing more.'],
        ['11', false, 'A limit hand earns no other faan, so the Flower adds nothing.'],
      ),
      payQ('hk-l4-q4', LAST_TILE, { faan: 5 }, [
        'Count the everyday patterns first.',
        'It was the last tile of the wall.',
      ]),
      mcq(
        'hk-l4-q5',
        'You declare a Kong, draw the replacement tile and it completes your hand. What do you earn for that?',
        ['It replaces the self-drawn faan.'],
        ['2 faan, instead of the 1 for self-drawn', true, 'Right.'],
        ['1 faan for self-drawn, plus 2', false, 'The 2 already include the self-drawn faan.'],
        ['Nothing extra', false, 'Winning on a replacement tile is worth 2 faan.'],
      ),
    ],
  },
  introducesTerms: ['hk-limit-hand', 'last-tile-win', 'replacement-win'],
  ruleRefs: [
    HK_RULES.LIMIT,
    HK_RULES.LIMIT_THIRTEEN_ORPHANS,
    HK_RULES.LIMIT_GREAT_WINDS,
    HK_RULES.LIMIT_ALL_HONOURS,
    HK_RULES.LIMIT_ALL_TERMINALS,
    HK_RULES.LIMIT_NINE_GATES,
    HK_RULES.LIMIT_FOUR_CONCEALED_PUNGS,
    HK_RULES.LIMIT_ALL_KONGS,
    HK_RULES.LIMIT_HEAVENLY,
    HK_RULES.LIMIT_EARTHLY,
    HK_RULES.FAAN_LAST_TILE,
    HK_RULES.FAAN_KONG_REPLACEMENT,
    HK_RULES.FAAN_ROBBING_KONG,
  ],
};
