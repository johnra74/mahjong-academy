import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CURRICULUM } from '@/learning/content/curriculum';
import type { Curriculum, LearnerProgress } from '@/learning/content/types';
import * as P from '@/learning/engine/progression';
import { progressStore } from '@/persistence/stores';
import { ProgressContext } from '@/ui/state/contexts';
import type { ProgressApi } from '@/ui/state/contexts';
import { useStorage } from './StorageProvider';

/**
 * Holds LearnerProgress, saves it on every change, and reconciles it with the current curriculum
 * on load (data-model.md §4, edge case "content updates").
 */
export function ProgressProvider({
  children,
  curriculum = CURRICULUM,
  unlockAll = false,
}: {
  children: ReactNode;
  curriculum?: Curriculum;
  unlockAll?: boolean;
}) {
  const { adapter, report } = useStorage();
  const store = useMemo(
    () => progressStore(adapter, curriculum.version),
    [adapter, curriculum.version],
  );
  const [initial] = useState(() => {
    const loaded = store.load();
    return { ...loaded, progress: P.reconcile(loaded.value, curriculum).progress };
  });
  const [progress, setProgress] = useState<LearnerProgress>(initial.progress);
  const first = useRef(true);

  useEffect(() => {
    if (initial.notice && initial.notice !== 'notPersistent') report(initial.notice);
  }, [initial.notice, report]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const result = store.save(progress);
    if (result !== 'ok' && adapter.persistent) report('saveFailed');
  }, [progress, store, adapter.persistent, report]);

  const api = useMemo<ProgressApi>(
    () => ({
      progress,
      curriculum,
      unlockAll,
      open: (id) => setProgress((p) => P.markOpened(p, id)),
      setPosition: (id, step) => setProgress((p) => P.setPosition(p, id, step)),
      recordAttempt: (id, a) => setProgress((p) => P.recordAttempt(p, id, a)),
      recordTestOut: (m, a) => setProgress((p) => P.recordTestOut(p, m, a, curriculum)),
      resolveMistake: (l, q) => setProgress((p) => P.resolveMistake(p, l, q)),
      reset: () => {
        store.clear();
        setProgress(P.initialProgress(curriculum.version));
      },
    }),
    [progress, curriculum, unlockAll, store],
  );
  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}
