import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { claimItem, claimQ } from './shared';

export const lesson: Lesson = {
  id: 'm5-l4-claiming-a-pung',
  moduleId: 'm5',
  order: 4,
  title: 'Claiming a Pung',
  objectives: ['Claim a Pung from any player', 'Know that play jumps to the claimer'],
  explanation: [
    {
      text: 'If you hold two tiles identical to a discard, you may claim it for a {term:pung} from any player at all, not just the one before you. Call “Pung!”, take the tile and expose the set.',
    },
    {
      text: 'Play then jumps to you: you discard, and the player after you goes next. Anyone between the discarder and you misses their turn.',
    },
    {
      text: 'You never have to claim. Claiming exposes your set, so others learn what you are collecting, and exposed sets score less. Module 7 helps you decide when it is worth it.',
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
            turn: 'west',
            seats: {
              east: { hand: 13 },
              south: { label: 'You', hand: h('Rd Rd c4 c5') },
              west: { hand: 13, discards: h('Rd') },
              north: { hand: 13 },
            },
            highlight: ['west'],
          },
        },
        caption:
          'West discards a Red Dragon. You hold two: you may claim it for a Pung, even though West plays after you.',
      },
      {
        state: {
          kind: 'table',
          table: {
            viewSeat: 'south',
            dealer: 'east',
            turn: 'south',
            seats: {
              east: { hand: 13 },
              south: { label: 'You', hand: h('c4 c5'), melds: [h('Rd Rd Rd')] },
              west: { hand: 13 },
              north: { hand: 13 },
            },
          },
        },
        caption:
          'Your Pung goes face up. It is your turn now, so you discard, and North and East miss their turns.',
      },
    ],
  },
  exercise: claimItem(
    'You are South. West discards a Red Dragon. You hold two Red Dragons. What do you do?',
    'Rd',
    'west',
    'south',
    'Rd Rd c4 c5 b9',
    ['A Pung can be claimed from any player.'],
    { successText: 'Pung! Play jumps to you.' },
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      claimQ(
        'm5-l4-q1',
        'You are East. West, opposite you, discards the 2 of Bamboo. What do you do?',
        'b2',
        'west',
        'east',
        'b2 b2 d5 d6 N',
        ['Two matching tiles: from whom can you claim a Pung?'],
      ),
      claimQ(
        'm5-l4-q2',
        'You are North. South discards the 9 of Dots. You hold one 9 of Dots. What do you do?',
        'd9',
        'south',
        'north',
        'd9 c3 c4 E',
        ['How many matching tiles does a Pung claim need?'],
      ),
      mcq(
        'm5-l4-q3',
        'From whom may you claim a Pung?',
        ['Not only the player before you.'],
        ['Any player', true, 'Right.'],
        [
          'Only the player before you',
          false,
          'That rule is for Chows. A Pung can come from anyone.',
        ],
      ),
      mcq(
        'm5-l4-q4',
        'You claim a Pung from the player after you. Who plays next?',
        ['Play jumps to the claimer.'],
        ['You discard, then the player after you', true, 'Right.'],
        [
          'The player after the discarder',
          false,
          'Play jumps to you: you discard, and the player after you goes next.',
        ],
      ),
      mcq(
        'm5-l4-q5',
        'Must you claim a discard whenever you can?',
        ['It is a choice.'],
        ['No, it is your choice', true, 'Right. Claiming exposes your set.'],
        ['Yes, always', false, 'You never have to claim.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.CLAIM_PUNG_ANY],
};
