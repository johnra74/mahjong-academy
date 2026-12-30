import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { SEED, setupQ } from './shared';

export const lesson: Lesson = {
  id: 'm4-l3-breaking-and-dealing',
  moduleId: 'm4',
  order: 3,
  title: 'Breaking the wall and dealing',
  objectives: [
    'Break the wall with dice',
    'Know what the loose tiles are for',
    'Deal 13 tiles each, 14 to the dealer',
  ],
  explanation: [
    {
      text: 'East throws two dice. Counting the seats round from East as 1, the total picks one side of the wall. Then the same number of stacks is counted along that side, and the wall is opened there. This is called breaking the wall.',
      visual: { kind: 'setup', seed: SEED, step: 'breakWall' },
    },
    {
      text: 'Tiles are drawn from the break, going round the wall. The 14 tiles just behind the break are kept apart as {term:loose-tiles}. They are only used as replacements, for Flowers, Seasons and Kongs.',
    },
    {
      text: 'Now the {term:deal}. Starting with East, each player takes 4 tiles at a time, three times round. Then everyone takes 1 more, and East takes 1 extra. East has 14 tiles and everyone else 13.',
      visual: { kind: 'setup', seed: SEED, step: 'deal' },
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'setup', seed: SEED, step: 'assignSeats' },
        caption: 'The wall is built and everyone is seated.',
      },
      {
        state: { kind: 'setup', seed: SEED, step: 'breakWall' },
        caption:
          'East throws the dice, and the wall is broken where they say. 14 loose tiles are kept behind the break.',
      },
      {
        state: { kind: 'setup', seed: SEED, step: 'deal' },
        caption: 'Everyone takes 13 tiles, 4 at a time and then 1. East takes a 14th.',
      },
    ],
  },
  exercise: {
    kind: 'setupStep',
    prompt: 'Choose the steps in order to deal the tiles.',
    hints: ['You can only take tiles from the wall once it has been broken.'],
    seed: SEED,
    steps: ['assignSeats', 'breakWall', 'deal'],
    successText: 'Everyone has their tiles.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      setupQ('m4-l3-q1', ['breakWall', 'deal'], ['Tiles come from the break.']),
      mcq(
        'm4-l3-q2',
        'How many tiles does the dealer start with?',
        ['The dealer takes one extra.'],
        ['13', false, 'The others have 13. The dealer takes one extra: 14.'],
        ['14', true, 'Right.'],
      ),
      mcq(
        'm4-l3-q3',
        'What are the loose tiles for?',
        ['They are kept apart behind the break.'],
        [
          'Replacing Flowers, Seasons and Kongs',
          true,
          'Right: they are only used as replacements.',
        ],
        [
          'The dealer’s extra tile',
          false,
          'The dealer’s 14th tile comes from the ordinary wall. Loose tiles are replacements.',
        ],
        [
          'Nothing: they are never used',
          false,
          'They are used as replacements for Flowers, Seasons and Kongs.',
        ],
      ),
      mcq(
        'm4-l3-q4',
        'How are the tiles dealt?',
        ['Groups, then singles.'],
        ['4 at a time three times round, then 1 each, and 1 more for East', true, 'Exactly.'],
        [
          '13 at once to each player',
          false,
          'They are dealt 4 at a time three times round, then 1 each, plus 1 more for East.',
        ],
      ),
      mcq(
        'm4-l3-q5',
        'Who throws the dice to break the wall?',
        ['The same player who plays first.'],
        ['East', true, 'Right: East, the dealer.'],
        ['The player with the most tiles', false, 'Nobody has tiles yet! East throws.'],
      ),
    ],
  },
  introducesTerms: ['loose-tiles'],
  ruleRefs: [RULE_IDS.SETUP_WALL, RULE_IDS.SETUP_DEAL],
};
