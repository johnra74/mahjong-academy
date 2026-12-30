/**
 * Development and end-to-end test flags (quickstart "Dev-only flags").
 * They are read only in dev builds or builds made with VITE_E2E=true; a normal production build
 * always returns no flags.
 */
export interface DevFlags {
  seed?: number;
  pace?: 'instant';
  unlockAll?: boolean;
}

export function flagsEnabled(env: { DEV: boolean; VITE_E2E?: string } = import.meta.env): boolean {
  return env.DEV || env.VITE_E2E === 'true';
}

export function readDevFlags(
  search: string = typeof window === 'undefined' ? '' : window.location.search,
  enabled: boolean = flagsEnabled(),
): DevFlags {
  if (!enabled) return {};
  const params = new URLSearchParams(search);
  const flags: DevFlags = {};
  const seed = params.get('seed');
  if (seed !== null && /^\d+$/.test(seed)) flags.seed = Number(seed);
  if (params.get('pace') === 'instant') flags.pace = 'instant';
  if (params.get('unlock') === 'all') flags.unlockAll = true;
  return flags;
}
