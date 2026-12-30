import { RULE_IDS } from '@/engine/rules/ruleIds';
import { mcq } from '../helpers';
import type { Lesson } from '../types';
import { BONUS_CHAIN_SEED } from './shared';

export const lesson: Lesson = {
  id: 'm4-l4-bonus-tiles-at-the-deal',
  moduleId: 'm4',
  order: 4,
  title: 'Flowers and Seasons at the deal',
  objectives: ['Set bonus tiles aside after the deal', 'Replace them, again and again if needed'],
  explanation: [
    {
      text: 'In Module 2 you met the Flowers and Seasons: {term:bonus-tile|bonus tiles} that are never part of your hand. After the deal, starting with East, each player puts every bonus tile face up beside their hand.',
    },
    {
      text: 'For each one set aside, the player takes a replacement from the {term:loose-tiles}, so they still have 13 tiles (14 for East). If a replacement is another bonus tile, it is set aside and replaced too, until no bonus tile is left in anyone’s hand.',
      visual: { kind: 'setup', seed: BONUS_CHAIN_SEED, step: 'replaceBonus' },
    },
    {
      text: 'During play it works the same way: draw a Flower or Season, set it aside straight away and draw a loose tile instead. Bonus tiles add to your score.',
    },
  ],
  demonstration: {
    steps: [
      {
        state: { kind: 'setup', seed: BONUS_CHAIN_SEED, step: 'deal' },
        caption: 'Look at your hand: you have been dealt the Autumn Season.',
      },
      {
        state: { kind: 'setup', seed: BONUS_CHAIN_SEED, step: 'replaceBonus' },
        caption:
          'You set it aside and take a loose tile. It is the Orchid, another bonus tile, so you set that aside and take another. Now your hand has no bonus tiles.',
      },
    ],
  },
  exercise: {
    kind: 'setupStep',
    prompt: 'Deal the tiles, then deal with the bonus tiles.',
    hints: ['Bonus tiles can only be set aside once they have been dealt.'],
    seed: BONUS_CHAIN_SEED,
    steps: ['deal', 'replaceBonus', 'dealerFirstTurn'],
    successText: 'Every bonus tile is set aside and replaced.',
  },
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm4-l4-q1',
        'You are dealt a Flower. What do you do?',
        ['Bonus tiles are never part of a hand.'],
        ['Set it aside face up and take a loose tile', true, 'Right.'],
        [
          'Keep it in your hand',
          false,
          'Bonus tiles never stay in your hand. Set it aside and take a loose tile.',
        ],
        ['Discard it', false, 'It is not discarded: set it aside face up and take a loose tile.'],
      ),
      mcq(
        'm4-l4-q2',
        'Your replacement tile is a Season. What now?',
        ['The same rule again.'],
        [
          'Set it aside too and take another loose tile',
          true,
          'Yes: repeat until no bonus tile is left.',
        ],
        ['Keep it this time', false, 'Never: set it aside and replace it again.'],
      ),
      mcq(
        'm4-l4-q3',
        'Who replaces bonus tiles first after the deal?',
        ['The same player who plays first.'],
        ['East', true, 'Right, then South, West and North.'],
        ['Whoever has the most', false, 'East goes first, then round the table.'],
      ),
      mcq(
        'm4-l4-q4',
        'Where do replacement tiles come from?',
        ['They sit behind the break.'],
        ['The loose tiles', true, 'Right.'],
        ['Another player’s hand', false, 'Replacements come from the loose tiles.'],
      ),
      mcq(
        'm4-l4-q5',
        'You draw a Flower in the middle of the game. What do you do?',
        ['It works just like at the deal.'],
        ['Set it aside and take a loose tile, then carry on', true, 'Right.'],
        [
          'Your turn ends',
          false,
          'Your turn goes on: set it aside, take a loose tile, then carry on.',
        ],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.SETUP_BONUS_REPLACE],
};
