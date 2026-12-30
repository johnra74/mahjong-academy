import { h } from '../helpers';
import type { MeldType } from '@/engine/rules/types';
import type { Question } from '../types';

/** A build-a-set question. */
export function buildQ(
  id: string,
  target: MeldType | 'any',
  tray: string,
  hints: string[],
  prompt?: string,
): Question {
  const name = {
    pair: 'a Pair',
    pung: 'a Pung',
    chow: 'a Chow',
    kong: 'a Kong',
    any: 'any valid set',
  }[target];
  return {
    id,
    kind: 'buildMeld',
    prompt: prompt ?? `Build ${name} from these tiles.`,
    hints,
    tray: h(tray),
    target,
  };
}
