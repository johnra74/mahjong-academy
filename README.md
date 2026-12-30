# Mahjong Academy

An interactive browser course that teaches **Chinese Classical Mahjong** to people who have never
played, with **Hong Kong Old Style** as a second rule set to learn and play. Learners handle real-looking tiles from the first lesson, build sets, judge hands and play
coached practice hands against three computer players. They finish by playing full games and
scoring them.

- **8 modules, 43 lessons.** Each lesson has an explanation, a demonstration, a hands-on exercise
  and a knowledge check. The next lesson unlocks once you pass (80%), and you can always go back.
- **Two rule sets.** Chinese Classical is the main course. Hong Kong Old Style (faan scoring, a
  3-faan minimum, a 10-faan limit and half-shooter payment) has its own module (6 lessons and a
  test-out, open after Module 6) and can be chosen at the practice table and for a game.
- **A practice table** for one coached hand. It explains why a move is or isn't allowed, and
  offers hints, undo and claim prompts.
- **Play a Game**: a full four-wind game or an East-round-only game, with scoring and settlement
  after each hand.
- **Progress, review and reset.** Scores, lesson statuses and a "review my mistakes" round.
- **No account, no backend, no tracking.** Progress stays in the browser's local storage, and the
  app works offline after the first visit (it is an installable PWA).

## Quickstart

You need Node.js 24 or newer and npm 11.

```bash
npm install
npm run dev        # http://localhost:5173
```

For the full setup, the validation scenarios (V1–V16) and the dev-only URL flags, see
[specs/001-mahjong-learning-platform/quickstart.md](specs/001-mahjong-learning-platform/quickstart.md).

The end-to-end tests also need the Playwright browsers:
`npx playwright install --with-deps chromium webkit firefox`.

## Scripts

| Command             | What it does                                                                                                                                                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`       | Vite dev server with hot reload.                                                                                                                                                                                                         |
| `npm run build`     | Type-checks, builds into `dist/` (with the service worker), then checks the bundle budget: the initial route is at most 250 KB of gzipped JavaScript, and the practice and game tables load on demand (`scripts/check-bundle-size.mjs`). |
| `npm run preview`   | Serves `dist/` at http://localhost:4173.                                                                                                                                                                                                 |
| `npm run lint`      | ESLint, including the layer-boundary and accessibility (jsx-a11y) rules.                                                                                                                                                                 |
| `npm run typecheck` | `tsc` in strict mode.                                                                                                                                                                                                                    |
| `npm test`          | Vitest unit, property, component and content-lint tests, with coverage thresholds.                                                                                                                                                       |
| `npm run test:sim`  | Simulations: seeded hands and 100 full games under each rule set, played by the computer players, checking every rule invariant.                                                                                                         |
| `npm run test:e2e`  | Playwright journeys on 7 browser and device projects, with axe accessibility checks, keyboard-only, 320 px, offline, no-network and timing tests. Builds with `VITE_E2E=true` so the dev flags work.                                     |
| `npm run check`     | Everything above, in order (the CI entry point).                                                                                                                                                                                         |
| `npm run format`    | Prettier.                                                                                                                                                                                                                                |
| `npm run fonts`     | Rebuilds the subset tile-glyph font (see "Fonts and artwork").                                                                                                                                                                           |

## Architecture

The code is in strict layers. Each layer may import only from the layers above it in this list.
The one exception: the UI never imports persistence, and reaches saved data only through the
app's providers. ESLint and `tests/architecture/layers.test.ts` both enforce these rules, and every
layer below the UI is plain TypeScript with no React.

| Layer       | Folder            | Responsibility                                                                                                                                                                                                                                                                                               |
| ----------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Domain      | `src/domain`      | The 144-tile set: kinds, names (English and Chinese), sorting and shorthand. The single definition of every tile.                                                                                                                                                                                            |
| Engine      | `src/engine`      | The **rules engine** (`rules/`, `rulesets/chinese-classical`, `rulesets/hong-kong`): sets, hand analysis, waits, claims and scoring. The **game engine** (`game/`): a pure reducer for walls, turns, claims, Kongs, undo and multi-hand games. The computer players (`ai/`). The authority on what is legal. |
| Coach       | `src/coach`       | Turns engine queries into plain-English explanations: why a move is illegal, hints, discard rankings and coaching moments.                                                                                                                                                                                   |
| Learning    | `src/learning`    | The curriculum and lesson content (`content/`), and grading and progression (`engine/`). Every authored answer is checked against the rules engine by the content lint.                                                                                                                                      |
| Persistence | `src/persistence` | Versioned `localStorage` envelopes with validation, migrations, recovery of corrupt data and an in-memory fallback.                                                                                                                                                                                          |
| UI          | `src/ui`          | React components, screens, theme and tile artwork. It only renders and dispatches.                                                                                                                                                                                                                           |
| App         | `src/app`         | Routes, providers, dev flags and service-worker registration.                                                                                                                                                                                                                                                |

New rule variants plug in as another `RuleSet` under `src/engine/rulesets/` (registered in
`src/engine/rules/registry.ts`) without touching the learning platform; Hong Kong was added this way.
The design documents are in
[specs/001-mahjong-learning-platform/](specs/001-mahjong-learning-platform/) and, for Hong Kong,
[specs/002-hong-kong-rules/](specs/002-hong-kong-rules/): the spec, plan, research, data model and
the contracts for each layer.

## Rules and governance

- **[Rules Reference](docs/rules/chinese-classical.md)**: the approved Chinese Classical rules that
  the engine, lessons and tests follow, including the worked scoring examples the scoring tests use.
  The app shows it to learners at `/rules/chinese-classical`.
- **[Hong Kong Rules Reference](docs/rules/hong-kong.md)**: the approved Hong Kong Old Style rules,
  with the owner's decisions D1–D15, shown at `/rules/hong-kong`. The
  **[comparison](docs/rules/comparison.md)** of the two is at `/rules/compare`, and `/rules` lets
  the learner choose.
- **[Content review](docs/rules/content-review.md)**: the accuracy review of every lesson against
  the Rules Reference, and **[the Hong Kong review](docs/rules/content-review-hk.md)**.
- **[Constitution](.specify/memory/constitution.md)**: the project's principles. Learning comes
  first, rules accuracy is non-negotiable, the architecture stays modular, and the app needs no
  account and works offline.
- **[Usability protocol](docs/usability/protocol.md)**: how to measure the learner outcomes
  (SC-001, SC-002, SC-004 to SC-007 and SC-014) with real beginners, with a Hong Kong addendum
  (SC-HK-005, SC-HK-006).

## Fonts and artwork

- **Tile artwork** (`src/ui/tiles-art/`) and the app icons (`public/icons/`) are original SVG
  drawings made for this project. No third-party tile images are used.
- **Chinese characters** on tiles use a subset of **Noto Serif TC**, © Google, under the
  [SIL Open Font License 1.1](public/fonts/OFL.txt). `npm run fonts` rebuilds the subset
  (`public/fonts/noto-serif-tc-subset.woff2`) from the characters the tiles and lessons use. All
  fonts are self-hosted: the app makes no requests to other sites.
- The project's own licence has not been chosen yet. The package is marked private.
