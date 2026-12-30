import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { discard, discardQ } from './shared';

export const lesson: Lesson = {
  id: 'm7-l1-useful-combinations',
  moduleId: 'm7',
  order: 1,
  title: 'Useful combinations',
  objectives: [
    'Spot the three kinds of partial set in a hand',
    'Explain why middle tiles are more flexible than 1s and 9s',
  ],
  explanation: [
    {
      text: 'Most of the time your hand is not ready yet. The tiles that matter most are the ones already working together. Two tiles that need just one more to become a set are a {term:partial-set}.',
    },
    {
      text: 'There are three kinds. A pair (5-5) becomes a Pung with one more 5. Two in a row (4-5) becomes a Chow with a 3 or a 6: two kinds of tile help. A gap (4-6) needs exactly the 5 in the middle.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'A pair', tiles: h('d5 d5') },
          { label: 'Two in a row', tiles: h('d4 d5') },
          { label: 'A gap', tiles: h('d4 d6') },
        ],
      },
    },
    {
      text: 'Middle tiles are the most flexible. A 5 can be part of three different Chows: 3-4-5, 4-5-6 and 5-6-7. A 2 or an 8 fits two. A 1 or a 9 fits only one: 1-2-3 or 7-8-9. Honors fit none, because they never make a Chow.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'A 5 fits three Chows', tiles: h('b5') },
          { label: 'A 9 fits one', tiles: h('b9') },
        ],
      },
    },
    {
      text: 'The same goes for two in a row. 4-5 waits for a 3 or a 6, eight tiles in all. 1-2 can only use a 3, so just four tiles help it. When you must break something up, keep the shapes that more tiles can complete.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: h('c1 c2 c3 b4 b5 b6 E E S S d7 d8 b1 c6') }],
        },
        caption: 'A hand just after drawing. Which tiles are working together?',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Sets', tiles: h('c1 c2 c3 b4 b5 b6'), highlight: true },
            { label: 'Partial sets', tiles: h('E E S S d7 d8'), highlight: true },
            { label: 'On their own', tiles: h('b1 c6') },
          ],
        },
        caption: 'Two sets, three partial sets (two pairs and 7-8 of Dots), and two lone tiles.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Fits only 1-2-3', tiles: h('b1') },
            { label: 'Fits 4-5-6, 5-6-7 and 6-7-8', tiles: h('c6') },
          ],
        },
        caption:
          'Both lone tiles are weak, but the 1 of Bamboo is weaker: it fits one Chow, the 6 of Characters fits three.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: h('c1 c2 c3 b4 b5 b6 E E S S d7 d8 c6') }],
        },
        caption: 'So the 1 of Bamboo is the one to let go.',
      },
    ],
  },
  exercise: {
    ...discard(
      'You have just drawn. Which tile is the least useful? Select it and discard it.',
      'c1 c2 c3 b4 b5 b6 E E S S d7 d8 b1 c6',
      'b1',
      [
        'Find the two tiles that are not part of a set or a partial set.',
        'Which of those two fits more Chows?',
      ],
    ),
    successText: 'Right: the lone 1 can only ever be part of 1-2-3.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm7-l1-q1',
        'Which of these is a partial set?',
        ['A partial set needs just one more tile.'],
        ['3 and 4 of Bamboo', true, 'Right: a 2 or a 5 of Bamboo makes it a Chow.', h('b3 b4')],
        [
          '3 of Bamboo and 4 of Dots',
          false,
          'Different suits can never make a Chow together.',
          h('b3 d4'),
        ],
        [
          'East Wind and South Wind',
          false,
          'Winds never make a Chow, and they are not a pair.',
          h('E S'),
        ],
      ),
      mcq(
        'm7-l1-q2',
        'How many different Chows can a 5 be part of?',
        ['List the runs of three that contain a 5.'],
        ['Three', true, 'Right: 3-4-5, 4-5-6 and 5-6-7.'],
        ['One', false, 'That is true of a 1 or a 9. A 5 fits 3-4-5, 4-5-6 and 5-6-7.'],
        ['Two', false, 'That is true of a 2 or an 8. A 5 fits three.'],
      ),
      mcq(
        'm7-l1-q3',
        'Which partial set can be completed by more tiles?',
        ['Count the kinds of tile that would finish each one.'],
        ['4-5 of Dots', true, 'Right: a 3 or a 6 completes it, eight tiles in all.', h('d4 d5')],
        ['1-2 of Dots', false, 'Only a 3 completes 1-2, so just four tiles help.', h('d1 d2')],
        ['4-6 of Dots', false, 'A gap needs exactly the 5: four tiles.', h('d4 d6')],
      ),
      discardQ('m7-l1-q4', 'c2 c3 c4 b6 b7 b8 d1 d1 N N d4 d5 c9 b2', 'c9', [
        'Two tiles are on their own.',
        'A 9 fits only one Chow; a 2 fits two.',
      ]),
      discardQ('m7-l1-q5', 'c1 c2 c3 b4 b5 b6 d7 d8 d9 E E b2 b2 c6', 'c6', [
        'Every tile but one is part of a set or a pair.',
      ]),
    ],
  },
  introducesTerms: ['partial-set'],
  ruleRefs: [RULE_IDS.MELD_CHOW, RULE_IDS.MELD_PUNG],
};
