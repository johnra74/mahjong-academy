import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { RULE_SETS } from '@/engine/rules/registry';
import type { RuleSetId } from '@/engine/rules/types';
import { gameStore } from '@/persistence/stores';
import { GameStoreContext, gameRuleSet } from '@/ui/state/contexts';
import type { GameStoreApi } from '@/ui/state/contexts';
import { useStorage } from './StorageProvider';

/**
 * Saves each rule set's game at the start of every hand (S-6, FR-HK-019) and reports failed
 * saves. A Hong Kong game and a Chinese Classical game are kept side by side.
 */
export function GameStoreProvider({ children }: { children: ReactNode }) {
  const { adapter, report } = useStorage();
  const api = useMemo<GameStoreApi>(() => {
    const stores = Object.fromEntries(
      RULE_SETS.map((r) => [r.id, gameStore(adapter, r.id)]),
    ) as Record<RuleSetId, ReturnType<typeof gameStore>>;
    return {
      load: (ruleSet) => {
        const r = stores[ruleSet].load();
        if (r.notice === 'recoveredPartial' || r.notice === 'reset') report(r.notice);
        return r.value;
      },
      save: (s) => {
        if (stores[gameRuleSet(s)].save(s) !== 'ok') report('saveFailed');
      },
      clear: (ruleSet) => stores[ruleSet].clear(),
    };
  }, [adapter, report]);
  return <GameStoreContext.Provider value={api}>{children}</GameStoreContext.Provider>;
}
