import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { SEED, setupQ } from './shared';

export const lesson: Lesson = {
  id: 'm4-l5-dealers-first-turn',
  moduleId: 'm4',
  order: 5,
  title: 'The dealer’s first turn',
  objectives: [
    'Know that East starts by discarding without drawing',
    'Set up a whole table from start to finish',
  ],
  explanation: [
    {
      text: 'Once every bonus tile is replaced, play begins. East already has 14 tiles, one more than a hand holds between turns, so East does not draw. East simply discards one tile.',
      visual: { kind: 'setup', seed: SEED, step: 'dealerFirstTurn' },
    },
    {
      text: 'After that, play goes to South, who draws a tile from the wall and then discards, and so on round the table. You will practise turns in Module 5.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'setup', seed: SEED, step: 'deal' },
        caption: 'The tiles are dealt: East has 14, everyone else 13.',
      },
      {
        state: { kind: 'setup', seed: SEED, step: 'replaceBonus' },
        caption: 'Bonus tiles are set aside and replaced.',
      },
      {
        state: { kind: 'setup', seed: SEED, step: 'dealerFirstTurn' },
        caption: 'East starts: no draw, just a discard. Then it is South’s turn.',
      },
    ],
  },
  exercise: {
    kind: 'setupStep',
    prompt: 'Set up a whole table, from the shuffle to the dealer’s first discard.',
    hints: [
      'Tiles first, then people, then the deal.',
      'The dealer is chosen with the dice, before anyone sits down in their seat wind.',
    ],
    seed: SEED,
    steps: [
      'shuffle',
      'buildWall',
      'chooseDealer',
      'assignSeats',
      'breakWall',
      'deal',
      'replaceBonus',
      'dealerFirstTurn',
    ],
    successText: 'You set up a whole Mahjong table!',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      setupQ(
        'm4-l5-q1',
        ['deal', 'replaceBonus', 'dealerFirstTurn'],
        ['Bonus tiles must be gone before play begins.'],
      ),
      mcq(
        'm4-l5-q2',
        'Does East draw a tile on the very first turn?',
        ['How many tiles does East have?'],
        ['No: East already has 14 and just discards', true, 'Right.'],
        ['Yes, like everyone else', false, 'East already has 14 tiles, so East only discards.'],
      ),
      mcq(
        'm4-l5-q3',
        'Who plays after East’s first discard?',
        ['Turns go round counter-clockwise.'],
        ['South', true, 'Yes.'],
        ['North', false, 'South is next, on East’s right.'],
      ),
      setupQ(
        'm4-l5-q4',
        ['shuffle', 'buildWall', 'breakWall'],
        ['You need a wall before you can break it.'],
      ),
      mcq(
        'm4-l5-q5',
        'How many tiles does a player hold just after discarding?',
        ['Draw one, discard one.'],
        ['13', true, 'Right: 13 between turns.'],
        ['14', false, 'You hold 14 just after drawing; after the discard you are back to 13.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.SETUP_DEAL, RULE_IDS.TURN_DISCARD],
};
