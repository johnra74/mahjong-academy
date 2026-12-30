import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { hand } from './shared';

/** Worked example 13 of the Rules Reference: 24 base points, one double, 48. */
export const DRAGON_HAND = hand({
  hand: 'c1 c2 c3 b5 b6 b7 d3 d4 d5 b8 b8',
  exposed: ['Rd Rd Rd'],
  win: 'c1',
  seat: 'south',
});

/** All Pungs, concealed, in one suit: far over the limit. */
export const CAPPED_HAND = hand({
  hand: 'c1 c1 c1 c3 c3 c3 c5 c5 c5 c9 c9 c9 c7 c7',
  win: 'c1',
  by: 'selfDraw',
  seat: 'west',
});

export const lesson: Lesson = {
  id: 'm8-l1-how-scoring-works',
  moduleId: 'm8',
  order: 1,
  title: 'How scoring works',
  objectives: [
    'Name the three steps of scoring: points, doubles, the limit',
    'Explain why harder hands score more',
    'Follow a score line by line',
  ],
  explanation: [
    {
      text: 'When someone wins, only the winning hand is scored in full. It is done in three steps, always in the same order.',
    },
    {
      text: 'First, add up the {term:base-points}: 20 for going out, plus points for each Pung, Kong and valuable pair, plus points for bonus tiles. Chows score nothing.',
    },
    {
      text: 'Second, count the {term:double|doubles}. Each double multiplies the base points by 2, so two doubles multiply by 4 and three by 8. Doubles reward special features, like a Pung of Dragons.',
    },
    {
      text: 'Third, apply the {term:limit}: no hand can score more than 1,000. Hard hands with many doubles reach it quickly, so the limit keeps games friendly.',
    },
    {
      text: 'Why score at all? Harder hands are rarer, so they pay more. A quick hand of Chows pays little; a hand of Pungs of honours pays a lot. You choose how ambitious to be.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: DRAGON_HAND, stepped: true },
        caption:
          'South went out with a Pung of Red Dragons. Press "Next line" to work it out: 24 base points, one double, so 48.',
        claims: { score: 48 },
      },
      {
        state: { kind: 'score', scored: CAPPED_HAND },
        caption:
          'A very hard hand: 46 base points and 5 doubles make 1,472, over the limit, so it scores 1,000.',
        claims: { score: 1000 },
      },
    ],
  },
  exercise: {
    kind: 'multipleChoice',
    prompt: 'In which order is a winning hand scored?',
    hints: ['The limit is the very last thing you check.'],
    options: [
      {
        id: 'a',
        text: 'Base points, then doubles, then the limit',
        correct: true,
        feedback: 'Right: add the points, multiply by 2 for each double, then cap at 1,000.',
      },
      {
        id: 'b',
        text: 'Doubles, then base points, then the limit',
        correct: false,
        feedback: 'The doubles multiply the base points, so the points come first.',
      },
      {
        id: 'c',
        text: 'The limit, then base points, then doubles',
        correct: false,
        feedback: 'The limit caps the finished score, so it comes last.',
      },
    ],
    successText: 'That order never changes.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm8-l1-q1',
        'How many points does going out (winning) earn before anything else?',
        ['It is the same for every winning hand.'],
        ['20', true, 'Right: every winning hand starts with 20.'],
        ['10', false, 'Going out is worth 20.'],
        ['0', false, 'Going out is worth 20 points.'],
      ),
      mcq(
        'm8-l1-q2',
        'A hand has 30 base points and 2 doubles. What does it score?',
        ['Each double multiplies by 2.'],
        ['120', true, 'Right: 30 × 2 × 2 = 120.'],
        ['60', false, 'That is one double. Two doubles multiply by 4.'],
        ['32', false, 'Doubles multiply; they are not added.'],
      ),
      mcq(
        'm8-l1-q3',
        'A hand works out at 1,600. What does it score?',
        ['Is there a highest score?'],
        ['1,000', true, 'Right: the limit caps every score at 1,000.'],
        ['1,600', false, 'No hand can score more than the limit, 1,000.'],
      ),
      mcq(
        'm8-l1-q4',
        'How many points does a Chow add?',
        ['Chows are the easiest sets to make.'],
        ['None', true, 'Right: a Chow scores 0 points.'],
        ['2', false, 'Chows score 0; Pungs score points.'],
      ),
      mcq(
        'm8-l1-q5',
        'Why do harder hands score more?',
        ['Think about how often they happen.'],
        ['They are rarer, so they are rewarded', true, 'Right.'],
        ['They use more tiles', false, 'Every winning hand uses 14 tiles (plus Kongs).'],
      ),
    ],
  },
  introducesTerms: ['base-points', 'double', 'limit'],
  ruleRefs: [RULE_IDS.SCORE_CALCULATION, RULE_IDS.SCORE_DOUBLES, RULE_IDS.LIMIT],
};
