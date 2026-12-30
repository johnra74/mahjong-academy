import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { claimItem, claimQ } from './shared';

export const lesson: Lesson = {
  id: 'm5-l3-claiming-a-chow',
  moduleId: 'm5',
  order: 3,
  title: 'Claiming a Chow',
  objectives: [
    'Claim a Chow from the player before you',
    'Know why you cannot claim a Chow from anyone else',
  ],
  explanation: [
    {
      text: 'You may claim a discard to make a {term:chow}, but only from the player just before you in turn order. That player sits on your left. If you are South, you can claim a Chow only from East.',
    },
    {
      text: 'Why? A Chow is the easiest set to make, so it may only take the place of your own draw. From the player before you, nobody misses a turn: you were about to play anyway.',
    },
    {
      text: 'The only claim that ignores this rule is a claim to win, which you will see in Lesson 6. A Chow claimed from a discard is exposed, like any claimed set.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'table',
          table: {
            viewSeat: 'south',
            dealer: 'east',
            turn: 'east',
            seats: {
              east: { hand: 13, discards: h('b5') },
              south: { label: 'You', hand: h('b4 b6 c1 c1') },
              west: { hand: 13 },
              north: { hand: 13 },
            },
            highlight: ['east'],
          },
        },
        caption:
          'East, the player before you, discards the 5 of Bamboo. You hold 4 and 6: you may claim it for a Chow.',
      },
      {
        state: {
          kind: 'table',
          table: {
            viewSeat: 'south',
            dealer: 'east',
            turn: 'north',
            seats: {
              east: { hand: 13 },
              south: { label: 'You', hand: h('b4 b6 c1 c1') },
              west: { hand: 13 },
              north: { hand: 13, discards: h('b5') },
            },
            highlight: ['north'],
          },
        },
        caption:
          'This time North discards the 5 of Bamboo. North does not play just before you, so you cannot claim it for a Chow.',
      },
    ],
  },
  exercise: claimItem(
    'You are South. North, sitting opposite you, discards the 5 of Bamboo. You hold the 4 and 6 of Bamboo. What do you do?',
    'b5',
    'north',
    'south',
    'b4 b6 c1 c1 d9',
    ['Who plays just before South?', 'A Chow can only come from the player on your left.'],
    {
      successText: 'Right: you let it go, because a Chow can only come from the player before you.',
    },
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      claimQ(
        'm5-l3-q1',
        'You are South. East discards the 7 of Characters. What do you do?',
        'c7',
        'east',
        'south',
        'c5 c6 b2 Rd',
        ['East plays just before you.'],
      ),
      claimQ(
        'm5-l3-q2',
        'You are West. North discards the 3 of Dots. What do you do?',
        'd3',
        'north',
        'west',
        'd1 d2 c9 S',
        ['Who plays just before West?'],
      ),
      claimQ(
        'm5-l3-q3',
        'You are North. West discards the 8 of Bamboo. What do you do?',
        'b8',
        'west',
        'north',
        'b7 b9 d4 Wd',
        ['West plays just before North.'],
      ),
      mcq(
        'm5-l3-q4',
        'From whom may you claim a Chow?',
        ['Only one player.'],
        ['Only the player just before you, on your left', true, 'Right.'],
        [
          'Any player',
          false,
          'That is true for Pungs. A Chow comes only from the player before you.',
        ],
      ),
      mcq(
        'm5-l3-q5',
        'Why may a Chow come only from the player before you?',
        ['Think about whose turn it would have been.'],
        ['It takes the place of your own draw, so nobody misses a turn', true, 'Exactly.'],
        [
          'Chows score more that way',
          false,
          'It is about turns: your claim just replaces your own draw.',
        ],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.CLAIM_CHOW_FROM_LEFT],
};
