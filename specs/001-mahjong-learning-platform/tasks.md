---

description: "Task list for the Mahjong Academy learning platform"
---

# Tasks: Mahjong Academy Learning Platform

**Input**: Design documents from `/specs/001-mahjong-learning-platform/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: **Required.** Constitution Article VIII (NON-NEGOTIABLE) requires automated tests for all
game mechanics, tile definitions, hand evaluation, legal and illegal actions, scoring, exercises,
critical journeys and accessibility. The spec's success criteria (SC-003, SC-008, SC-009, SC-010,
SC-011, SC-013) are verified by tests. In each story phase, write the test tasks first and make sure
they fail before implementing.

**Organization**: Tasks are grouped by user story so each story can be built and tested on its own.
User Story 4 is split into two phases (single hand, then full game) because a full game's running
scores need User Story 5's settlement. The order of phases is the recommended execution order.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: Which user story the task belongs to (US1–US7)
- Paths are relative to the repository root, using the single-project layout in plan.md

## Conventions for every task

- **Layer rules** (research R4): `src/domain` and `src/engine` must not import React, `src/ui`,
  `src/learning`, `src/persistence` or browser APIs. `src/coach` may import only `domain` and
  `engine`. `src/learning` may import `domain`, `engine` and `coach`. Only `src/app` imports
  `src/persistence`.
- **Types and APIs**: copy them exactly from `specs/001-mahjong-learning-platform/contracts/*.md`
  and `data-model.md`. Do not invent alternative names.
- **Rule IDs**: every new `RuleViolation.ruleId` or lesson `ruleRefs` entry must be added to
  `src/engine/rules/ruleIds.ts` *and* given a section with a matching `{#RULE-ID}` heading anchor
  in `docs/rules/chinese-classical.md`.
- **Lesson files**: each lesson is one file exporting a `Lesson` (contracts/learning-content.md).
  It must have objectives, explanation steps of at most 120 words each, a demonstration, an
  exercise with at least 1 hint and feedback for every wrong outcome, and a knowledge check of
  **exactly 5 questions** (`passThreshold: 0.8`, so 4 of 5 passes). Each module's `testOut` has
  **exactly 10 questions** (8 of 10 passes). The tone is plain, conversational and encouraging, and every
  step explains *why*. Every new term is defined with `{term:id}` and added to
  `src/learning/content/glossary.ts`. Engine-graded exercises reference tiles and hands and let the
  engine compute the answer (research R14).

- **Claims in content** (D1): any demonstration step or explanation visual that shows a hand or
  group and states a fact about it ("this hand is complete", "it waits on 3 and 6", "that's a
  Chow") must record the fact as `claims`, so the content lint (L-7) can check it against the engine.
- **Accessibility in every story** (D2): every story's browser test calls
  `expectNoA11yViolations(page)` on each page it visits and, on the mobile project,
  `expectNoHorizontalScroll(page)` at 320 px wide. A story checkpoint is not met until these pass
  (constitution VIII.8 and Article XI). The Polish phase repeats them across every route.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project scaffolding and toolchain

- [X] T001 Scaffold a Vite React + TypeScript app at the repository root using npm, without overwriting `.specify/`, `.claude/`, `specs/` or `.gitignore`. Create `package.json` (name `mahjong-academy`, `"type": "module"`, `engines.node` ≥ the current LTS), `index.html` (lang="en", title "Mahjong Academy"), `vite.config.ts`, `src/main.tsx`, and add `node_modules/`, `dist/`, `coverage/`, `playwright-report/` and `test-results/` to `.gitignore`
- [X] T002 Configure `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` with `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride` and `verbatimModuleSyntax`, plus a path alias `@/*` → `src/*` mirrored in `vite.config.ts`
- [X] T003 [P] Create the source folders from plan.md (`src/domain/tiles`, `src/engine/{rules,rulesets/chinese-classical/fixtures,game,ai}`, `src/coach`, `src/learning/{engine,content}`, `src/persistence`, `src/ui/{components,tiles-art,features,theme}`, `src/app`, `tests/{simulation,e2e,architecture}`, `docs/rules`, `public/{fonts,icons}`), each with a `.gitkeep` where it would otherwise be empty
- [X] T004 Install runtime dependencies `react`, `react-dom`, `react-router`, `motion`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, and dev dependencies `tailwindcss`, `@tailwindcss/vite`, `vite-plugin-pwa`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `fast-check`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `prettier`. Commit the lockfile
- [X] T005 [P] Set up Tailwind (CSS-first) in `src/ui/theme/index.css` with the design tokens from research R2 as CSS custom properties and `@theme` entries: `ivory-50/100`, `jade-600/700/800`, `cinnabar-600`, `gold-500` and `ink-900`, a serif display stack, a readable sans body stack, and a global `prefers-reduced-motion` rule. Import it from `src/main.tsx`
- [X] T006 [P] Create `eslint.config.js` (flat config) with typescript-eslint (type-aware), react-hooks, jsx-a11y (strict) and `no-restricted-imports` overrides for each folder that enforce the layer rules listed under Conventions
- [X] T007 [P] Add `.prettierrc.json` (printWidth 100, singleQuote) and `.prettierignore`
- [X] T008 [P] Create `vitest.config.ts` with two projects: `unit` (jsdom, `src/**/*.test.ts(x)` and `tests/architecture/**`, setup file `src/test/setup.ts` that loads jest-dom) and `sim` (node, `tests/simulation/**`, 10-minute timeout). Add v8 coverage thresholds: ≥ 95% lines and branches for `src/domain/**` and `src/engine/**`, ≥ 85% for `src/coach/**` and `src/learning/engine/**`
- [X] T009 [P] Create `playwright.config.ts` with projects `desktop-chromium` (1280×800), `mobile-chromium` (360×740), `tablet-portrait` (Chromium, 768×1024), `tablet-landscape` (WebKit, 1024×768), `desktop-webkit`, `mobile-webkit` and `desktop-firefox`, and `webServer` running `npm run build && npm run preview` on port 4173. Add the helper `tests/e2e/fixtures/axe.ts`, which exports `expectNoA11yViolations(page)` using `@axe-core/playwright` with the WCAG 2.1 A/AA tags, and `expectNoHorizontalScroll(page)`, which sets the viewport to 320 px wide and asserts `document.documentElement.scrollWidth <= clientWidth`
- [X] T010 Add these npm scripts to `package.json`: `dev`, `build` (`tsc -b && vite build`), `preview`, `lint`, `typecheck` (`tsc -b --noEmit`), `test` (`vitest run --project unit --coverage`), `test:sim` (`vitest run --project sim`), `test:e2e` (`playwright test`), `format`, and `check` (lint → typecheck → test → test:sim → test:e2e)
- [X] T011 [P] Write `tests/architecture/layers.test.ts`, which parses every import in `src/**` (TypeScript compiler API or a regex on import specifiers) and fails if any layer rule under Conventions is broken (constitution VI.1–2)
- [X] T012 [P] Create `src/app/devFlags.ts`, which reads the `?seed=<n>`, `?pace=instant` and `?unlock=all` query flags only when `import.meta.env.DEV` (or a `VITE_E2E` build flag used by Playwright) is set, and otherwise returns no flags (quickstart "Dev-only flags")
- [X] T013 [P] Add the self-hosted subset font: write `scripts/subset-font.mjs`, which collects every Han character (`/\p{Script=Han}/u`) used in `src/domain/tiles/**/*.ts` and `src/learning/content/**/*.ts`, adds the digits 1–4, writes the sorted list to `src/ui/theme/glyphs.generated.json`, and runs `pyftsubset` (fonttools) to cut Noto Serif TC (OFL) down to exactly that list. Output goes to `public/fonts/noto-serif-tc-subset.woff2`, with the licence in `public/fonts/OFL.txt`. Add an npm script `fonts` that runs it. Write `src/ui/theme/glyphs.test.ts`, which collects the same characters from the sources and fails if any is missing from `glyphs.generated.json` (the message says to run `npm run fonts`). Declare `@font-face` (family "Tile Glyphs", `font-display: block`) in `src/ui/theme/index.css`, and use it for tile faces and for Chinese text in lessons

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: The tile domain, rules primitives, persistence, app shell, lesson framework and shared
components that every story needs

**⚠️ CRITICAL**: No user-story work can begin until this phase is complete

### Tile domain

- [X] T014 [P] Write `src/domain/tiles/kinds.test.ts`, asserting (contract R-1, SC-003): exactly 42 kinds; "Σ copies = 144"; 108 suit, 16 wind, 12 dragon, 4 flower, 4 season tiles; unique ids; `copies` is `4` for suit and honor tiles and `1` for bonus tiles; ranks 1 and 9 are terminals and 2–8 simples; bonus `seatNumber` is 1–4 (Plum, Orchid, Chrysanthemum, Bamboo; Spring, Summer, Autumn, Winter); every `nameZh` matches the table in T015
- [X] T015 Implement `src/domain/tiles/kinds.ts`, exporting `TILE_KINDS` (the 42 `TileKind` records in standard sort order, with every field in data-model.md §1, including `nameEn` such as "Five of Dots"; `nameZh` exactly as follows: Characters 一萬 二萬 三萬 四萬 五萬 六萬 七萬 八萬 九萬, Bamboo 一索 … 九索, Dots 一筒 … 九筒 (same numerals), Winds 東風 南風 西風 北風, Dragons 紅中 發財 白板, Flowers 梅 蘭 菊 竹, Seasons 春 夏 秋 冬; and a plain-English `description` of the tile's purpose), the branded `TileKindId` type and `getKind()`
- [X] T016 [P] Write `src/domain/tiles/tiles.test.ts` for `createTileSet()` (144 unique `TileId`s of the form `kind#copy`, copy 0–3, bonus copy 0), `kindOf()`, `sortTiles()` (Characters → Bamboo → Dots by rank, then Winds E S W N, then Dragons Red Green White, with bonus tiles last as Flowers then Seasons; FR-011) and `describeTile()` (`ariaLabel` such as "Five of Dots"), plus a fast-check property test that `sortTiles` is idempotent and a permutation of its input
- [X] T017 Implement `src/domain/tiles/tiles.ts` and `src/domain/tiles/index.ts` (`Seat`, `Suit`, `TileId`, `createTileSet`, `kindOf`, `sortTiles`, `describeTile`, plus count-vector helpers `toCounts(tiles): number[34]` and `PLAYABLE_KIND_INDEX`) per contracts/rules-engine.md

### Rules primitives and Rules Reference skeleton

