import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { SEED, setupQ } from './shared';

export const lesson: Lesson = {
  id: 'm4-l1-shuffle-and-build-the-wall',
  moduleId: 'm4',
  order: 1,
  title: 'Shuffling and building the wall',
  objectives: [
    'Shuffle the tiles face down',
    'Build the wall: four sides, 18 tiles long and 2 high',
  ],
  explanation: [
    {
      text: 'Every hand starts the same way. All 144 tiles are turned face down and mixed up on the table, so that nobody knows where any tile is. Everyone helps shuffle.',
    },
    {
      text: 'Next, each player builds one side of the {term:wall} in front of them: a row 18 tiles long and 2 tiles high, so 36 tiles each. The four sides are pushed together into a square. 4 × 36 = 144, so every tile is in the wall.',
      visual: { kind: 'setup', seed: SEED, step: 'buildWall' },
    },
    {
      text: 'The square wall is where all the tiles come from for the rest of the hand: first the deal, and then one tile at every turn.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'setup', seed: SEED, step: 'shuffle' },
        caption: 'The tiles are turned face down and shuffled.',
      },
      {
        state: { kind: 'setup', seed: SEED, step: 'buildWall' },
        caption:
          'Each player builds a side 18 long and 2 high. Together they make a square of 144 tiles.',
      },
    ],
  },
  exercise: {
    kind: 'setupStep',
    prompt: 'Get the table ready: choose each step in the right order.',
    hints: ['You can only build the wall from tiles that are already mixed up.'],
    seed: SEED,
    steps: ['shuffle', 'buildWall'],
    successText: 'The wall is built.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      setupQ(
        'm4-l1-q1',
        ['shuffle', 'buildWall'],
        ['What must happen to the tiles before they go into the wall?'],
      ),
      mcq(
        'm4-l1-q2',
        'How are the tiles shuffled?',
        ['Nobody should know where any tile is.'],
        ['Face down', true, 'Right: face down, so nobody can see them.'],
        [
          'Face up',
          false,
          'Face up, everyone would know where the good tiles are. Tiles are shuffled face down.',
        ],
      ),
      mcq(
        'm4-l1-q3',
        'How long and how high is each player’s side of the wall?',
        ['There are 144 tiles and four sides.'],
        ['18 long and 2 high', true, 'Yes: 36 tiles each, 144 in all.'],
        [
          '13 long and 1 high',
          false,
          '13 is the number of tiles in a hand. Each side is 18 long and 2 high.',
        ],
        ['36 long and 1 high', false, 'That would be very long! Each side is 18 long and 2 high.'],
      ),
      mcq(
        'm4-l1-q4',
        'How many tiles are in the wall when it is finished?',
        ['4 sides of 36.'],
        ['144', true, 'Right: every tile.'],
        ['136', false, 'Flowers and Seasons go in the wall too: all 144 tiles.'],
        ['72', false, 'Each side has 36 tiles, so 144 in all.'],
      ),
      mcq(
        'm4-l1-q5',
        'Who builds the wall?',
        ['Look at the table picture.'],
        ['Each player builds the side in front of them', true, 'Right.'],
        [
          'Only the dealer',
          false,
          'Everyone builds their own side, and the sides are pushed together.',
        ],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.SETUP_WALL],
};
