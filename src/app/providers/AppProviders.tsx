import type { ReactNode } from 'react';
import type { StorageAdapter } from '@/persistence/storage';
import { GameStoreProvider } from './GameStoreProvider';
import { PracticeStoreProvider } from './PracticeStoreProvider';
import { ProgressProvider } from './ProgressProvider';
import { SettingsProvider } from './SettingsProvider';
import { StorageProvider } from './StorageProvider';

export function AppProviders({
  children,
  adapter,
  unlockAll = false,
}: {
  children: ReactNode;
  adapter?: StorageAdapter;
  unlockAll?: boolean;
}) {
  return (
    <StorageProvider {...(adapter ? { adapter } : {})}>
      <SettingsProvider>
        <ProgressProvider unlockAll={unlockAll}>
          <PracticeStoreProvider>
            <GameStoreProvider>{children}</GameStoreProvider>
          </PracticeStoreProvider>
        </ProgressProvider>
      </SettingsProvider>
    </StorageProvider>
  );
}
