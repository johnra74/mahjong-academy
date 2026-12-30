import { HK_RULES } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { h, hs } from './shared';

/**
 * South, with a Chow exposed: the lone South and North Winds look like the obvious discards, but
 * without the South Wind no route to 3 faan is left. A stray Bamboo is the right discard.
 */
const AIM_HAND = 'c2 c3 c4 d6 d7 Rd Rd b2 b8 N S';
const AIM_EXPOSED = ['c7 c8 c9'];

export const lesson: Lesson = {
  id: 'hk-l6-dealer-and-claims',
  moduleId: 'hk',
  order: 6,
  ruleSet: 'hong-kong',
  title: 'The dealer and claims',
  objectives: [
    'Say who deals next after a win and after a drawn hand',
    'Decide who wins when two players want the same discard',
    'Keep a way to 3 faan when you claim and discard',
  ],
  explanation: [
    {
      text: 'Same: East deals first, and the deal moves round the table to the right. Different: the {term:dealer} keeps the deal after winning and after a {term:drawn-hand}. The deal passes on only when someone else wins.',
    },
    {
      text: 'Two players may want the same discard to win. Under the Hong Kong rules only one wins: the one next in turn after the discarder. This is the {term:head-bump}.',
    },
    {
      text: 'Claiming exposes a set. That ends your concealed-hand faan, and a claimed Chow ends any hope of All Pungs. Before you claim, ask: will this hand still reach 3 faan? If not, pass. With coaching on, the coach warns you when a claim leaves no way to 3.',
    },
    {
      text: 'Discards work the same way. Keep the tiles that earn faan, such as a Dragon pair or your seat wind, and let go of tiles that fit no pattern.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Your hand (South)', tiles: h(AIM_HAND) },
          { label: 'Exposed', tiles: h('c7 c8 c9'), meld: 'exposed' },
        ],
        caption:
          'A Chow is exposed, so the hand needs other faan: the Red Dragons, and Characters.',
      },
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'table',
          table: { dealer: 'east', highlight: ['dealer'], turn: 'east' },
        },
        caption: 'East deals. If East wins, or nobody wins, East deals again.',
      },
      {
        state: {
          kind: 'table',
          table: { dealer: 'south', highlight: ['dealer'], turn: 'south' },
        },
        caption: 'If anyone else wins, the deal passes to the right, and South becomes the dealer.',
      },
    ],
  },
  exercise: {
    kind: 'chooseDiscard',
    prompt: 'You are South, in the East round. Which tile should you discard?',
    hints: [
      'A Chow is exposed, so the concealed-hand faan is gone.',
      'Which tiles could still earn faan? Which fit no pattern at all?',
    ],
    hand: h(AIM_HAND),
    exposed: hs(...AIM_EXPOSED),
    seatWind: 'south',
    roundWind: 'east',
    successText: 'Keep the tiles that can earn faan.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'hk-l6-q1',
        'East, the dealer, wins the hand. Who deals next?',
        ['The dealer keeps the deal after winning.'],
        ['East again', true, 'Right: the dealer keeps the deal.'],
        ['South', false, 'The deal passes only when someone other than the dealer wins.'],
      ),
      mcq(
        'hk-l6-q2',
        'The wall runs out and nobody wins. Who deals next?',
        ['Under these rules a drawn hand keeps the dealer.'],
        ['The same dealer', true, 'Right: the dealer keeps the deal after a drawn hand.'],
        ['The next player', false, 'The deal does not pass after a drawn hand here.'],
      ),
      mcq(
        'hk-l6-q3',
        'South discards a tile. West and North could both win with it. Who wins?',
        ['Who is next in turn after South?'],
        ['West', true, 'Right: West plays next after South, so West wins.'],
        ['Both of them', false, 'Only one player wins: the next in turn.'],
        ['North', false, 'West comes before North in turn order after South.'],
      ),
      mcq(
        'hk-l6-q4',
        'Your concealed hand is aiming for All Chows and the concealed faan. Someone discards a tile you could Pung. What should you think about?',
        ['A Pung exposes a set and is not a Chow.'],
        [
          'Whether the hand can still reach 3 faan after the claim',
          true,
          'Right: the Pung ends two of your faan, so pass unless another route is left.',
        ],
        ['Nothing: always claim a Pung', false, 'A claim that leaves less than 3 faan cannot win.'],
      ),
      mcq(
        'hk-l6-q5',
        'Which of these tiles earns faan if you make a Pung of it?',
        ['Think of Dragons and your own winds.'],
        ['Green Dragon', true, 'Right: every Dragon Pung earns 1 faan.'],
        ['Five of Bamboo', false, 'A Pung of a suit tile earns no faan on its own.'],
      ),
    ],
  },
  introducesTerms: ['head-bump'],
  ruleRefs: [
    HK_RULES.ROTATION,
    HK_RULES.CLAIM_MULTIPLE_WIN,
    HK_RULES.WIN_MINIMUM_FAAN,
    HK_RULES.FAAN_CONCEALED,
  ],
};
