# Contract: Learning Content and Learning Engine

**Folders**: `src/learning/content/` (data), `src/learning/engine/` (progression, grading).
**Consumers**: the lesson viewer, dashboard and Progress screen.
**Constraints**: content is typed TypeScript data checked when the project compiles (research
R14). The learning engine is pure TypeScript and never touches storage directly; it receives and
returns `LearnerProgress`.

```ts
export interface Lesson {
  id: LessonId; moduleId: ModuleId; order: number; title: string;
  objectives: string[];                      // shown first (FR-013, part 1)
  explanation: ExplanationStep[];            // part 2; each step ≤ 120 words (FR-015)
  demonstration: Demonstration;              // part 3; can be stepped forward/back and replayed (FR-016)
  exercise: Exercise;                        // part 4
  knowledgeCheck: KnowledgeCheck;            // part 5 (passThreshold 0.8, FR-019)
  introducesTerms: TermId[];                 // FR-014
  ruleRefs: RuleId[];                        // links back to the Rules Reference (III.5)
}
// The completion step (part 6) is rendered by the viewer, not authored.

export type Exercise = { kind: ExerciseKind; prompt: string; hints: string[]; /* + kind-specific payload */ };
export type Question = Exercise & { id: QuestionId; feedback: FeedbackByOutcome };

// ── learning/engine ────────────────────────────────────────────────────────
export function grade(item: Exercise | Question, answer: Answer, rules: RuleSet):
  { correct: boolean; feedback: Explanation[]; revealed?: unknown /* e.g. waits the learner missed */ };
export function recordAttempt(p: LearnerProgress, lessonId: LessonId, attempt: Attempt): LearnerProgress;
export function recordTestOut(p: LearnerProgress, moduleId: ModuleId, attempt: Attempt): LearnerProgress;
export function lessonStatus(p: LearnerProgress, lessonId: LessonId): 'locked' | 'available' | 'inProgress' | 'completed';
export function nextStep(p: LearnerProgress): { lessonId: LessonId; step: number } | 'curriculumComplete'; // FR-049
export function mistakesToReview(p: LearnerProgress): QuestionId[];  // FR-045
export function reconcile(p: LearnerProgress, curriculum: Curriculum): { progress: LearnerProgress; dropped: LessonId[] };
```

## Content lint guarantees (run by `npm test`, which fails on any problem)

| # | Check | Spec |
|---|-------|------|
| L-1 | 8 modules in the order of FR-012. Every topic in the brief is covered by at least one lesson objective (checked against a coverage map). | FR-012 |
| L-2 | Every lesson has objectives, explanation, demonstration, exercise and knowledge check, none of them empty. | FR-013 |
| L-3 | No explanation step is longer than 120 words. | FR-015 |
| L-4 | Every `{term:x}` used in a lesson is introduced in that lesson or an earlier one. Every term has a glossary entry. | FR-014 |
| L-5 | Every `{tile:x}`, `ruleRefs` entry and explanation `ruleId` exists. | III.5 |
| L-6 | Every exercise and question has at least 1 hint, and feedback for every wrong-answer outcome. | FR-017, FR-018 |
| L-7 | For engine-graded kinds, the authored `expected` value (where present) equals the engine's result, **and every `claims` value on a demonstration step or explanation visual** (`complete`, `waits`, `waitType`, `meldType`, `score`) equals what the engine computes for that hand. | III.5, VIII.6 |
| L-8 | Text containing the names of Hong Kong, Riichi or American variants appears only in lessons tagged `variant-aside`. | FR-006, III.2 |
| L-9 | Every lesson knowledge check has exactly 5 questions (4 of 5 passes at 0.8), and every module `testOut` exactly 10. | FR-019 |

## Progression guarantees

| # | Guarantee | Spec |
|---|-----------|------|
| P-1 | A score of at least 0.8 completes the lesson and makes the next one `available`. Below 0.8 the lesson stays `inProgress`, and attempts are unlimited. | FR-019 |
| P-2 | Revisiting or retaking a lesson never lowers `status` or `bestScore`. | FR-021 |
| P-3 | Passing a test-out completes every lesson in that module. | FR-020 |
| P-4 | Nothing done in Practice or Play changes `LearnerProgress`. | FR-039, US4 scenario 8 |
