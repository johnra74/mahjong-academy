import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createStorage } from '@/persistence/storage';
import type { StorageAdapter } from '@/persistence/storage';
import { NoticeContext } from '@/ui/state/contexts';
import type { StorageNoticeKind } from '@/ui/state/contexts';

interface StorageApi {
  adapter: StorageAdapter;
  report: (kind: StorageNoticeKind) => void;
}

const StorageContext = createContext<StorageApi | null>(null);

export function useStorage(): StorageApi {
  const api = useContext(StorageContext);
  if (!api) throw new Error('useStorage must be used inside StorageProvider');
  return api;
}

/** Creates the storage adapter once and collects storage notices for the StorageNotice banner. */
export function StorageProvider({
  children,
  adapter,
}: {
  children: ReactNode;
  adapter?: StorageAdapter;
}) {
  const [store] = useState(() => adapter ?? createStorage());
  const [notices, setNotices] = useState<StorageNoticeKind[]>(() =>
    store.persistent ? [] : ['notPersistent'],
  );
  const storageApi = useMemo<StorageApi>(
    () => ({
      adapter: store,
      report: (kind) => setNotices((n) => (n.includes(kind) ? n : [...n, kind])),
    }),
    [store],
  );
  const noticeApi = useMemo(
    () => ({
      notices,
      dismiss: (kind: StorageNoticeKind) => setNotices((n) => n.filter((k) => k !== kind)),
    }),
    [notices],
  );
  return (
    <StorageContext.Provider value={storageApi}>
      <NoticeContext.Provider value={noticeApi}>{children}</NoticeContext.Provider>
    </StorageContext.Provider>
  );
}
