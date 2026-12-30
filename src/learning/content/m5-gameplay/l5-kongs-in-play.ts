import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { claimItem, claimQ } from './shared';

export const lesson: Lesson = {
  id: 'm5-l5-kongs-in-play',
  moduleId: 'm5',
  order: 5,
  title: 'Kongs in play',
  objectives: [
    'Make a Kong in the three possible ways',
    'Take the replacement tile',
    'Know about robbing the Kong',
  ],
  explanation: [
    {
      text: 'There are three ways to make a {term:kong}. Claimed: you hold three identical tiles and claim the fourth from any player’s discard. Concealed: you hold all four yourself, and on your turn you lay them down with the two end tiles face down. Added: you draw the fourth tile for a Pung you have already exposed and add it on your turn.',
    },
    {
      text: 'Every Kong uses an extra tile, so straight after making one you draw a replacement from the {term:loose-tiles}. Then you may win, make another Kong, or discard. You cannot make a Kong once the wall is empty.',
    },
    {
      text: 'Robbing the Kong: when someone adds a tile to their Pung, anyone who needs that exact tile to win may take it and win, as if it were a discard. Only added Kongs can be robbed.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Your hand', tiles: h('c8 c8 c8 b3') },
            { label: 'South discards', tiles: h('c8'), highlight: true },
          ],
        },
        caption: 'You hold three 8 of Characters. South discards the fourth.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Claimed Kong', tiles: h('c8 c8 c8 c8'), meld: 'exposed' },
            { label: 'Your hand', tiles: h('b3') },
            { label: 'Loose tile', tiles: h('d2'), highlight: true },
          ],
        },
        caption: 'You claim it for a Kong and draw a loose tile as a replacement.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Concealed Kong', tiles: h('W W W W'), meld: 'concealed' }],
        },
        caption: 'A concealed Kong: all four drawn yourself, shown with the end tiles face down.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Exposed Pung', tiles: h('d5 d5 d5'), meld: 'exposed' },
            { label: 'You draw', tiles: h('d5'), highlight: true },
          ],
        },
        caption: 'You draw the fourth 5 of Dots for your exposed Pung, and add it to make a Kong.',
      },
    ],
  },
  exercise: claimItem(
    'You are West. East discards the 8 of Characters, and you hold three. What do you do?',
    'c8',
    'east',
    'west',
    'c8 c8 c8 b3 d1',
    [
      'Three matching tiles in your hand.',
      'With three matching tiles you could make a Pung, or even a Kong.',
    ],
    { successText: 'Kong! Now draw a loose tile.' },
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      claimQ(
        'm5-l5-q1',
        'You are South. North discards the East Wind, and you hold three. What do you do?',
        'E',
        'north',
        'south',
        'E E E c5 c6',
        ['Three matching tiles.'],
      ),
      mcq(
        'm5-l5-q2',
        'What must you do straight after making any Kong?',
        ['A Kong uses an extra tile.'],
        ['Draw a replacement from the loose tiles', true, 'Right.'],
        ['Discard two tiles', false, 'You draw a loose tile as a replacement.'],
      ),
      mcq(
        'm5-l5-q3',
        'How is a concealed Kong shown?',
        ['It was never claimed.'],
        ['Laid down with the two end tiles face down', true, 'Right.'],
        [
          'Kept secret in your hand',
          false,
          'You lay it down so everyone knows it is a Kong, with the end tiles face down.',
        ],
      ),
      mcq(
        'm5-l5-q4',
        'Which Kong can be robbed?',
        ['The fourth tile is shown to everyone first.'],
        ['One made by adding a tile to an exposed Pung', true, 'Right: only added Kongs.'],
        ['A concealed Kong', false, 'Only added Kongs can be robbed.'],
      ),
      mcq(
        'm5-l5-q5',
        'The wall is empty. Can you still make a Kong?',
        ['You would need a replacement.'],
        ['No', true, 'Right: no Kongs once the wall is empty.'],
        ['Yes', false, 'A Kong needs a replacement tile, so not once the wall is empty.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [
    RULE_IDS.CLAIM_KONG_ANY,
    RULE_IDS.KONG_CONCEALED,
    RULE_IDS.KONG_ADDED,
    RULE_IDS.KONG_REPLACEMENT,
    RULE_IDS.KONG_ROBBING,
  ],
};
