#!/usr/bin/env node
/**
 * Bundle budget check (plan Performance Goals, T185), run after `vite build`.
 *
 * - The initial route's JavaScript (the entry script plus every module it preloads) must be at
 *   most 250 KB gzip.
 * - The practice and game tables must not be part of it: their chunks must exist and load on
 *   demand.
 * - Feature 002 (T079): reports whether the Hong Kong rule set and lessons are in the initial
 *   route. They are bundled with the curriculum and the rule-set registry, which are used
 *   synchronously; the owner accepted this (research R13, amended 2026-12-30), so it is reported,
 *   not failed. The budget above is the hard limit.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST = process.argv[2] ?? 'dist';
const BUDGET_KB = 250;
const LAZY_CHUNKS = ['PracticePage', 'PlayPage', 'GameTablePage'];

const html = readFileSync(join(DIST, 'index.html'), 'utf8');
const initial = [
  ...html.matchAll(/<script[^>]+type="module"[^>]+src="\/([^"]+\.js)"/g),
  ...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="\/([^"]+\.js)"/g),
].map((m) => m[1]);

if (initial.length === 0) {
  console.error('check-bundle-size: no entry script found in index.html');
  process.exit(1);
}

let failed = false;
let total = 0;
for (const file of initial) {
  const gz = gzipSync(readFileSync(join(DIST, file)), { level: 9 }).length;
  total += gz;
  console.log(`  ${(gz / 1024).toFixed(1).padStart(7)} KB  ${file}`);
}
const totalKb = total / 1024;
console.log(`Initial route JavaScript: ${totalKb.toFixed(1)} KB gzip (budget ${BUDGET_KB} KB)`);
if (totalKb > BUDGET_KB) {
  console.error(`✗ Over budget by ${(totalKb - BUDGET_KB).toFixed(1)} KB`);
  failed = true;
}

const assets = readdirSync(join(DIST, 'assets'));
for (const name of LAZY_CHUNKS) {
  const chunk = assets.find((f) => f.startsWith(`${name}-`) && f.endsWith('.js'));
  if (!chunk) {
    console.error(`✗ No separate chunk for ${name}: it should be loaded on demand`);
    failed = true;
  } else if (initial.includes(`assets/${chunk}`)) {
    console.error(`✗ ${chunk} is part of the initial route`);
    failed = true;
  } else {
    console.log(`  lazy: ${chunk}`);
  }
}

// Markers that only the Hong Kong rule set and module contain.
const HK_MARKERS = {
  'Hong Kong rule set': 'Great three Dragons',
  'Hong Kong lessons': 'Same game, new scoring',
};
for (const [what, marker] of Object.entries(HK_MARKERS)) {
  const where = initial.filter((f) => readFileSync(join(DIST, f), 'utf8').includes(marker));
  console.log(
    where.length > 0
      ? `  note: ${what} is in the initial route (${where.join(', ')}); R13 planned it on demand`
      : `  lazy: ${what}`,
  );
}

if (failed) process.exit(1);
console.log('✓ Bundle size check passed');
