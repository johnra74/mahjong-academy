/**
 * Learning content schema (contracts/learning-content.md, data-model.md §4). Lessons are typed
 * data; answers are computed by the engine wherever possible (research R14).
 */
import type { Seat, TileGroupKey, TileKindId } from '@/domain/tiles';
import type { SetupStepId } from '@/engine/game/types';
import type { MeldType, RuleId, RuleSetId, WinMethod } from '@/engine/rules/types';

export type { SetupStepId };

export type ModuleId = 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8' | 'hk';
/** `${moduleId}-${file name}`, for example "m1-l1-what-is-mahjong". */
export type LessonId = string;
export type TermId = string;
export type QuestionId = string;

export interface GlossaryTerm {
  id: TermId;
  term: string;
  definition: string;
  introducedIn: LessonId;
  zh?: string;
  /**
   * The rule set a term belongs to, when it is not shared by every variant (feature 002): Hong
   * Kong terms (zh required, L-11), and Chinese Classical scoring terms such as the 1,000 limit.
   */
  variant?: RuleSetId;
}

/** Facts a lesson states about a hand or group it shows, checked against the engine (L-7). */
export interface ContentClaims {
  complete?: boolean;
  waits?: TileKindId[];
  waitType?: 'single' | 'multiple';
  meldType?: MeldType | 'invalid';
  score?: number;
}

export type TableHighlight = 'wall' | 'hands' | 'discards' | 'melds' | 'dealer' | 'winds' | Seat;

/** A simplified table picture for lessons (rendered by TableView). */
export interface TableDemoState {
  /** Which seat is at the bottom of the picture. Default east. */
  viewSeat?: Seat;
  dealer?: Seat;
  /** Wall: true to draw a full wall, or how many tiles remain. */
  wall?: boolean | { remaining: number };
  seats?: Partial<
    Record<
      Seat,
      {
        label?: string;
        /** Face-down tile count, or face-up kinds (for the viewing seat). */
        hand?: number | TileKindId[];
        discards?: TileKindId[];
        melds?: TileKindId[][];
        bonus?: TileKindId[];
      }
    >
  >;
  highlight?: TableHighlight[];
  turn?: Seat;
}

export interface TrayGroup {
  label?: string;
  tiles: TileKindId[];
  /** Show the group as a set on the table: exposed (face up, claimed) or concealed. */
  meld?: 'exposed' | 'concealed';
  highlight?: boolean;
  claims?: ContentClaims;
}

export type DemoState =
  | { kind: 'tray'; groups: TrayGroup[] }
  | { kind: 'table'; table: TableDemoState }
  /** The engine's own table after a setup step (setupSteps), seen from East. */
  | { kind: 'setup'; seed: number; step: SetupStepId; dealer?: Seat }
  /**
   * A winning hand and the engine's score for it (US5). `stepped` reveals one line at a time;
   * `losers` (each loser's own score) adds the settlement.
   */
  | {
      kind: 'score';
      scored: ScoredHand;
      stepped?: boolean;
      losers?: Partial<Record<Seat, number>>;
    };

export type VisualRef = DemoState & { caption?: string; claims?: ContentClaims };

export interface ExplanationStep {
  /** Plain text with inline markup: {term:id} and {tile:kindId} (≤ 120 words, FR-015). */
  text: string;
  visual?: VisualRef;
}

export interface DemonstrationStep {
  state: DemoState;
  caption: string;
  claims?: ContentClaims;
}

export interface Demonstration {
  steps: DemonstrationStep[];
}

export interface Aside {
  tag: 'variant-aside' | 'tip';
  text: string;
  /** Pages of the app the note points to, such as a Rules Reference (feature 002). */
  links?: { to: string; label: string }[];
}

// ── Exercises (12 kinds, data-model.md §4) ─────────────────────────────────

interface ExerciseBase {
  prompt: string;
  /** At least one (FR-018). */
  hints: string[];
  /** Shown after a correct answer. */
  successText?: string;
  /** Authored answer, cross-checked against the engine where the engine grades (L-7). */
  expected?: unknown;
}

export interface MultipleChoiceOption {
  id: string;
  text: string;
  tiles?: TileKindId[];
  correct: boolean;
  /** Why this option is right or wrong (FR-017). */
  feedback: string;
}

