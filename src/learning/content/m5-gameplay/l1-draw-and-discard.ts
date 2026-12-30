import { RULE_IDS } from '@/engine/rules/ruleIds';
import { h, mcq } from '../helpers';
import type { Lesson } from '../types';
import { claimItem, claimQ } from './shared';

const table = (
  turn: 'east' | 'south' | 'west' | 'north',
  discards: Partial<Record<'east' | 'south' | 'west' | 'north', string>>,
) => ({
  kind: 'table' as const,
  table: {
    viewSeat: 'south' as const,
    dealer: 'east' as const,
    wall: { remaining: 70 },
    turn,
    seats: {
      east: { hand: 13, discards: h(discards.east ?? '') },
      south: { label: 'You', hand: 13, discards: h(discards.south ?? '') },
      west: { hand: 13, discards: h(discards.west ?? '') },
      north: { hand: 13, discards: h(discards.north ?? '') },
    },
  },
});

export const lesson: Lesson = {
  id: 'm5-l1-draw-and-discard',
  moduleId: 'm5',
  order: 1,
  title: 'Draw and discard',
  objectives: ['Follow the turn cycle: draw, think, discard', 'Know where discards go'],
  explanation: [
    {
      text: 'Every turn has three parts. First, {term:draw} the next tile from the wall. Second, look at your hand and decide which tile you need least. Third, {term:discard} that tile face up in front of you.',
    },
    {
      text: 'You hold 13 tiles between turns. After drawing you have 14; after discarding you are back to 13. Discards stay face up in the order they were thrown, so everyone can see them.',
    },
    {
      text: 'Then play passes to the next player round the table: East, South, West, North. Only the player whose turn it is may draw or discard.',
    },
  ],
  demonstration: {
    steps: [
      { state: table('east', {}), caption: 'East has 14 tiles and starts by discarding.' },
      {
        state: table('south', { east: 'N' }),
        caption: 'East discards the North Wind. Now it is your turn as South: draw a tile.',
      },
      {
        state: table('west', { east: 'N', south: 'c9' }),
        caption: 'You discard the 9 of Characters. West’s turn.',
      },
      {
        state: table('north', { east: 'N', south: 'c9', west: 'Wd' }),
        caption: 'West draws and discards the White Dragon. Then North, and round again.',
      },
    ],
  },
  exercise: claimItem(
    'West has just discarded the 9 of Bamboo. Nothing in your hand goes with it. What do you do?',
    'b9',
    'west',
    'north',
    'c2 c5 d3 d7 S W Gd',
    [
      'Can any of your tiles make a set with the 9 of Bamboo?',
      'If you cannot use a discard, you let it go.',
    ],
    { successText: 'You pass, and it is your turn to draw from the wall.' },
  ),
  knowledgeCheck: {
    passThreshold: 0.8,
    questions: [
      mcq(
        'm5-l1-q1',
        'What do you do first on your turn?',
        ['Where do new tiles come from?'],
        ['Draw a tile from the wall', true, 'Right.'],
        ['Discard a tile', false, 'First you draw, then you discard.'],
      ),
      mcq(
        'm5-l1-q2',
        'How many tiles do you hold just after drawing?',
        ['13 plus one.'],
        ['14', true, 'Right.'],
        ['13', false, 'You have 13 between turns, so 14 just after drawing.'],
      ),
      mcq(
        'm5-l1-q3',
        'Where does your discard go?',
        ['Everyone should see it.'],
        ['Face up in front of you, after your earlier discards', true, 'Right.'],
        ['Back into the wall', false, 'Discards go face up in front of you, in order.'],
      ),
      mcq(
        'm5-l1-q4',
        'It is South’s turn. May you, as West, discard now?',
        ['Only one player acts at a time.'],
        ['No: only South may draw or discard', true, 'Right.'],
        ['Yes', false, 'Only the player whose turn it is may draw or discard.'],
      ),
      claimQ(
        'm5-l1-q5',
        'South discards the Red Dragon. You hold no Red Dragon. What do you do?',
        'Rd',
        'south',
        'west',
        'c1 c2 b5 d8 d9 E',
        ['Is there anything to make a set with?'],
      ),
    ],
  },
  introducesTerms: [],
  ruleRefs: [RULE_IDS.TURN_DRAW, RULE_IDS.TURN_DISCARD, RULE_IDS.TURN_NOT_YOUR_TURN],
};
