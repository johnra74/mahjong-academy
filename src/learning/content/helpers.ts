/** Small helpers that keep lesson files readable. */
import { kindId, parseShorthand } from '@/domain/tiles';
import type { TileKindId } from '@/domain/tiles';
import type { MultipleChoiceOption, Question } from './types';

/** Tile kind ids from short strings: t('dot-1', 'dot-2'). */
export const t = (...ids: string[]): TileKindId[] => ids.map(kindId);

type Opt = [text: string, correct: boolean, feedback: string, tiles?: TileKindId[]];

export function options(...opts: Opt[]): MultipleChoiceOption[] {
  return opts.map(([text, correct, feedback, tiles], i) => ({
    id: String.fromCharCode(97 + i),
    text,
    correct,
    feedback,
    ...(tiles ? { tiles } : {}),
  }));
}

/** A multiple-choice question. */
export function mcq(id: string, prompt: string, hints: string[], ...opts: Opt[]): Question {
  return { id, kind: 'multipleChoice', prompt, hints, options: options(...opts) };
}

/**
 * Hand shorthand: h('c1 c2 c3 b5 b5 d7 E E Rd'). c/b/d + rank are Characters, Bamboo and Dots;
 * E S W N are Winds; Rd Gd Wd are the Red, Green and White Dragons.
 */
export const h = (spec: string): TileKindId[] => parseShorthand(spec);

/** Several shorthand groups at once: hs('c1 c2 c3', 'd5 d5'). */
export const hs = (...specs: string[]): TileKindId[][] => specs.map(h);