- [X] T018 [P] Create `src/engine/rules/types.ts` with `RuleId` (branded), `RuleViolation`, `Result<T>` and the helpers `ok()` / `fail()`, plus `MeldType`, `Meld`, `Decomposition`, `HandInput`, `HandAnalysis` and the `RuleSet` interface, copied from contracts/rules-engine.md
- [X] T019 Create `docs/rules/chinese-classical.md` (Rules Reference v0.1, status "Draft"). Include a preamble stating the variant (Chinese Classical, following A. D. Millington, *The Complete Book of Mah-Jongg*) and how it differs from Hong Kong, Riichi and American Mahjong. Add sections with `{#RULE-ID}` anchors for tiles (`CC-TILES-SET`), melds (`CC-MELD-PAIR`, `CC-MELD-PUNG`, `CC-MELD-KONG`, `CC-MELD-CHOW`, `CC-MELD-CHOW-NO-WRAP`, `CC-MELD-CHOW-SUITS-ONLY`, `CC-MELD-NO-BONUS`, `CC-MELD-SAME-KIND`) and hand structure (`CC-HAND-FOUR-SETS-PAIR`, `CC-HAND-WAITS`). Add placeholder headings, marked "⚠ pending decision", for every ⚠ row in research.md R6
- [X] T020 Create `src/engine/rules/ruleIds.ts` (a `RULE_IDS` const record of every id in T019) and `src/engine/rules/ruleIds.test.ts`, which reads `docs/rules/chinese-classical.md` and asserts that every `RULE_IDS` value has a matching `{#…}` anchor (contract R-7)
- [X] T021 [P] Implement `src/engine/game/rng.ts` (`createRng(seed): () => number` using mulberry32, `shuffle(array, rng)` as a Fisher–Yates shuffle, and `deriveSeed(seed, n)`) with `src/engine/game/rng.test.ts` (the same seed gives the same sequence; shuffle is a permutation)

### Persistence

- [X] T022 [P] Write `src/persistence/persistence.test.ts` covering contract S-1 to S-4: a round-trip property test; the in-memory fallback when `localStorage` throws on access or on `setItem` (`persistent: false`); `quotaExceeded` handling; invalid JSON or a failed validation copies the raw value to `mahjong-academy:corrupt:<iso>` and returns `notice: 'recoveredPartial'` or `'reset'` without throwing; a v0→v1 migration fixture; S-5: every stored value contains only the documented fields of `LearnerProgress`, `PracticeSession`, `Game` and `Settings` (an allow-list check that fails on any unknown key, so no personal data can slip in)
- [X] T023 Implement `src/persistence/storage.ts` (`StorageAdapter`, `createStorage()` that probes `localStorage` and falls back to in-memory, and the key prefix `mahjong-academy:`) and `src/persistence/envelope.ts` (`Envelope<T> = { schemaVersion: number, savedAt: string /* ISO */, data: T }`, `readEnvelope` that runs validate → migrate → validate, `writeEnvelope`)
- [X] T024 Implement `src/persistence/stores.ts` (`progressStore`, `practiceStore`, `gameStore`, `settingsStore` returning `Store<T>` per contracts/persistence.md) with hand-written type-guard validators in `src/persistence/validators.ts`. `Settings` = `{ pace: 'slow' | 'normal' | 'fast', coachingInPlay: boolean, reducedMotionOverride?: boolean }` — *Implementation note: `progressStore` and `settingsStore` are done here; `practiceStore` and `gameStore` are added with T132 and T160, where `PracticeSession` and `Game` are defined (the generic `createStore` they need is in place).*

### Coach explanation primitives

- [X] T025 [P] Create `src/coach/explanation.ts` (the `Explanation` type per contracts/game-engine.md) and `src/coach/templates/en.ts` (a `TEMPLATES` record from templateId to a template string with `{param}` and `{tiles}` placeholders, and `renderExplanation(e)` that turns tile ids into names using `describeTile`). Add `src/coach/templates/en.test.ts`, asserting that every template's placeholders are a subset of the params documented next to it (contract G-10)

### Learning framework

- [X] T026 Create `src/learning/content/types.ts` with `ModuleId` (`'m1'`…`'m8'`), `LessonId`, `TermId`, `QuestionId`, `Module`, `Lesson` (as in contracts/learning-content.md, plus an optional `asides?: { tag: 'variant-aside' | 'tip'; text: string }[]`), `ExplanationStep`, `Demonstration` (`steps: { state: DemoState, caption: string, claims?: ContentClaims }[]`), `ContentClaims` (`{ complete?: boolean, waits?: TileKindId[], waitType?: 'single' | 'multiple', meldType?: MeldType | 'invalid', score?: number }`; `ExplanationStep.visual` may carry `claims` too), `DemoState` (a discriminated union: `tray` with tiles and groups, or `table` with a partial table snapshot plus highlights), the `ExerciseKind` discriminated union for all 11 kinds in data-model.md §4 (each with `prompt`, `hints: string[]` "at least 1", and its kind-specific payload), `Question`, `KnowledgeCheck` (`{ questions: Question[], passThreshold: 0.8 }`), `Attempt` and `LearnerProgress` (data-model.md §4)
- [X] T027 [P] Implement `src/learning/content/markup.ts` (it parses explanation text into segments: plain text, `{term:id}` and `{tile:kindId}`) with `src/learning/content/markup.test.ts`
- [X] T028 Create `src/learning/content/curriculum.ts`, which declares the 8 modules in FR-012 order (m1 Introduction to Mahjong, m2 Understanding the Tiles, m3 Structure of a Hand, m4 Setting Up the Game, m5 Understanding Gameplay, m6 Building a Winning Hand, m7 Beginner Strategy, m8 Scoring and Winning) with `available: boolean` (all `false` to begin with) and a lesson registry that each module's `index.ts` fills in. Also create `src/learning/content/glossary.ts` (an empty `GLOSSARY: GlossaryTerm[]` with `id`, `term`, `definition`, `introducedIn`, `zh?`) and `src/learning/content/coverage-map.ts` (the brief's topics for each module from spec FR-012, each mapped to `LessonId[]`, empty to begin with)
- [X] T029 Write `src/learning/content/lint.test.ts`, which runs content lint checks L-1 to L-9 from contracts/learning-content.md over every module with `available: true`: six parts present and non-empty; every explanation step ≤ 120 words; every `{term:x}` introduced in that lesson or an earlier one and present in the glossary; every `{tile:x}`, `ruleRefs` entry and `ruleId` exists; ≥ 1 hint and feedback for every wrong outcome; **L-7: every authored `expected` answer and every `claims` value equals what the engine computes** (`validateMeld` for `meldType`, `analyzeHand` for `complete`, `waits` and `waitType`, `scoreHand` for `score`; a `score` claim outside m8, or before `scoreHand` exists, fails the test); variant names (Hong Kong, Riichi, American) appear only in `asides` tagged `variant-aside`; every coverage-map topic of an available module maps to at least 1 lesson; **L-9: every lesson knowledge check has exactly 5 questions and every `testOut` exactly 10**
- [X] T030 [P] Write `src/learning/engine/progression.test.ts` covering P-1 to P-3: "the first lesson of M1 starts as available"; a score ≥ 0.8 completes the lesson and unlocks the next; a score < 0.8 stays `inProgress` with unlimited attempts; revisiting never lowers `status` or `bestScore`; a test-out completes the whole module and unlocks the next module's first lesson; lessons in modules marked `available: false` are skipped when finding the "next" lesson; `nextStep` returns `'curriculumComplete'` at the end; `mistakesToReview` returns wrong question ids; `reconcile` drops lessons that no longer exist and reports them
- [X] T031 Implement `src/learning/engine/progression.ts` (`lessonStatus`, `recordAttempt`, `recordTestOut`, `nextStep`, `mistakesToReview`, `reconcile`, `initialProgress`) per contracts/learning-content.md and the LessonProgress state machine in data-model.md §4
- [X] T032 Implement `src/learning/engine/grade.ts` as a dispatcher keyed by `ExerciseKind`, with a `multipleChoice` grader (feedback for each option). Other kinds start as "not implemented" errors, and the story phases fill them in. Add `src/learning/engine/grade.test.ts` for `multipleChoice`

### App shell and shared UI

