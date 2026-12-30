import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { RULE_SETS } from '@/engine/rules/registry';
import type { RuleSetId } from '@/engine/rules/types';
import { practiceStore } from '@/persistence/stores';
import { PracticeStoreContext } from '@/ui/state/contexts';
import type { PracticeStoreApi } from '@/ui/state/contexts';
import { useStorage } from './StorageProvider';

/** Saves each rule set's practice hand after every action (FR-040, FR-HK-019). */
export function PracticeStoreProvider({ children }: { children: ReactNode }) {
  const { adapter, report } = useStorage();
  const api = useMemo<PracticeStoreApi>(() => {
    const stores = Object.fromEntries(
      RULE_SETS.map((r) => [r.id, practiceStore(adapter, r.id)]),
    ) as Record<RuleSetId, ReturnType<typeof practiceStore>>;
    return {
      load: (ruleSet) => {
        const r = stores[ruleSet].load();
        if (r.notice === 'recoveredPartial' || r.notice === 'reset') report(r.notice);
        return r.value;
      },
      save: (s) => {
        if (stores[s.hand.ruleSetId].save(s) !== 'ok') report('saveFailed');
      },
      clear: (ruleSet) => stores[ruleSet].clear(),
    };
  }, [adapter, report]);
  return <PracticeStoreContext.Provider value={api}>{children}</PracticeStoreContext.Provider>;
}
