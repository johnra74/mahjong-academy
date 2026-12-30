/**
 * Hand-written validators (research R10). Each one copies only the documented fields, so unknown
 * keys can never be stored (S-5), and keeps whatever is valid when some parts are not (S-3).
 */
import { DEFAULT_SETTINGS } from '@/domain/settings';
import type { Pace, Settings } from '@/domain/settings';
import { SEATS } from '@/domain/tiles';
import type { Seat, TileId } from '@/domain/tiles';
import { isHandState } from '@/engine/game/session';
import type { GameSnapshot, PracticeSession } from '@/engine/game/session';
import type { Game, HandState } from '@/engine/game/types';
import type { LearnerProgress, LessonRecord, ModuleId } from '@/learning/content/types';
import { isRuleSetId } from '@/engine/rules/registry';
import type { RuleSetId } from '@/engine/rules/types';
import type { Sanitizer } from './envelope';

const MODULE_IDS: readonly ModuleId[] = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'hk'];
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isNat = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0;

export function sanitizeLessonRecord(v: unknown): LessonRecord | null {
  if (!isObject(v)) return null;
  if (v.status !== 'inProgress' && v.status !== 'completed') return null;
  if (!isNat(v.attempts)) return null;
  if (!Array.isArray(v.wrongQuestionIds) || !v.wrongQuestionIds.every((q) => typeof q === 'string'))
    return null;
  const record: LessonRecord = {
    status: v.status,
    attempts: v.attempts,
    wrongQuestionIds: [...v.wrongQuestionIds],
  };
  if (v.bestScore !== undefined) {
    if (typeof v.bestScore !== 'number' || !(v.bestScore >= 0 && v.bestScore <= 1)) return null;
    record.bestScore = v.bestScore;
  }
  if (v.lastStep !== undefined) {
    if (!isNat(v.lastStep)) return null;
    record.lastStep = v.lastStep;
  }
  return record;
}

export function sanitizeProgress(defaultVersion: string): Sanitizer<LearnerProgress> {
  return (data) => {
    if (!isObject(data)) return null;
    let dropped = false;
    const lessons: LearnerProgress['lessons'] = {};
    if (isObject(data.lessons)) {
      for (const [id, rec] of Object.entries(data.lessons)) {
        const clean = sanitizeLessonRecord(rec);
        if (clean) lessons[id] = clean;
        else dropped = true;
      }
    } else if (data.lessons !== undefined) dropped = true;

    const modulesTestedOut: ModuleId[] = [];
    if (Array.isArray(data.modulesTestedOut)) {
      for (const m of data.modulesTestedOut) {
        if (MODULE_IDS.includes(m as ModuleId)) modulesTestedOut.push(m as ModuleId);
        else dropped = true;
      }
    }

    const value: LearnerProgress = {
      lessons,
      modulesTestedOut,
      contentVersion:
        typeof data.contentVersion === 'string' ? data.contentVersion : defaultVersion,
    };
    const pos = data.currentPosition;
    if (pos !== undefined) {
      if (isObject(pos) && typeof pos.lessonId === 'string' && isNat(pos.step)) {
        value.currentPosition = { lessonId: pos.lessonId, step: pos.step };
      } else dropped = true;
    }
    return { value, dropped };
  };
}

export const sanitizeSettings: Sanitizer<Settings> = (data) => {
  if (!isObject(data)) return null;
  let dropped = false;
  const paces: readonly Pace[] = ['slow', 'normal', 'fast'];
  const value: Settings = { ...DEFAULT_SETTINGS };
  if (paces.includes(data.pace as Pace)) value.pace = data.pace as Pace;
  else dropped = true;
  if (typeof data.coachingInPlay === 'boolean') value.coachingInPlay = data.coachingInPlay;
  else dropped = true;
  if (data.reducedMotionOverride !== undefined) {
    if (typeof data.reducedMotionOverride === 'boolean')
      value.reducedMotionOverride = data.reducedMotionOverride;
    else dropped = true;
  }
  if (data.ruleSets !== undefined) {
    // Only known rule sets are kept; anything else falls back to Chinese Classical (S-3).
    const r = isObject(data.ruleSets) ? data.ruleSets : {};
    const pick = (x: unknown): RuleSetId => (isRuleSetId(x) ? x : 'chinese-classical');
    value.ruleSets = { practice: pick(r.practice), play: pick(r.play) };
    if (!isRuleSetId(r.practice) || !isRuleSetId(r.play)) dropped = true;
  }
  return { value, dropped };
};

