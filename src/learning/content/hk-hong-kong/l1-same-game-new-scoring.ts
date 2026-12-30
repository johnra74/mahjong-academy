import { HK_RULES } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { h, hkHand, validWinQ, winHand } from './shared';

/** Concealed, All Chows, no Flowers or Seasons: exactly 3 faan (Rules Reference HK-EX-01). */
export const PLAIN_WIN = {
  hand: 'c1 c2 c3 c4 c5 c6 b2 b3 b4 d6 d7 d8 b9 b9',
  win: 'd8',
  seat: 'south',
} as const;

/** The same shape with one Chow exposed and a stranger's Flower: only 1 faan. */
export const CHICKEN = {
  hand: 'c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9',
  exposed: ['c4 c5 c6'],
  win: 'd8',
  seat: 'south',
  bonus: ['flower-chrysanthemum'],
} as const;

/** An exposed Pung of Red Dragons, self-drawn, no bonus tiles: 3 faan. */
const DRAGON_SELF_DRAWN = {
  hand: 'c1 c2 c3 b2 b3 b4 d6 d7 d8 b9 b9',
  exposed: ['Rd Rd Rd'],
  win: 'd8',
  by: 'selfDraw',
  seat: 'south',
} as const;

export const lesson: Lesson = {
  id: 'hk-l1-same-game-new-scoring',
  moduleId: 'hk',
  order: 1,
  ruleSet: 'hong-kong',
  title: 'Same game, new scoring',
  objectives: [
    'Say what stays the same under the Hong Kong rules and what changes',
    'Explain what faan are',
    'Tell a valid win from a complete hand worth too little',
  ],
  explanation: [
    {
      text: 'Same: the 144 tiles, building the wall, the deal, the turns, every claim, and a winning hand of four sets and a pair. Different: how a winning hand is valued, and one new rule about when you may win. This module teaches only the differences.',
    },
    {
      text: 'Under the Hong Kong rules a winning hand is valued in {term:faan}. Each pattern it shows earns some faan: for example, a {term:concealed} hand earns 1, a hand of nothing but Chows earns 1, and a Pung of Dragons earns 1. The faan add up to the hand’s total.',
    },
    {
      text: 'Here is the big new rule: a complete hand must be worth at least 3 faan to win. This is the {term:minimum-faan}. A complete hand worth less is a {term:chicken-hand}: you may not declare it. Keep playing, and build it into something worth more.',
      visual: {
        kind: 'tray',
        groups: [
          { label: 'Concealed', tiles: winHand(CHICKEN).hand },
          { label: 'Exposed', tiles: h('c4 c5 c6'), meld: 'exposed' },
        ],
        caption: 'Complete, with one Chow exposed: only 1 faan, so not a win.',
      },
    },
    {
      text: 'At the other end there is a ceiling. The most a hand can be worth is 10 faan, the {term:hk-limit}. A hand whose patterns add up to more still counts as 10.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'score', scored: hkHand(PLAIN_WIN) },
        caption:
          'Concealed, all Chows and no Flowers or Seasons: 1 + 1 + 1 = 3 faan. Just enough to win.',
      },
      {
        state: { kind: 'score', scored: hkHand(CHICKEN) },
        caption:
          'The same sets with one Chow exposed and someone else’s Flower: only 1 faan. A complete hand, but not a win.',
      },
    ],
  },
  exercise: {
    kind: 'isHandComplete',
    checkMinimum: true,
    prompt: 'Is each hand a valid win under the Hong Kong rules?',
    hints: [
      'First check that the hand is four sets and a pair.',
      'Then count its faan: is it at least 3?',
    ],
    ...winHand(PLAIN_WIN),
    extra: [winHand(CHICKEN), winHand(DRAGON_SELF_DRAWN)],
    expected: [true, false, true],
    successText: 'A valid win is complete and worth at least 3 faan.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'hk-l1-q1',
        'Which of these is different under the Hong Kong rules?',
        ['Think about what happens after the hand is complete.'],
        ['How a winning hand is valued', true, 'Right: hands are valued in faan.'],
        ['Which claims you may make', false, 'Claims work just as before.'],
        ['How many tiles you are dealt', false, 'The deal is the same: 13 tiles, 14 for East.'],
      ),
      mcq(
        'hk-l1-q2',
        'What is the least a complete hand must be worth to win?',
        ['It is the new rule of this lesson.'],
        ['3 faan', true, 'Right: the minimum is 3 faan.'],
        ['1 faan', false, 'One faan is not enough: you need 3.'],
        ['10 faan', false, '10 faan is the most a hand can be worth, not the least.'],
      ),
      validWinQ('hk-l1-q3', PLAIN_WIN, true, ['Is it concealed? Is every set a Chow?']),
      validWinQ('hk-l1-q4', CHICKEN, false, ['One Chow is exposed, so the hand is not concealed.']),
      mcq(
        'hk-l1-q5',
        'A hand’s patterns add up to 12 faan. What is it worth?',
        ['Is there a ceiling?'],
        ['10 faan', true, 'Right: 10 faan is the limit.'],
        ['12 faan', false, 'No hand is worth more than the limit of 10.'],
      ),
    ],
  },
  introducesTerms: ['faan', 'minimum-faan', 'chicken-hand', 'hk-limit'],
  ruleRefs: [
    HK_RULES.HAND_FOUR_SETS_PAIR,
    HK_RULES.FAAN_COUNTING,
    HK_RULES.WIN_MINIMUM_FAAN,
    HK_RULES.LIMIT,
  ],
};
