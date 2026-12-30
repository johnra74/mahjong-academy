/**
 * Computes the correct answers for engine- or domain-graded exercises, and checks content claims
 * (lint L-7, constitution III.5). Each story that adds a rules capability extends these.
 */
import { belongsTo } from '@/domain/tiles';
import type { TileGroupKey, TileKindId } from '@/domain/tiles';
import type { RuleSet } from '@/engine/rules/types';
import type { ContentClaims, Exercise, LessonHand } from '../content/types';
import { DEFAULT_LESSON_RULES } from './lessonRules';

/**
 * The correct answer for an exercise, or undefined when it is authored (multiple choice). It is
 * worked out under the lesson's rule set, never the learner's Practice or Play choice (T049).
 */
export function answerKey(item: Exercise, rules: RuleSet = DEFAULT_LESSON_RULES): unknown {
  switch (item.kind) {
    case 'identifyCategory':
    case 'sortIntoGroups': {
      const options = item.kind === 'identifyCategory' ? item.options : item.groups;
      return Object.fromEntries(item.tiles.map((t) => [t, groupFor(t, options)]));
    }
    case 'isHandComplete': {
      const hands: LessonHand[] = [
        {
          hand: item.hand,
          ...(item.exposed ? { exposed: item.exposed } : {}),
          ...(item.win ? { win: item.win } : {}),
        },
        ...(item.extra ?? []),
      ];
      const keys = hands.map((h) =>
        item.checkMinimum
          ? verifiers.validWin?.(h, rules)
          : verifiers.complete?.(h.exposed ? [...h.hand, ...h.exposed.flat()] : h.hand, rules),
      );
      return item.extra ? keys : keys[0];
    }
    case 'findWaits':
      return verifiers.waits?.(
        item.exposed ? [...item.hand, ...item.exposed.flat()] : item.hand,
        rules,
      )?.kinds;
    default:
      return keyFns[item.kind]?.(item, rules);
  }
}

/** The single listed group a tile belongs to. Throws if none or several match (unsolvable item). */
export function groupFor(tile: TileKindId, options: readonly TileGroupKey[]): TileGroupKey {
  const matches = options.filter((g) => belongsTo(tile, g));
  if (matches.length !== 1) {
    throw new Error(
      `${tile} matches ${matches.length} of the groups [${options.join(', ')}]; it must match exactly one`,
    );
  }
  return matches[0] as TileGroupKey;
}

type KeyFn = (item: Exercise, rules: RuleSet) => unknown;
const keyFns: Partial<Record<Exercise['kind'], KeyFn>> = {};

/** Stories register answer keys for the exercise kinds they add. */
export function registerAnswerKey<K extends Exercise['kind']>(
  kind: K,
  fn: (item: Extract<Exercise, { kind: K }>, rules: RuleSet) => unknown,
): void {
  keyFns[kind] = fn as KeyFn;
}

export interface ClaimVerifiers {
  meldType?: (tiles: TileKindId[]) => ContentClaims['meldType'];
  complete?: (tiles: TileKindId[], rules?: RuleSet) => boolean;
  /** Complete and worth at least the rule set's minimum (`checkMinimum`). */
  validWin?: (hand: LessonHand, rules: RuleSet) => boolean;
  waits?: (
    tiles: TileKindId[],
    rules?: RuleSet,
  ) => { kinds: TileKindId[]; type: 'single' | 'multiple' } | undefined;
  score?: (tiles: TileKindId[]) => number;
}

const verifiers: ClaimVerifiers = {};

/** Stories register engine checks as they become available (US2: meld, complete, waits; US5: score). */
export function registerClaimVerifiers(v: ClaimVerifiers): void {
  Object.assign(verifiers, v);
}

/** Returns a list of problems; empty when every claim matches the engine. */
export function verifyClaims(
  claims: ContentClaims,
  tiles: TileKindId[],
  rules: RuleSet = DEFAULT_LESSON_RULES,
): string[] {
  const problems: string[] = [];
  const need = (name: keyof ClaimVerifiers) => {
    problems.push(`claim "${name}" cannot be verified yet: no engine check is registered`);
  };
  if (claims.meldType !== undefined) {
    if (!verifiers.meldType) need('meldType');
    else if (verifiers.meldType(tiles) !== claims.meldType) {
      problems.push(
        `claims meldType "${claims.meldType}" but the engine says "${verifiers.meldType(tiles)}"`,
      );
    }
  }
  if (claims.complete !== undefined) {
    if (!verifiers.complete) need('complete');
    else if (verifiers.complete(tiles, rules) !== claims.complete)
      problems.push(`claims complete=${claims.complete}, engine disagrees`);
  }
  if (claims.waits !== undefined || claims.waitType !== undefined) {
    if (!verifiers.waits) need('waits');
    else {
      const w = verifiers.waits(tiles, rules);
      if (
        claims.waits &&
        JSON.stringify([...claims.waits].sort()) !== JSON.stringify([...(w?.kinds ?? [])].sort())
      ) {
        problems.push(
          `claims waits [${claims.waits.join(', ')}] but the engine finds [${(w?.kinds ?? []).join(', ')}]`,
        );
      }
      if (claims.waitType && claims.waitType !== w?.type)
        problems.push(`claims a ${claims.waitType} wait, engine says ${w?.type ?? 'none'}`);
    }
  }
  if (claims.score !== undefined) {
    if (!verifiers.score) need('score');
    else if (verifiers.score(tiles) !== claims.score)
      problems.push(`claims score ${claims.score}, engine disagrees`);
  }
  return problems;
}
