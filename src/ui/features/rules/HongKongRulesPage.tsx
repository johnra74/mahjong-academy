import hongKongMarkdown from '../../../../docs/rules/hong-kong.md?raw';
import { RulesPage } from './RulesPage';

/** /rules/hong-kong: the Hong Kong Rules Reference, with /rules/hong-kong#HK-… anchors (T046). */
export function HongKongRulesPage() {
  return <RulesPage markdown={hongKongMarkdown} />;
}
