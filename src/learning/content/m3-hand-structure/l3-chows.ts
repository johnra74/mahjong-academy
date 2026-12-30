import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { buildQ } from './shared';

export const lesson: Lesson = {
  id: 'm3-l3-chows',
  moduleId: 'm3',
  order: 3,
  title: 'Chows',
  objectives: [
    'Know what a Chow is',
    'Know the three Chow rules: one suit, numbers in a row, no wrapping round',
    'Spot groups that look like Chows but are not',
  ],
  explanation: [
    {
      text: 'A {term:chow} is three suit tiles with numbers in a row, all from the same suit, like 4-5-6 of Bamboo. It is the other kind of three-tile {term:set}.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Chow', tiles: h('b4 b5 b6'), claims: { meldType: 'chow' } },
          { label: 'Chow', tiles: h('c1 c2 c3'), claims: { meldType: 'chow' } },
        ],
      },
    },
    {
      text: 'Rule 1: all three tiles must come from one suit. 3 of Dots, 4 of Bamboo and 5 of Dots is not a Chow.',
      visual: {
        kind: 'tray',
        groups: [{ label: 'Not a Chow', tiles: h('d3 b4 d5'), claims: { meldType: 'invalid' } }],
      },
    },
    {
      text: 'Rule 2: the numbers do not wrap around. 9 is the end of a suit, so 8-9-1 and 9-1-2 are not Chows. Rule 3: Winds and Dragons have no numbers, so they can never make a Chow.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Not a Chow', tiles: h('d8 d9 d1'), claims: { meldType: 'invalid' } },
          { label: 'Not a Chow', tiles: h('E S W'), claims: { meldType: 'invalid' } },
        ],
      },
    },
    {
      text: 'The order you hold the tiles in does not matter: 6-4-5 of Bamboo is still a Chow.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Chow', tiles: h('d1 d2 d3'), claims: { meldType: 'chow' } }],
        },
        caption: '1-2-3 of Dots: a Chow.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Chow', tiles: h('d7 d8 d9'), claims: { meldType: 'chow' } }],
        },
        caption: '7-8-9 of Dots: a Chow at the top end of the suit.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Not a Chow', tiles: h('d8 d9 d1'), claims: { meldType: 'invalid' } }],
        },
        caption: '8-9-1 is not a Chow: the numbers stop at 9.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Not a Chow', tiles: h('c4 b5 c6'), claims: { meldType: 'invalid' } }],
        },
        caption: 'Mixed suits are not a Chow.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Not a Chow', tiles: h('Rd Gd Wd'), claims: { meldType: 'invalid' } }],
        },
        caption: 'Three different Dragons are not a Chow either.',
      },
    ],
  },
  exercise: {
    kind: 'buildMeld',
    prompt: 'Build two Chows, one at a time. Watch out for traps!',
    hints: ['A Chow is three numbers in a row from one suit.', 'The 9 is never followed by the 1.'],
    tray: h('c7 c8 c9 c1 b3 d4 b5 b4 E S'),
    target: 'chow',
    rounds: 2,
    successText: 'Two Chows, and you avoided the traps.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      buildQ('m3-l3-q1', 'chow', 'd5 d6 b7 d7', ['All three must be the same suit.']),
      buildQ('m3-l3-q2', 'chow', 'c9 c1 c2 c3', ['Numbers do not wrap around past 9.']),
      mcq(
        'm3-l3-q3',
        'Is 8-9-1 of Bamboo a Chow?',
        ['What comes after 9?'],
        ['Yes', false, 'No: a suit stops at 9, so the numbers cannot wrap round to 1.'],
        ['No', true, 'Right. Chows do not wrap around.'],
      ),
      mcq(
        'm3-l3-q4',
        'Which of these is a Chow?',
        ['Three numbers in a row, one suit.'],
        ['These', false, 'Winds have no numbers, so they cannot form a Chow.', h('E S W')],
        ['These', true, 'Yes: 2-3-4 of Characters.', h('c2 c3 c4')],
        ['These', false, 'The suits are mixed, so this is not a Chow.', h('c2 d3 c4')],
      ),
      mcq(
        'm3-l3-q5',
        'Is 6-4-5 of Dots a Chow?',
        ['Does the order you hold them in matter?'],
        ['Yes', true, 'Right. Put in order it is 4-5-6 of Dots.'],
        ['No', false, 'It is: the order does not matter. Sorted, it is 4-5-6 of Dots.'],
      ),
    ],
  },
  introducesTerms: ['chow'],
  ruleRefs: [RULE_IDS.MELD_CHOW, RULE_IDS.MELD_CHOW_NO_WRAP, RULE_IDS.MELD_CHOW_SUITS_ONLY],
};
