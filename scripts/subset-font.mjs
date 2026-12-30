#!/usr/bin/env node
/**
 * Builds the self-hosted glyph font (research R11, tasks T013).
 *
 * 1. Collects every Han character used in src/domain/tiles and src/learning/content.
 * 2. Writes the sorted list to src/ui/theme/glyphs.generated.json (checked by glyphs.test.ts).
 * 3. Downloads Noto Serif TC (SIL OFL 1.1) once into .cache/fonts/, pins the variable font to
 *    weight 600 and subsets it to exactly those characters plus the digits 1–4, writing
 *    public/fonts/noto-serif-tc-subset.woff2 and public/fonts/OFL.txt.
 *
 * Needs `uvx` (uv) or a `fonttools` CLI with brotli support. Set FONTTOOLS to override, for
 * example FONTTOOLS="fonttools".
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_DIRS = ['src/domain/tiles', 'src/learning/content'];
const EXTRA_CHARS = '1234';
const FONT_URL =
  'https://github.com/google/fonts/raw/main/ofl/notoseriftc/NotoSerifTC%5Bwght%5D.ttf';
const LICENSE_URL = 'https://github.com/google/fonts/raw/main/ofl/notoseriftc/OFL.txt';
const CACHE = join(ROOT, '.cache/fonts');
const GLYPHS_JSON = join(ROOT, 'src/ui/theme/glyphs.generated.json');
const OUT_FONT = join(ROOT, 'public/fonts/noto-serif-tc-subset.woff2');
const OUT_LICENSE = join(ROOT, 'public/fonts/OFL.txt');

/** Every Han character in the .ts/.tsx files under the given directories, sorted. */
export function collectHanCharacters(root = ROOT, dirs = SOURCE_DIRS) {
  const chars = new Set();
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name)) {
        for (const ch of readFileSync(full, 'utf8').match(/\p{Script=Han}/gu) ?? []) chars.add(ch);
      }
    }
  };
  for (const d of dirs) walk(join(root, d));
  return [...chars].sort();
}

async function download(url, dest) {
  if (existsSync(dest)) return;
  console.log(`Downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${url}`);
  writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

function fonttools(args) {
  const custom = process.env.FONTTOOLS;
  const [cmd, ...prefix] = custom
    ? custom.split(' ')
    : ['uvx', '--from', 'fonttools[woff]', 'fonttools'];
  execFileSync(cmd, [...prefix, ...args], { stdio: 'inherit' });
}

async function main() {
  const chars = collectHanCharacters();
  writeFileSync(GLYPHS_JSON, JSON.stringify({ characters: chars.join('') }, null, 2) + '\n');
  console.log(`${chars.length} Han characters: ${chars.join('')}`);

  mkdirSync(CACHE, { recursive: true });
  mkdirSync(dirname(OUT_FONT), { recursive: true });
  const variable = join(CACHE, 'NotoSerifTC-VF.ttf');
  const pinned = join(CACHE, 'NotoSerifTC-600.ttf');
  await download(FONT_URL, variable);
  await download(LICENSE_URL, join(CACHE, 'OFL.txt'));
  if (!existsSync(pinned)) fonttools(['varLib.instancer', variable, 'wght=600', '-o', pinned]);
  fonttools([
    'subset',
    pinned,
    `--text=${chars.join('')}${EXTRA_CHARS}`,
    '--flavor=woff2',
    '--layout-features=',
    '--no-hinting',
    `--output-file=${OUT_FONT}`,
  ]);
  writeFileSync(OUT_LICENSE, readFileSync(join(CACHE, 'OFL.txt')));
  console.log(`Wrote ${OUT_FONT} (${statSync(OUT_FONT).size} bytes)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
