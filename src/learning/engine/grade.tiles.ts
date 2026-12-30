/**
 * Graders for the tile exercises taught in US1 (identifyCategory, matchIdentical,
 * sortIntoGroups). Answers come from the tile definitions, never from authored data (R14).
 */
import { GROUP_LABELS } from '@/domain/tiles';
import type { TileGroupKey, TileKindId } from '@/domain/tiles';
import type { Explanation } from '@/coach/explanation';
import { groupFor } from './answerKey';
import { registerGrader } from './grade';
import type { GradeResult } from './grade';

/** How to recognise each group, used to explain wrong answers. */
export const GROUP_WHY: Record<TileGroupKey, string> = {
  suit: 'Suit tiles have a number from 1 to 9 and belong to Characters, Bamboo or Dots.',
  numbered: 'Numbered tiles are the suit tiles: Characters, Bamboo and Dots, ranked 1 to 9.',
  honor: 'Honor tiles are the Winds and Dragons. They have no number.',
  bonus: 'Bonus tiles are the Flowers and Seasons. There is only one of each.',
  characters: 'Characters tiles show a Chinese number above a red character.',
  bamboo: 'Bamboo tiles show sticks of bamboo; the 1 of Bamboo shows a bird.',
  dots: 'Dots tiles show round circles.',
  wind: 'Wind tiles show a single black character for East, South, West or North.',
  dragon: 'Dragon tiles show a red character, a green character, or a blue frame for White.',
  flower: 'Flowers show the name of a plant in red with a number from 1 to 4.',
  season: 'Seasons show the name of a season in blue with a number from 1 to 4.',
};

const label = (g: TileGroupKey) => GROUP_LABELS[g];

function gradeGroup(
  tiles: readonly TileKindId[],
  options: readonly TileGroupKey[],
  tile: TileKindId,
  chosen: TileGroupKey,
  templates: { correct: string; wrong: string },
): GradeResult {
  if (!tiles.includes(tile)) throw new Error(`${tile} is not in this exercise`);
  const actual = groupFor(tile, options);
  const correct = actual === chosen;
  const feedback: Explanation = correct
    ? { templateId: templates.correct, tiles: [tile], params: { group: label(actual) } }
    : {
        templateId: templates.wrong,
        tiles: [tile],
        params: { actual: label(actual), chosen: label(chosen), why: GROUP_WHY[actual] },
      };
  return { correct, feedback: [feedback], revealed: actual };
}

registerGrader('identifyCategory', (item, answer) =>
  gradeGroup(item.tiles, item.options, answer.tile, answer.group, {
    correct: 'tiles.category.correct',
    wrong: 'tiles.category.wrong',
  }),
);

registerGrader('sortIntoGroups', (item, answer) =>
  gradeGroup(item.tiles, item.groups, answer.tile, answer.group, {
    correct: 'tiles.sort.correct',
    wrong: 'tiles.sort.wrong',
  }),
);

registerGrader('matchIdentical', (item, answer) => {
  for (const t of [answer.a, answer.b])
    if (!item.tiles.includes(t)) throw new Error(`${t} is not in this exercise`);
  const correct = answer.a === answer.b;
  return {
    correct,
    feedback: [
      correct
        ? { templateId: 'tiles.match.correct', tiles: [answer.a] }
        : { templateId: 'tiles.match.wrong', tiles: [answer.a, answer.b] },
    ],
  };
});
