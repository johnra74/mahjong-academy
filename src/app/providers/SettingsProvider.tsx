import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Settings } from '@/domain/settings';
import { settingsStore } from '@/persistence/stores';
import { SettingsContext } from '@/ui/state/contexts';
import type { SettingsApi } from '@/ui/state/contexts';
import { useStorage } from './StorageProvider';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { adapter } = useStorage();
  const store = useMemo(() => settingsStore(adapter), [adapter]);
  const [settings, setSettings] = useState<Settings>(() => store.load().value);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    store.save(settings);
  }, [settings, store]);
  const api = useMemo<SettingsApi>(
    () => ({ settings, update: (patch) => setSettings((s) => ({ ...s, ...patch })) }),
    [settings],
  );
  return <SettingsContext.Provider value={api}>{children}</SettingsContext.Provider>;
}
