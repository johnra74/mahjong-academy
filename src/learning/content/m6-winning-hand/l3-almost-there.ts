import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { waitsQ } from './shared';

export const lesson: Lesson = {
  id: 'm6-l3-almost-there',
  moduleId: 'm6',
  order: 3,
  title: 'Almost there',
  objectives: ['Evaluate an incomplete hand', 'Find the tile a hand needs to be complete'],
  explanation: [
    {
      text: 'Most of the time your {term:hand} is not complete. To decide what you need, set aside the {term:set|sets} you have already finished, then look closely at the few tiles that are left.',
    },
    {
      text: 'When your 13 tiles need just one more tile to be complete, your hand is a {term:ready-hand}. The tile it needs is the tile you are waiting for.',
      visual: {
        kind: 'tray',
        groups: [
          {
            tiles: h('c1 c2 c3 b4 b5 b6 d7 d7 d7 b1 b2 Gd Gd'),
            claims: { waits: h('b3'), waitType: 'single' },
          },
        ],
        caption: 'This hand is ready: it needs the 3 of Bamboo.',
      },
    },
    {
      text: 'Here, three sets are finished and the Green Dragons are the {term:pair}. Only 1-2 of Bamboo is left, and the one tile that turns it into a {term:chow} is the 3 of Bamboo.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Done', tiles: h('c1 c2 c3') },
          { label: 'Done', tiles: h('b4 b5 b6') },
          { label: 'Done', tiles: h('d7 d7 d7') },
          { label: 'Pair', tiles: h('Gd Gd') },
          { label: 'Needs one tile', tiles: h('b1 b2'), highlight: true },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h('c6 c8 c1 c2 c3 b4 b5 b6 d7 d7 d7 N N') }] },
        caption: 'Thirteen tiles. What do they need?',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Done', tiles: h('c1 c2 c3') },
            { label: 'Done', tiles: h('b4 b5 b6') },
            { label: 'Done', tiles: h('d7 d7 d7') },
            { label: 'Pair', tiles: h('N N') },
            { tiles: h('c6 c8'), highlight: true },
          ],
        },
        caption: 'Set aside the finished sets and the pair. 6 and 8 of Characters are left.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Done', tiles: h('c1 c2 c3') },
            { label: 'Done', tiles: h('b4 b5 b6') },
            { label: 'Done', tiles: h('d7 d7 d7') },
            { label: 'Pair', tiles: h('N N') },
            { label: 'Chow', tiles: h('c6 c7 c8'), highlight: true, claims: { meldType: 'chow' } },
          ],
        },
        caption: 'The 7 of Characters fills the gap and completes the hand.',
      },
    ],
  },
  exercise: {
    kind: 'findWaits',
    prompt: 'Which tile would complete this hand?',
    hints: [
      'Set aside the finished sets and the pair first.',
      'Two Characters are left: 6 and 8. What goes between them?',
    ],
    hand: h('c6 c8 c1 c2 c3 b4 b5 b6 d7 d7 d7 N N'),
    expected: h('c7'),
    successText: 'Found it.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      waitsQ('m6-l3-q1', 'c1 c2 c3 b4 b5 b6 d7 d7 d7 E E E Rd', 'Rd', [
        'Four sets are done. What does the lonely tile need?',
      ]),
      waitsQ('m6-l3-q2', 'c1 c2 c3 b4 b5 b6 d7 d7 d7 b8 b9 Gd Gd', 'b7', [
        '8 and 9 of Bamboo need one tile, and it can’t be 10.',
      ]),
      waitsQ('m6-l3-q3', 'd2 d4 c5 c5 c5 b1 b2 b3 S S S W W', 'd3', [
        'What fits between 2 and 4 of Dots?',
      ]),
      mcq(
        'm6-l3-q4',
        'What is a ready hand?',
        ['Ready for what?'],
        ['A hand one tile away from complete', true, 'Right.'],
        [
          'A hand that has just been dealt',
          false,
          'A ready hand needs just one more tile to be complete.',
        ],
        ['A complete hand', false, 'A ready hand is one tile short of complete.'],
      ),
      mcq(
        'm6-l3-q5',
        'What is the best first step when evaluating a hand?',
        ['Make the problem smaller.'],
        [
          'Set aside the sets you have finished',
          true,
          'Yes: then only a few tiles are left to think about.',
        ],
        [
          'Discard your honor tiles',
          false,
          'Honor tiles can make sets too. First set aside what is finished.',
        ],
        [
          'Count the tiles in the wall',
          false,
          'Start with your own hand: set aside the finished sets.',
        ],
      ),
    ],
  },
  introducesTerms: ['ready-hand'],
  ruleRefs: [RULE_IDS.HAND_WAITS],
};
