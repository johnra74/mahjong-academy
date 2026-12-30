import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { completeQ } from './shared';

const hand = h('c1 c2 c3 b4 b5 b6 d7 d7 d7 E E E Rd Rd');

export const lesson: Lesson = {
  id: 'm6-l1-four-sets-and-a-pair',
  moduleId: 'm6',
  order: 1,
  title: 'Four sets and a pair',
  objectives: [
    'Recognise the shape of a winning hand',
    'Know how many tiles a winning hand has, with and without Kongs',
  ],
  explanation: [
    {
      text: 'Now you know every kind of {term:set}, you can read a whole hand. A winning hand is four sets plus one {term:pair}. Each set can be a {term:chow}, a {term:pung} or a {term:kong}.',
      visual: {
        kind: 'tray',
        groups: [{ tiles: hand, claims: { complete: true } }],
        caption: 'A winning hand of 14 tiles.',
      },
    },
    {
      text: 'Four sets of three plus a pair of two is 4 × 3 + 2 = 14 tiles. Each Kong adds one more tile, so a hand with one Kong has 15 tiles and a hand with two Kongs has 16.',
    },
    {
      text: 'To check a hand, try to split all its tiles into four sets and a pair, with no tile left over. If you can, the hand is complete. If any tile is left over, it is not.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Chow', tiles: h('c1 c2 c3'), claims: { meldType: 'chow' } },
          { label: 'Chow', tiles: h('b4 b5 b6'), claims: { meldType: 'chow' } },
          { label: 'Pung', tiles: h('d7 d7 d7'), claims: { meldType: 'pung' } },
          { label: 'Pung', tiles: h('E E E'), claims: { meldType: 'pung' } },
          { label: 'Pair', tiles: h('Rd Rd'), claims: { meldType: 'pair' } },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: hand }] },
        caption: 'Here is a hand of 14 tiles. Let’s split it up.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Set 1', tiles: h('c1 c2 c3'), highlight: true },
            { tiles: h('b4 b5 b6 d7 d7 d7 E E E Rd Rd') },
          ],
        },
        caption: '1-2-3 of Characters: a Chow.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Set 1', tiles: h('c1 c2 c3') },
            { label: 'Set 2', tiles: h('b4 b5 b6'), highlight: true },
            { tiles: h('d7 d7 d7 E E E Rd Rd') },
          ],
        },
        caption: '4-5-6 of Bamboo: another Chow.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Set 1', tiles: h('c1 c2 c3') },
            { label: 'Set 2', tiles: h('b4 b5 b6') },
            { label: 'Set 3', tiles: h('d7 d7 d7'), highlight: true },
            { label: 'Set 4', tiles: h('E E E'), highlight: true },
            { tiles: h('Rd Rd') },
          ],
        },
        caption: 'Three 7 of Dots and three East Winds: two Pungs.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Set 1', tiles: h('c1 c2 c3') },
            { label: 'Set 2', tiles: h('b4 b5 b6') },
            { label: 'Set 3', tiles: h('d7 d7 d7') },
            { label: 'Set 4', tiles: h('E E E') },
            { label: 'Pair', tiles: h('Rd Rd'), highlight: true },
          ],
        },
        caption: 'And two Red Dragons make the pair. Nothing left over: the hand is complete!',
      },
    ],
  },
  exercise: {
    kind: 'isHandComplete',
    prompt: 'Is this hand complete?',
    hints: [
      'Try to split it into four sets and a pair.',
      'Start with the Characters: 2-3-4 twice?',
    ],
    hand: h('c2 c3 c4 c2 c3 c4 b7 b8 b9 d5 d5 d5 N N'),
    successText: 'You read the whole hand.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      completeQ('m6-l1-q1', 'b1 b2 b3 b7 b8 b9 d4 d4 d4 S S S Gd Gd', [
        'Two Chows, two Pungs and a pair?',
      ]),
      completeQ('m6-l1-q2', 'c1 c3 c5 b2 b4 b6 d1 d1 d1 E E E Rd Rd', [
        'Are 1, 3 and 5 of Characters a set?',
      ]),
      mcq(
        'm6-l1-q3',
        'How many tiles does a winning hand have, with no Kongs?',
        ['4 × 3 + 2'],
        ['13', false, 'That is the number you hold between turns. A winning hand has 14.'],
        ['14', true, 'Right: four sets of three plus a pair.'],
        ['15', false, 'Only with a Kong. Without Kongs it is 14.'],
      ),
      mcq(
        'm6-l1-q4',
        'A hand has two Kongs. How many tiles does it have when it wins?',
        ['Each Kong adds one tile to 14.'],
        ['14', false, 'Each Kong adds one: 16.'],
        ['16', true, 'Yes: 14 + 2.'],
        ['18', false, 'Each Kong adds just one tile: 16.'],
      ),
      completeQ(
        'm6-l1-q5',
        'b4 b5 b6 d7 d7 d7 W W W Wd Wd',
        ['The exposed set counts as one of the four sets.'],
        ['c1 c2 c3'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.HAND_FOUR_SETS_PAIR],
};
