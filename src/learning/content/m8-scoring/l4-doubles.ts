import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { hand, scoreQ } from './shared';

const PUNGS_HAND = hand({
  hand: 'd5 d5 d5 S S S b8 b8',
  exposed: ['Wd Wd Wd', 'c2 c2 c2'],
  win: 'b8',
  seat: 'south',
});

export const lesson: Lesson = {
  id: 'm8-l4-doubles',
  moduleId: 'm8',
  order: 4,
  title: 'Doubles',
  objectives: ['Recognise the common doubles', 'Count a hand’s doubles and multiply'],
  explanation: [
    {
      text: 'Each {term:double} multiplies the base points by 2. Sets of honours earn them: a Pung or Kong of Dragons, of your {term:seat-wind}, or of the {term:prevailing-wind}. A Pung of a wind that is both earns two doubles.',
    },
    {
      text: 'Whole-hand doubles: all Pungs and no Chows (1); a fully {term:concealed} hand, with no set claimed before the winning tile (1); one suit plus honours (1); one suit only, no honours (3).',
    },
    {
      text: 'How you won can earn a double too: on the last tile of the wall, on a loose tile after a Kong, or by robbing a Kong (1 each). Bonus-tile doubles, from the last lesson, count as well.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: PUNGS_HAND, stepped: true },
        caption:
          'Three doubles: a Pung of White Dragons, a Pung of South (South’s seat wind) and all Pungs. 40 × 8 = 320.',
        claims: { score: 320 },
      },
    ],
  },
  exercise: scoreQ(
    'm8-l4-ex',
    hand({
      hand: 'b1 b2 b3 b4 b5 b6 b7 b8 b9 b5 b5',
      exposed: ['Rd Rd Rd'],
      win: 'b9',
      seat: 'west',
    }),
    { totalDoubles: 2, finalScore: 96 },
    ['Every numbered tile is Bamboo.', 'The Pung of Red Dragons earns a double of its own.'],
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm8-l4-q1',
        'What does one double do to the base points?',
        ['Doubles multiply.'],
        ['Multiplies them by 2', true, 'Right.'],
        ['Adds 2', false, 'A double multiplies by 2; it does not add.'],
      ),
      mcq(
        'm8-l4-q2',
        'You sit East, and East is the prevailing wind. How many doubles is a Pung of East Wind?',
        ['It matches two winds.'],
        ['2', true, 'Right: one for your seat wind, one for the prevailing wind.'],
        ['1', false, 'It is both your seat wind and the prevailing wind: two doubles.'],
      ),
      scoreQ(
        'm8-l4-q3',
        hand({
          hand: 'c1 c2 c3 c4 c5 c6 d7 d8 d9 b2 b3 b4 Gd Gd',
          win: 'b4',
          by: 'selfDraw',
          seat: 'south',
        }),
        { totalDoubles: 1 },
        ['Was any set claimed?'],
      ),
      mcq(
        'm8-l4-q4',
        'How many doubles is a hand of one suit only, with no honours?',
        ['It is the hardest of the whole-hand doubles.'],
        ['3', true, 'Right: ×8.'],
        ['1', false, '1 is for one suit plus honours.'],
      ),
      scoreQ(
        'm8-l4-q5',
        hand({
          hand: 'd4 d5 d6 b6 b7 b8 c7 c8 c9 d1 d1',
          exposed: ['c1 c2 c3'],
          win: 'c9',
          seat: 'north',
          flags: { lastTile: true },
        }),
        { finalScore: 40 },
        ['The winning tile was the last tile of the wall.'],
        'North wins on the very last tile of the wall. What is the final score?',
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [
    RULE_IDS.SCORE_DOUBLES,
    RULE_IDS.DOUBLE_DRAGON,
    RULE_IDS.DOUBLE_SEAT_WIND,
    RULE_IDS.DOUBLE_PREVAILING_WIND,
    RULE_IDS.DOUBLE_ALL_PUNGS,
    RULE_IDS.DOUBLE_CONCEALED,
    RULE_IDS.DOUBLE_ONE_SUIT_HONOURS,
    RULE_IDS.DOUBLE_ONE_SUIT,
    RULE_IDS.DOUBLE_LAST_TILE,
    RULE_IDS.DOUBLE_LOOSE_TILE,
    RULE_IDS.DOUBLE_ROBBING_KONG,
  ],
};
