import { HK_RULES } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { PLAIN_WIN } from './l1-same-game-new-scoring';
import { BAMBOO_PUNGS } from './l3-big-patterns';
import { hkHand, payQ } from './shared';

/** An exposed Pung of Red Dragons, self-drawn, no bonus tiles: 3 faan. */
const SELF_DRAWN = {
  hand: 'c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9',
  exposed: ['Rd Rd Rd'],
  win: 'd8',
  by: 'selfDraw',
  seat: 'south',
} as const;

/** Pure one suit in Dots, won on a discard: 7 faan. */
const PURE_DOTS = {
  hand: 'd1 d2 d3 d4 d5 d6 d7 d8 d9 d2 d2',
  exposed: ['d5 d5 d5'],
  win: 'd9',
  seat: 'west',
  bonus: ['flower-plum'],
} as const;

export const lesson: Lesson = {
  id: 'hk-l5-who-pays',
  moduleId: 'hk',
  order: 5,
  ruleSet: 'hong-kong',
  title: 'Who pays',
  objectives: [
    'Turn faan into a base payment with the payment table',
    'Work out who pays what after a discard win and after a self-draw',
  ],
  explanation: [
    {
      text: 'Same: when someone wins, the other three pay the winner, and nobody pays after a drawn hand. Different: the amount comes from the faan, and the player who gave up the winning tile pays more. There is no extra for the dealer.',
    },
    {
      text: 'First turn the faan into the base with the {term:half-spicy}: 3 faan is 8, 4 is 16, 5 is 24, 6 is 32, 7 is 48, 8 is 64, 9 is 96 and 10 is 128.',
    },
    {
      text: 'Then pay by {term:half-shooter}. On a discard win, the player who discarded the winning tile pays 2 × base and each of the other two pays 1 × base. After a robbed Kong, the player who added the tile pays double in the same way. After a {term:self-draw} win, each of the other three pays 2 × base.',
    },
    {
      text: 'Everyone starts the game at 0. Each hand’s payments go onto the running totals, which can go below 0.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: hkHand(PLAIN_WIN), losers: {} },
        caption:
          '3 faan is a base of 8. East discarded the winning tile, so East pays 16 and the other two pay 8 each.',
      },
      {
        state: { kind: 'score', scored: hkHand(SELF_DRAWN), losers: {} },
        caption: 'The same 3 faan, self-drawn: every other player pays 2 × 8 = 16.',
      },
    ],
  },
  exercise: {
    kind: 'computeScore',
    prompt: 'Work out the payment for this win.',
    hints: [
      'Count the faan first: is the hand concealed? Every set a Chow?',
      'Then look up the base, and double it for the player who discarded the winning tile.',
    ],
    ...hkHand(PLAIN_WIN),
    ask: ['faan', 'finalScore', 'shooterPays'],
    expected: { faan: 3, finalScore: 8, shooterPays: 16 },
    successText: 'Faan, then the base, then double it for the shooter.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      payQ('hk-l5-q1', BAMBOO_PUNGS, { finalScore: 64 }, [
        'All Pungs, mixed one suit, a Dragon Pung, no Flowers or Seasons: 8 faan.',
        'Look 8 faan up in the table.',
      ]),
      payQ('hk-l5-q2', PURE_DOTS, { shooterPays: 96 }, [
        'Pure one suit is 7 faan: a base of 48.',
        'The player who discarded the winning tile pays double.',
      ]),
      payQ(
        'hk-l5-q3',
        SELF_DRAWN,
        { shooterPays: 16 },
        ['It is self-drawn: how much does each player pay?'],
        'This hand was self-drawn. How much does each other player pay?',
      ),
      mcq(
        'hk-l5-q4',
        'West discards the winning tile for a hand with a base of 24. What do the other two losers pay?',
        ['Only the player who gave up the tile pays double.'],
        ['24 each', true, 'Right: 1 × base each, and West pays 48.'],
        ['48 each', false, 'Only West, who discarded the tile, pays double.'],
        ['Nothing', false, 'Under half-shooter the other two pay the base.'],
      ),
      mcq(
        'hk-l5-q5',
        'East, the dealer, loses a hand. Does East pay double for being the dealer?',
        ['There is no dealer bonus under these rules.'],
        ['No: the dealer pays like anyone else', true, 'Right.'],
        ['Yes, always', false, 'The Hong Kong rules here give the dealer no extra.'],
      ),
    ],
  },
  introducesTerms: ['half-spicy', 'half-shooter'],
  ruleRefs: [
    HK_RULES.FAAN_TABLE,
    HK_RULES.PAY_DISCARD,
    HK_RULES.PAY_SELF_DRAW,
    HK_RULES.PAY_ROBBING_KONG,
    HK_RULES.PAY_DRAWN_HAND,
    HK_RULES.SCORE_START,
  ],
};
