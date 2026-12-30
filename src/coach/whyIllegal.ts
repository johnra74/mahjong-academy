import type { RuleViolation } from '@/engine/rules/types';
import { TEMPLATES } from './templates/en';
import type { Explanation } from './explanation';

/** Plain-English reason for a refused action, linked to its rule (FR-035). */
export function whyIllegal(v: RuleViolation): Explanation {
  const reason = v.params?.reason;
  const specific = `illegal.${v.ruleId}.${String(reason)}`;
  const templateId = reason !== undefined && TEMPLATES[specific] ? specific : `illegal.${v.ruleId}`;
  // Pass on the violation's details only to a template that uses them (HK-WIN-MINIMUM-FAAN).
  const uses = TEMPLATES[templateId]?.params ?? [];
  const params = Object.fromEntries(
    Object.entries(v.params ?? {}).filter(([name]) => uses.includes(name)),
  );
  return Object.keys(params).length > 0
    ? { templateId, ruleId: v.ruleId, params }
    : { templateId, ruleId: v.ruleId };
}
