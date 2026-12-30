/** Structured explanations (contracts/game-engine.md, research R8): data, rendered by the UI. */
import type { TileId, TileKindId } from '@/domain/tiles';
import type { RuleId } from '@/engine/rules/types';

export interface Explanation {
  /** Key into TEMPLATES, for example "coach.claim.pungAvailable". */
  templateId: string;
  tiles?: (TileId | TileKindId)[];
  ruleId?: RuleId;
  params?: Record<string, string | number>;
}

/** Wraps authored lesson text (for example a multiple-choice option's feedback). */
export function textExplanation(text: string, ruleId?: RuleId): Explanation {
  return ruleId
    ? { templateId: 'content.text', params: { text }, ruleId }
    : { templateId: 'content.text', params: { text } };
}
