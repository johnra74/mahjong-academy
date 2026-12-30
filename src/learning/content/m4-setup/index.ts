import { mcq } from '../helpers';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-shuffle-and-build-the-wall';
import { lesson as l2 } from './l2-dealer-and-seats';
import { lesson as l3 } from './l3-breaking-and-dealing';
import { lesson as l4 } from './l4-bonus-tiles-at-the-deal';
import { lesson as l5 } from './l5-dealers-first-turn';
import { setupQ } from './shared';

export const m4: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5],
  testOut: {
    passThreshold: 0.8,
    questions: [
      setupQ(
        'm4-t-q1',
        ['shuffle', 'buildWall', 'breakWall', 'deal'],
        ['Tiles, wall, break, deal.'],
      ),
      setupQ(
        'm4-t-q2',
        ['chooseDealer', 'assignSeats'],
        ['Highest dice is the dealer.'],
        'Choose the dealer, then seat everyone.',
      ),
      setupQ(
        'm4-t-q3',
        ['deal', 'replaceBonus', 'dealerFirstTurn'],
        ['Bonus tiles go before play starts.'],
      ),
      mcq(
        'm4-t-q4',
        'How big is each player’s side of the wall?',
        ['144 tiles, four sides.'],
        ['18 long, 2 high', true, 'Right.'],
        ['13 long, 2 high', false, 'Each side is 18 long and 2 high.'],
      ),
      mcq(
        'm4-t-q5',
        'Which seat wind does the dealer have?',
        ['The dealer plays first.'],
        ['East', true, 'Right.'],
        ['South', false, 'The dealer is always East.'],
      ),
      mcq(
        'm4-t-q6',
        'How many tiles does each non-dealer start with?',
        ['The dealer has one more.'],
        ['13', true, 'Right.'],
        ['14', false, 'Only the dealer has 14.'],
      ),
      mcq(
        'm4-t-q7',
        'What are the loose tiles used for?',
        ['They sit behind the break.'],
        ['Replacements for Flowers, Seasons and Kongs', true, 'Right.'],
        ['Extra tiles for the dealer', false, 'They are only used as replacements.'],
      ),
      mcq(
        'm4-t-q8',
        'Your replacement for a Flower is a Season. What do you do?',
        ['Same rule again.'],
        ['Set it aside and take another loose tile', true, 'Right.'],
        ['Keep it', false, 'Never keep a bonus tile in your hand.'],
      ),
      mcq(
        'm4-t-q9',
        'What does East do on the first turn?',
        ['East already has 14 tiles.'],
        ['Discards without drawing', true, 'Right.'],
        ['Draws, then discards', false, 'East already has 14 tiles, so East only discards.'],
      ),
      mcq(
        'm4-t-q10',
        'Who sits on East’s left?',
        ['South is on the right.'],
        ['North', true, 'Right.'],
        ['West', false, 'West sits opposite. North is on East’s left.'],
      ),
    ],
  },
};
