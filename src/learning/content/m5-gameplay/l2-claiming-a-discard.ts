import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { claimItem, claimQ } from './shared';

export const lesson: Lesson = {
  id: 'm5-l2-claiming-a-discard',
  moduleId: 'm5',
  order: 2,
  title: 'Claiming a discard',
  objectives: ['Know what it means to claim a discard', 'Know what happens to a claimed set'],
  explanation: [
    {
      text: 'A discard is not always lost. If it completes a set in your hand, you may {term:claim} it: call out, take the tile and use it straight away. Only the latest discard can be claimed, and only before the next player draws.',
    },
    {
      text: 'When you claim, you put the completed set face up on the table: it becomes an {term:exposed-set}. Then you discard a tile, and play carries on from you, so some players may miss a turn.',
    },
    {
      text: 'The next lessons show who may claim what: a Chow only from the player before you, a Pung or Kong from anyone, and a winning tile from anyone.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Your hand', tiles: h('d6 d6 c2 c3') },
            { label: 'West discards', tiles: h('d6'), highlight: true },
          ],
        },
        caption: 'West discards the 6 of Dots. You hold two 6 of Dots.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Exposed Pung', tiles: h('d6 d6 d6'), meld: 'exposed' },
            { label: 'Your hand', tiles: h('c2 c3') },
          ],
        },
        caption: 'You call “Pung!”, take it and lay the Pung face up.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Exposed Pung', tiles: h('d6 d6 d6'), meld: 'exposed' },
            { label: 'Your hand', tiles: h('c2 c3') },
            { label: 'You discard', tiles: h('N'), highlight: true },
          ],
        },
        caption: 'Then you discard, and play continues from you.',
      },
    ],
  },
  exercise: claimItem(
    'West discards the 6 of Dots. What do you do?',
    'd6',
    'west',
    'south',
    'd6 d6 c2 c3 b8 Rd',
    ['Look for two tiles that match the discard.'],
    { successText: 'Claimed! Your Pung goes face up on the table.' },
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm5-l2-q1',
        'What does it mean to claim a discard?',
        ['The tile is not lost.'],
        ['To take it and use it at once to complete a set', true, 'Right.'],
        ['To ask for it back later', false, 'You take it straight away, or not at all.'],
      ),
      mcq(
        'm5-l2-q2',
        'Which discard can you claim?',
        ['Timing matters.'],
        ['Only the latest one, before the next player draws', true, 'Right.'],
        [
          'Any discard on the table',
          false,
          'Only the latest discard, and only before the next draw.',
        ],
      ),
      mcq(
        'm5-l2-q3',
        'What happens to a set completed with a claimed tile?',
        ['Think about who can see it.'],
        ['It is put face up: exposed', true, 'Right.'],
        ['It stays hidden in your hand', false, 'Claimed sets are put face up on the table.'],
      ),
      claimQ(
        'm5-l2-q4',
        'North discards the Green Dragon. What do you do?',
        'Gd',
        'north',
        'west',
        'Gd Gd c4 c5 b1',
        ['Two matching tiles?'],
      ),
      mcq(
        'm5-l2-q5',
        'After claiming for a Pung, what do you do next?',
        ['You have one tile too many.'],
        ['Discard a tile', true, 'Right: play carries on from you.'],
        ['Draw a tile', false, 'The claimed tile was your draw. Now you discard.'],
      ),
    ],
  },
  introducesTerms: ['claim'],
  ruleRefs: [RULE_IDS.CLAIM_WINDOW, RULE_IDS.CLAIM_PUNG_ANY],
};