export interface MultipleChoiceExercise extends ExerciseBase {
  kind: 'multipleChoice';
  options: MultipleChoiceOption[];
  visual?: VisualRef;
}

export interface IdentifyCategoryExercise extends ExerciseBase {
  kind: 'identifyCategory';
  /** One or more tiles to classify in turn. */
  tiles: TileKindId[];
  options: TileGroupKey[];
}

export interface MatchIdenticalExercise extends ExerciseBase {
  kind: 'matchIdentical';
  /** Grid of tiles; every kind appears exactly twice. */
  tiles: TileKindId[];
}

export interface SortIntoGroupsExercise extends ExerciseBase {
  kind: 'sortIntoGroups';
  tiles: TileKindId[];
  groups: TileGroupKey[];
}

export interface BuildMeldExercise extends ExerciseBase {
  kind: 'buildMeld';
  tray: TileKindId[];
  target: MeldType | 'any';
  /** How many valid sets to build before the exercise is done. Default 1. */
  rounds?: number;
}

/** How a hand was won, for judging a win under a minimum (feature 002, `checkMinimum`). */
export type WinContext = Pick<
  ScoredHand,
  'winningTile' | 'winBy' | 'seatWind' | 'roundWind' | 'bonus' | 'flags' | 'concealedKongs'
>;

export interface LessonHand {
  hand: TileKindId[];
  exposed?: TileKindId[][];
  /** With `checkMinimum`: how the hand was won, so its faan can be counted. */
  win?: WinContext;
}

export interface IsHandCompleteExercise extends ExerciseBase, LessonHand {
  kind: 'isHandComplete';
  /** Further hands to judge in the same exercise, one after another. */
  extra?: LessonHand[];
  /**
   * "Valid win or not?" (Hong Kong): the answer is true only if the hand is complete and worth at
   * least the rule set's minimum. Every hand then needs `win`.
   */
  checkMinimum?: boolean;
}

export interface FindWaitsExercise extends ExerciseBase {
  kind: 'findWaits';
  hand: TileKindId[];
  exposed?: TileKindId[][];
}

/**
 * A discard and a decision about it. Without `contest`, the learner (sitting at `seat` with `hand`)
 * decides what to claim; the answer is the strongest claim the rules allow. With `contest`,
 * several players claim it and the learner says who gets it.
 */
export interface ClaimDecisionExercise extends ExerciseBase {
  kind: 'claimDecision';
  table?: TableDemoState;
  discard: { tile: TileKindId; by: Seat };
  seat: Seat;
  hand: TileKindId[];
  /** Exposed sets of the learner's seat. */
  exposed?: TileKindId[][];
  contest?: { seat: Seat; claim: 'chow' | 'pung' | 'kong' | 'win'; hand: TileKindId[] }[];
  /**
   * Judge the decision on strategy, not only on the rules (US6): the right answer is what the
   * coach's hint recommends, which may be to pass even when a claim is allowed.
   */
  strategic?: boolean;
}

/** Perform setup steps in order; `steps` must follow the Rules Reference order. */
export interface SetupStepExercise extends ExerciseBase {
  kind: 'setupStep';
  seed: number;
  steps: SetupStepId[];
  dealer?: Seat;
}

/**
 * Pick the tile to discard from a 14-tile hand (US6). The coach's rankDiscards grades it: the
 * best-ranked tile, or any tile tied with it, is right. One decision per screen.
 */
export interface ChooseDiscardExercise extends ExerciseBase {
  kind: 'chooseDiscard';
  hand: TileKindId[];
  /** The learner's own exposed sets. */
  exposed?: TileKindId[][];
  /** Tiles already discarded by anyone, shown as the discard pile. */
  discards?: TileKindId[];
  /** Other players' exposed sets. */
  opponentSets?: TileKindId[][];
  /**
   * Hong Kong lessons: the learner's seat wind, the prevailing wind and bonus tiles, which the
   * faan routes depend on. The right discard keeps a way to the minimum (FR-HK-011).
   */
  seatWind?: Seat;
  roundWind?: Seat;
  bonus?: TileKindId[];
}

