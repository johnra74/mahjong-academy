/**
 * Where a rule's "Why?" link goes: each variant's own Rules Reference (FR-HK-007, T072). An old
 * /rules#CC-… link is redirected to the same place by the rules chooser.
 */
export function ruleHref(ruleId: string): string {
  return ruleId.startsWith('HK-')
    ? `/rules/hong-kong#${ruleId}`
    : `/rules/chinese-classical#${ruleId}`;
}
