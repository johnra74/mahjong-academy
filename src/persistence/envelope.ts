/** Versioned storage envelopes: validate → migrate → validate (contracts/persistence.md). */

export interface Envelope<T> {
  schemaVersion: number;
  /** ISO date-time. */
  savedAt: string;
  data: T;
}

/** Turns data at version v into data at version v + 1. */
export type Migration = (data: unknown) => unknown;

/**
 * Checks data and keeps whatever is valid. Returns null when nothing usable remains; `dropped`
 * says whether anything had to be thrown away.
 */
export type Sanitizer<T> = (data: unknown) => { value: T; dropped: boolean } | null;

export type ReadOutcome<T> =
  | { status: 'empty' }
  | { status: 'ok'; value: T }
  | { status: 'recovered'; value: T }
  | { status: 'unreadable' };

export function writeEnvelope<T>(schemaVersion: number, data: T, now: Date = new Date()): string {
  const envelope: Envelope<T> = { schemaVersion, savedAt: now.toISOString(), data };
  return JSON.stringify(envelope);
}

export function readEnvelope<T>(
  raw: string | null,
  opts: { schemaVersion: number; sanitize: Sanitizer<T>; migrations?: Record<number, Migration> },
): ReadOutcome<T> {
  if (raw === null) return { status: 'empty' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'unreadable' };
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    typeof (parsed as Envelope<unknown>).schemaVersion !== 'number' ||
    !('data' in parsed)
  ) {
    return { status: 'unreadable' };
  }
  let { schemaVersion: version, data } = parsed as Envelope<unknown>;
  if (version > opts.schemaVersion || version < 1) return { status: 'unreadable' };
  while (version < opts.schemaVersion) {
    const migrate = opts.migrations?.[version];
    if (!migrate) return { status: 'unreadable' };
    try {
      data = migrate(data);
    } catch {
      return { status: 'unreadable' };
    }
    version++;
  }
  const result = opts.sanitize(data);
  if (!result) return { status: 'unreadable' };
  return result.dropped
    ? { status: 'recovered', value: result.value }
    : { status: 'ok', value: result.value };
}
