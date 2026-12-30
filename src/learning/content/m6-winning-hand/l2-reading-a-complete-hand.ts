import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { completeQ } from './shared';

export const lesson: Lesson = {
  id: 'm6-l2-reading-a-complete-hand',
  moduleId: 'm6',
  order: 2,
  title: 'Reading a complete hand',
  objectives: [
    'Check quickly whether a hand is complete',
    'Know that some hands can be split in more than one way',
  ],
  explanation: [
    {
      text: 'A good way to read a hand is suit by suit. Sort the tiles, then for each suit find its {term:set|sets} and the {term:pair}. Honors are easiest: they can only be pairs, {term:pung|Pungs} or {term:kong|Kongs}.',
    },
    {
      text: 'Count as you go. Each suit must use up its tiles exactly: a suit with 3 or 6 tiles needs only sets; a suit with 2, 5 or 8 tiles holds the pair. If a suit has 1, 4 or 7 tiles, look again: another suit is probably short.',
    },
    {
      text: 'Some hands can be split more than one way. Three 1s, three 2s and three 3s of a suit are three Pungs, or three {term:chow|Chows} of 1-2-3. Either way the hand is complete, and one split is enough.',
      visual: {
        kind: 'tray',
        groups: [
          { tiles: h('d1 d1 d1 d2 d2 d2 d3 d3 d3 b7 b8 b9 c5 c5'), claims: { complete: true } },
        ],
        caption: 'Two ways to split, both complete.',
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: h('d1 d1 d1 d2 d2 d2 d3 d3 d3 b7 b8 b9 c5 c5') }],
        },
        caption: 'Nine Dots, a Bamboo run and a pair of 5s.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Pung', tiles: h('d1 d1 d1') },
            { label: 'Pung', tiles: h('d2 d2 d2') },
            { label: 'Pung', tiles: h('d3 d3 d3') },
            { label: 'Chow', tiles: h('b7 b8 b9') },
            { label: 'Pair', tiles: h('c5 c5') },
          ],
        },
        caption: 'Split one way: three Pungs of Dots.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Chow', tiles: h('d1 d2 d3') },
            { label: 'Chow', tiles: h('d1 d2 d3') },
            { label: 'Chow', tiles: h('d1 d2 d3') },
            { label: 'Chow', tiles: h('b7 b8 b9') },
            { label: 'Pair', tiles: h('c5 c5') },
          ],
        },
        caption: 'Or another: three Chows of 1-2-3. Both are complete.',
      },
    ],
  },
  exercise: {
    kind: 'isHandComplete',
    prompt: 'Judge each hand: complete or not?',
    hints: [
      'Read suit by suit and count the tiles in each suit.',
      'A suit with 1, 4 or 7 tiles cannot be used up by sets and a pair alone.',
    ],
    hand: h('c1 c1 c2 c2 c3 c3 b5 b5 b5 d6 d7 d8 W W'),
    extra: [
      { hand: h('c1 c1 c1 c2 c3 c4 d5 d6 d8 b9 b9 b9 E E') },
      { hand: h('b1 b1 b1 b2 b3 b4 b6 b7 b8 Rd Rd Rd S S') },
      { hand: h('b1 b1 b2 b3 b5 b6 b7 d2 d2 d2 S S S Gd') },
      { hand: h('d2 d3 d4 d4 d5 d6 c7 c7 c7 c9 c9 N N N') },
    ],
    successText: 'Five hands judged. You can read a hand!',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      completeQ('m6-l2-q1', 'd1 d2 d3 d3 d4 d5 b2 b2 b2 c8 c8 c8 Wd Wd', [
        'Two Dots Chows that share nothing.',
      ]),
      completeQ('m6-l2-q2', 'c2 c3 c4 c5 b6 b6 b6 d1 d1 d1 E E E S', [
        'Count the Characters: four tiles is a problem.',
      ]),
      completeQ('m6-l2-q3', 'b3 b3 b3 b4 b4 b4 b5 b5 b5 c6 c7 c8 d9 d9', [
        'Three Pungs, or three Chows?',
      ]),
      mcq(
        'm6-l2-q4',
        'A hand can be split two different ways. Is it complete?',
        ['How many splits does a hand need?'],
        ['Yes, one split is enough', true, 'Right.'],
        ['No, splits must be unique', false, 'Any one valid split makes the hand complete.'],
      ),
      mcq(
        'm6-l2-q5',
        'One suit in a hand has exactly 4 tiles and there are no Kongs. What does that tell you?',
        ['Sets use 3 tiles; the pair uses 2.'],
        ['That suit holds two pairs', false, 'A hand has only one pair, so 2 + 2 does not work.'],
        [
          'That suit cannot be used up by sets and one pair on its own',
          true,
          'Right: 4 = 3 + 1 or 2 + 2, and a hand has only one pair.',
        ],
        [
          'The hand is certainly complete',
          false,
          'No: 4 tiles in one suit can only be split as 3 + 1 or 2 + 2.',
        ],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.HAND_FOUR_SETS_PAIR],
};
