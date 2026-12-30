import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { discard, discardQ } from './shared';

export const lesson: Lesson = {
  id: 'm7-l2-what-to-keep',
  moduleId: 'm7',
  order: 2,
  title: 'What to keep, what to let go',
  objectives: [
    'Keep tiles that work together',
    'Let go of lone honors first, then lone 1s and 9s, then other lone tiles',
    'Say why one discard is better than another',
  ],
  explanation: [
    {
      text: 'Every turn you draw one tile and discard one. A good discard is the tile your hand needs least. Start by keeping everything that is part of a set or a {term:partial-set}.',
    },
    {
      text: 'Among the lone tiles, let go of honors first. A lone Wind or Dragon can never join a Chow: it needs two more identical tiles to become a Pung. A pair of Dragons is a different story: keep it, because a Pung of Dragons scores extra.',
      visual: { kind: 'tray', groups: [{ label: 'Let go first', tiles: h('N') }] },
    },
    {
      text: 'Next go the lone 1s and 9s. A 9 of Bamboo can only join a Chow as 7-8-9, while a 5 fits three different Chows. Keep the 2s to 8s longest.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Next', tiles: h('b9') },
          { label: 'Keep longer', tiles: h('d5') },
        ],
      },
    },
    {
      text: 'This is a habit, not a law. The coach always tells you why for the hand in front of you, and sometimes the table changes the answer, as you will see in the next lessons.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 W W b9 d5') }] },
        caption: 'You have just drawn the 5 of Dots. Fourteen tiles: one must go.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Keep', tiles: h('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 W W'), highlight: true },
            { label: 'On their own', tiles: h('b9 d5') },
          ],
        },
        caption:
          'Two sets, two pairs and 5-6 of Characters all work together. Two tiles are alone.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Only 7-8-9', tiles: h('b9') },
            { label: '3-4-5, 4-5-6 or 5-6-7', tiles: h('d5') },
          ],
        },
        caption:
          'An isolated 9 of Bamboo can only join a Chow as 7-8-9, while your 5 of Dots fits three different Chows.',
      },
      {
        state: { kind: 'tray', groups: [{ tiles: h('c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 W W d5') }] },
        caption: 'Discard the 9 of Bamboo and keep the more flexible 5.',
      },
    ],
  },
  exercise: {
    ...discard(
      'Which tile would you discard from this hand?',
      'c1 c2 c3 c5 c6 b2 b3 b4 d1 d1 W W b9 d5',
      'b9',
      ['Two tiles are on their own.', 'Which of them fits more Chows?'],
    ),
    successText: 'That is the habit: keep the flexible middle tile.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      discardQ('m7-l2-q1', 'c2 c3 c4 b5 b6 b7 d2 d2 c8 c8 b1 N d6 d7', 'N', [
        'A lone honor or a lone 1: which goes first?',
      ]),
      discardQ('m7-l2-q2', 'c4 c5 c6 b1 b2 b3 d8 d8 E E c1 b6 d3 d4', 'c1', [
        'Two tiles are alone. One of them is a 1.',
      ]),
      discardQ('m7-l2-q3', 'c3 c4 c5 b7 b8 b9 d2 d2 E E S c9 b4 d6', 'S', [
        'Four tiles are alone. Which kind goes first?',
      ]),
      mcq(
        'm7-l2-q4',
        'Your hand has a lone North Wind, a lone 1 of Dots and a lone 6 of Bamboo. Which do you usually let go first?',
        ['Which one can never join a Chow?'],
        [
          'The North Wind',
          true,
          'Right: it can never join a Chow, and needs two more copies to become a Pung.',
        ],
        ['The 1 of Dots', false, 'A 1 is weak, but it can still join 1-2-3. The honor goes first.'],
        ['The 6 of Bamboo', false, 'The 6 is the most flexible of the three: it fits three Chows.'],
      ),
      mcq(
        'm7-l2-q5',
        'Why keep a pair of Red Dragons even though Dragons never make a Chow?',
        ['Think about scoring.'],
        [
          'A Pung of Dragons scores extra',
          true,
          'Right: and one more Red Dragon turns the pair into that Pung.',
        ],
        [
          'Dragons are always kept',
          false,
          'A lone Dragon is usually one of the first tiles to go. A pair is different.',
        ],
        ['You may not discard Dragons', false, 'Any tile in your concealed hand may be discarded.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.TURN_DISCARD, RULE_IDS.DOUBLE_DRAGON],
};
