import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Enforces the layer rules from research R4 / tasks.md "Conventions" for every import in src/,
 * including relative imports that the ESLint alias patterns cannot see.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const SRC = join(ROOT, 'src');

type Layer =
  'domain' | 'engine' | 'coach' | 'learning' | 'persistence' | 'ui' | 'app' | 'test' | 'root';

const ALLOWED: Record<Layer, readonly Layer[]> = {
  domain: ['domain'],
  engine: ['domain', 'engine'],
  coach: ['domain', 'engine', 'coach'],
  learning: ['domain', 'engine', 'coach', 'learning'],
  persistence: ['domain', 'engine', 'coach', 'learning', 'persistence'],
  ui: ['domain', 'engine', 'coach', 'learning', 'ui'],
  app: ['domain', 'engine', 'coach', 'learning', 'persistence', 'ui', 'app'],
  test: ['domain', 'engine', 'coach', 'learning', 'persistence', 'ui', 'app', 'test'],
  root: ['domain', 'engine', 'coach', 'learning', 'persistence', 'ui', 'app', 'test', 'root'],
};

const PURE_LAYERS: readonly Layer[] = ['domain', 'engine', 'coach', 'learning', 'persistence'];
const UI_PACKAGES = /^(react|react-dom|react-router|motion|@dnd-kit)(\/|$)/;

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return listFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

function layerOf(file: string): Layer {
  const rel = relative(SRC, file);
  if (rel.startsWith('..')) return 'root';
  const top = rel.split(sep)[0] as string;
  if (['domain', 'engine', 'coach', 'learning', 'persistence', 'ui', 'app', 'test'].includes(top)) {
    return top as Layer;
  }
  return 'root';
}

const IMPORT_RE =
  /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]/g;

function importsOf(source: string): string[] {
  const specs: string[] = [];
  for (const m of source.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2] ?? m[3];
    if (spec) specs.push(spec);
  }
  return specs;
}

function resolveTarget(file: string, spec: string): string | null {
  if (spec.startsWith('@/')) return join(SRC, spec.slice(2));
  if (spec.startsWith('.')) return resolve(dirname(file), spec);
  return null; // package import
}

describe('layer boundaries (constitution VI.1–2, research R4)', () => {
  const files = listFiles(SRC);

  it('finds source files to check', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it('every import respects the allowed layer direction', () => {
    const violations: string[] = [];
    for (const file of files) {
      const from = layerOf(file);
      const isTest = /\.test\.tsx?$/.test(file);
      for (const spec of importsOf(readFileSync(file, 'utf8'))) {
        const target = resolveTarget(file, spec);
        if (target === null) {
          if (PURE_LAYERS.includes(from) && UI_PACKAGES.test(spec)) {
            violations.push(`${relative(ROOT, file)} imports UI package "${spec}"`);
          }
          continue;
        }
        const to = layerOf(target);
        if (to === 'root' && isTest) continue; // tests may read repo files such as docs/
        // The UI may embed documents as static text (the Rules Reference page, T046).
        if (to === 'root' && from === 'ui' && /\/docs\/.+\.md\?raw$/.test(spec)) continue;
        if (!ALLOWED[from].includes(to) && !(isTest && to === 'test')) {
          violations.push(`${relative(ROOT, file)} (${from}) imports ${spec} (${to})`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
