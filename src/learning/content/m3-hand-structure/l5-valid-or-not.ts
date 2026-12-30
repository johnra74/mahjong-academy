import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { buildQ } from './shared';

export const lesson: Lesson = {
  id: 'm3-l5-valid-or-not',
  moduleId: 'm3',
  order: 5,
  title: 'Valid or not?',
  objectives: ['Recognise every kind of set', 'Explain why a group is not a valid set'],
  explanation: [
    {
      text: 'You now know all four building blocks: the {term:pair} (2 identical tiles), the {term:chow} (3 in a row, one suit), the {term:pung} (3 identical) and the {term:kong} (4 identical).',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Pair', tiles: h('Wd Wd'), claims: { meldType: 'pair' } },
          { label: 'Chow', tiles: h('d3 d4 d5'), claims: { meldType: 'chow' } },
          { label: 'Pung', tiles: h('b9 b9 b9'), claims: { meldType: 'pung' } },
          { label: 'Kong', tiles: h('E E E E'), claims: { meldType: 'kong' } },
        ],
      },
    },
    {
      text: 'Most mistakes come from four traps: mixing suits in a Chow, wrapping round from 9 to 1, trying to make a Chow from Winds or Dragons, and putting non-identical tiles in a Pung.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Mixed suits', tiles: h('c4 d5 c6'), claims: { meldType: 'invalid' } },
          { label: 'Wraps round', tiles: h('b9 b1 b2'), claims: { meldType: 'invalid' } },
          { label: 'Honors', tiles: h('S W N'), claims: { meldType: 'invalid' } },
          { label: 'Not identical', tiles: h('d6 d6 d7'), claims: { meldType: 'invalid' } },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Valid: Chow', tiles: h('c6 c7 c8'), claims: { meldType: 'chow' } }],
        },
        caption: '6-7-8 of Characters: a valid Chow.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Not valid', tiles: h('c8 c9 c1'), claims: { meldType: 'invalid' } }],
        },
        caption: '8-9-1: not valid, because Chows do not wrap around.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Valid: Pung', tiles: h('Rd Rd Rd'), claims: { meldType: 'pung' } }],
        },
        caption: 'Three Red Dragons: a valid Pung.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Not valid', tiles: h('Rd Gd Wd'), claims: { meldType: 'invalid' } }],
        },
        caption: 'One of each Dragon: not valid. Dragons cannot make runs.',
      },
    ],
  },
  exercise: {
    kind: 'buildMeld',
    prompt:
      'Build two valid sets of any kind. Try some of the traps too: the coach will explain what is wrong.',
    hints: [
      'Valid sets: three in a row of one suit, or three or four identical tiles.',
      'Try 4-5-6 of Bamboo.',
    ],
    tray: h('b4 b5 b6 d8 d9 d1 E S W c2 c2 c2'),
    target: 'any',
    rounds: 2,
    successText: 'Two valid sets. You can now build every kind of set.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      buildQ('m3-l5-q1', 'any', 'd7 b8 d9 d8', ['Look for one suit.']),
      mcq(
        'm3-l5-q2',
        'Why is this not a set? {tile:bam-2} {tile:char-3} {tile:bam-4}',
        ['Look at the suits.'],
        ['The suits are mixed', true, 'Right: a Chow must be all one suit.'],
        [
          'The numbers are not in a row',
          false,
          '2, 3 and 4 are in a row, but the 3 is a different suit.',
        ],
        [
          'It has too many tiles',
          false,
          'Three tiles is the right size. The problem is the mixed suits.',
        ],
      ),
      mcq(
        'm3-l5-q3',
        'Why is this not a set? {tile:wind-east} {tile:wind-south} {tile:wind-west}',
        ['Do Winds have numbers?'],
        [
          'Winds cannot make a Chow',
          true,
          'Right: honors have no numbers, so they cannot form runs.',
        ],
        [
          'It needs a fourth tile',
          false,
          'Adding North would not help: Winds can only form sets of identical tiles.',
        ],
      ),
      buildQ('m3-l5-q4', 'any', 'N N d1 N', ['Three identical tiles make a set.']),
      mcq(
        'm3-l5-q5',
        'Which group is a valid set?',
        ['Check each trap: suits, wrapping, honors and identical tiles.'],
        ['These', false, 'Chows do not wrap around past 9.', h('d9 d1 d2')],
        ['These', false, 'The tiles are not identical, so this is not a Pung.', h('b5 b5 b6')],
        ['These', true, 'Yes: 7-8-9 of Bamboo is a Chow.', h('b7 b8 b9')],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [
    RULE_IDS.MELD_CHOW,
    RULE_IDS.MELD_CHOW_NO_WRAP,
    RULE_IDS.MELD_CHOW_SUITS_ONLY,
    RULE_IDS.MELD_SAME_KIND,
  ],
};