/**
 * The numbers a score breakdown is made of, in the order they are worked out. Chinese Classical:
 * base points, doubles, final score. Hong Kong: faan, the base payment (`finalScore`), and what
 * the player who gave up the winning tile pays (`shooterPays`; after a self-draw, each player).
 */
export type ScoreStep = 'basePoints' | 'totalDoubles' | 'finalScore' | 'faan' | 'shooterPays';

/**
 * A winning hand with everything needed to score it (US5). `hand` is the concealed tiles including
 * the winning tile; Kongs are listed separately because they are always declared. The engine
 * scores it (FR-041); East is the dealer.
 */
export interface ScoredHand {
  hand: TileKindId[];
  /** Claimed sets (exposed). */
  exposed?: TileKindId[][];
  /** Declared concealed Kongs, one kind each. */
  concealedKongs?: TileKindId[];
  winningTile: TileKindId;
  winBy: WinMethod;
  /** The winner's seat wind. */
  seatWind: Seat;
  roundWind: Seat;
  bonus?: TileKindId[];
  flags?: Record<string, boolean>;
}

/** Score a winning hand (FR-041). */
export interface ComputeScoreExercise extends ExerciseBase, ScoredHand {
  kind: 'computeScore';
  /** Which numbers the learner works out. Default: all three. */
  ask?: ScoreStep[];
}

/**
 * Count a Hong Kong hand's faan (feature 002): pick the patterns from `choices` (pattern ids),
 * then enter the total. Both must match the engine (L-7).
 */
export interface CountFaanExercise extends ExerciseBase, ScoredHand {
  kind: 'countFaan';
  /** The pattern chips offered: every right pattern plus some that do not apply. */
  choices: string[];
  expected: { patterns: string[]; faan: number };
}

export type Exercise =
  | CountFaanExercise
  | MultipleChoiceExercise
  | IdentifyCategoryExercise
  | MatchIdenticalExercise
  | SortIntoGroupsExercise
  | BuildMeldExercise
  | IsHandCompleteExercise
  | FindWaitsExercise
  | ClaimDecisionExercise
  | SetupStepExercise
  | ChooseDiscardExercise
  | ComputeScoreExercise;

export type ExerciseKind = Exercise['kind'];

export type Question = Exercise & { id: QuestionId };

export interface KnowledgeCheck {
  /** Exactly 5 per lesson; exactly 10 per module test-out (L-9). */
  questions: Question[];
  passThreshold: 0.8;
}

export interface Lesson {
  id: LessonId;
  moduleId: ModuleId;
  order: number;
  title: string;
  objectives: string[];
  explanation: ExplanationStep[];
  demonstration: Demonstration;
  exercise: Exercise;
  knowledgeCheck: KnowledgeCheck;
  introducesTerms: TermId[];
  ruleRefs: RuleId[];
  asides?: Aside[];
  /** The rules the lesson teaches and is graded by. Default Chinese Classical (feature 002). */
  ruleSet?: RuleSetId;
}

export interface ModuleMeta {
  id: ModuleId;
  order: number;
  title: string;
  summary: string;
  /** Core modules make up the Chinese Classical course; others are extra rule sets. */
  track?: 'core' | 'hong-kong';
  /** Locked until each of these is completed or tested out (FR-HK-013). */
  requires?: ModuleId[];
}

export interface Module extends ModuleMeta {
  lessons: Lesson[];
  testOut: KnowledgeCheck;
  /** False until the module's content exists; shown as "Coming soon" (FR-055). */
  available: boolean;
}

export interface Curriculum {
  version: string;
  modules: Module[];
}

// ── Progress (persisted) ───────────────────────────────────────────────────

export interface Attempt {
  startedAt: string;
  finishedAt: string;
  score: number;
  answers: { questionId: QuestionId; correct: boolean }[];
}

export type LessonStatus = 'locked' | 'available' | 'inProgress' | 'completed';

export interface LessonRecord {
  /** Only these two are stored; locked/available are derived from the curriculum order. */
  status: 'inProgress' | 'completed';
  bestScore?: number;
  attempts: number;
  wrongQuestionIds: QuestionId[];
  lastStep?: number;
}

export interface LearnerProgress {
  lessons: Record<LessonId, LessonRecord>;
  modulesTestedOut: ModuleId[];
  currentPosition?: { lessonId: LessonId; step: number };
  contentVersion: string;
}
