# Phase 0 Research: Mahjong Academy Learning Platform

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-28

This document resolves every open technical question in the plan's Technical Context. Each entry
gives the decision, the reason for it, and the alternatives considered. Library versions are "the
current stable major when the project is scaffolded", pinned by the lockfile. This document
deliberately names no exact version numbers.

---

## R1. Build tool and app framework: Vite or Next.js

- **Decision**: Use **Vite** to build a React single-page app that deploys as static files.
- **Rationale**: The constitution (Principle VII) rules out a backend for core functions, and the
  spec (FR-047) requires everything to keep working without contacting any service. Next.js's main
  strengths, server rendering, server components and API routes, would go unused, and its static
  export mode adds constraints for no gain. Vite gives a fast dev loop, a static `dist/` that any
  host (or the browser's offline cache) can serve, first-class support for Vitest, and a mature
  plugin for offline support (see R9).
- **Alternatives considered**: Next.js with `output: 'export'` works but has more moving parts and
  heavier conventions. Remix or React Router framework mode also centres on a server.

## R2. Language, UI library, styling

- **Decision**: **TypeScript** in `strict` mode (plus `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes`), **React** (current major), and **Tailwind CSS** (current major,
  CSS-first config). Design tokens are CSS custom properties exposed through Tailwind's theme.
- **Rationale**: This is the stack fixed by the constitution. The stricter compiler flags back up
  Principle VI.7 (business logic must be strongly typed). The rules engine handles a lot of array
  indexing, where `noUncheckedIndexedAccess` catches real bugs.
- **Palette tokens** (from constitution V; the AA contrast pairs are checked in tests):
  `ivory-50/100` for backgrounds, `jade-600/700/800` for primary actions, focus and
  "correct" states, `cinnabar-600` (a muted red) for errors and the Red Dragon, `gold-500` for
  sparing highlights and progress, `ink-900` for text. "Correct" and "incorrect" states always
  pair color with an icon and text (FR-054).

## R3. Routing

- **Decision**: **React Router** in library ("declarative/data router") mode, with a browser
  history router. The static host must send unknown paths to `index.html`; the quickstart covers
  this for `vite preview`.
- **Rationale**: It is a well-known, small, stable library. The app has about 10 routes (see
  [contracts/ui-routes.md](./contracts/ui-routes.md)).
- **Alternatives**: TanStack Router has excellent type safety but is more to learn and set up for
  this few routes. A hash router needs no host setup but gives ugly URLs; it remains a fallback if
  a host cannot rewrite paths.

## R4. Architecture and layer enforcement

- **Decision**: One Vite app with strictly layered source folders: `domain/tiles` → `engine` →
  `coach` → `learning` → `ui`, with `persistence` beside them. Lower layers never import higher
  ones, and nothing outside `ui/` and `app/` may import React. **ESLint `no-restricted-imports`**
  rules for each folder enforce this, and a test checks the import graph (Principle VI.1–3).
- **Rationale**: The engine (rules plus game) has to be pure TypeScript so it can be tested on its
  own and simulated thousands of times in Node (SC-008, SC-007a). Separate folders inside one
  package give that boundary without the overhead of a monorepo (Principle VI.8).
- **Alternatives**: A pnpm or npm workspaces monorepo with `packages/engine` would also work, but it
  adds build orchestration, which Principle VI.8 rejects. It is an easy later step if the engine is
  ever published.

## R5. Rules engine design

- **Decision**:
  - The **tile model** uses 42 tile kinds, each with a readable id (`dot-5`, `wind-east`,
    `dragon-red`, `flower-plum`, `season-spring`), plus 144 tile instances (`dot-5#2`). Hands are
    analysed as count vectors over the 34 playable kinds.
  - **Hand decomposition** is recursive backtracking over the count vector: pick a pair, then
    remove Pungs and Chows from the lowest remaining kind. It returns *every* valid decomposition,
    so scoring can choose the best one (spec edge case "multiple decompositions"). Kongs and exposed
    sets are fixed and stay out of the search.
  - **Waits** (FR-024) are found by trying each of the 34 kinds still available (fewer than 4
    visible to that player) and keeping those that complete the hand. A wait is "single" if exactly
    one kind completes it.
  - **Game flow** is a pure reducer, `apply(state, action) → Result<GameState, RuleViolation>`,
    with `legalActions(state, seat)` as its counterpart. A `RuleViolation` carries a stable
    **`ruleId`** (for example `CC-CLAIM-CHOW-FROM-LEFT`) that points to a section of the Rules
    Reference. The coach and lesson content quote those same ids, so tests can check that every
    referenced id exists (Principle III.5). A complete hand is the four-sets-plus-pair structure,
    plus any special hands listed in the Rules Reference.
  - A **variant interface** (`RuleSet`) keeps the parts that vary (special hands, scoring table,
    dealer rotation, dead-wall size, claim tie-breaks) apart from the shared machinery. Chinese
    Classical is the only implementation (FR-005, Principle III.8).
  - **Randomness** comes from a seeded PRNG (`mulberry32`, a few lines, no dependency). The seed
    is stored with the game, so every shuffle can be reproduced in tests and for resume.
- **Rationale**: These are standard, well-understood algorithms. The worst-case decomposition of 14
  tiles is trivial (well under 1 ms). Keeping the reducer pure makes undo, resume and simulation
  straightforward.
- **Alternatives**: An object-oriented `Game` class with mutable state is harder to snapshot, undo
  and property-test. A generic rule-description language is overkill for a single variant.

## R6. Chinese Classical rules baseline (input to the Rules Reference)

- **Decision**: A Rules Reference, `docs/rules/chinese-classical.md`, is approved in **two steps**
  (plan.md process gates): setup, turn and claim rules before any game-engine work, and scoring,
  settlement and rotation before any scoring code. It follows A. D.
  Millington, *The Complete Book of Mah-Jongg* (Clarification Q1). The values below are the
  **working baseline** for drafting it. Any line marked ⚠ is a known point where sources differ, and
  the Rules Reference must settle each one explicitly as a product decision (FR-002, constitution
  III.7) after checking it against the book.

  | Area | Working baseline |
  |------|------------------|
  | Tiles | 144: 3 suits × 9 ranks × 4 copies, 4 Winds × 4, 3 Dragons × 4, 4 Flowers (Plum 梅, Orchid 蘭, Chrysanthemum 菊, Bamboo 竹), 4 Seasons (Spring 春, Summer 夏, Autumn 秋, Winter 冬). Flowers and Seasons 1–4 belong to East, South, West, North. |
  | Deal | The dealer (East) gets 14 tiles and the others 13. Bonus tiles are set aside straight away and replaced from the loose-tile end of the wall, repeatedly if the replacement is also a bonus tile. |
  | Dead wall | ⚠ Size of the reserved section: 14 tiles is a common convention, other sources use 16; whether it is topped up when Kong replacements are drawn. |
  | Claims | A Chow may be claimed only from the player on your left (the previous player). A Pung or Kong may be claimed from anyone. A winning claim beats everything. ⚠ Two players claiming the same discard to win: the next in turn order after the discarder takes it (no double win). |
  | Kongs | Concealed, claimed, or made by adding to an exposed Pung. Each one draws a replacement tile from the loose tiles. ⚠ Robbing the Kong (winning on the tile added to a Pung) is allowed and scores per the Rules Reference. |
  | Winning | Four sets plus a pair, plus limit hands. ⚠ Which limit hands are recognised (for example Thirteen Orphans, Heavenly Hand, Earthly Hand, Four Kongs, All Honours, Nine Gates). |
  | Base points | Going out (Mah Jong) 20. Pung of simples: 2 exposed, 4 concealed. Pung of terminals or honours: 4 exposed, 8 concealed. Kong of simples: 8 exposed, 16 concealed. Kong of terminals or honours: 16 exposed, 32 concealed. Pair of Dragons, seat wind or prevailing wind: 2 (⚠ 4 for a double-wind pair). Each Flower or Season: 4. Chows: 0. ⚠ Small extras for the winner, such as winning from the wall, filling the only place, or no Chows. |
  | Doubles | Pung or Kong of Dragons, of the seat wind, or of the prevailing wind. Own Flower, own Season. All four Flowers or all four Seasons. All Pungs. One suit with honours. One suit only (several doubles). ⚠ The exact count for each and the full list are confirmed in the Rules Reference. |
  | Limit | ⚠ The limit cap (1,000 is commonly used) and whether the losers' scores are capped too. |
  | Settlement | Every non-winner pays the winner the winner's score. The losers then settle the differences between their own scores. Every payment to or from East (the dealer) is doubled. |
  | Deal rotation | If East wins, East keeps the deal. Otherwise the deal passes counter-clockwise to South. ⚠ On a drawn hand, whether East keeps the deal. The round wind advances after the deal has passed all four seats. A full game is four rounds (FR-037). |
  | Exhausted wall | The hand is a draw with no score. ⚠ Whether a draw counts towards rotation. |

- **Test fixture**: Each worked example in the Rules Reference is also kept as a typed fixture
  (`hand → expected breakdown`), at least 30 of them (SC-009). The scoring tests run every fixture,
  so the document and the code cannot drift apart.
- **Rationale**: This puts Clarification Q1 into effect and keeps ambiguity out of the code.
- **Alternatives**: Encoding values straight from memory, which the constitution rules out.

## R7. Computer opponents

- **Decision**: A simple **rules-compliant heuristic policy** behind an `OpponentPolicy`
  interface. Its choices come only from `legalActions()`.
  - It always declares a win when one is available.
  - It claims a Pung or Kong of Dragons, its seat wind or the prevailing wind. It claims other
    Pungs with probability *p* (seeded).
  - It claims a Chow only if doing so leaves it no further from winning.
  - It discards the tile with the lowest "usefulness" score: isolated honours first, then
    isolated terminals, then tiles that are not part of any partial set. Ties are broken by the seed.
- **Rationale**: This meets FR-033 (simple, reasonable, legal) and the constitution's Principle X
  (no sophisticated AI). The same usefulness scoring drives the coach's hints (R8), so the advice
  and the opponents behave consistently.
- **Pacing**: Opponent turns are scheduled by the UI layer, not by the engine, so the engine stays
  synchronous. The budget is **per turn** (a draw plus a discard): slow 3 s, normal 1.6 s (about
  0.6 s for the draw and 1.0 s for the discard), fast 0.8 s, instant 0 (tests only). Pauses while
  the learner decides on a claim are not counted (SC-012: ≤ 2 s per turn at normal pace).

## R8. Coach, hints and explanations

- **Decision**: A pure-TypeScript `coach` layer turns engine queries into **structured
  explanation objects**. Each has a message template id, tile references and a `ruleId`; the UI
  renders them as text. Examples: "possible claims", "near-complete hand", "waits", "why illegal"
  and "recommended discard" (with the usefulness comparison between tiles, as in User Story 6's
  "9 of Bamboo vs 5 of Dots" example).
- **Rationale**: The explanations can be tested as data, and the same objects feed the practice
  coach, lesson hints and strategy exercises (Principle VI.5–6).

## R9. Offline support

- **Decision**: **vite-plugin-pwa** (Workbox) precaches the app shell, fonts and tile artwork,
  with a web app manifest. Updates use a "new version available, reload" prompt.
- **Rationale**: This meets constitution VII ("SHOULD support offline use"). It adds a single
  build-time plugin and no runtime service.
- **Alternatives**: A hand-written service worker means more code and more ways to get caching
  wrong.

## R10. Persistence

- **Decision**: Use **`localStorage`** behind a `StorageAdapter` interface. The data is wrapped in
  a versioned envelope `{ schemaVersion, savedAt, data }`, read through hand-written type-guard
  validators and a chain of migrations. Keys are namespaced `mahjong-academy:*`.
  - If storage is missing or throws (private mode, quota), the app falls back to an in-memory
    adapter and shows a banner.
  - Unreadable data is copied to a `…:corrupt:<timestamp>` key, the parts that are still valid are
    kept, and the learner is told (spec edge cases).
- **Rationale**: Progress plus a saved game is well under 100 KB, so a simple synchronous API is
  enough. IndexedDB's asynchronous complexity is not needed.
- **Alternatives**: IndexedDB (via `idb-keyval`) is kept as a swap-in behind the adapter if the
  data ever grows. Zod for validation was rejected: the schema is small, and Principle VII.6 asks
  for few dependencies.

## R11. Tile artwork and Chinese glyphs

- **Decision**: **Original SVG tile faces** (spec assumption: no copied art).
  - Dots and Bamboo are drawn programmatically from pip-layout tables (the traditional 1–9
    arrangements; the 1 of Bamboo is a stylised bird).
  - Characters show the numerals 一–九 above 萬.
  - Winds show 東 南 西 北, the Red Dragon 中 (red), the Green Dragon 發 (green), and the White
    Dragon a blue frame.
  - Flowers and Seasons show their character plus the seat number 1–4.
  - Glyphs come from a **self-hosted, subset Noto Serif TC woff2** (SIL OFL), cut down to the
    roughly 30 characters needed so the file is a few KB. The tiles therefore render the same on
    every device and offline.
  - Every tile has an `aria-label` such as "Five of Dots".
- **Rationale**: Consistent, accessible, small and properly licensed.
- **Alternatives**: Unicode Mahjong code points (U+1F000–1F02B) render inconsistently and are too
  small. Raster sprites do not scale and are heavier.

## R12. Interaction: select, drag and arrange

- **Decision**: The primary interaction is **select then place**: tap, click or press a key to
  pick up a tile, then tap a target or press a key to put it down. This works with pointer, touch
  and keyboard everywhere. **dnd-kit** adds drag-and-drop where it helps (sorting a hand, building
  sets), using its keyboard and touch sensors and screen-reader announcements.
- **Rationale**: FR-010 and FR-054 require keyboard and touch parity, and SC-011 requires keyboard
  alone. Making drag an enhancement, not a requirement, avoids an accessibility trap.
- **Alternatives**: Native HTML5 drag and drop has poor touch and keyboard support. react-dnd is
  less active and has weaker accessibility.

## R13. Animation and demonstrations

- **Decision**: Demonstrations are **step sequences**: each step is a declarative state of the
  table or tray plus a caption, controlled by play, pause, step forward, step back and replay
  (FR-016). **Motion** (the library formerly called Framer Motion) animates tiles moving between
  steps with layout animations. `MotionConfig reducedMotion="user"` honours the learner's
  reduced-motion setting (FR-054).
- **Rationale**: Because each step is a state, stepping backward is trivial and demonstrations
  can reuse the real table components. Layout animation makes "wall → hand" moves easy to follow
  (constitution V.8).
- **Alternatives**: CSS transitions alone make shared-element moves across containers awkward.
  GSAP's licence and size do not suit this project.

## R14. Learning content authoring

- **Decision**: Lessons are **typed TypeScript data modules** (`learning/content/m2-tiles/…`).
  Explanation text uses a small inline-markup convention: `{term:pung}` for glossary links and
  `{tile:bam-5}` for inline tile chips. Exercise answers are **computed by the engine at runtime**
  where possible (for example `isComplete(hand)`). Authored "expected" values are kept only as a
  cross-check that the tests compare with the engine's output.
- **Content lint tests** check that:
  - every lesson has all 6 parts in order (FR-013);
  - every explanation step is ≤ 120 words (FR-015);
  - every term is introduced before it is used (FR-014);
  - every `ruleId` and tile reference exists;
  - every question has feedback for every wrong option.
- **Rationale**: This puts the constitution's articles I–III and VIII.6 into effect: content is
  type-checked and kept in line with the engine.
- **Alternatives**: MDX is more pleasant for prose but harder to validate and to tie to exercises.
  A headless CMS would need a backend.

## R15. Testing strategy

- **Decision**:
  - **Vitest** for unit and integration tests, colocated as `*.test.ts(x)`.
  - **fast-check** for property tests, for example: all 144 tiles are always accounted for; there
    are never more than 4 of a kind; every legal action keeps the state valid.
  - **React Testing Library** for components.
  - A **simulation suite** (`tests/simulation/`, Vitest in Node) runs 1,000 or more seeded hands
    (SC-008) and 100 or more full games (SC-007a), with four policy players, asserting the
    invariants and that every hand ends validly.
  - **Playwright** for end-to-end tests of the critical journeys, across Chromium, WebKit and
    Firefox with mobile (360×740) and desktop viewports.
  - **@axe-core/playwright** on every route for WCAG 2.1 AA (SC-013, FR-054).
  - Persistence round-trip E2E: reload, then close and reopen the context (SC-010).
- **Rationale**: This covers each item of constitution Article VIII with behaviour-level tests.
- **Coverage gates**: ≥ 95% lines and branches for `engine/` and `domain/`, ≥ 85% for `coach/`
  and `learning/` engine code. UI coverage comes mainly from E2E tests.

## R16. Package manager and toolchain

- **Decision**: **npm** (the npm 11 and Node 25 already installed). `engines.node` is set to the
  current LTS or newer. ESLint (flat config) with typescript-eslint, react-hooks, jsx-a11y and
  import-boundary rules; Prettier; `tsc --noEmit` in CI.
- **Rationale**: npm is already present (pnpm is not installed) and nothing more is needed.

## R17. Dependency budget (constitution VII.6)

Runtime dependencies: `react`, `react-dom`, `react-router`, `motion`, `@dnd-kit/core` (plus its
sortable/utilities package). Everything else (vite-plugin-pwa, Tailwind, test tools, linters) is
a dev or build dependency. No runtime dependency contacts any network service. Each one has a
justification in this document (R3, R12, R13). The target bundle is **≤ 250 KB gzip for the
initial route**, with Practice and Play loaded on demand.
