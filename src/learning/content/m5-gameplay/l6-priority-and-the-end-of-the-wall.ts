import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { READY, claimQ, contestQ } from './shared';

const OTHER_READY = 'c4 c5 c6 b1 b2 b3 c9 c9 c9 Rd Rd Rd d5';

export const lesson: Lesson = {
  id: 'm5-l6-priority-and-the-end-of-the-wall',
  moduleId: 'm5',
  order: 6,
  title: 'Who gets the tile, and the end of the wall',
  objectives: [
    'Settle two claims for the same discard',
    'Know what happens when the wall runs out',
  ],
  explanation: [
    {
      text: 'Sometimes two players want the same discard. A claim to win beats everything. A Pung or Kong beats a Chow. Whoever loses keeps their tiles, and play goes on from the winner of the claim.',
    },
    {
      text: 'Any player may claim a discard to win, even one who could not take it for a Chow. If two players claim it to win, only one wins: the first of them in turn order after the discarder.',
    },
    {
      text: 'If the wall runs out and nobody has won, the hand is a {term:drawn-hand}: nobody scores. The dealer keeps the deal, and a new hand is set up.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'East discards', tiles: h('d5'), highlight: true },
            { label: 'South: Chow', tiles: h('d4 d6') },
            { label: 'North: Pung', tiles: h('d5 d5') },
          ],
        },
        caption:
          'South wants the 5 of Dots for a Chow, North for a Pung. The Pung comes first: North gets it.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'South discards', tiles: h('d5'), highlight: true },
            { label: 'West: Pung', tiles: h('d5 d5') },
            { label: 'East: Mahjong!', tiles: h('d5') },
          ],
        },
        caption:
          'West wants a Pung, but East can win with it. A win beats everything: East gets it.',
      },
    ],
  },
  exercise: contestQ(
    'm5-l6-ex',
    'East discards the 5 of Dots. South calls “Chow!” and North calls “Pung!”. Who gets it?',
    'd5',
    'east',
    [
      { seat: 'south', claim: 'chow', hand: 'd4 d6' },
      { seat: 'north', claim: 'pung', hand: 'd5 d5' },
    ],
    ['Which is stronger, a Chow or a Pung?'],
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      contestQ(
        'm5-l6-q1',
        'South discards the 5 of Dots. West calls “Pung!” and East calls “Mahjong!”. Who gets it?',
        'd5',
        'south',
        [
          { seat: 'west', claim: 'pung', hand: 'd5 d5' },
          { seat: 'east', claim: 'win', hand: READY },
        ],
        ['What beats everything?'],
      ),
      contestQ(
        'm5-l6-q2',
        'South discards the 5 of Dots. Both East and North call “Mahjong!”. Who wins?',
        'd5',
        'south',
        [
          { seat: 'east', claim: 'win', hand: OTHER_READY },
          { seat: 'north', claim: 'win', hand: READY },
        ],
        ['After South come West, then North, then East.'],
      ),
      claimQ(
        'm5-l6-q3',
        'You are West. East discards the 5 of Dots, which completes your hand. What do you do?',
        'd5',
        'east',
        'west',
        READY,
        ['Can anyone claim a winning tile?'],
      ),
      mcq(
        'm5-l6-q4',
        'The wall runs out and nobody has won. What happens?',
        ['Nobody completed a hand.'],
        ['The hand is drawn: nobody scores, and the dealer deals again', true, 'Right.'],
        ['The player with the best hand wins', false, 'Nobody wins: it is a drawn hand.'],
      ),
      mcq(
        'm5-l6-q5',
        'A Chow and a Pung are both claimed for the same discard. Who gets it?',
        ['Remember the order: a win, then a Pung or Kong, then a Chow.'],
        ['The Pung', true, 'Right: a Pung or Kong beats a Chow.'],
        [
          'The Chow, if it was called first',
          false,
          'Speed does not matter: the Pung beats the Chow.',
        ],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.CLAIM_PRIORITY, RULE_IDS.CLAIM_MULTIPLE_WIN, RULE_IDS.WALL_EXHAUSTED],
};
