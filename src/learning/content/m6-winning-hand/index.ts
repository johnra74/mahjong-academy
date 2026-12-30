import { mcq } from '../helpers';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-four-sets-and-a-pair';
import { lesson as l2 } from './l2-reading-a-complete-hand';
import { lesson as l3 } from './l3-almost-there';
import { lesson as l4 } from './l4-waits';
import { lesson as l5 } from './l5-concealed-and-exposed';
import { lesson as l6 } from './l6-self-draw-or-discard';
import { completeQ, waitsQ } from './shared';

export const m6: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5, l6],
  testOut: {
    passThreshold: 0.8,
    questions: [
      completeQ('m6-t-q1', 'c4 c5 c6 c7 c8 c9 b2 b2 b2 d5 d5 d5 Gd Gd', [
        'Two Chows of Characters?',
      ]),
      completeQ('m6-t-q2', 'c1 c2 c4 b4 b5 b6 d7 d7 d7 E E E Rd Rd', ['Are 1, 2 and 4 a Chow?']),
      completeQ('m6-t-q3', 'd2 d2 d2 d3 d3 d3 d4 d4 d4 b6 b7 b8 S S', [
        'More than one split may work.',
      ]),
      waitsQ('m6-t-q4', 'c1 c2 c3 b4 b5 b6 d7 d7 d7 d1 d2 W W', 'd3', ['An edge wait.']),
      waitsQ('m6-t-q5', 'c1 c2 c3 b4 b5 b6 d7 d7 d7 b5 b6 N N', 'b4 b7', ['A two-sided wait.']),
      waitsQ('m6-t-q6', 'c1 c2 c3 b4 b5 b6 d7 d7 d7 E E Rd Rd', 'E Rd', ['Two pairs left over.']),
      mcq(
        'm6-t-q7',
        'How many tiles are in a winning hand with no Kongs?',
        ['4 × 3 + 2'],
        ['14', true, 'Right.'],
        ['13', false, '13 is a ready hand. A winning hand has 14.'],
      ),
      mcq(
        'm6-t-q8',
        'A set made with a claimed discard is...',
        ['Is it shown?'],
        ['Exposed', true, 'Right.'],
        ['Concealed', false, 'Claimed tiles make the set exposed.'],
      ),
      mcq(
        'm6-t-q9',
        'What is a multiple wait?',
        ['Count the kinds of tile.'],
        ['A hand that more than one kind of tile would complete', true, 'Right.'],
        [
          'A hand waiting for several tiles at once',
          false,
          'A ready hand needs just one tile; a multiple wait has several kinds that would do.',
        ],
      ),
      mcq(
        'm6-t-q10',
        'Another player discards your winning tile. Can you take it?',
        ['Even out of turn?'],
        ['Yes, and win straight away', true, 'Right.'],
        [
          'Only if they sit on my left',
          false,
          'That limit is for Chows. Any player’s discard can be claimed to win.',
        ],
      ),
    ],
  },
};
