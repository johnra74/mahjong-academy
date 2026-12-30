import markdown from '../../../../docs/rules/chinese-classical.md?raw';
import { RulesPage } from './RulesPage';

/** /rules/chinese-classical: the Chinese Classical Rules Reference, with #CC-… anchors (T072). */
export function ChineseClassicalRulesPage() {
  return <RulesPage markdown={markdown} />;
}
