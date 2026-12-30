import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq, t } from '../helpers';
import type { Lesson, Question } from '../types';

const SUITS = ['characters', 'bamboo', 'dots'] as const;

const sortQ = (id: string, tiles: string[], hint: string): Question => ({
  id,
  kind: 'sortIntoGroups',
  prompt: 'Put each tile with its suit.',
  hints: [hint],
  tiles: t(...tiles),
  groups: [...SUITS],
});

export const lesson: Lesson = {
  id: 'm2-l4-dots',
  moduleId: 'm2',
  order: 4,
  title: 'Dots 筒子',
  objectives: ['Recognise the Dots suit and read its ranks', 'Sort tiles from all three suits'],
  explanation: [
    {
      text: 'Dots (筒子, tǒngzi) is the third and last {term:suit}. Its tiles show circles, and the {term:rank} is the number of circles. Some people call this suit Circles or Coins.',
      visual: {
        kind: 'tray',
        groups: [
          {
            tiles: t(
              'dot-1',
              'dot-2',
              'dot-3',
              'dot-4',
              'dot-5',
              'dot-6',
              'dot-7',
              'dot-8',
              'dot-9',
            ),
          },
        ],
        caption: 'Dots 1 to 9.',
      },
    },
    {
      text: 'The 1 of Dots is a single large circle. The higher ranks use smaller circles in tidy patterns, so you can recognise them at a glance once you know them.',
      visual: {
        kind: 'tray',
        groups: [
          { label: '1', tiles: t('dot-1') },
          { label: '5', tiles: t('dot-5') },
          { label: '9', tiles: t('dot-9') },
        ],
      },
    },
    {
      text: 'You have now met all three suits: Characters, Bamboo and Dots. Together they make 108 tiles: 3 suits, 9 ranks, 4 copies of each. The 1s and 9s of each suit are its {term:terminal|terminals}.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Characters', tiles: t('char-4') },
          { label: 'Bamboo', tiles: t('bam-4') },
          { label: 'Dots', tiles: t('dot-4') },
        ],
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [{ tiles: t('dot-3', 'bam-6', 'char-2', 'dot-9', 'bam-1', 'char-8') }],
        },
        caption: 'A mix of all three suits.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Dots', tiles: t('dot-3', 'dot-9'), highlight: true },
            { tiles: t('bam-6', 'char-2', 'bam-1', 'char-8') },
          ],
        },
        caption: 'Circles: these are Dots.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Dots', tiles: t('dot-3', 'dot-9') },
            { label: 'Bamboo', tiles: t('bam-6', 'bam-1'), highlight: true },
            { tiles: t('char-2', 'char-8') },
          ],
        },
        caption: 'Sticks and the bird: these are Bamboo.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'Dots', tiles: t('dot-3', 'dot-9') },
            { label: 'Bamboo', tiles: t('bam-6', 'bam-1') },
            { label: 'Characters', tiles: t('char-2', 'char-8'), highlight: true },
          ],
        },
        caption: 'The red 萬: these are Characters. Sorted!',
      },
    ],
  },
  exercise: {
    kind: 'sortIntoGroups',
    prompt: 'Sort these tiles into their three suits.',
    hints: [
      'Circles are Dots, sticks are Bamboo, and a red 萬 is Characters.',
      'The bird is the 1 of Bamboo.',
    ],
    tiles: t('dot-5', 'bam-2', 'char-7', 'dot-1', 'bam-1', 'char-3', 'dot-8', 'bam-9'),
    groups: [...SUITS],
    successText: 'All sorted. You know all three suits!',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      sortQ('m2-l4-q1', ['dot-6', 'bam-6'], 'Circles or sticks?'),
      sortQ('m2-l4-q2', ['char-1', 'dot-1'], 'One is a big circle, the other has the red 萬.'),
      mcq(
        'm2-l4-q3',
        'What rank is this tile? {tile:dot-7}',
        ['Count the circles.'],
        ['6', false, 'Count again: there are seven circles.'],
        ['7', true, 'Yes, the 7 of Dots.'],
        ['8', false, 'It has seven circles.'],
      ),
      mcq(
        'm2-l4-q4',
        'How many suits are there?',
        ['Characters, Bamboo and ...'],
        ['Two', false, 'There are three suits: Characters, Bamboo and Dots.'],
        ['Three', true, 'Right: Characters, Bamboo and Dots.'],
        ['Four', false, 'There are three suits. Winds and Dragons are honors, not suits.'],
      ),
      sortQ('m2-l4-q5', ['bam-1', 'dot-2', 'char-9'], 'Don’t let the bird fool you.'),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.TILES_SET],
  asides: [
    {
      tag: 'tip',
      text: 'See every tile side by side in the tile gallery: use the link in this panel.',
    },
  ],
};
