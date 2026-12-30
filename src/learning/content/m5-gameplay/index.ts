import { mcq } from '../helpers';
import type { Module, ModuleMeta } from '../types';
import { lesson as l1 } from './l1-draw-and-discard';
import { lesson as l2 } from './l2-claiming-a-discard';
import { lesson as l3 } from './l3-claiming-a-chow';
import { lesson as l4 } from './l4-claiming-a-pung';
import { lesson as l5 } from './l5-kongs-in-play';
import { lesson as l6 } from './l6-priority-and-the-end-of-the-wall';
import { READY, claimQ, contestQ } from './shared';

export const m5: Omit<Module, keyof ModuleMeta | 'available'> = {
  lessons: [l1, l2, l3, l4, l5, l6],
  testOut: {
    passThreshold: 0.8,
    questions: [
      claimQ(
        'm5-t-q1',
        'You are South. East discards the 3 of Bamboo. What do you do?',
        'b3',
        'east',
        'south',
        'b1 b2 d7 N',
        ['East plays before you.'],
      ),
      claimQ(
        'm5-t-q2',
        'You are South. West discards the 3 of Bamboo. What do you do?',
        'b3',
        'west',
        'south',
        'b1 b2 d7 N',
        ['Does West play just before South?'],
      ),
      claimQ(
        'm5-t-q3',
        'You are East. South discards the White Dragon. What do you do?',
        'Wd',
        'south',
        'east',
        'Wd Wd c1 c9',
        ['Two matching tiles.'],
      ),
      claimQ(
        'm5-t-q4',
        'You are North. South discards the 4 of Characters. What do you do?',
        'c4',
        'south',
        'north',
        'c4 c4 c4 b8',
        ['Three matching tiles.'],
      ),
      claimQ(
        'm5-t-q5',
        'You are East. North discards the 5 of Dots. What do you do?',
        'd5',
        'north',
        'east',
        READY,
        ['Does it complete your hand?'],
      ),
      contestQ(
        'm5-t-q6',
        'East discards the 5 of Dots. South calls “Chow!” and West calls “Pung!”. Who gets it?',
        'd5',
        'east',
        [
          { seat: 'south', claim: 'chow', hand: 'd6 d7' },
          { seat: 'west', claim: 'pung', hand: 'd5 d5' },
        ],
        ['Pung or Chow?'],
      ),
      mcq(
        'm5-t-q7',
        'What are the three parts of a turn?',
        ['Start with the wall.'],
        ['Draw, decide, discard', true, 'Right.'],
        ['Discard, draw, decide', false, 'Draw first, then decide, then discard.'],
      ),
      mcq(
        'm5-t-q8',
        'After a Kong, what do you draw?',
        ['From behind the break.'],
        ['A loose tile', true, 'Right.'],
        ['Nothing', false, 'Every Kong earns a loose tile as a replacement.'],
      ),
      mcq(
        'm5-t-q9',
        'Which Kong can be robbed?',
        ['Shown to everyone first.'],
        ['An added Kong', true, 'Right.'],
        ['A concealed Kong', false, 'Only added Kongs can be robbed.'],
      ),
      mcq(
        'm5-t-q10',
        'The wall runs out with no winner. Who deals next?',
        ['Nobody won.'],
        ['The same dealer', true, 'Right: the dealer keeps the deal after a drawn hand.'],
        ['The next player', false, 'After a drawn hand the dealer keeps the deal.'],
      ),
    ],
  },
};
