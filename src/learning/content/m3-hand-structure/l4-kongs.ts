import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { buildQ } from './shared';

export const lesson: Lesson = {
  id: 'm3-l4-kongs',
  moduleId: 'm3',
  order: 4,
  title: 'Kongs',
  objectives: [
    'Know what a Kong is',
    'Know that a Kong counts as one set',
    'Know that a Kong earns a replacement tile',
  ],
  explanation: [
    {
      text: 'A {term:kong} is four identical tiles: all four copies of one tile. Like a {term:pung}, it can be made from any suit or honor tile.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Kong', tiles: h('d2 d2 d2 d2'), claims: { meldType: 'kong' } },
          { label: 'Kong', tiles: h('S S S S'), claims: { meldType: 'kong' } },
        ],
      },
    },
    {
      text: 'A Kong counts as just one {term:set}, even though it has four tiles. So a winning hand with a Kong has 15 tiles: four sets and a pair, with one set a tile bigger.',
    },
    {
      text: 'Because a Kong uses up an extra tile, the player who makes it takes a replacement tile, so they still have enough tiles to finish their hand. You will practise this in Module 5.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Pung', tiles: h('Gd Gd Gd'), claims: { meldType: 'pung' } }],
        },
        caption: 'Three Green Dragons: a Pung.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            {
              label: 'Kong',
              tiles: h('Gd Gd Gd Gd'),
              highlight: true,
              claims: { meldType: 'kong' },
            },
          ],
        },
        caption: 'Add the fourth Green Dragon and it becomes a Kong.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Set', tiles: h('c1 c2 c3') },
            { label: 'Kong (one set)', tiles: h('Gd Gd Gd Gd') },
            { label: 'Set', tiles: h('b5 b5 b5') },
            { label: 'Set', tiles: h('d6 d7 d8') },
            { label: 'Pair', tiles: h('N N') },
          ],
        },
        caption: 'Still four sets and a pair, now 15 tiles.',
      },
    ],
  },
  exercise: {
    kind: 'buildMeld',
    prompt: 'Build a Kong.',
    hints: ['A Kong is four identical tiles.', 'Count carefully: you need all four copies.'],
    tray: h('c5 c5 b5 c5 c6 c5'),
    target: 'kong',
    successText: 'A Kong!',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      buildQ('m3-l4-q1', 'kong', 'W W W N W', ['Four identical tiles.']),
      mcq(
        'm3-l4-q2',
        'How many sets does a Kong count as?',
        ['It is a Pung with one more tile.'],
        ['One', true, 'Right: a Kong is one set.'],
        ['Two', false, 'Even with four tiles, a Kong counts as a single set.'],
      ),
      mcq(
        'm3-l4-q3',
        'What happens after you make a Kong?',
        ['A Kong uses up one more tile than a Pung.'],
        [
          'You take a replacement tile',
          true,
          'Yes. That keeps you with enough tiles to finish your hand.',
        ],
        ['You lose your turn', false, 'You don’t lose your turn: you take a replacement tile.'],
        ['You must discard two tiles', false, 'No: you take a replacement tile instead.'],
      ),
      mcq(
        'm3-l4-q4',
        'Which of these is a Kong?',
        ['Four identical tiles.'],
        ['These', false, 'These are a run plus one: not a Kong.', h('b1 b2 b3 b4')],
        ['These', true, 'Yes: four 7 of Characters.', h('c7 c7 c7 c7')],
        ['These', false, 'Only three are identical; the fourth is different.', h('c7 c7 c7 d7')],
      ),
      mcq(
        'm3-l4-q5',
        'How many tiles does a winning hand with one Kong have?',
        ['Four sets and a pair is 14 tiles; the Kong adds one.'],
        ['14', false, 'With one Kong it is 15: the Kong is one tile bigger than a Pung.'],
        ['15', true, 'Right: 14 plus one for the Kong.'],
        ['16', false, 'Only one extra tile per Kong: 15.'],
      ),
    ],
  },
  introducesTerms: ['kong'],
  ruleRefs: [RULE_IDS.MELD_KONG],
};
