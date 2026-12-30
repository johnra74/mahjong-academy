import { mcq } from '../helpers';
import type { Module, ModuleMeta } from '../types';
import { CHICKEN, PLAIN_WIN, lesson as l1 } from './l1-same-game-new-scoring';
import { lesson as l2 } from './l2-everyday-faan';
import { BAMBOO_PUNGS, lesson as l3 } from './l3-big-patterns';
import { OVER_THE_TOP, lesson as l4 } from './l4-limit-hands';
import { lesson as l5 } from './l5-who-pays';
import { lesson as l6 } from './l6-dealer-and-claims';
import { countQ, payQ, validWinQ } from './shared';

/** The Hong Kong module (feature 002): what Hong Kong Old Style does differently. */
export const hk: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5, l6],
  testOut: {
    passThreshold: 0.8,
    questions: [
      validWinQ('hk-t-q1', PLAIN_WIN, true, ['Concealed, all Chows, no Flowers or Seasons.']),
      validWinQ('hk-t-q2', CHICKEN, false, ['How many faan does it have?']),
      mcq(
        'hk-t-q3',
        'What is the most faan a hand can be worth?',
        ['There is a ceiling.'],
        ['10', true, 'Right: the limit is 10 faan.'],
        ['13', false, 'The rules taught here use a limit of 10.'],
        ['There is no limit', false, 'Hands are capped at 10 faan.'],
      ),
      countQ(
        'hk-t-q4',
        {
          hand: 'c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9',
          win: 'd8',
          by: 'selfDraw',
          seat: 'south',
          bonus: ['flower-orchid'],
        },
        ['allChows', 'ownFlower', 'noBonus', 'concealed', 'selfDrawn', 'allPungs'],
        { patterns: ['allChows', 'ownFlower', 'concealed', 'selfDrawn'], faan: 4 },
        ['Orchid is Flower 2.'],
      ),
      countQ(
        'hk-t-q5',
        BAMBOO_PUNGS,
        ['allPungs', 'mixedOneSuit', 'pureOneSuit', 'dragon', 'noBonus', 'concealed'],
        { patterns: ['allPungs', 'mixedOneSuit', 'dragon', 'noBonus'], faan: 8 },
        ['Bamboo and honors only.'],
      ),
      payQ('hk-t-q6', OVER_THE_TOP, { faan: 10 }, ['Is it over the limit?']),
      payQ('hk-t-q7', PLAIN_WIN, { finalScore: 8, shooterPays: 16 }, ['3 faan is a base of 8.']),
      mcq(
        'hk-t-q8',
        'After a self-drawn win worth a base of 16, what does each other player pay?',
        ['Everyone pays double after a self-draw.'],
        ['32', true, 'Right: 2 × 16.'],
        ['16', false, 'After a self-draw each player pays double the base.'],
      ),
      mcq(
        'hk-t-q9',
        'East is the dealer, and North wins on a discard. Who deals the next hand?',
        ['Does the dealer keep the deal when someone else wins?'],
        ['South', true, 'Right: someone other than the dealer won, so the deal passes to South.'],
        ['East again', false, 'The dealer keeps the deal only after a dealer win or a drawn hand.'],
      ),
      mcq(
        'hk-t-q10',
        'East discards a tile that both South and North could win with. Who wins?',
        ['The head bump: next in turn after the discarder.'],
        ['South', true, 'Right: South plays next after East.'],
        ['North', false, 'South comes first after East.'],
        ['Both', false, 'Only one player wins.'],
      ),
    ],
  },
};
