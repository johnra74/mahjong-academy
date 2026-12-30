import markdown from '../../../../docs/rules/comparison.md?raw';
import { RulesPage } from './RulesPage';

/**
 * /rules/compare: every difference between Chinese Classical and Hong Kong, side by side. Each
 * cited rule id links to its section in its own Rules Reference (T072, T073).
 */
export function ComparisonPage() {
  return <RulesPage markdown={markdown} citeRules />;
}
