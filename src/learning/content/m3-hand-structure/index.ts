import { h, mcq } from '../helpers';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-pairs';
import { lesson as l2 } from './l2-pungs';
import { lesson as l3 } from './l3-chows';
import { lesson as l4 } from './l4-kongs';
import { lesson as l5 } from './l5-valid-or-not';
import { buildQ } from './shared';

export const m3: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5],
  testOut: {
    passThreshold: 0.8,
    questions: [
      buildQ('m3-t-q1', 'pair', 'd8 b8 d8', ['Two identical tiles.']),
      buildQ('m3-t-q2', 'pung', 'Gd Gd Rd Gd', ['Three identical tiles.']),
      buildQ('m3-t-q3', 'chow', 'c3 c4 b5 c5', ['One suit, three in a row.']),
      buildQ('m3-t-q4', 'kong', 'b2 b2 b2 b3 b2', ['Four identical tiles.']),
      buildQ('m3-t-q5', 'chow', 'd9 d1 d2 d3', ['Numbers do not wrap round.']),
      mcq(
        'm3-t-q6',
        'Is 8-9-1 of Characters a Chow?',
        ['Where does a suit end?'],
        ['Yes', false, 'No: the numbers stop at 9.'],
        ['No', true, 'Right: Chows do not wrap around.'],
      ),
      mcq(
        'm3-t-q7',
        'Can Winds make a Chow?',
        ['Do they have numbers?'],
        ['Yes', false, 'Winds have no numbers, so they cannot form a run.'],
        ['No', true, 'Right: Winds and Dragons only form sets of identical tiles.'],
      ),
      mcq(
        'm3-t-q8',
        'How many sets does a Kong count as?',
        ['It has four tiles, but ...'],
        ['One', true, 'Yes: one set.'],
        ['Two', false, 'A Kong counts as a single set.'],
      ),
      mcq(
        'm3-t-q9',
        'Which of these is a Pung?',
        ['Three identical tiles.'],
        ['These', true, 'Yes.', h('S S S')],
        ['These', false, 'Different Winds: not a set.', h('S W N')],
        ['These', false, 'Only two are identical.', h('d4 d4 d5')],
      ),
      mcq(
        'm3-t-q10',
        'Can a Season be part of a set?',
        ['Where do bonus tiles go?'],
        ['Yes', false, 'Bonus tiles are never part of a set.'],
        ['No', true, 'Right: bonus tiles are set aside and replaced.'],
      ),
    ],
  },
};
