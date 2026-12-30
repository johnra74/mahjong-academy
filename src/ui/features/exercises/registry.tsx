import type { ComponentType } from 'react';
import type { Exercise, ExerciseKind } from '@/learning/content/types';
import '@/learning/engine/graders';
import { BuildMeldExercise } from './BuildMeldExercise';
import { ChooseDiscardExercise } from './ChooseDiscardExercise';
import { ClaimDecisionExercise } from './ClaimDecisionExercise';
import { ComputeScoreExercise } from './ComputeScoreExercise';
import { CountFaanExercise } from './CountFaanExercise';
import { SetupSimulationExercise } from './SetupSimulationExercise';
import { FindWaitsExercise } from './FindWaitsExercise';
import { HandCompleteExercise } from './HandCompleteExercise';
import { IdentifyCategoryExercise } from './IdentifyCategoryExercise';
import { MatchIdenticalExercise } from './MatchIdenticalExercise';
import { MultipleChoiceExercise } from './MultipleChoiceExercise';
import { SortIntoGroupsExercise } from './SortIntoGroupsExercise';
import type { ExerciseProps } from './types';

type Renderer<K extends ExerciseKind> = ComponentType<
  ExerciseProps<Extract<Exercise, { kind: K }>>
>;

/** ExerciseKind → renderer. Each story registers the renderers for the kinds it teaches. */
const RENDERERS: { [K in ExerciseKind]?: Renderer<K> } = {
  multipleChoice: MultipleChoiceExercise,
  identifyCategory: IdentifyCategoryExercise,
  matchIdentical: MatchIdenticalExercise,
  sortIntoGroups: SortIntoGroupsExercise,
  buildMeld: BuildMeldExercise,
  isHandComplete: HandCompleteExercise,
  findWaits: FindWaitsExercise,
  setupStep: SetupSimulationExercise,
  claimDecision: ClaimDecisionExercise,
  chooseDiscard: ChooseDiscardExercise,
  computeScore: ComputeScoreExercise,
  countFaan: CountFaanExercise,
};

export function registerRenderer<K extends ExerciseKind>(kind: K, renderer: Renderer<K>): void {
  (RENDERERS as Record<string, unknown>)[kind] = renderer;
}

export function ExerciseView(props: ExerciseProps) {
  const Renderer = RENDERERS[props.item.kind] as ComponentType<ExerciseProps> | undefined;
  if (!Renderer) {
    return (
      <p className="rounded-md bg-gold-100 p-3 text-ink-900">This exercise type is coming soon.</p>
    );
  }
  return <Renderer {...props} />;
}
