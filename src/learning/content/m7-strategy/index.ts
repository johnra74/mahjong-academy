import { mcq } from '../helpers';
import { waitsQ } from '../m6-winning-hand/shared';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-useful-combinations';
import { lesson as l2 } from './l2-what-to-keep';
import { lesson as l3 } from './l3-dont-expose-too-early';
import { lesson as l4 } from './l4-reading-the-table';
import { lesson as l5 } from './l5-spotting-your-chance';
import { claimQ, discardQ } from './shared';

export const m7: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5],
  testOut: {
    passThreshold: 0.8,
    questions: [
      discardQ('m7-t-q1', 'c2 c3 c4 b2 b3 b4 d6 d7 Rd Rd c9 b8 E E', 'c9', [
        'Two tiles are alone. One is a 9.',
      ]),
      discardQ('m7-t-q2', 'c3 c4 c5 b7 b8 b9 d2 d2 W W N c9 b4 d6', 'N', [
        'Which lone tile can never join a Chow?',
      ]),
      discardQ(
        'm7-t-q3',
        'c1 c2 c3 b5 b6 b7 d3 d4 d8 d8 S Gd c6 c7',
        'Gd',
        ['Count the Green Dragons you can see.'],
        { discards: 'Gd Gd Gd c1 b9' },
      ),
      discardQ('m7-t-q4', 'c1 c2 c3 b4 b5 b6 d1 d1 d1 W W b8 c7 c8', 'b8', [
        'One discard leaves you ready with two kinds of wait.',
      ]),
      claimQ('m7-t-q5', 'c1 c2 c3 b4 b5 b6 d2 d3 Gd Gd S W N', 'Gd', 'north', 'pung', [
        'A Pung of Dragons scores extra.',
      ]),
      claimQ('m7-t-q6', 'c4 c5 c6 b1 b2 b3 d7 d8 d9 b5 b5 c2 c3', 'b5', 'west', 'pass', [
        'Your hand is already ready.',
      ]),
      waitsQ('m7-t-q7', 'c4 c5 c6 b1 b2 b3 d7 d8 d9 b5 b5 c2 c3', 'c1 c4 c7', [
        'What can go on either side of 2-3 of Characters? Then try regrouping 2-3 with 4-5-6.',
      ]),
      mcq(
        'm7-t-q8',
        'Why is a 5 more useful than a 9 when both are on their own?',
        ['Count the Chows each can join.'],
        ['A 5 fits three Chows, a 9 only one', true, 'Right: 3-4-5, 4-5-6, 5-6-7 against 7-8-9.'],
        [
          'A 5 scores more',
          false,
          'Pungs of 1s and 9s actually score more. The 5 is more flexible.',
        ],
        ['There is no difference', false, 'A 5 fits three Chows; a 9 fits one.'],
      ),
      mcq(
        'm7-t-q9',
        'When is claiming a discard usually not worth it?',
        ['What do you gain, and what do you show?'],
        [
          'When it does not bring your hand closer to winning',
          true,
          'Right: you would expose part of your hand for nothing.',
        ],
        ['When it completes your hand', false, 'Always claim a tile that completes your hand.'],
        [
          'When it makes a Pung of Dragons',
          false,
          'A Pung of Dragons scores extra: usually worth claiming.',
        ],
      ),
      mcq(
        'm7-t-q10',
        'All three other copies of the East Wind you hold are on the table. What is it?',
        ['Can it ever become a pair?'],
        ['A dead tile: a good one to discard', true, 'Right: it can never become a set.'],
        [
          'A valuable honor to keep',
          false,
          'With every other copy gone, it can never become a pair or a Pung.',
        ],
      ),
    ],
  },
};
