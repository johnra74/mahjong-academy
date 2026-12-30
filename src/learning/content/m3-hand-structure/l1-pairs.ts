import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { buildQ } from './shared';

export const lesson: Lesson = {
  id: 'm3-l1-pairs',
  moduleId: 'm3',
  order: 1,
  title: 'Pairs',
  objectives: [
    'Know what a pair is',
    'Build a pair from a mix of tiles',
    'Know that a winning hand needs exactly one pair',
  ],
  explanation: [
    {
      text: 'In Module 1 you saw that a complete hand is four {term:set|sets} and a {term:pair}. This module looks closely at each building block, starting with the smallest: the pair.',
    },
    {
      text: 'A pair is two identical tiles: the same suit and the same {term:rank}, or the same Wind or Dragon. Two tiles that only look similar, like the 5 of Dots and the 5 of Bamboo, are not a pair.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'A pair', tiles: h('d5 d5'), claims: { meldType: 'pair' } },
          { label: 'A pair', tiles: h('Rd Rd'), claims: { meldType: 'pair' } },
          { label: 'Not a pair', tiles: h('d5 b5'), claims: { meldType: 'invalid' } },
        ],
      },
    },
    {
      text: 'Any tile can make a pair except the {term:bonus-tile|bonus tiles}, which are never part of your hand. A winning hand has exactly one pair, sometimes called the eyes of the hand.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h('c3 W b7 c3 Gd W') }] },
        caption: 'Six tiles. Can you spot the pairs?',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Pair', tiles: h('c3 c3'), highlight: true, claims: { meldType: 'pair' } },
            { tiles: h('W b7 Gd W') },
          ],
        },
        caption: 'Two 3 of Characters: a pair.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Pair', tiles: h('c3 c3') },
            { label: 'Pair', tiles: h('W W'), highlight: true, claims: { meldType: 'pair' } },
            { tiles: h('b7 Gd') },
          ],
        },
        caption:
          'Two West Winds: another pair. The last two tiles are different, so they are not a pair.',
      },
    ],
  },
  exercise: {
    kind: 'buildMeld',
    prompt: 'Build a pair. Pick two tiles, put them in "Your set", then press "Check set".',
    hints: ['A pair is two identical tiles.', 'Look for two tiles with exactly the same picture.'],
    tray: h('d4 b4 S Wd S c9'),
    target: 'pair',
    successText: 'That is a pair.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      buildQ('m3-l1-q1', 'pair', 'b2 b3 N N d2', ['Find two identical tiles.']),
      buildQ('m3-l1-q2', 'pair', 'c6 d6 b6 d6', [
        'Same number is not enough: the suit must match too.',
      ]),
      mcq(
        'm3-l1-q3',
        'Which of these is a pair?',
        ['A pair is two identical tiles.'],
        ['These', true, 'Yes: two identical Red Dragons.', h('Rd Rd')],
        ['These', false, 'These are different Dragons, so they are not a pair.', h('Rd Gd')],
        ['These', false, 'Same rank, different suits: not a pair.', h('c1 b1')],
      ),
      mcq(
        'm3-l1-q4',
        'How many pairs does a winning hand have?',
        ['Remember: four sets and ...'],
        ['None', false, 'A winning hand needs a pair.'],
        ['Exactly one', true, 'Right: four sets and one pair.'],
        ['Four', false, 'There are four sets but only one pair.'],
      ),
      mcq(
        'm3-l1-q5',
        'Can two Flowers make a pair?',
        ['Think about where bonus tiles go.'],
        [
          'Yes',
          false,
          'Bonus tiles are set aside face up, so they are never part of a pair or set.',
        ],
        ['No', true, 'Right. Bonus tiles are never part of a set or pair.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.MELD_PAIR, RULE_IDS.MELD_SAME_KIND],
};
