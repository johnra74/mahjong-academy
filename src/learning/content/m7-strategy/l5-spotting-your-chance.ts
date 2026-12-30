import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import { waitsQ } from '../m6-winning-hand/shared';
import type { Lesson } from '../types';
import { discard, discardQ } from './shared';

const HAND = 'c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3 d9';

export const lesson: Lesson = {
  id: 'm7-l5-spotting-your-chance',
  moduleId: 'm7',
  order: 5,
  title: 'Spotting your chance',
  objectives: [
    'Notice when one discard will make your hand ready',
    'Choose the discard that leaves the most waits',
    'Count how many tiles could still complete your hand',
  ],
  explanation: [
    {
      text: 'When your hand is one tile from {term:ready-hand|ready}, look at every possible discard. Often more than one would leave you ready, but not all of them are equally good.',
    },
    {
      text: 'Compare the {term:wait|waits} each discard leaves. Two-in-a-row like 2-3 waits for a 1 or a 4: two kinds, up to eight tiles. An edge (8-9) or a gap (7-9) waits for one kind only.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Waits for 1 or 4', tiles: h('d2 d3') },
          { label: 'Waits only for 8', tiles: h('d7 d9') },
        ],
      },
    },
    {
      text: 'Then count what is left. A wait for a tile whose copies are already on the table is worth less: if three 4s of Dots are discarded, only one 4 is left to win with. More live tiles mean more chances to win.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h(HAND) }] },
        caption: 'Three sets and a pair. The last three tiles are 2, 3 and 9 of Dots.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Discard the 9',
              tiles: h('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3'),
              claims: { waits: h('d1 d4'), waitType: 'multiple' },
            },
          ],
        },
        caption: 'Discard the 9 and 2-3 waits for the 1 or the 4 of Dots: eight tiles could win.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Discard the 2',
              tiles: h('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d3 d9'),
            },
          ],
        },
        caption:
          'Discard the 2 instead and 3 with 9 is no partial set at all: you would not be ready.',
      },
      {
        state: { kind: 'tray', groups: [{ tiles: h('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3') }] },
        caption: 'So the 9 goes, and you wait for two kinds of tile.',
      },
    ],
  },
  exercise: {
    ...discard(
      'One discard makes this hand ready with the most waits. Which tile is it?',
      HAND,
      'd9',
      ['Which two of the three Dots work together?', 'What would 2-3 of Dots wait for?'],
    ),
    successText: 'Ready, and waiting for two kinds of tile.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      waitsQ('m7-l5-q1', 'c1 c2 c3 b4 b5 b6 d7 d7 d7 E E d2 d3', 'd1 d4', [
        'What can go on either side of 2-3?',
      ]),
      discardQ('m7-l5-q2', 'c1 c2 c3 b4 b5 b6 d7 d8 d9 S S c5 c6 c8', 'c8', [
        'Each discard of a Character leaves a different wait.',
        'Two in a row waits for two kinds of tile; a gap waits for one.',
      ]),
      // Two answers: either the 6 or the 9 can go, leaving 3-4 (waiting for 2 or 5) and a Chow.
      discardQ('m7-l5-q3', 'c1 c2 c3 b4 b5 b6 d7 d8 d9 E E d3 d4 d6', 'd6 d9', [
        'Which Dot can go and still leave two in a row?',
      ]),
      mcq(
        'm7-l5-q4',
        'Two discards would both make your hand ready. One leaves a wait for the 4 of Bamboo only; the other for the 4 or the 7 of Bamboo. Which is better?',
        ['More kinds of tile, more chances.'],
        [
          'The one waiting for the 4 or the 7',
          true,
          'Right: up to eight tiles could complete it instead of four.',
        ],
        ['The one waiting for the 4 only', false, 'A single wait gives you fewer chances to win.'],
        ['They are equally good', false, 'Two kinds of tile give twice the chances of one.'],
      ),
      mcq(
        'm7-l5-q5',
        'You wait for the 1 or the 4 of Dots. Three 4s of Dots are already discarded. How many tiles could still complete your hand?',
        ['Count the live copies of each wait.'],
        ['Five', true, 'Right: four 1s of Dots and the last 4 of Dots.'],
        ['Eight', false, 'Three of the 4s are gone: 4 + 1 = 5.'],
        ['One', false, 'Do not forget the four 1s of Dots: 4 + 1 = 5.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.HAND_WAITS],
};
