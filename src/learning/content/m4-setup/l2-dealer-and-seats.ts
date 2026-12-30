import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { SEED, setupQ } from './shared';

export const lesson: Lesson = {
  id: 'm4-l2-dealer-and-seats',
  moduleId: 'm4',
  order: 2,
  title: 'The dealer and the seats',
  objectives: ['Choose the dealer with dice', 'Know the seat winds and the order of play'],
  explanation: [
    {
      text: 'Before the first hand, everyone throws two dice. The highest total becomes the {term:dealer}. If two players tie for highest, they throw again.',
    },
    {
      text: 'The dealer always sits as East. The other {term:seat-wind|seat winds} follow round the table counter-clockwise: South on the dealer’s right, West opposite, and North on the dealer’s left. Turns go in the same order: East, South, West, North, then East again.',
      visual: { kind: 'setup', seed: SEED, step: 'assignSeats' },
    },
    {
      text: 'There is also a {term:prevailing-wind}, the wind of the whole round. A game starts in the East round. Your seat wind and the prevailing wind both matter for scoring later.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'setup', seed: SEED, step: 'chooseDealer' },
        caption:
          'Everyone throws two dice. The highest total becomes the dealer, and sits as East.',
      },
      {
        state: { kind: 'setup', seed: SEED, step: 'assignSeats' },
        caption:
          'South sits on East’s right, then West, then North. Play goes round in that order.',
      },
    ],
  },
  exercise: {
    kind: 'setupStep',
    prompt:
      'Choose the steps in order. When you choose the dealer, pick the player with the highest dice.',
    hints: ['The highest total of the two dice becomes the dealer.'],
    seed: SEED,
    steps: ['buildWall', 'chooseDealer', 'assignSeats'],
    successText: 'Everyone is seated.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      setupQ(
        'm4-l2-q1',
        ['chooseDealer', 'assignSeats'],
        ['The highest total of the two dice wins.'],
        'Choose the dealer, then seat everyone.',
      ),
      mcq(
        'm4-l2-q2',
        'Which seat wind does the dealer have?',
        ['The dealer plays first.'],
        ['East', true, 'Right: the dealer is always East.'],
        ['North', false, 'The dealer is always East.'],
        ['Whichever they like', false, 'The dealer is always East.'],
      ),
      mcq(
        'm4-l2-q3',
        'Who sits on East’s right?',
        ['Play goes counter-clockwise, to the right.'],
        ['South', true, 'Yes. South plays straight after East.'],
        ['West', false, 'West sits opposite East. South is on East’s right.'],
        ['North', false, 'North sits on East’s left. South is on the right.'],
      ),
      mcq(
        'm4-l2-q4',
        'In what order do players take turns?',
        ['Follow the seat winds round.'],
        ['East, South, West, North', true, 'Right.'],
        [
          'East, West, South, North',
          false,
          'Turns follow the seats round the table: East, South, West, North.',
        ],
      ),
      mcq(
        'm4-l2-q5',
        'Two players tie for the highest dice total. What happens?',
        ['The dealer must be one player.'],
        ['They throw again', true, 'Right.'],
        ['They are both dealers', false, 'There is only one dealer: the tied players throw again.'],
      ),
    ],
  },
  introducesTerms: ['prevailing-wind'],
  ruleRefs: [RULE_IDS.SETUP_DEALER, RULE_IDS.TURN_ORDER],
};
