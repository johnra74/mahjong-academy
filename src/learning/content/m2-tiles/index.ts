import { mcq, t } from '../helpers';
import type { Module, ModuleMeta, Question } from '../types';
import { lesson as l1 } from './l1-tile-families';
import { lesson as l2 } from './l2-characters';
import { lesson as l3 } from './l3-bamboo';
import { lesson as l4 } from './l4-dots';
import { lesson as l5 } from './l5-honors';
import { lesson as l6 } from './l6-bonus-tiles';

const fam = (id: string, tile: string): Question => ({
  id,
  kind: 'identifyCategory',
  prompt: 'Which family does this tile belong to?',
  hints: [
    'Numbers mean a suit tile; Winds and Dragons are honors; Flowers and Seasons are bonus tiles.',
  ],
  tiles: t(tile),
  options: ['suit', 'honor', 'bonus'],
});

export const m2: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5, l6],
  testOut: {
    passThreshold: 0.8,
    questions: [
      fam('m2-t-q1', 'dragon-white'),
      fam('m2-t-q2', 'season-winter'),
      fam('m2-t-q3', 'char-8'),
      {
        id: 'm2-t-q4',
        kind: 'sortIntoGroups',
        prompt: 'Put each tile with its suit.',
        hints: ['Circles, sticks or a red 萬?'],
        tiles: t('bam-1', 'dot-9', 'char-4'),
        groups: ['characters', 'bamboo', 'dots'],
      },
      {
        id: 'm2-t-q5',
        kind: 'sortIntoGroups',
        prompt: 'Sort into numbered and honor tiles.',
        hints: ['Honors have no rank.'],
        tiles: t('wind-east', 'dot-3', 'dragon-green'),
        groups: ['numbered', 'honor'],
      },
      {
        id: 'm2-t-q6',
        kind: 'matchIdentical',
        prompt: 'Find the two pairs.',
        hints: ['Read the top character of each tile.'],
        tiles: t('char-6', 'char-8', 'char-8', 'char-6'),
      },
      mcq(
        'm2-t-q7',
        'How many tiles are in a full set?',
        ['108 suit tiles, 28 honors and 8 bonus tiles.'],
        ['136', false, '136 leaves out the 8 bonus tiles. The full set is 144.'],
        ['144', true, 'Yes: 108 + 28 + 8 = 144.'],
        ['152', false, 'The full set is 144 tiles.'],
      ),
      mcq(
        'm2-t-q8',
        'Which tiles are the terminals?',
        ['They sit at the ends of each suit.'],
        ['The 1s and 9s of each suit', true, 'Right.'],
        ['The Winds', false, 'Winds are honor tiles. Terminals are the 1s and 9s of the suits.'],
        ['The 5s', false, 'The 5s are in the middle: simples.'],
      ),
      mcq(
        'm2-t-q9',
        'Which tile is the Red Dragon?',
        ['A red character meaning "centre".'],
        ['This one', true, 'Yes, 中 is the Red Dragon.', t('dragon-red')],
        ['This one', false, 'That is the Green Dragon, 發.', t('dragon-green')],
        ['This one', false, 'That is the 1 of Dots.', t('dot-1')],
      ),
      mcq(
        'm2-t-q10',
        'What do you do when you draw a bonus tile?',
        ['It never stays in your hand.'],
        ['Set it aside face up and draw a replacement', true, 'Right.'],
        ['Use it in a set', false, 'Bonus tiles cannot be used in sets.'],
        ['Give it to the dealer', false, 'You keep it face up beside you; it adds to your score.'],
      ),
    ],
  },
};
