import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { DRAGON_HAND } from './l1-how-scoring-works';
import { hand, scoreQ } from './shared';

export const lesson: Lesson = {
  id: 'm8-l6-dealer-and-settlement',
  moduleId: 'm8',
  order: 6,
  title: 'The dealer and paying up',
  objectives: [
    'Work out who pays whom after a win',
    'Double every payment to or from the dealer',
    'Settle the losers’ hands with each other',
  ],
  explanation: [
    {
      text: 'Everyone starts with 2,000. When someone wins, each of the three other players pays the winner the winner’s score.',
    },
    {
      text: 'The {term:dealer} (East) plays for double: East pays double when losing and is paid double when winning. So if East wins, everyone pays East twice the score.',
    },
    {
      text: 'The losers then score their own hands, counting their sets, valuable pairs and bonus tiles, and the doubles for honour Pungs and bonus tiles (but no 20 for going out and no whole-hand doubles). Each pair of losers settles the difference: the lower score pays the higher. Payments with East are doubled here too.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: DRAGON_HAND, losers: { east: 8, west: 4, north: 0 } },
        caption:
          'South (not the dealer) scores 48. East pays 96, double; West and North pay 48. Then the losers settle: West pays East 8, North pays East 16, North pays West 4.',
        claims: { score: 48 },
      },
      {
        state: {
          kind: 'score',
          scored: { ...DRAGON_HAND, seatWind: 'east' },
          losers: { south: 0, west: 0, north: 0 },
        },
        caption: 'The same hand won by East, the dealer: each player pays East 96.',
        claims: { score: 48 },
      },
    ],
  },
  exercise: scoreQ(
    'm8-l6-ex',
    hand({
      hand: 'b2 b3 b4 d5 d6 d7 c4 c5 c6 Rd Rd',
      exposed: ['c9 c9 c9'],
      win: 'c6',
      by: 'selfDraw',
      seat: 'east',
    }),
    { finalScore: 28 },
    [
      '20 + self-draw + the Pung + the pair.',
      'The hand has an exposed set, so no concealed double.',
    ],
    'East (the dealer) wins by self-draw. What is the score of the hand, before any payments?',
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm8-l6-q1',
        'East wins with a score of 28. How much does South pay East?',
        ['Payments to the dealer are doubled.'],
        ['56', true, 'Right: 28 × 2.'],
        ['28', false, 'East is the dealer, so it is doubled.'],
      ),
      mcq(
        'm8-l6-q2',
        'South wins with a score of 40. How much does East pay South?',
        ['East is a loser here.'],
        ['80', true, 'Right: the dealer pays double.'],
        ['40', false, 'East is the dealer, so East pays double.'],
      ),
      mcq(
        'm8-l6-q3',
        'South won. The losers West and North scored 12 and 4. What happens between them?',
        ['The lower score pays the difference.'],
        ['North pays West 8', true, 'Right: 12 − 4 = 8; neither is the dealer.'],
        ['West pays North 8', false, 'The lower score pays the higher.'],
        ['Nothing', false, 'Losers settle the difference between their scores.'],
      ),
      mcq(
        'm8-l6-q4',
        'South won. The losers East and West scored 10 and 6. What happens between them?',
        ['One of them is the dealer.'],
        ['West pays East 8', true, 'Right: the difference is 4, doubled because East is involved.'],
        ['West pays East 4', false, 'Payments with East are doubled.'],
      ),
      scoreQ(
        'm8-l6-q5',
        hand({
          hand: 'c2 c3 c4 b5 b6 b7 d6 d7 d8 c5 c5',
          exposed: ['d1 d1 d1'],
          win: 'd8',
          seat: 'north',
        }),
        { finalScore: 24 },
        ['20 for going out plus the exposed Pung of terminals.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [
    RULE_IDS.SCORE_START,
    RULE_IDS.SETTLE_WINNER,
    RULE_IDS.SETTLE_DEALER_DOUBLE,
    RULE_IDS.SCORE_LOSERS,
    RULE_IDS.SETTLE_LOSERS,
  ],
};
