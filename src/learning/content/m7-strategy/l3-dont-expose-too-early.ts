import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { claim, claimQ } from './shared';

export const lesson: Lesson = {
  id: 'm7-l3-dont-expose-too-early',
  moduleId: 'm7',
  order: 3,
  title: 'Don’t expose your hand too early',
  objectives: [
    'Name the costs of claiming a discard',
    'Recognise when a claim is worth it',
    'Pass when a claim would not bring you closer to winning',
  ],
  explanation: [
    {
      text: 'Claiming a discard feels like progress, but it has a price. The set you make becomes an {term:exposed-set}: it lies face up for everyone to see, and you can never change it again.',
    },
    {
      text: 'Exposing also costs points. A concealed Pung scores twice as much as an exposed one, and a hand that wins without claiming any set before the winning tile has its whole score doubled. Other players can also see what you are collecting.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Concealed: more points', tiles: h('b6 b6 b6'), meld: 'concealed' },
          { label: 'Exposed: everyone sees it', tiles: h('b6 b6 b6'), meld: 'exposed' },
        ],
      },
    },
    {
      text: 'So claim when it really helps. A claim is worth it when it completes your hand, when it makes a Pung of Dragons or of your own or the prevailing wind (which scores extra), or when it brings your hand a step closer to ready.',
    },
    {
      text: 'Pass when it would not. If the tile only swaps one set for another, or breaks up a pair you need, you gain nothing and show your hand. Another copy of it may still come to you from the wall.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'tray', groups: [{ tiles: h('c1 c2 c3 b4 b5 b6 d2 d3 d4 E E S N') }] },
        caption: 'Your hand. East, on your left, discards the 1 of Dots.',
      },
      {
        state: {
          kind: 'tray',
          groups: [
            { label: 'You already have', tiles: h('d2 d3 d4'), highlight: true },
            { label: 'Claiming would make', tiles: h('d1 d2 d3'), meld: 'exposed' },
            { label: 'and leave', tiles: h('d4') },
          ],
        },
        caption:
          'You could claim it for a Chow with your 2 and 3. But that only swaps 2-3-4 for 1-2-3 and leaves the 4 alone.',
      },
      {
        state: { kind: 'tray', groups: [{ tiles: h('c1 c2 c3 b4 b5 b6 d2 d3 d4 E E S N') }] },
        caption:
          'Your hand would be no closer to winning, and part of it would be exposed. Pass, and keep it concealed.',
      },
      {
        state: {
          kind: 'tray',
          groups: [{ label: 'Worth claiming', tiles: h('Rd Rd Rd'), meld: 'exposed' }],
        },
        caption:
          'By contrast, with a pair of Red Dragons, claim a Red Dragon at once: that Pung scores extra.',
      },
    ],
  },
  exercise: {
    ...claim(
      'East, on your left, discards the 1 of Dots. You could claim it for a Chow. Do you?',
      'c1 c2 c3 b4 b5 b6 d2 d3 d4 E E S N',
      'd1',
      'east',
      'pass',
      ['Which tiles would the Chow use?', 'Would your hand be any closer to winning afterwards?'],
    ),
    successText: 'Patience: your hand stays concealed and just as close to winning.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      claimQ('m7-l3-q1', 'c1 c2 c3 b4 b5 b6 d2 d3 Rd Rd S W N', 'Rd', 'west', 'pung', [
        'What does a Pung of Dragons score?',
      ]),
      claimQ('m7-l3-q2', 'c1 c2 c3 b4 b5 b6 d2 d3 E E S W N', 'd4', 'east', 'chow', [
        'Would 2-3-4 of Dots bring you a step closer?',
      ]),
      claimQ('m7-l3-q3', 'c1 c2 c3 b4 b5 b6 d7 d8 d9 c5 c5 d2 d3', 'c5', 'west', 'pass', [
        'Your hand is already ready. Would a Pung make it any closer?',
      ]),
      mcq(
        'm7-l3-q4',
        'Which of these is a cost of claiming a discard?',
        ['What happens to the set you make?'],
        [
          'Everyone can see the set, and you can never change it',
          true,
          'Right: and an exposed set scores less than a concealed one.',
        ],
        [
          'You miss your next turn',
          false,
          'You do not miss a turn. After claiming, you discard and play goes on from you.',
        ],
        ['You must draw an extra tile', false, 'Only a Kong gives you an extra (loose) tile.'],
      ),
      mcq(
        'm7-l3-q5',
        'Compared with an exposed Pung, how many points does a concealed Pung of the same tiles score?',
        ['Concealed sets are rewarded.'],
        ['Twice as many', true, 'Right: for example 4 instead of 2 for a Pung of 5s.'],
        ['The same', false, 'Concealed Pungs score double.'],
        ['Half as many', false, 'It is the other way round: concealed Pungs score double.'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.CLAIM_CHOW_FROM_LEFT, RULE_IDS.SCORE_PUNG, RULE_IDS.DOUBLE_CONCEALED],
};
