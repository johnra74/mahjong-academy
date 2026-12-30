import { mcq } from '../helpers';
import { completeQ } from '../m6-winning-hand/shared';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-how-scoring-works';
import { lesson as l2 } from './l2-points-for-sets';
import { lesson as l3 } from './l3-pairs-and-bonus-tiles';
import { lesson as l4 } from './l4-doubles';
import { ORPHANS, lesson as l5 } from './l5-limit-hands';
import { lesson as l6 } from './l6-dealer-and-settlement';
import { hand, scoreQ } from './shared';

export const m8: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5, l6],
  testOut: {
    passThreshold: 0.8,
    questions: [
      scoreQ(
        'm8-t-q1',
        hand({
          hand: 'c1 c1 c1 d2 d3 d4 b6 b7 b8 b9 b9',
          exposed: ['b2 b2 b2'],
          win: 'd4',
          seat: 'south',
        }),
        { basePoints: 30 },
        ['A concealed Pung of 1s and an exposed Pung of 2s.'],
      ),
      scoreQ(
        'm8-t-q2',
        hand({
          hand: 'd2 d3 d4 c6 c7 c8 b3 b4 b5 Gd Gd',
          exposed: ['E E E'],
          win: 'b5',
          seat: 'east',
        }),
        { totalDoubles: 2, finalScore: 104 },
        ['East Wind is East’s seat wind and the prevailing wind.'],
      ),
      scoreQ(
        'm8-t-q3',
        hand({
          hand: 'c4 c5 c6 b1 b2 b3 d7 d8 d9 d5 d5',
          exposed: ['c7 c8 c9'],
          win: 'd9',
          seat: 'north',
          bonus: ['flower-bamboo', 'season-autumn'],
        }),
        { finalScore: 56 },
        ['Bamboo is Flower 4. Whose is it?'],
      ),
      completeQ('m8-t-q4', ORPHANS, ['Is this a limit hand?']),
      mcq(
        'm8-t-q5',
        'What is the most any hand can score?',
        ['The limit.'],
        ['1,000', true, 'Right.'],
        ['2,000', false, '2,000 is what each player starts with. The limit is 1,000.'],
      ),
      mcq(
        'm8-t-q6',
        'How many points is a concealed Kong of Red Dragons worth?',
        ['A Kong is four times a Pung; concealed doubles.'],
        ['32', true, 'Right: 4 × 4 × 2.'],
        ['16', false, 'That is an exposed Kong of honours.'],
        ['8', false, 'That is a concealed Pung of honours.'],
      ),
      mcq(
        'm8-t-q7',
        'How many doubles is a hand of one suit plus honours?',
        ['One suit only is worth more.'],
        ['1', true, 'Right.'],
        ['3', false, '3 is for one suit with no honours.'],
      ),
      mcq(
        'm8-t-q8',
        'West wins with 64. How much does East pay West?',
        ['East is the dealer.'],
        ['128', true, 'Right: doubled.'],
        ['64', false, 'The dealer pays double.'],
      ),
      mcq(
        'm8-t-q9',
        'Which of these scores points for a loser?',
        ['Losers do not go out.'],
        ['A Pung of 9 Dots', true, 'Right: losers score their sets.'],
        ['Going out', false, 'Only the winner scores 20 for going out.'],
      ),
      mcq(
        'm8-t-q10',
        'How many points is a Flower worth?',
        ['Every bonus tile is worth the same.'],
        ['4', true, 'Right.'],
        ['2', false, 'Each Flower and Season scores 4.'],
      ),
    ],
  },
};
