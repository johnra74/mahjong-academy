import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { waitsQ } from './shared';

const done = (rest: string) => `c1 c2 c3 b4 b5 b6 d7 d7 d7 ${rest}`;

export const lesson: Lesson = {
  id: 'm6-l4-waits',
  moduleId: 'm6',
  order: 4,
  title: 'Single and multiple waits',
  objectives: [
    'Name the four common kinds of wait',
    'Tell single waits from multiple waits',
    'Find every tile a ready hand is waiting for',
  ],
  explanation: [
    {
      text: 'The tiles that would complete a ready hand are its {term:wait|waits}. A single wait needs one particular kind of tile. A multiple wait can be completed by two or more kinds, so you are more likely to get one.',
    },
    {
      text: 'There are four common shapes. Two-sided: 3-4 waits for 2 or 5 (multiple). Edge: 1-2 waits only for 3, and 8-9 only for 7 (single). Middle: 6-8 waits only for 7 (single). Pair: a lone tile waits for its twin (single).',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Two-sided', tiles: h('d3 d4') },
          { label: 'Edge', tiles: h('b1 b2') },
          { label: 'Middle', tiles: h('c6 c8') },
          { label: 'Pair', tiles: h('Wd') },
        ],
      },
    },
    {
      text: 'Hands can have several waits at once. With two pairs left over, either one can become a {term:pung}, so the hand waits for both. Long runs like 2-3-4-5-6-7-8 can wait for three tiles!',
      visual: {
        kind: 'tray',
        groups: [
          { tiles: h(done('S S Wd Wd')), claims: { waits: h('S Wd'), waitType: 'multiple' } },
        ],
        caption: 'Waiting for South or White Dragon.',
      },
    },
    {
      text: 'One more thing: if all four copies of a tile are already visible, in your hand or on the table, it can never arrive. It is not really a wait.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [
            { tiles: h(done('d3 d4 E E')), claims: { waits: h('d2 d5'), waitType: 'multiple' } },
          ],
        },
        caption: 'Two-sided: 3-4 of Dots waits for the 2 or the 5. A multiple wait.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: h(done('b1 b2 E E')), claims: { waits: h('b3'), waitType: 'single' } }],
        },
        caption: 'Edge: 1-2 of Bamboo waits only for the 3. A single wait.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: h(done('c6 c8 E E')), claims: { waits: h('c7'), waitType: 'single' } }],
        },
        caption: 'Middle: 6-8 of Characters waits only for the 7.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { tiles: h(done('c4 c5 c6 Wd')), claims: { waits: h('Wd'), waitType: 'single' } },
          ],
        },
        caption: 'Pair: the lone White Dragon waits for its twin.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              tiles: h('c1 c2 c3 b4 b5 b6 d2 d3 d4 d5 d6 d7 d8'),
              claims: { waits: h('d2 d5 d8'), waitType: 'multiple' },
            },
          ],
        },
        caption: 'A long run of Dots waits for the 2, 5 or 8. Three chances!',
      },
    ],
  },
  exercise: {
    kind: 'findWaits',
    prompt: 'This hand has more than one wait. Find them all.',
    hints: ['Look at the 3 and 4 of Dots.', 'What could come on either side of 3-4?'],
    hand: h(done('d3 d4 E E')),
    expected: h('d2 d5'),
    successText: 'Both waits found: a multiple wait.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      waitsQ('m6-l4-q1', done('S S Wd Wd'), 'S Wd', ['Either pair could become a Pung.']),
      waitsQ('m6-l4-q2', done('c5 c6 N N'), 'c4 c7', ['A two-sided wait.']),
      waitsQ('m6-l4-q3', 'c1 c2 c3 b4 b5 b6 d2 d3 d4 d5 d6 d7 d8', 'd2 d5 d8', [
        'Try adding each Dot from 1 to 9.',
      ]),
      mcq(
        'm6-l4-q4',
        'Which wait gives you the most chances?',
        ['More kinds of tile, more chances.'],
        ['3-4 waiting for 2 or 5', true, 'Right: two kinds of tile complete it.'],
        ['1-2 waiting for 3', false, 'An edge wait needs one kind only.'],
        ['6-8 waiting for 7', false, 'A middle wait needs one kind only.'],
      ),
      mcq(
        'm6-l4-q5',
        'You wait for the 7 of Dots, and you can see all four 7s of Dots on the table and in your hand. What does that mean?',
        ['How many copies of each tile are there?'],
        [
          'Your hand cannot be completed with that tile',
          true,
          'Right: all four are used, so none can come.',
        ],
        [
          'Draw it from the wall',
          false,
          'All four copies are visible, so none is left in the wall.',
        ],
      ),
    ],
  },
  introducesTerms: ['wait'],
  ruleRefs: [RULE_IDS.HAND_WAITS],
};