- [X] T033 [P] Create the original SVG tile faces in `src/ui/tiles-art/` (research R11): `pips.ts` (pip coordinate tables for Dots 1–9 and Bamboo 2–9 in the traditional layouts), `DotsFace.tsx`, `BambooFace.tsx` (Bamboo 1 drawn as a stylised bird), `CharactersFace.tsx` (numeral 一–九 above a red 萬), `WindFace.tsx` (東南西北), `DragonFace.tsx` (red 中, green 發, White Dragon as a blue rectangular frame), `BonusFace.tsx` (character plus seat number 1–4 in a corner, flowers and seasons in different accent colors), and `TileFace.tsx`, which picks the right face by `TileKind`. Every face uses the "Tile Glyphs" font and a 3:4 ivory tile body with a jade back for face-down tiles
- [X] T034 Implement `src/ui/components/Tile.tsx` per contracts/ui-routes.md (props `tile`, `size`, `faceDown?`, `selected?`, `state?: 'correct' | 'incorrect' | 'hint'`, `interactive?`; `role="button"` with `aria-label` from `describeTile` and `aria-pressed` when interactive; the correct, incorrect and hint states show an icon *and* an outline, never color alone; visible focus ring) with `src/ui/components/Tile.test.tsx`
- [X] T035 Implement the app shell: `src/app/App.tsx`, `src/app/router.tsx` (every route in contracts/ui-routes.md, with route-level `lazy()` for `/practice` and `/play/*`; routes without a screen yet render a `ComingSoon` page; locked lesson URLs redirect to `/learn` with a notice), `src/ui/components/NavBar.tsx` (Home, Learn Mahjong, Practice, Play a Game and Progress in that order, `aria-current="page"` on the current item, collapses to a menu below 640 px), `src/ui/components/ComingSoon.tsx` (FR-055), a skip-to-content link, and `src/ui/features/not-found/NotFoundPage.tsx`
- [X] T036 Implement `src/app/providers/StorageProvider.tsx`, `src/app/providers/ProgressProvider.tsx` (holds `LearnerProgress`, saves through `progressStore` on every change, and runs `reconcile` on load), `src/app/providers/SettingsProvider.tsx`, and `src/ui/components/StorageNotice.tsx` (a dismissible banner for the `notPersistent` / `recoveredPartial` / `reset` notices)
- [X] T037 [P] Implement `src/ui/components/FeedbackBanner.tsx` (icon, "Correct" / "Not quite" heading, explanation text, `role="status"`), `src/ui/components/HintButton.tsx` (shows the next hint each time it is pressed without resetting the exercise; FR-018), `src/ui/components/ProgressBadge.tsx` (locked, available, in progress or completed, each with an icon and a text label) and `src/ui/components/TermLink.tsx` (renders a `{term:x}` segment as a link to `/glossary#x` with the definition in a tooltip or popover)
- [X] T038 Implement `src/ui/components/TileRack.tsx` (an ordered row with roving tabindex, ← → Home End navigation, Enter or Space to select, optionally sortable with `@dnd-kit/sortable`) and `src/ui/components/TileTray.tsx` + `src/ui/components/DropZone.tsx` (select then place: Enter or tap picks a tile up, Tab or tap moves to a zone, Enter or tap puts it down, Esc cancels; each move is announced through an `aria-live="polite"` region; drag with dnd-kit as an enhancement; research R12), with `src/ui/components/TileTray.test.tsx` covering a keyboard-only and a pointer-only placement
- [X] T039 Implement `src/ui/components/Demonstration.tsx` (renders `Demonstration.steps` with play, pause, step back, step forward and replay controls plus keyboard shortcuts; captions in an `aria-live` region; tile movement uses Motion layout animation inside `<MotionConfig reducedMotion="user">`, so reduced motion changes steps without moving; FR-016) and `src/ui/components/DemoStateView.tsx` (renders `tray` states; `table` states are delegated to the TableView from US1)
- [X] T040 Implement `src/ui/features/lesson-viewer/LessonViewerPage.tsx` for `/learn/:moduleId/:lessonId`. It steps through objectives → explanation steps → demonstration → exercise → knowledge check → completion (FR-013), shows a breadcrumb and a step progress bar (module, lesson and step; FR-051), and uses the three-panel layout (≥ 1024 px: curriculum on the left via `src/ui/features/lesson-viewer/CurriculumSidebar.tsx`, content in the centre, `src/ui/features/lesson-viewer/HelpPanel.tsx` with tips and hints on the right; 640–1023 px: a drawer plus a docked panel; < 640 px: a drawer plus a bottom sheet; FR-050). It saves `currentPosition` as the learner moves through steps, and on return resumes at the start of the current exercise
- [X] T041 [P] Implement `src/ui/features/lesson-viewer/ExplanationStepView.tsx`, which renders markup segments (text, `TermLink`, and an inline `Tile` chip for `{tile:x}`) and an optional visual
- [X] T042 Implement `src/ui/features/exercises/registry.tsx` (`ExerciseKind` → renderer component; each renderer gets `{ item, onAnswer }` and shows the `FeedbackBanner` from `grade()`) and `src/ui/features/exercises/MultipleChoiceExercise.tsx`
- [X] T043 Implement `src/ui/features/lesson-viewer/KnowledgeCheck.tsx`. It runs the questions one at a time with immediate feedback, then shows a summary with the score, which questions were wrong and their explanations, and "Review lesson" and "Try again" buttons. It calls `recordAttempt` on finish (FR-017, FR-019; US2 scenario 5)
- [X] T044 Implement `src/ui/features/curriculum/CurriculumPage.tsx` for `/learn` (modules in order with `ProgressBadge` lesson statuses; unavailable modules labelled "Coming soon"; a "Test out" entry point for each available module) and `src/ui/features/curriculum/TestOutPage.tsx` for `/learn/:moduleId/test-out` (runs `Module.testOut` through `KnowledgeCheck`'s runner and calls `recordTestOut`; FR-020)
- [X] T045 [P] Implement `src/ui/features/glossary/GlossaryPage.tsx` for `/glossary`: alphabetical terms with definitions and Chinese where present, each term with an `id` anchor, a "first taught in" link, and a search filter (FR-014)

- [X] T046 [P] Implement `src/ui/features/rules/RulesPage.tsx` for `/rules` and `src/ui/features/rules/renderRules.tsx`: import `docs/rules/chinese-classical.md` with Vite's `?raw`, render it with a minimal Markdown-to-React renderer (headings, paragraphs, lists, tables, emphasis; no Markdown dependency), and give each `{#RULE-ID}` heading that `id` so `/rules#RULE-ID` links work. It grows automatically as T096 and T136 add sections. Write `src/ui/features/rules/RulesPage.test.tsx`, asserting that every `RULE_IDS` value renders an element with that `id`

**Checkpoint**: the foundation is ready. `npm run lint`, `npm run typecheck` and `npm test` pass.
The app starts, and every route shows navigation and "Coming soon".

---

## Phase 3: User Story 1 - Meet the game and its tiles (Priority: P1) 🎯 MVP

**Goal**: A first-time visitor understands the app, completes Module 1 (introduction) and Module 2
(every tile, interactive), and can explore the full 144-tile gallery.

**Independent Test**: A tester with no Mahjong knowledge completes M1 and M2 without help, then
names the category of 20 random tiles correctly (quickstart V1–V3).

### Tests for User Story 1 ⚠️ (write first, make sure they fail)

- [X] T047 [P] [US1] Write `tests/e2e/first-visit.spec.ts`: in a fresh context `/` shows the app's purpose and who it is for, there is exactly one primary "Start learning" action, it opens `/learn/m1/m1-l1-what-is-mahjong`, and there are no axe violations (V1, US1 scenario 1)
- [X] T048 [P] [US1] Write `tests/e2e/tiles.spec.ts`: `/tiles` renders 144 tiles (108 suit, 16 wind, 12 dragon, 4 flower, 4 season); selecting "Red Dragon" with the mouse *and* with the keyboard opens a detail panel showing "Red Dragon", "紅中", "Honor (Dragon)", "4 copies" and a purpose sentence; plus the accessibility and 320 px checks from Conventions (V2, US1 scenarios 2 and 4)
- [X] T049 [P] [US1] Write `tests/e2e/m2-sort.spec.ts`: in lesson `m2-l4-dots`'s sort exercise, placing a Bamboo tile in the Dots group is refused, an explanation names the tile and the correct group, and there is no penalty; plus the accessibility and 320 px checks (V3, US1 scenario 3)
- [X] T050 [P] [US1] Write `src/learning/engine/grade.tiles.test.ts` for the `identifyCategory`, `matchIdentical` and `sortIntoGroups` graders: correct and incorrect answers, and feedback that names the tile and the right category

### Implementation for User Story 1

- [X] T051 [US1] Implement the `identifyCategory`, `matchIdentical` and `sortIntoGroups` graders in `src/learning/engine/grade.ts`, computing answers from `TILE_KINDS` (research R14)
- [X] T052 [P] [US1] Implement `src/ui/features/exercises/IdentifyCategoryExercise.tsx` (a large tile with category buttons)
- [X] T053 [P] [US1] Implement `src/ui/features/exercises/MatchIdenticalExercise.tsx` (a face-up grid; select two tiles to pair them; mismatches are explained)
- [X] T054 [P] [US1] Implement `src/ui/features/exercises/SortIntoGroupsExercise.tsx`, using `TileTray` and `DropZone`, where a wrong placement is refused with an explanation (US1 scenario 3)
- [X] T055 [US1] Implement `src/ui/components/TableView.tsx`, a version that can render a static `DemoState` of kind `table`: four seats labelled with their seat winds (East at the bottom by default), a dealer marker, the wall drawn as four sides, discard areas, exposed-set areas and labelled callouts. Wire it into `DemoStateView` (US1 scenario 5). Layout per contracts/ui-routes.md
- [X] T056 [US1] Implement `src/ui/features/tile-gallery/TileGalleryPage.tsx` for `/tiles` (grouped by Characters, Bamboo, Dots, Winds, Dragons, Flowers and Seasons, all four copies of each suit and honor kind, a count summary that totals 144) and `src/ui/features/tile-gallery/TileDetailPanel.tsx` (a large tile, English and Chinese names, category, rank or identity, copies and purpose; opens on click, tap or Enter and closes with Esc; FR-008)
- [X] T057 [US1] Implement `src/ui/features/dashboard/DashboardPage.tsx` for `/`: a hero explaining what Mahjong Academy teaches and who it is for, one primary action ("Start learning" for new learners, "Continue: <lesson>" otherwise, using `nextStep`), cards for Learn, Practice and Play, and an overall progress summary (FR-049, SC-001)
- [X] T058 [P] [US1] Write lesson `src/learning/content/m1-introduction/l1-what-is-mahjong.ts`: what Mahjong is (a tile game for four players, a little like rummy with tiles); demonstration: tiles laid out on a table; a `variant-aside` explaining that this course teaches Chinese Classical Mahjong and how it differs at a high level from Hong Kong, Japanese Riichi and American Mahjong (FR-006); exercise `multipleChoice`
- [X] T059 [P] [US1] Write lesson `src/learning/content/m1-introduction/l2-objective-and-players.ts`: the goal is to be first to complete a hand (preview: four sets plus a pair, introduced with `{term:set}` and `{term:pair}` only at a high level); four players with seat winds; demonstration: a `table` DemoState highlighting each seat; exercise `multipleChoice`
- [X] T060 [P] [US1] Write lesson `src/learning/content/m1-introduction/l3-the-table.ts`: the wall, each player's hand, the discards, exposed sets and the dealer (`{term:wall}`, `{term:discard}`, `{term:dealer}`); demonstration: a `table` DemoState with each part highlighted in turn; exercise `multipleChoice` ("which part is the wall?")
- [X] T061 [P] [US1] Write lesson `src/learning/content/m1-introduction/l4-how-a-game-flows.ts`: deal → take turns drawing and discarding → someone completes a hand (wins) or the wall runs out (a draw); what "completing a hand" means; demonstration: a 6-step `table` sequence; exercise `multipleChoice` on the order of events
- [X] T062 [US1] Create `src/learning/content/m1-introduction/index.ts` (the Module with its 4 lessons in order and a 10-question `testOut`), register it in `curriculum.ts` with `available: true`, add the M1 terms to `glossary.ts`, and fill in the M1 topics in `coverage-map.ts`
- [X] T063 [P] [US1] Write lesson `src/learning/content/m2-tiles/l1-tile-families.ts`: 144 tiles in three families: numbered suits, honors and bonus tiles (`{term:suit}`, `{term:honor-tile}`, `{term:bonus-tile}`); demonstration: a tray grouping the tiles by family; exercise `identifyCategory`
- [X] T064 [P] [US1] Write lesson `src/learning/content/m2-tiles/l2-characters.ts`: Characters 萬子, ranks 1–9 shown by Chinese numerals with a "how to read 一 to 九" visual, four copies each (`{term:rank}`); exercise `matchIdentical`
- [X] T065 [P] [US1] Write lesson `src/learning/content/m2-tiles/l3-bamboo.ts`: Bamboos 索子, ranks 1–9, the 1 of Bamboo drawn as a bird; exercise `identifyCategory` (rank and suit options)
- [X] T066 [P] [US1] Write lesson `src/learning/content/m2-tiles/l4-dots.ts`: Dots 筒子, ranks 1–9; exercise `sortIntoGroups` into the three suits (the exercise targeted by T049)
- [X] T067 [P] [US1] Write lesson `src/learning/content/m2-tiles/l5-honors.ts`: Winds 東 南 西 北 and Dragons 中 發 and the white frame (`{term:wind}`, `{term:dragon}`); honor tiles have no rank and cannot form runs, which is previewed here and taught in M3; exercise `sortIntoGroups` (numbered vs honor)
- [X] T068 [P] [US1] Write lesson `src/learning/content/m2-tiles/l6-bonus-tiles.ts`: four Flowers (梅 蘭 菊 竹) and four Seasons (春 夏 秋 冬), one of each; numbers 1–4 match the seats East to North; they are set aside straight away and replaced with another tile (`{term:flower}`, `{term:season}`); exercise `identifyCategory`
- [X] T069 [US1] Create `src/learning/content/m2-tiles/index.ts` (6 lessons plus a 10-question `testOut` that mixes all categories), register it with `available: true`, add the M2 glossary terms (with `zh`), and fill in the M2 coverage-map topics; link `/tiles` from M2 lessons and from the curriculum page

**Checkpoint**: US1 works on its own. M1 and M2 can be completed, the gallery is complete, and V1–V3
pass. This is the MVP demo.

---

## Phase 4: User Story 2 - Build sets and recognize a winning hand (Priority: P1)

**Goal**: The learner builds Pairs, Chows, Pungs and Kongs, judges whether hands are complete,
finds waits, and passes mastery-gated knowledge checks, with progress saved between sessions.

**Independent Test**: Build one of each set type, judge 10 hands, find waits for 5 hands one tile
short, close and reopen the browser, and progress is intact (quickstart V4–V6). Until US3 ships, M4
and M5 are "Coming soon" and the gate skips them (T031).

### Tests for User Story 2 ⚠️

- [X] T070 [P] [US2] Write `src/engine/rules/validateMeld.test.ts` (contract R-2): a valid pair, Pung, Kong and Chow; 8-9-1 is rejected with `CC-MELD-CHOW-NO-WRAP`; three winds as a Chow are rejected with `CC-MELD-CHOW-SUITS-ONLY`; mixed suits are rejected with `CC-MELD-CHOW` (same-suit requirement); any set containing a Flower or Season is rejected with `CC-MELD-NO-BONUS`; non-identical Pungs are rejected with `CC-MELD-SAME-KIND`; with no type given, the matching type is returned
- [X] T071 [P] [US2] Write `src/engine/rules/analyzeHand.test.ts` (contract R-3, R-4): standard complete hands; incomplete hands; 111-222-333 + 789 + 55 returns several decompositions (three Pungs, and three Chows); hands with declared Kongs (more than 14 tiles) and exposed melds; waits for a two-sided wait (multiple), an edge wait, a middle wait, a pair wait (single) and a multi-sided wait; a kind with all four copies visible to the player is excluded from waits. Add a fast-check property test: for every random complete hand built from 4 random sets plus a pair, `complete === true`, and removing any one tile gives a hand whose waits include that tile's kind
- [X] T072 [P] [US2] Write `src/learning/engine/grade.hands.test.ts` for the `buildMeld`, `isHandComplete` and `findWaits` graders (missed waits are returned in `revealed`; the wait type is reported)
- [X] T073 [P] [US2] Write `tests/e2e/m3-build.spec.ts`: in lesson `m3-l5-valid-or-not`, build 4-5-6 Bamboo and it is accepted as a Chow with the reason; 8-9-1 Dots and E-S-W are rejected with their specific reasons; repeat the whole flow with the keyboard only; plus the accessibility and 320 px checks (V4, US2 scenarios 1–2)
- [X] T074 [P] [US2] Write `tests/e2e/persistence.spec.ts`: fail an M3 knowledge check (wrong answers listed, and a hint is available mid-exercise without a reset), retry and pass, the next lesson unlocks; close the browser context, open a new one with the same storage state, and statuses, best score and current position are restored; plus the accessibility and 320 px checks on the knowledge-check summary (V6, US2 scenarios 5–7, SC-010)

### Implementation for User Story 2

- [X] T075 [US2] Implement `src/engine/rules/validateMeld.ts` (contract R-2; Chows are three consecutive ranks of one suit with no wrap-around and no honor or bonus tiles; bonus tiles never form a meld; FR-022), and add the meld sections' rule text to `docs/rules/chinese-classical.md`
- [X] T076 [US2] Implement `src/engine/rules/analyzeHand.ts` (research R5): count vectors over the 34 playable kinds; recursive backtracking that picks a pair, then removes a Pung or Chow from the lowest remaining kind, and returns *every* decomposition; fixed melds are excluded from the search; waits come from trying each kind with fewer than 4 visible copies; `type: 'single'` when exactly one kind completes the hand. Check `limitHands` from the `RuleSet` (empty until US5). Add the `CC-HAND-*` rule text to the Rules Reference
- [X] T077 [US2] Create `src/engine/rulesets/chinese-classical/index.ts`, exporting `chineseClassical: RuleSet` with `id: 'chinese-classical'`, `displayName`, `claimPriority: ['win', 'pung', 'kong', 'chow']`, `chowFromPreviousSeatOnly: true`, `multipleWinResolution: 'nextInTurnOrder'`, and `limitHands: []`. Scoring, settlement, rotation, `deadWallSize`, `startingScore` and `limit` are left as clearly marked `TODO(US3/US5)` stubs that throw, and nothing in the UI shows them
- [X] T078 [US2] Implement the `buildMeld`, `isHandComplete` and `findWaits` graders in `src/learning/engine/grade.ts`, using `validateMeld` and `analyzeHand` with `chineseClassical`
- [X] T079 [P] [US2] Implement `src/ui/components/MeldView.tsx`, which shows a meld with an exposed or concealed treatment and the claimed tile turned sideways, plus `src/ui/components/HandBreakdown.tsx`, which shows a complete hand split into labelled sets and a pair
- [X] T080 [P] [US2] Implement `src/ui/features/exercises/BuildMeldExercise.tsx` (a `TileTray` of mixed tiles and a build zone with a "Check set" action; the result names the set type and why, or the specific rule broken)
- [X] T081 [P] [US2] Implement `src/ui/features/exercises/HandCompleteExercise.tsx` (a 14-tile hand with "Complete" and "Not complete" buttons; on a correct "complete", show `HandBreakdown`)
- [X] T082 [P] [US2] Implement `src/ui/features/exercises/FindWaitsExercise.tsx` (a 13-tile hand plus a picker of all 34 kinds; correct picks are marked, missed waits revealed, and the wait labelled single or multiple)
- [X] T083 [P] [US2] Write lesson `src/learning/content/m3-hand-structure/l1-pairs.ts`: a pair is two identical tiles (`{term:pair}`); exercise `buildMeld` (target pair)
- [X] T084 [P] [US2] Write lesson `src/learning/content/m3-hand-structure/l2-pungs.ts`: a Pung is three identical tiles, from any suit or honor (`{term:pung}`); exercise `buildMeld` (target Pung)
- [X] T085 [P] [US2] Write lesson `src/learning/content/m3-hand-structure/l3-chows.ts`: a Chow is three consecutive ranks of one numbered suit; no wrap-around; no honors (`{term:chow}`); exercise `buildMeld` (target Chow) with deliberate traps
- [X] T086 [P] [US2] Write lesson `src/learning/content/m3-hand-structure/l4-kongs.ts`: a Kong is four identical tiles, counts as one set, and earns an extra replacement tile, which is previewed here and taught in M5 (`{term:kong}`); exercise `buildMeld` (target Kong)
- [X] T087 [P] [US2] Write lesson `src/learning/content/m3-hand-structure/l5-valid-or-not.ts`: a review of every set type and the common invalid groups; exercise `buildMeld` with "any valid set" (the exercise targeted by T073)
- [X] T088 [US2] Create `src/learning/content/m3-hand-structure/index.ts` (5 lessons plus a `testOut`), register it with `available: true`, and add the glossary and coverage-map entries
- [X] T089 [P] [US2] Write lesson `src/learning/content/m6-winning-hand/l1-four-sets-and-a-pair.ts`: the winning structure; the 14-tile count (more with Kongs); demonstration: a hand assembled set by set; exercise `isHandComplete`
- [X] T090 [P] [US2] Write lesson `src/learning/content/m6-winning-hand/l2-reading-a-complete-hand.ts`: several examples, including one with more than one valid split; exercise `isHandComplete` (at least 5 hands)
- [X] T091 [P] [US2] Write lesson `src/learning/content/m6-winning-hand/l3-almost-there.ts`: evaluating an incomplete hand (set aside the finished sets, look at what's left) (`{term:ready-hand}`); exercise `findWaits` (single-wait hands)
- [X] T092 [P] [US2] Write lesson `src/learning/content/m6-winning-hand/l4-waits.ts`: waiting for a tile; single vs multiple waits; edge, middle, two-sided and pair waits (`{term:wait}`); exercise `findWaits` (multiple-wait hands)
- [X] T093 [P] [US2] Write lesson `src/learning/content/m6-winning-hand/l5-concealed-and-exposed.ts`: concealed vs exposed sets and why it matters (a preview of scoring, without numbers) (`{term:concealed}`, `{term:exposed}`); exercise `multipleChoice` with `MeldView` visuals
- [X] T094 [P] [US2] Write lesson `src/learning/content/m6-winning-hand/l6-self-draw-or-discard.ts`: winning by drawing the tile yourself vs by claiming a discard (`{term:self-draw}`); exercise `multipleChoice`
- [X] T095 [US2] Create `src/learning/content/m6-winning-hand/index.ts` (6 lessons plus a `testOut`), register it with `available: true`, and add the glossary and coverage-map entries

**Checkpoint**: US1 and US2 both work. V4–V6 pass, and the content lint checks pass for M1, M2, M3
and M6.

---

## Phase 5: User Story 3 - Learn how a game is set up and played turn by turn (Priority: P2)

**Goal**: Modules 4 and 5, with demonstrations driven by the engine, a setup simulation, and
scripted claim decisions validated by the real rules.

**Independent Test**: Complete the setup simulation and get at least 8 of 10 scripted turn
decisions right (quickstart V7).

### Rules decisions for setup and claims (constitution III.7)

- [X] T096 [US3] Complete the setup, turn and claim sections of `docs/rules/chinese-classical.md` (v0.2) using Millington. Settle and record each of these research R6 ⚠ items as an explicit "Decision:" line: dead-wall (loose-tile) size and whether it is topped up; how the dealer is chosen and the wall broken (dice); the tie-break when two players claim a win (next in turn order); robbing the Kong (allowed, and how); Kong declared when no replacement tile is left; whether the dealer keeps the deal after a drawn hand. Add rule IDs `CC-SETUP-WALL`, `CC-SETUP-DEALER`, `CC-SETUP-DEAL`, `CC-SETUP-BONUS-REPLACE`, `CC-TURN-ORDER`, `CC-TURN-DRAW`, `CC-TURN-DISCARD`, `CC-TURN-NOT-YOUR-TURN`, `CC-CLAIM-WINDOW`, `CC-CLAIM-CHOW-FROM-LEFT`, `CC-CLAIM-PUNG-ANY`, `CC-CLAIM-KONG-ANY`, `CC-CLAIM-PRIORITY`, `CC-CLAIM-MULTIPLE-WIN`, `CC-KONG-CONCEALED`, `CC-KONG-ADDED`, `CC-KONG-REPLACEMENT`, `CC-KONG-ROBBING` and `CC-WALL-EXHAUSTED`, each in `ruleIds.ts`. **Stop and get product-owner approval of these decisions before T103.**

### Tests for User Story 3 ⚠️

- [X] T097 [P] [US3] Write `src/engine/game/dealHand.test.ts` (contract G-2): for 500 seeds, the dealer has 14 playable tiles and the others 13; every bonus tile dealt has been set aside and replaced, repeatedly where needed (forced by a seed or fixture that deals bonus tiles in a row); 144 tiles are accounted for; the wall's live and loose sections match the Rules Reference sizes; the same seed gives an identical state (G-9)
- [X] T098 [P] [US3] Write `src/engine/game/setupSteps.test.ts`: the steps run shuffle → build wall → choose dealer → assign seats and winds → break the wall → deal → replace bonus tiles → dealer's first turn, and the final step's state equals `dealHand` with the same options
- [X] T099 [P] [US3] Write `src/engine/game/claims.test.ts` (contract G-4): a Chow is only legal for the seat after the discarder (others get `CC-CLAIM-CHOW-FROM-LEFT`); a Pung or Kong is legal for any seat holding the matching tiles; with Pung and Chow both claimed, the Pung wins; with win and Pung, the win wins; two winning claims go to the next in turn order after the discarder; once all pass, play moves to the next seat to draw
- [X] T100 [P] [US3] Write `tests/e2e/m4-m5.spec.ts` (V7, US3 scenarios 1–4): step the M4 setup demonstration forward and back and replay it; complete the setup simulation in `m4-l5-dealers-first-turn` and see 14 tiles for the dealer and 13 for the others, with bonus tiles set aside and replaced; in `m5-l3-claiming-a-chow`, a Chow claim from the opposite seat is refused with the `CC-CLAIM-CHOW-FROM-LEFT` explanation; in `m5-l6-priority-and-the-end-of-the-wall`, the Pung claim must win over the Chow; plus the accessibility and 320 px checks
- [X] T101 [P] [US3] Write `src/learning/engine/grade.game.test.ts` for the `setupStep` and `claimDecision` graders against scripted states

### Implementation for User Story 3

- [X] T102 [US3] Create `src/engine/game/types.ts` with `Player`, `Wall` (`{ live: TileId[], loose: TileId[], seed: number }`), `HandPhase` (`'dealing' | 'replacingBonus' | 'awaitingDraw' | 'awaitingAction' | 'awaitingClaims' | 'robbingWindow' | 'ended'`), `HandState`, `GameAction` (the exact union from contracts/game-engine.md), `ClaimDecision`, `HandOutcome` and `SetupStep`, matching data-model.md §3
- [X] T103 [US3] Implement `src/engine/game/wall.ts` (build the 144-tile wall from `createTileSet()` with a seeded `shuffle`, split live and loose sections per `chineseClassical.deadWallSize`, `drawLive`, `drawLoose`, `liveCount` that never goes below zero) and fill in `deadWallSize` in `src/engine/rulesets/chinese-classical/index.ts` from T096
- [X] T104 [US3] Implement `src/engine/game/deal.ts` (`dealHand(opts, rules)`: deal 14 tiles to the dealer and 13 to everyone else, set bonus tiles aside and replace them from the loose section until none remain, start in phase `awaitingAction` for the dealer; FR-026) and `src/engine/game/setupSteps.ts` (`setupSteps(opts, rules): SetupStep[]`, each step with a `HandState`-like snapshot and a caption key)
- [X] T105 [US3] Implement `src/engine/game/claims.ts`: claim eligibility (`chowOptions`, `canPung`, `canKong`, `canWinOnDiscard` via `analyzeHand`) and `resolveClaims(pending, discarder, rules)` applying `claimPriority` and `multipleWinResolution`. Export an initial `legalActions` from `src/engine/game/legalActions.ts` covering `awaitingClaims` and `awaitingAction` discards, and `explainIllegal` in `src/engine/game/explainIllegal.ts`, returning the rule IDs from T096 (FR-028, FR-031)
- [X] T106 [US3] Implement the `setupStep` and `claimDecision` graders in `src/learning/engine/grade.ts`, using `setupSteps`, `legalActions` and `explainIllegal`
- [X] T107 [US3] Extend `src/ui/components/TableView.tsx` to render a live `HandState` from a chosen seat's point of view: that seat's concealed tiles in a `TileRack`, opponents' tiles face-down with counts, each seat's discards in order, exposed melds via `MeldView`, set-aside bonus tiles, the live-wall count, the seat-wind and dealer markers, and a turn indicator using both an outline and a text label. Map `DemoState` of kind `table` onto it
- [X] T108 [P] [US3] Implement `src/ui/features/exercises/SetupSimulationExercise.tsx`: the learner performs each setup step in order (shuffle, build wall, pick dealer, deal, replace bonus tiles) via buttons and tile selections; wrong steps are explained
- [X] T109 [P] [US3] Implement `src/ui/features/exercises/ClaimDecisionExercise.tsx`: a scripted table state with a fresh discard, the options Chow, Pung, Kong, Win and Pass (or "who gets it?" for priority scenarios), and feedback from `explainIllegal` and rule text
- [X] T110 [P] [US3] Write lesson `src/learning/content/m4-setup/l1-shuffle-and-build-the-wall.ts`: shuffling face-down tiles; each player builds a wall side two tiles high; the four sides meet in a square (`{term:wall}` gets reinforced); demonstration from `setupSteps` steps 1–2; exercise `setupStep`
- [X] T111 [P] [US3] Write lesson `src/learning/content/m4-setup/l2-dealer-and-seats.ts`: choosing the dealer and seat winds per the T096 decision; East is the dealer; turns run counter-clockwise E → S → W → N (`{term:seat-wind}`, `{term:prevailing-wind}`); exercise `setupStep`
- [X] T112 [P] [US3] Write lesson `src/learning/content/m4-setup/l3-breaking-and-dealing.ts`: breaking the wall, the loose-tile section and dealing 13 tiles each with 14 to the dealer (`{term:loose-tiles}`); demonstration from the deal steps; exercise `setupStep`
- [X] T113 [P] [US3] Write lesson `src/learning/content/m4-setup/l4-bonus-tiles-at-the-deal.ts`: setting aside Flowers and Seasons and drawing replacements, again if the replacement is also a bonus tile; exercise `setupStep` (a scenario with a chain of bonus tiles)
- [X] T114 [P] [US3] Write lesson `src/learning/content/m4-setup/l5-dealers-first-turn.ts`: the dealer starts with 14 tiles and discards without drawing; the exercise is a full `setupStep` simulation from shuffle to first discard (the "simulate setting up a table" requirement)
- [X] T115 [US3] Create `src/learning/content/m4-setup/index.ts` (5 lessons plus a `testOut`), register it with `available: true`, and add the glossary and coverage-map entries
- [X] T116 [P] [US3] Write lesson `src/learning/content/m5-gameplay/l1-draw-and-discard.ts`: the turn cycle draw → evaluate → discard; discards are face-up in order; demonstration of a 4-turn sequence; exercise `claimDecision` ("whose turn is it, and what do they do?")
- [X] T117 [P] [US3] Write lesson `src/learning/content/m5-gameplay/l2-claiming-a-discard.ts`: the claim window and what claiming means; the claimed set is exposed and the claimer discards next (`{term:claim}`); exercise `claimDecision`
- [X] T118 [P] [US3] Write lesson `src/learning/content/m5-gameplay/l3-claiming-a-chow.ts`: only from the player before you (on your left), with the reason; exercise `claimDecision` including the opposite-seat refusal in quickstart V7
- [X] T119 [P] [US3] Write lesson `src/learning/content/m5-gameplay/l4-claiming-a-pung.ts`: from any player; turn order jumps to the claimer; exercise `claimDecision`
- [X] T120 [P] [US3] Write lesson `src/learning/content/m5-gameplay/l5-kongs-in-play.ts`: concealed, claimed and added Kongs; the replacement draw from the loose tiles; robbing the Kong per T096; exercise `claimDecision`
- [X] T121 [P] [US3] Write lesson `src/learning/content/m5-gameplay/l6-priority-and-the-end-of-the-wall.ts`: claim priority win > Pung or Kong > Chow; the double-win tie-break; when the wall runs out the hand is a draw (`{term:draw-game}`); exercise `claimDecision` with "who gets it?" scenarios (US3 scenario 3)
- [X] T122 [US3] Create `src/learning/content/m5-gameplay/index.ts` (6 lessons plus a `testOut`), register it with `available: true`, add the glossary and coverage-map entries, and confirm that M6 now unlocks only after M5 (the gate no longer skips)

**Checkpoint**: M1–M6 are complete and gated in order, and V7 passes.

---

## Phase 6: User Story 4 (part 1) - Practice a full hand at a coached table (Priority: P2)

**Goal**: A single coached hand against three computer opponents, with hints, "why?" explanations,
undo, restart and resume. The hand ends in a win (shown as its breakdown into sets) or a draw.
Scores are added in US5.

**Independent Test**: Play a hand from deal to finish using only on-screen guidance. Every illegal
action is blocked with a reason (quickstart V8; the 1,000-hand simulation passes).

### Tests for User Story 4 (part 1) ⚠️

- [X] T123 [P] [US4] Write `src/engine/game/apply.test.ts` (contracts G-1, G-3, G-5, G-6): a fast-check property test over random legal action sequences in which `apply` succeeds if and only if the action is in `legalActions`, 144 tiles are always accounted for, and each player holds "13 + kongs (+1 in awaitingAction)" tiles; a concealed Kong, a claimed Kong and an added Kong each trigger exactly one loose-tile draw; an added Kong opens a `robbingWindow`; a draw from an empty live wall ends the hand with `{ type: 'draw', reason: 'wallExhausted' }`; out-of-turn discards fail with `CC-TURN-NOT-YOUR-TURN`; self-draw `declareWin` only succeeds for a complete hand
- [X] T124 [P] [US4] Write `src/engine/ai/beginnerPolicy.test.ts` (contract G-7): the policy always declares an available win; claims Pungs of Dragons and of seat or prevailing winds; never claims a Chow that leaves it further from winning; discards an isolated honor before a connected simple; the same rng gives the same choices
- [X] T125 [P] [US4] Write `src/coach/coach.test.ts`: `coachMoments` reports `coach.claim.pungAvailable` when an opponent discards a tile matching a pair in the learner's hand, `coach.hand.chowShape` for three consecutive suited tiles, `coach.hand.ready` with the waits, and `coach.win.available`; `hint` returns a legal action with at least 1 reason; `whyIllegal` maps every rule ID from T096 to a template
- [X] T126 [P] [US4] Write `tests/simulation/hands.sim.test.ts` (SC-008): 1,000 seeded hands with `beginnerPolicy` in all four seats; after every action assert G-3 and the tile-count invariant; every action chosen is in `legalActions`; every hand ends in a win (complete per `analyzeHand`) or a `wallExhausted` draw; it finishes in under 2 minutes
- [X] T127 [P] [US4] Write `tests/e2e/practice.spec.ts` (V8, US4 scenarios 1–8) with `?seed=` and `?pace=instant`: discard and check the turn passes; a claim prompt appears with the possible claims and reasons and waits; an out-of-turn action is blocked with an explanation; a hint shows a reason; undo is available before an opponent acts and hidden afterwards with an explanation; reload mid-hand and resume; rearrange the hand by keyboard and by pointer, then use "Sort hand"; play to the end and see the outcome; curriculum progress is unchanged; plus the accessibility and 320 px checks

### Implementation for User Story 4 (part 1)

- [X] T128 [US4] Implement `src/engine/game/apply.ts` (the pure reducer `apply(state, action, rules): Result<HandState>` for every `GameAction`, following the HandPhase state machine in data-model.md §3, including the dealer's first turn starting in `awaitingAction`, claims resolved through `resolveClaims`, Kong replacement draws, the robbing window after an added Kong, and exhaustion ending as a draw) and complete `legalActions` and `explainIllegal` for every phase (FR-027–FR-031)
- [X] T129 [P] [US4] Implement `src/engine/ai/usefulness.ts` (`tileUsefulness(hand, visible)`: an isolated honor scores lower than an isolated terminal, which scores lower than an isolated simple, which scores lower than a tile in a partial set (a pair, two in a row, or a gap), which scores lower than a tile in a complete set; tiles that are dead because all copies are visible score lower) for both the AI and the coach
- [X] T130 [US4] Implement `src/engine/ai/policy.ts` (the `OpponentPolicy` interface) and `src/engine/ai/beginnerPolicy.ts` (research R7: always win; claim Pungs and Kongs of Dragons and seat or prevailing winds; claim other Pungs with probability 0.5 from the rng; claim a Chow only if it doesn't increase the shanten distance; discard the lowest-usefulness tile with seeded tie-breaks; choices only ever come from `legalActions`)
- [X] T131 [US4] Implement `src/coach/moments.ts` (`coachMoments`), `src/coach/hint.ts` (`hint`, using `beginnerPolicy`'s reasoning plus `tileUsefulness` to produce the "why"), and `src/coach/whyIllegal.ts`, and add their English templates to `src/coach/templates/en.ts`, including the brief's two example messages word for word in spirit: "You have three consecutive Bamboo tiles. Keeping these together may help you form a Chow." and "Your opponent discarded a tile that matches two tiles in your hand. You may claim it to form a Pung." (FR-034, FR-035)
- [X] T132 [US4] Implement `src/ui/features/practice/usePracticeSession.ts`, a hook owning a `PracticeSession` (`{ hand, handOrder, undoStack, coachingOn, pace }`, where `handOrder: TileId[]` is the learner's own arrangement of their concealed tiles). It deals a new hand with a random seed (or the dev `?seed=`), schedules opponent turns with `setTimeout` using a **per-turn** budget from Settings, where a turn is a draw plus a discard (slow 3 s, normal 1.6 s split as about 0.6 s draw and 1.0 s discard, fast 0.8 s, instant 0; claim pauses for the learner don't count; SC-012: ≤ 2 s per turn at normal pace), pauses whenever the human has a decision with no time limit (FR-036), pushes undo snapshots for human actions and clears them once another seat acts (FR-035), saves to `practiceStore` after every action, and restores on mount (FR-040)
- [X] T133 [P] [US4] Implement `src/ui/features/practice/ClaimPrompt.tsx`: a modal-less panel listing each legal claim (Chow options showing their tiles, Pung, Kong, Win) and Pass, each with a one-line "why you can" explanation; keyboard-accessible, with focus moved into it when it opens
- [X] T134 [P] [US4] Implement `src/ui/components/CoachPanel.tsx` (renders `Explanation[]` via `renderExplanation`, in a polite `aria-live` region; each item has "Why?" details linking to `/rules#RULE-ID`) and `src/ui/features/practice/ActionBar.tsx` (Discard selected tile, Declare Kong, Declare win, Hint, Undo, Restart and Why can't I…?, each enabled from `legalActions`)
- [X] T135 [US4] Implement `src/ui/features/practice/PracticePage.tsx` for `/practice`: a resume-or-new-hand choice when a saved session exists, a `TableView` from the learner's seat, with the learner's hand in a sortable `TileRack` (reorder by drag, tap-to-move or keyboard; a "Sort hand" action applies `sortTiles`; a newly drawn tile appears at the right end until moved; the order is kept in `handOrder`), `ActionBar`, `ClaimPrompt`, `CoachPanel` (coaching on), a pace control, an optional "you haven't finished M5 yet" suggestion (FR-039), and an outcome panel (`src/ui/features/practice/HandOutcomePanel.tsx`) showing the winner, how they won and the `HandBreakdown` (or the reason for a draw) with "Play another hand". The score section is labelled "Scoring is taught in Module 8 (coming soon)" until US5. Practice never calls `ProgressProvider` mutators (P-4)

**Checkpoint**: a full coached hand works end to end, `npm run test:sim` passes for hands, and V8
passes.

---

## Phase 7: User Story 5 - Understand how a winning hand is scored (Priority: P3)

**Goal**: Traditional classical scoring based on Millington, with step-by-step breakdowns,
Module 8 lessons, and scoring shown at the practice table.

**Independent Test**: Follow three worked examples, score two simple hands correctly, and the
engine matches every Rules Reference example (quickstart V10).

### Rules decisions for scoring (process gate in plan.md)

- [X] T136 [US5] Complete the scoring, settlement and rotation sections of `docs/rules/chinese-classical.md` (v1.0) by checking every value in research R6 against Millington, *The Complete Book of Mah-Jongg*. Record a "Decision:" for each remaining ⚠ item (the double-wind pair value; the winner's extras; the full list of doubles and how many doubles each is worth; the recognised limit hands; the limit cap and whether losers' scores are capped; whether a draw counts towards rotation; the starting score). Add rule IDs for every scoring element (for example `CC-SCORE-MAHJONG`, `CC-SCORE-PUNG`, `CC-SCORE-KONG`, `CC-SCORE-PAIR-VALUE`, `CC-SCORE-BONUS-TILE`, `CC-DOUBLE-*`, `CC-LIMIT-*`, `CC-SETTLE-WINNER`, `CC-SETTLE-LOSERS`, `CC-SETTLE-DEALER-DOUBLE`, `CC-ROTATION`) and **at least 30 worked examples** that together use every scoring element and limit hand at least once, each written out as hand → lines → total → settlement. **Stop and get product-owner approval before T137.**
- [X] T137 [US5] Transcribe every worked example from T136 into `src/engine/rulesets/chinese-classical/fixtures/scoring-examples.ts` as typed `{ id, description, context: ScoringContext-like input, expected: { lines, basePoints, totalDoubles, finalScore, settlement } }`, giving each example's `id` the same anchor as in the document

### Tests for User Story 5 ⚠️

- [X] T138 [P] [US5] Write `src/engine/rulesets/chinese-classical/scoring.fixtures.test.ts` (contract R-5, SC-009), which runs every fixture through `scoreHand` and requires an exact match of lines, totals and `finalScore`; also assert that there are at least 30 fixtures and that every `CC-SCORE-*`, `CC-DOUBLE-*` and `CC-LIMIT-*` rule ID is used by at least one
- [X] T139 [P] [US5] Write `src/engine/rulesets/chinese-classical/settlement.test.ts` (contract R-6): deltas always sum to 0 (fast-check over random scores and winners); every payment to or from East is doubled; losers settle the differences among themselves; it matches the fixtures' settlements
- [X] T140 [P] [US5] Extend `src/engine/rules/analyzeHand.test.ts` with each recognised limit hand from T136, checking that it is detected as complete with a `Decomposition` naming the limit hand
- [X] T141 [P] [US5] Write `src/learning/engine/grade.score.test.ts` for the `computeScore` grader (partial credit is not given; the feedback points to the first wrong line)

### Implementation for User Story 5

- [X] T142 [US5] Implement the limit-hand definitions in `src/engine/rulesets/chinese-classical/limitHands.ts` and wire them into `chineseClassical.limitHands`
- [X] T143 [US5] Implement `src/engine/rulesets/chinese-classical/scoring.ts` (`scoreHand(ctx)`: score every decomposition and pick the highest; one `ScoreBreakdown` line for each meld, pair, bonus tile and pattern, each with its `ruleId`; `rawScore = basePoints × 2^totalDoubles`; `finalScore = min(rawScore, limit)`, or the limit for limit hands; FR-041), `settlement.ts` (`settle`) and `rotation.ts` (`dealerRotation`), and fill in `startingScore`, `limit`, `scoreHand`, `settle` and `dealerRotation` in `index.ts`, removing the US2 TODO stubs
- [X] T144 [US5] Implement the `computeScore` grader in `src/learning/engine/grade.ts`
- [X] T145 [P] [US5] Implement `src/ui/components/ScoreBreakdownView.tsx` (a table of element, points, doubles and rule link, a "base × 2^doubles" line, a limit note and the final score; a step-through mode that reveals one line at a time for lessons) and `src/ui/components/SettlementView.tsx` (who pays whom, each player's change, with a dealer note)
- [X] T146 [P] [US5] Implement `src/ui/features/exercises/ComputeScoreExercise.tsx`: the learner fills in the base points, the number of doubles and the final score for a winning hand, with hints that reveal one line at a time
- [X] T147 [US5] Update `src/ui/features/practice/HandOutcomePanel.tsx` to show `ScoreBreakdownView` and `SettlementView` for wins (US5 scenario 3) in place of the US4 "coming soon" label
- [X] T148 [P] [US5] Write lesson `src/learning/content/m8-scoring/l1-how-scoring-works.ts`: the big picture: base points, then doubles, then the limit; why scoring rewards harder hands (`{term:base-points}`, `{term:double}`, `{term:limit}`); demonstration: a stepped `ScoreBreakdownView`; exercise `multipleChoice`
- [X] T149 [P] [US5] Write lesson `src/learning/content/m8-scoring/l2-points-for-sets.ts`: points for going out, and Pung and Kong values (concealed vs exposed, simples vs terminals and honors); Chows score 0; exercise `computeScore` with sets only
- [X] T150 [P] [US5] Write lesson `src/learning/content/m8-scoring/l3-pairs-and-bonus-tiles.ts`: valuable pairs and points for Flowers and Seasons, including the own-seat bonus; a worked example with bonus tiles (FR-042); exercise `computeScore`
- [X] T151 [P] [US5] Write lesson `src/learning/content/m8-scoring/l4-doubles.ts`: common doubling patterns from the approved list (Dragon Pungs, wind Pungs, all Pungs, one suit and so on); exercise `computeScore`
- [X] T152 [P] [US5] Write lesson `src/learning/content/m8-scoring/l5-limit-hands.ts`: the special (limit) hands from the approved list, with a visual for each and how the limit cap works (`{term:limit-hand}`); exercise `isHandComplete` and `multipleChoice`
- [X] T153 [P] [US5] Write lesson `src/learning/content/m8-scoring/l6-dealer-and-settlement.ts`: payments are doubled to and from East; losers settle with each other; one full step-by-step example involving the dealer (FR-042); exercise `computeScore` plus settlement `multipleChoice`
- [X] T154 [US5] Create `src/learning/content/m8-scoring/index.ts` (6 lessons plus a `testOut`), register it in `curriculum.ts` (it is still gated behind M7, which the gate skips until US6), and add the glossary and coverage-map entries
- [X] T155 [P] [US5] Extend `src/ui/features/rules/RulesPage.tsx` (from T046) with a table of contents, the clearly labelled variant comparison aside (FR-006), and print-friendly styles, and confirm that the new scoring, settlement and rotation anchors from T136 render (the T046 test covers them automatically)

**Checkpoint**: scoring matches 100% of the fixtures, M8 is complete, and practice wins show the
breakdown and settlement. V10 passes.

---

## Phase 8: User Story 4 (part 2) - Play a complete four-wind game (Priority: P2)

**Goal**: Play a Game: a full four-wind game (at least 16 hands) or an East-round-only game, with
deal rotation, running scores, between-hands summaries, resume and final standings.

**Independent Test**: Play an East-round game with `?pace=instant`, reload between hands, and see
the totals, the next dealer and round wind, and the final standings (quickstart V9; the 100-game
simulation passes).

### Tests for User Story 4 (part 2) ⚠️

- [X] T156 [P] [US4] Write `src/engine/game/game.test.ts` (contract G-8): `startGame` sets every score to `startingScore`; `finishHand` applies the settlement deltas, so the total `Σ scores` stays the same; the deal stays or passes per `dealerRotation`; the round wind advances when `dealerPassesInRound` reaches 4; `eastOnly` finishes after the East round; `full` finishes after North with at least 16 hands; the same seed gives the same game
- [X] T157 [P] [US4] Write `tests/simulation/games.sim.test.ts` (SC-007a): 100 full games with four `beginnerPolicy` players, asserting the rotation and round progression, that the running totals equal the sum of the hands' settlement deltas, that every game ends `finished`, and that every hand satisfies the invariants from T126
- [X] T158 [P] [US4] Write `tests/e2e/play-east-round.spec.ts` (V9, US4 scenarios 9–10): start an East-only game at `?pace=instant&seed=`, auto-play the learner's turns with the hint action, check the between-hands screen (result, totals, next dealer, round wind), reload between hands and resume at the start of that hand with the totals intact, and finish with the final standings; check that coaching is off by default and that undo is not shown; plus the accessibility and 320 px checks

### Implementation for User Story 4 (part 2)

- [X] T159 [US4] Implement `src/engine/game/game.ts` (`startGame`, `finishHand`, `nextHand` per contracts/game-engine.md and the Game transitions in data-model.md §3; each hand's seed is `deriveSeed(game.seed, handNumber)`)
- [X] T160 [US4] Implement `src/ui/features/play/useGameSession.ts`, which owns a `Game`, reuses the practice scheduler logic (extract the shared parts to `src/ui/features/table/useOpponentScheduler.ts`), has no undo, takes the coaching toggle from `Settings.coachingInPlay` (default `false`), saves to `gameStore` at the start of every hand (S-6), and resumes from that snapshot
- [X] T161 [US4] Implement `src/ui/features/play/PlayPage.tsx` for `/play` (choose Full game or East round only with an estimated length; a Resume card when a saved game exists) and `src/ui/features/play/GameTablePage.tsx` for `/play/game` (`TableView` with the same sortable hand rack and "Sort hand" action as T135, `ActionBar` without Undo, a coaching toggle, a round, hand and dealer header, and a running-scores strip)
- [X] T162 [P] [US4] Implement `src/ui/features/play/BetweenHandsScreen.tsx` (the hand result with `ScoreBreakdownView` and `SettlementView` or the reason for a draw, the updated running totals, the next dealer and the round wind; FR-037a) and `src/ui/features/play/FinalStandings.tsx` (ranked players with final scores, and "Play again" and "Back to dashboard")

**Checkpoint**: full and East-only games work, `npm run test:sim` passes for both hands and games,
and V9 passes.

---

## Phase 9: User Story 6 - Learn beginner strategy with reasons (Priority: P3)

**Goal**: Module 7 strategy lessons where every recommendation is explained using the learner's
actual tiles. The same analysis drives the practice hints.

**Independent Test**: Complete the strategy exercises. Each recommended move's explanation refers
to specific tiles in the hand shown (quickstart V11).

### Tests for User Story 6 ⚠️

- [X] T163 [P] [US6] Write `src/coach/rankDiscards.test.ts`: for the brief's example, an isolated 9 of Bamboo ranks below a 5 of Dots with neighbours, and the explanation mentions both tiles and that "9 can only join 7-8-9"; dead tiles (all copies visible) rank lower; ranking is deterministic; every result has a `why` Explanation
- [X] T164 [P] [US6] Write `src/learning/engine/grade.strategy.test.ts` for the `chooseDiscard` grader (picking the top-ranked tile, or any tile tied with it, is correct; otherwise the feedback compares the chosen tile with the recommended one and the learner can try again)

### Implementation for User Story 6

- [X] T165 [US6] Implement `src/coach/rankDiscards.ts` (`rankDiscards(hand, visible)` per contracts/game-engine.md, built on `tileUsefulness`, with `coach.discard.*` templates comparing specific tiles in `src/coach/templates/en.ts`), and change `src/coach/hint.ts` to use it for discard hints
- [X] T166 [US6] Implement the `chooseDiscard` grader in `src/learning/engine/grade.ts`
- [X] T167 [P] [US6] Implement `src/ui/features/exercises/ChooseDiscardExercise.tsx` (a hand in a `TileRack`, optional visible context such as discards and opponents' exposed sets, and one decision per screen; US6 scenario 2)
- [X] T168 [P] [US6] Write lesson `src/learning/content/m7-strategy/l1-useful-combinations.ts`: recognising partial sets (pairs, two in a row, gaps) and why middle tiles are more flexible than edge tiles (`{term:partial-set}`); exercise `chooseDiscard`
- [X] T169 [P] [US6] Write lesson `src/learning/content/m7-strategy/l2-what-to-keep.ts`: keep connected tiles and let go of isolated honors and terminals first, with reasons; exercise `chooseDiscard` (includes the 9 of Bamboo example)
- [X] T170 [P] [US6] Write lesson `src/learning/content/m7-strategy/l3-dont-expose-too-early.ts`: the cost of claiming (others can see your hand, you lose flexibility and concealed-set value); when a claim is worth it; exercise `claimDecision` (Pass vs Claim with a strategic rationale)
- [X] T171 [P] [US6] Write lesson `src/learning/content/m7-strategy/l4-reading-the-table.ts`: watching discards and opponents' exposed sets, and spotting dead tiles; exercise `chooseDiscard` with visible context
- [X] T172 [P] [US6] Write lesson `src/learning/content/m7-strategy/l5-spotting-your-chance.ts`: recognising a ready hand and its waits, and choosing the discard that leaves more waits; exercise `chooseDiscard` combined with `findWaits`
- [X] T173 [US6] Create `src/learning/content/m7-strategy/index.ts` (5 lessons plus a `testOut`), register it with `available: true`, add the glossary and coverage-map entries, and confirm that the M8 gate now requires M7

**Checkpoint**: all 8 modules (43 lessons) are available and gated in order, and the content lint
passes for the whole curriculum. V11 passes.

---

## Phase 10: User Story 7 - Track progress and review mistakes (Priority: P3)

**Goal**: A Progress screen with module and lesson status, best scores, mistakes review and reset,
plus the dashboard's "continue" widget.

**Independent Test**: After several lessons, including one failed attempt, the Progress screen
shows each status and best score, and every wrong question can be retried (quickstart V12).

### Tests for User Story 7 ⚠️

- [X] T174 [P] [US7] Write `tests/e2e/progress.spec.ts` (V12, US7 scenarios 1–3): statuses show both an icon and text; best scores and attempt counts are shown; "Review mistakes" replays the wrong questions with explanations; reset needs confirmation and returns the app to its initial state (only M1 L1 available); plus the accessibility and 320 px checks

### Implementation for User Story 7

- [X] T175 [US7] Implement `src/ui/features/progress/ProgressPage.tsx` for `/progress`: an overall completion percentage, each module's completion, each lesson's `ProgressBadge`, best score and attempts, a "Continue" action and a "Review mistakes (N)" action (FR-043, FR-045)
- [X] T176 [US7] Implement `src/ui/features/progress/ReviewMistakesPage.tsx` for `/progress/review`, which runs the questions from `mistakesToReview` through the knowledge-check runner in review mode (correct answers remove the question from `wrongQuestionIds` but never change `bestScore`)
- [X] T177 [P] [US7] Implement `src/ui/features/progress/ResetProgressDialog.tsx` (an accessible confirmation dialog with focus trapped inside, which calls `progressStore.clear()` and resets the provider; FR-046)

**Checkpoint**: every user story works on its own.

---

## Phase 11: Polish & Cross-Cutting Concerns

**Purpose**: Offline support, accessibility and responsive hardening, performance, and final
validation against the Definition of Done

- [X] T178 [P] Configure `vite-plugin-pwa` in `vite.config.ts` (generateSW, precaching the app shell, fonts and icons; a manifest with name, short name, theme color jade-700, background ivory-50 and icons in `public/icons/`), and implement `src/app/UpdatePrompt.tsx` ("A new version is available, reload"). Write `tests/e2e/offline.spec.ts`: after the first load, `context.setOffline(true)`, reload, and a lesson and `/practice` still work (V15)
- [X] T179 [P] Write `tests/e2e/a11y.spec.ts`, which visits every route in contracts/ui-routes.md (with `?unlock=all`) at the mobile and desktop projects and calls `expectNoA11yViolations` (U-1, SC-013), and also checks `aria-current` on the navigation (U-5)
- [X] T180 [P] Write `tests/e2e/keyboard-journey.spec.ts` (U-2, SC-011): using only `keyboard.press`, complete M1 L1, one `sortIntoGroups`, one `buildMeld` and one `findWaits` exercise, and a practice discard plus a claim decision
- [X] T181 [P] Write `tests/e2e/responsive.spec.ts` (U-3, FR-053): at 320×640 and 640×360 (landscape), for every route, `document.documentElement.scrollWidth <= clientWidth`, and the practice hand wraps to two rows instead of scrolling; plus a reduced-motion run (`reducedMotion: 'reduce'`) checking that demonstration steps change without animation (V13)
- [X] T182 [P] Write `tests/e2e/performance.spec.ts` (U-4, SC-012): tile selection feedback appears within 100 ms of the click, and an opponent turn (draw plus discard) at `normal` pace finishes within 2 s
- [X] T183 [P] Write `tests/e2e/no-storage.spec.ts` (V14): with an init script that makes `localStorage` throw, the app works and the "progress won't be saved" notice is shown; with corrupt JSON pre-seeded, the app loads, shows the recovery notice, and a `mahjong-academy:corrupt:*` key exists
- [X] T184 [P] Write `tests/e2e/no-network.spec.ts` (FR-047, S-5): route every request through `page.route('**/*')`, fail the test on any request whose origin isn't the preview server's, and run a journey of dashboard → M1 L1 → tile gallery → practice (a few turns) → progress; also check that the stored `mahjong-academy:*` values contain no fields outside the allow-list from T022
- [X] T185 Add `scripts/check-bundle-size.mjs` (fails if the gzip size of the initial-route JS is over 250 KB) and call it from `npm run build`. Check that the `/practice` and `/play` chunks are lazy-loaded (plan Performance Goals)
- [X] T186 [P] Polish the animations in `src/ui/components/Demonstration.tsx`, `TableView.tsx` and `Tile.tsx`: draw, discard and claim moves use Motion layout transitions ≤ 300 ms, there are no decorative looping animations, and reduced motion is respected (constitution V.8)
- [X] T187 Carry out a content accuracy review: go through every lesson file in `src/learning/content/**` against the approved `docs/rules/chinese-classical.md`, fix any contradictions, and record the review (date, reviewer, findings) in `docs/rules/content-review.md` (Definition of Done: "educational content is accurate")
- [X] T188 [P] Write `docs/usability/protocol.md`, the moderated-session script and measures for SC-001 (purpose understood in 30 s), SC-002 (curriculum completion), SC-004, SC-005 and SC-006 (post-module checks), SC-007 (finishing a practice hand) and SC-014 (readiness survey), including how to recruit people with no Mahjong experience and the pass thresholds
- [X] T189 [P] Write `README.md`: what the project is, a quickstart (link to `specs/001-mahjong-learning-platform/quickstart.md`), the scripts, the architecture layers, links to the constitution and the Rules Reference, and the font and artwork licensing
- [X] T190 Run `npm run check`, fix any test or coverage shortfalls until every coverage threshold in `vitest.config.ts` (T008) passes, and confirm that the dev flags (`?unlock=all`, `?seed`, `?pace`) do nothing in a production build without `VITE_E2E`
- [X] T191 Run every validation scenario V1–V15 in `specs/001-mahjong-learning-platform/quickstart.md`, record the pass or fail result and notes in `specs/001-mahjong-learning-platform/validation-report.md`, and fix any failures before marking the feature done

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: no dependencies.
- **Foundational (Phase 2)**: depends on Setup. **It blocks every story.**
- **US1 (Phase 3)**: depends on Foundational. This is the MVP.
- **US2 (Phase 4)**: depends on Foundational. It reuses US1's `TableView` only for demonstrations
  and can be built alongside US1, but the content gate expects M1 and M2 to exist before M3 is
  reached in a real run.
- **US3 (Phase 5)**: depends on US2 (`analyzeHand` for `canWinOnDiscard`, `chineseClassical`) and
  on US1 (`TableView`). The T096 approval checkpoint blocks T103 and everything after it.
- **US4 part 1 (Phase 6)**: depends on US3 (game types, deal and claims).
- **US5 (Phase 7)**: depends on US2 (`analyzeHand`). Its UI integration (T147) depends on
  US4 part 1. The T136 approval checkpoint blocks T137 and everything after it.
  T136 itself can be drafted at any time after T096.
- **US4 part 2 (Phase 8)**: depends on US4 part 1 and on US5 (`settle`, `dealerRotation`).
- **US6 (Phase 9)**: depends on US4 part 1 (`tileUsefulness`, `hint`). Its content can be written
  alongside Phase 8.
- **US7 (Phase 10)**: depends only on Foundational (progression and `ProgressProvider`). It can be
  built at any point after Phase 2, and is placed here in priority order.
- **Polish (Phase 11)**: depends on every story it checks.

### Inside each story

- Test tasks first; make sure they fail.
- Rules decisions in the Rules Reference before the engine code that relies on them.
- Engine/domain → graders and coach → UI renderers → lesson content → module index registration.
- A module's `index.ts` comes after all its lesson files.

### Parallel opportunities

- Setup: T003, T005, T006, T007, T008, T009, T011, T012 and
  T013 after T001 and T004.
- Foundational: the test tasks (T014, T016, T022, T030) alongside
  T018, T021, T025, T027, T033, T037 and T045.
- **Lesson content is the biggest parallel batch**: every lesson file marked [P] in a story
  (for example the 10 M1 and M2 lessons in US1, the 11 M3 and M6 lessons in US2, the 11 M4 and M5
  lessons in US3) can be written at the same time once that story's graders and renderers exist.
- US7 can be built by a separate developer at any point after Phase 2.
- Rules Reference research (T136) can run alongside US3 and US4 engine work.

---

## Parallel Example: User Story 1

```bash
# Tests first, together:
Task: "Write tests/e2e/first-visit.spec.ts …"            # T047
Task: "Write tests/e2e/tiles.spec.ts …"                  # T048
Task: "Write tests/e2e/m2-sort.spec.ts …"                # T049
Task: "Write src/learning/engine/grade.tiles.test.ts …"  # T050

# After T051, the exercise renderers together:
Task: "IdentifyCategoryExercise.tsx"   # T052
Task: "MatchIdenticalExercise.tsx"     # T053
Task: "SortIntoGroupsExercise.tsx"     # T054

# Then all ten lesson files together:
Task: "m1-introduction/l1 … l4"        # T058 – T061
Task: "m2-tiles/l1 … l6"               # T063 – T068
```

## Parallel Example: User Story 4 (part 1)

```bash
Task: "apply.test.ts"           # T123
Task: "beginnerPolicy.test.ts"  # T124
Task: "coach.test.ts"           # T125
Task: "hands.sim.test.ts"       # T126
Task: "practice.spec.ts"        # T127
# then, after T128: T129 → T130 and T131; T133 and T134 together
```

---

## Implementation Strategy

### MVP first (User Story 1 only)

1. Phase 1 (Setup) → Phase 2 (Foundational).
2. Phase 3 (US1): the dashboard, the tile gallery, and M1 and M2.
3. **Stop and validate**: V1–V3, content lint, axe on the existing routes. Demo it. Every later
   module shows "Coming soon" (FR-055).

### Incremental delivery (plan.md Delivery Stages 1–5, the brief's §11 phases)

1. **Stage 1, Foundation**: Setup, Foundational and US1.
2. **Stage 2, Core curriculum** (setup and claim rules approved at T096 first): US2 (M3 and M6) → US3 (M4 and M5, after the setup rules are approved).
   M1–M6 are now complete.
3. **Stage 3, Gameplay**: US4 part 1 (the practice table).
4. **Stage 4, Advanced learning** (scoring rules approved at T136 first): US5 (scoring, after the scoring rules are approved) → US4 part 2 (full
   games) → US6 (strategy).
5. **Stage 5, Polish**: US7 (progress) and Phase 11.

Each step is a separately demonstrable increment. Nothing unfinished is presented as complete
(constitution IX.8).

### Human checkpoints (not automatable)

- T096: product-owner approval of the setup and claim decisions.
- T136: product-owner approval of the scoring decisions and the 30 or more worked examples.
- T187 and T188: the accuracy review and the moderated sessions for SC-001,
  SC-002, SC-004 to SC-007 and SC-014.

---

## Notes

- [P] = different files and no dependency on an unfinished task. Several story tasks edit
  `src/learning/engine/grade.ts` and `src/coach/templates/en.ts`, so those edits are never marked
  [P] against each other.
- Commit after each task or logical group, and stop at any checkpoint to validate.
- Never present a placeholder as finished. Any `TODO(USn)` stub must throw and be unreachable
  from the UI.
