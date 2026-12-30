import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { completeQ } from '../m6-winning-hand/shared';
import { CAPPED_HAND } from './l1-how-scoring-works';
import { hand } from './shared';

export const ORPHANS = 'c1 c9 b1 b9 d1 d9 E S W N Rd Gd Wd Rd';
const GATES = 'b1 b1 b1 b2 b3 b4 b5 b6 b7 b8 b9 b9 b9 b5';
const HONOURS = 'E E E S S S Rd Rd Rd Gd Gd Gd N N';

export const lesson: Lesson = {
  id: 'm8-l5-limit-hands',
  moduleId: 'm8',
  order: 5,
  title: 'Limit hands',
  objectives: ['Recognise the six limit hands', 'Explain how the limit caps every score'],
  explanation: [
    {
      text: 'A few hands are so rare that they score the {term:limit}, 1,000, outright, with no counting. These are the {term:limit-hand|limit hands}.',
    },
    {
      text: 'Thirteen Orphans: one of each 1 and 9, each Wind and each Dragon, plus a second copy of any one of them. It is the only winning hand that is not four sets and a pair.',
      visual: {
        kind: 'tray',
        groups: [{ tiles: h(ORPHANS), claims: { complete: true } }],
        caption: 'Thirteen Orphans.',
      },
    },
    {
      text: 'All Honours: every set and the pair are Winds and Dragons. Four Kongs: four Kongs and a pair. Nine Gates: a concealed 1-1-1-2-3-4-5-6-7-8-9-9-9 of one suit, plus any tile of that suit.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'All Honours', tiles: h(HONOURS), claims: { complete: true } },
          { label: 'Nine Gates', tiles: h(GATES), claims: { complete: true } },
        ],
      },
    },
    {
      text: 'Two depend on luck at the start. Heavenly Hand: East wins with the dealt hand, before discarding. Earthly Hand: another player wins on East’s first discard. Any other hand that works out above 1,000 is simply capped at 1,000.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: {
          kind: 'score',
          scored: hand({ hand: ORPHANS, win: 'Rd', by: 'selfDraw', seat: 'north' }),
        },
        caption: 'Thirteen Orphans scores the limit, 1,000, without counting points.',
        claims: { score: 1000 },
      },
      {
        state: { kind: 'score', scored: CAPPED_HAND },
        caption: 'Not a limit hand, but it works out at 1,472, so the limit caps it at 1,000 too.',
        claims: { score: 1000 },
      },
    ],
  },
  exercise: {
    kind: 'isHandComplete',
    prompt: 'Is this a winning hand?',
    hints: [
      'It is not four sets and a pair. Is it a limit hand?',
      'Check for every 1, 9, Wind and Dragon.',
    ],
    hand: h(ORPHANS),
    expected: true,
    successText: 'Thirteen Orphans: the limit, 1,000.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      completeQ('m8-l5-q1', 'c1 c9 b1 b9 d1 d9 E S W N Rd Gd c2 Rd', [
        'Is every 1, 9, Wind and Dragon there?',
      ]),
      completeQ('m8-l5-q2', HONOURS, ['Look for four sets and a pair.']),
      mcq(
        'm8-l5-q3',
        'What does a limit hand score?',
        ['No counting needed.'],
        ['1,000', true, 'Right: the limit.'],
        ['2,000', false, 'The limit is 1,000.'],
      ),
      mcq(
        'm8-l5-q4',
        'East wins with the 14 tiles dealt, before discarding anything. What is this called?',
        ['It is a gift from heaven.'],
        ['Heavenly Hand', true, 'Right.'],
        ['Earthly Hand', false, 'Earthly Hand is winning on East’s first discard.'],
      ),
      mcq(
        'm8-l5-q5',
        'A hand works out at 40 × 2⁵ = 1,280. What does it score?',
        ['Is there a cap?'],
        ['1,000', true, 'Right: every score is capped at the limit.'],
        ['1,280', false, 'Scores above 1,000 are capped at 1,000.'],
      ),
    ],
  },
  introducesTerms: ['limit-hand'],
  ruleRefs: [
    RULE_IDS.LIMIT,
    RULE_IDS.LIMIT_THIRTEEN_ORPHANS,
    RULE_IDS.LIMIT_HEAVENLY,
    RULE_IDS.LIMIT_EARTHLY,
    RULE_IDS.LIMIT_FOUR_KONGS,
    RULE_IDS.LIMIT_ALL_HONOURS,
    RULE_IDS.LIMIT_NINE_GATES,
  ],
};
