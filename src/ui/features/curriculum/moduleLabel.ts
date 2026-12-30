import type { ModuleMeta } from '@/learning/content/types';

/** "Module 3: Structure of a Hand" for the core course; just the title for other rule sets. */
export function moduleLabel(m: Pick<ModuleMeta, 'order' | 'title' | 'track'>): string {
  return (m.track ?? 'core') === 'core' ? `Module ${m.order}: ${m.title}` : m.title;
}

export const isCoreModule = (m: Pick<ModuleMeta, 'track'>) => (m.track ?? 'core') === 'core';
