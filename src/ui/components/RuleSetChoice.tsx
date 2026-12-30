import { useId } from 'react';
import { RULE_SETS } from '@/engine/rules/registry';
import type { RuleSet, RuleSetId } from '@/engine/rules/types';

/** "Hong Kong" for "Hong Kong Mahjong": the name used in headings ("… · Hong Kong rules"). */
export const shortName = (r: Pick<RuleSet, 'displayName'>) =>
  r.displayName.replace(/ Mahjong$/, '');

/**
 * The rules a table plays by (contracts/ui-hk.md, FR-HK-016): a radio group labelled "Rules".
 * `locked` disables it while a hand or game is in progress, with the reason shown.
 */
export function RuleSetChoice({
  value,
  onChange,
  locked = false,
  lockedNote = 'Applies to your next hand',
}: {
  value: RuleSetId;
  onChange: (id: RuleSetId) => void;
  locked?: boolean;
  /** Why the choice is locked, shown beside it. */
  lockedNote?: string;
}) {
  const note = useId();
  return (
    <fieldset
      className="flex flex-wrap items-center gap-2"
      disabled={locked}
      {...(locked ? { 'aria-describedby': note } : {})}
    >
      <legend className="sr-only">Rules</legend>
      <span aria-hidden="true">Rules:</span>
      {RULE_SETS.map((r) => (
        <label key={r.id} className="flex items-center gap-1">
          <input
            type="radio"
            name="rule-set"
            value={r.id}
            checked={value === r.id}
            onChange={() => onChange(r.id)}
          />
          {shortName(r)}
        </label>
      ))}
      {locked && (
        <span id={note} className="text-xs text-ink-700">
          {lockedNote}
        </span>
      )}
    </fieldset>
  );
}