/** A store's value must belong to the rule set its key is for (HS-5). */
export function forRuleSet<T>(
  sanitize: Sanitizer<T>,
  ruleSetOf: (value: T) => RuleSetId | undefined,
  ruleSet: RuleSetId,
): Sanitizer<T> {
  return (data) => {
    const clean = sanitize(data);
    if (!clean) return null;
    const own = ruleSetOf(clean.value);
    return own === undefined || own === ruleSet ? clean : null;
  };
}

const PACES: readonly Pace[] = ['slow', 'normal', 'fast'];

/** A saved practice hand (FR-040). A broken hand cannot be repaired, so it is dropped whole. */
export const sanitizePractice: Sanitizer<PracticeSession | null> = (data) => {
  if (data === null) return { value: null, dropped: false };
  if (!isObject(data) || !isHandState(data.hand) || !Array.isArray(data.handOrder)) return null;
  const hand = data.hand;
  const own = hand.players[humanSeat(hand)].concealed;
  // The order must be a permutation of the learner's tiles; if not, fall back to the hand itself.
  const order = data.handOrder as TileId[];
  const sameTiles = order.length === own.length && own.every((t) => order.includes(t));
  const undo = Array.isArray(data.undoStack) ? data.undoStack.filter(isHandState) : [];
  const value: PracticeSession = {
    hand,
    handOrder: sameTiles ? order : [...own],
    undoStack: undo,
    coachingOn: typeof data.coachingOn === 'boolean' ? data.coachingOn : true,
    pace: PACES.includes(data.pace as Pace) ? (data.pace as Pace) : 'normal',
  };
  const dropped =
    !sameTiles ||
    undo.length !== (Array.isArray(data.undoStack) ? data.undoStack.length : -1) ||
    typeof data.coachingOn !== 'boolean' ||
    !PACES.includes(data.pace as Pace);
  return { value, dropped };
};

function humanSeat(hand: HandState): Seat {
  return SEATS.find((x) => hand.players[x].controller === 'human') ?? 'east';
}

const isSeat = (x: unknown): x is Seat => SEATS.includes(x as Seat);

/**
 * A saved game (S-6). The running scores and hand counters must be intact, or the game is dropped
 * whole; a damaged current hand is dealt again from the game's seed. Past results are kept if they
 * look like results, otherwise cleared (they are only shown, never used to compute scores).
 */
export const sanitizeGame: Sanitizer<GameSnapshot | null> = (data) => {
  if (data === null) return { value: null, dropped: false };
  if (!isObject(data) || !isObject(data.game)) return null;
  const g = data.game;
  const scores = g.scores;
  if (
    (g.length !== 'full' && g.length !== 'eastOnly') ||
    (g.status !== 'inProgress' && g.status !== 'finished') ||
    typeof g.id !== 'string' ||
    !Number.isInteger(g.seed) ||
    !isSeat(g.humanSeat) ||
    !isSeat(g.roundWind) ||
    !isSeat(g.dealer) ||
    !isNat(g.handNumber) ||
    !isNat(g.dealerPassesInRound) ||
    g.dealerPassesInRound > 3 ||
    !isObject(scores) ||
    !SEATS.every((x) => Number.isFinite(scores[x]))
  )
    return null;
  const results = Array.isArray(g.results)
    ? g.results.filter((r) => isObject(r) && isNat(r.handNumber) && isObject(r.outcome))
    : [];
  const hand = isHandState(g.currentHand) ? g.currentHand : undefined;
  const game = { ...g, results } as unknown as Game;
  if (hand) game.currentHand = hand;
  else delete game.currentHand;
  const own = hand ? hand.players[game.humanSeat].concealed : [];
  const order = Array.isArray(data.handOrder) ? (data.handOrder as TileId[]) : [];
  const sameTiles = order.length === own.length && own.every((t) => order.includes(t));
  const dropped =
    !sameTiles ||
    results.length !== (Array.isArray(g.results) ? g.results.length : -1) ||
    (g.currentHand !== undefined && !hand);
  return { value: { game, handOrder: sameTiles ? order : [...own] }, dropped };
};
