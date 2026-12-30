import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { hand, scoreQ } from './shared';

const KONG_HAND = hand({
  hand: 'N N N b1 b2 b3 d4 d5 d6 d2 d2',
  exposed: ['c8 c8 c8 c8'],
  win: 'd6',
  seat: 'south',
});

export const lesson: Lesson = {
  id: 'm8-l2-points-for-sets',
  moduleId: 'm8',
  order: 2,
  title: 'Points for sets',
  objectives: [
    'Score going out, Pungs, Kongs and Chows',
    'Tell what makes a set worth more: concealed, terminals and honours',
    'Add the two small extras: self-draw and winning on the only tile',
  ],
  explanation: [
    {
      text: 'Every winning hand starts with 20 {term:base-points} for going out. Then each set is scored. A {term:chow} scores 0.',
    },
    {
      text: 'An {term:exposed} {term:pung} of simples (2 to 8) scores 2. Terminals (1s and 9s) and honours are harder to collect, so an exposed Pung of them scores 4.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Exposed simples: 2', tiles: h('b5 b5 b5'), meld: 'exposed' },
          { label: 'Exposed terminals: 4', tiles: h('d9 d9 d9'), meld: 'exposed' },
          { label: 'Exposed honours: 4', tiles: h('Gd Gd Gd'), meld: 'exposed' },
        ],
      },
    },
    {
      text: 'A {term:concealed} Pung, one you built yourself without claiming, scores double: 4 for simples, 8 for terminals and honours. A {term:kong} scores four times a Pung: 8, 16 or 32.',
    },
    {
      text: 'A Pung finished by the winning discard counts as exposed, because you claimed its last tile. Two small extras: 2 points for a {term:self-draw}, and 2 for winning on the only tile that could complete your hand.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: KONG_HAND, stepped: true },
        caption:
          'An exposed Kong of 8 Characters (8) and a concealed Pung of North Wind (8): 20 + 8 + 8 = 36. The Chows add nothing.',
        claims: { score: 36 },
      },
    ],
  },
  exercise: scoreQ(
    'm8-l2-ex',
    hand({
      hand: 'd9 d9 d9 c2 c3 c4 b6 b7 b8 c7 c7',
      exposed: ['b5 b5 b5'],
      win: 'c4',
      seat: 'west',
    }),
    { basePoints: 30 },
    [
      'Start with 20 for going out.',
      'The 5s of Bamboo are an exposed Pung of simples; the 9s of Dots are a concealed Pung of terminals.',
    ],
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      scoreQ(
        'm8-l2-q1',
        hand({
          hand: 'c1 c1 c1 d2 d3 d4 b6 b7 b8 b9 b9',
          exposed: ['Gd Gd Gd'],
          win: 'd4',
          seat: 'north',
        }),
        { basePoints: 32 },
        ['20, plus the exposed honour Pung, plus the concealed Pung of 1s.'],
      ),
      scoreQ(
        'm8-l2-q2',
        hand({
          hand: 'c5 c5 c5 d7 d8 d9 c2 c3 c4 W W',
          exposed: ['b1 b2 b3'],
          win: 'c4',
          by: 'selfDraw',
          seat: 'south',
        }),
        { basePoints: 26 },
        ['Drawing the winning tile yourself adds 2.', 'A pair of West is worth nothing to South.'],
      ),
      mcq(
        'm8-l2-q3',
        'How many points is an exposed Pung of 5 Bamboo worth?',
        ['5 is a simple.'],
        ['2', true, 'Right: exposed simples score 2.'],
        ['4', false, '4 is for exposed terminals and honours, or concealed simples.'],
        ['8', false, '8 is a concealed Pung of terminals or honours.'],
      ),
      mcq(
        'm8-l2-q4',
        'How many points is a concealed Pung of 9 Dots worth?',
        ['9 is a terminal, and concealed doubles the value.'],
        ['8', true, 'Right: 4 for terminals, doubled for concealed.'],
        ['4', false, 'That is the exposed value. Concealed doubles it.'],
        ['2', false, 'Terminals are worth more than simples.'],
      ),
      mcq(
        'm8-l2-q5',
        'You claim a discard that completes a Pung and wins the hand. How is that Pung scored?',
        ['You claimed its last tile.'],
        ['As exposed', true, 'Right: a claimed tile makes the set exposed.'],
        ['As concealed', false, 'Its last tile was claimed, so it counts as exposed.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [
    RULE_IDS.SCORE_MAHJONG,
    RULE_IDS.SCORE_PUNG,
    RULE_IDS.SCORE_KONG,
    RULE_IDS.SCORE_CHOW,
    RULE_IDS.SCORE_SELF_DRAW,
    RULE_IDS.SCORE_SINGLE_WAIT,
  ],
};
