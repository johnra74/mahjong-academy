# Implementation Plan: Mahjong Academy Learning Platform

**Branch**: `001-mahjong-learning-platform` (spec directory; work is currently on `main`, no feature
branch has been created) | **Date**: 2026-12-28 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-mahjong-learning-platform/spec.md`

## Summary

Mahjong Academy is a browser-only, account-free learning platform that takes a complete beginner
to playing a full game of Chinese Classical Mahjong. It combines:

- an eight-module, mastery-gated curriculum;
- a coached practice table against three rule-following computer opponents;
- a full four-wind game mode, with an East-round-only option;
- traditional scoring based on Millington, with full settlement between all players.

**Technical approach**: a Vite + React + TypeScript single-page app styled with Tailwind, built in
strictly separated layers. The pure-TypeScript **tile domain** and **rules engine** are the single
source of gameplay truth. A **game engine** built as a pure reducer sits on top of them. A **coach**
layer turns engine queries into structured explanations. A **learning engine** grades exercises
against the rules engine. The **UI** only renders and dispatches. Progress and saved games live in
versioned `localStorage` envelopes, and a service worker provides offline use. A written **Rules
Reference** with at least 30 worked scoring fixtures is approved before scoring code is written,
so the rules documentation, lessons and code cannot drift apart. See [research.md](./research.md)
for every decision and its rationale.

## Technical Context

**Language/Version**: TypeScript (current stable, `strict`, `noUncheckedIndexedAccess`,
`exactOptionalPropertyTypes`). Runs on Node 25 / npm 11 for tooling (installed here).

**Primary Dependencies**: React; React Router (library mode); Tailwind CSS; Motion (layout
animation); dnd-kit (accessible drag and drop, as an enhancement). Build: Vite and vite-plugin-pwa.
Fonts: a self-hosted, subset Noto Serif TC (OFL). Budget and justification: research R17.

**Storage**: Browser `localStorage` behind a `StorageAdapter`, with versioned envelopes and
migrations, and an in-memory fallback (research R10, [contracts/persistence.md](./contracts/persistence.md)).
No backend.

**Testing**: Vitest (unit and integration) with fast-check (property tests); React Testing
Library; a Vitest simulation suite (1,000 or more hands, 100 or more full games); Playwright end-to-end
tests (Chromium, WebKit, Firefox; mobile and desktop viewports); @axe-core/playwright (research R15).

**Target Platform**: Current evergreen desktop, tablet and mobile browsers, at widths of 320 px and
up, in portrait and landscape. Installable PWA, works offline after the first load.

**Project Type**: A client-only single-page web application (static deploy).

**Performance Goals**:
- Tile selection feedback in ≤ 100 ms.
- An opponent turn (draw plus discard) takes ≤ 2 s at the default "normal" pace (budget 1.6 s per
  turn); the engine's own computation per decision
  takes ≤ 10 ms.
- `analyzeHand` takes ≤ 1 ms per hand.
- Animations run at 60 fps on mid-range phones.
- The initial route is ≤ 250 KB gzip of JavaScript, and the table code is loaded on demand.

**Constraints**:
- No network dependency after the app loads (FR-047).
- No personal data.
- WCAG 2.1 AA (FR-054).
- Keyboard-only completion (SC-011).
- Reduced-motion support.
- Rules logic never inside UI components (constitution VI.2), enforced by lint rules and an
  import-graph test.

**Scale/Scope**:
- 8 modules, about 43 lessons, about 300 or more exercises and questions.
- 42 tile kinds and 144 tiles; 13 routes.
- At least 30 scoring fixtures; one rule set at launch.
- One learner per browser profile.

All technical unknowns are resolved in research.md. The remaining *rules* ambiguities (marked ⚠ in
research R6) are not technical unknowns. They are settled in the Rules Reference deliverable, as
constitution III.7 requires, in two approval steps that gate Stages 2 and 4 (see below).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Pre-research | Post-design evidence |
|-----------|------|--------------|----------------------|
| I. Learning Comes First | Every feature serves learning. Progressive. Terms defined. The "what and why" is explained. Mistakes carry no penalty. | ✅ Spec US1–US7 | Lesson schema puts the six parts in order. Content lint checks L-3 and L-4 (≤ 120 words, terms introduced before use). The coach `Explanation` always gives a reason. |
| II. Instructional Integrity & Accessibility | Beginner-first. Visuals. Immediate feedback. Revisiting. Hints without restarting. | ✅ FR-013–FR-021 | `grade()` returns feedback. Lint check L-6 requires hints and feedback. P-2: revisiting never lowers progress. `<HintButton>` keeps state. |
| III. Rules Accuracy (NON-NEGOTIABLE) | Chinese Classical only. One central engine. Content matches the engine. Ambiguities documented. Variants are pluggable. | ✅ FR-001–FR-006 | `RuleSet` interface. Each `ruleId` maps to a Rules Reference section (R-7). Exercises graded by the engine (L-7). Variant-mention lint (L-8). The Rules Reference must be approved before scoring (gate below). |
| IV. Learn by Doing | Interactive tiles. Select, move, sort, group, arrange. Practice doesn't touch progress. Guided → independent. | ✅ FR-010, FR-032–FR-040 | Select-then-place plus dnd-kit (R12). P-4: Practice and Play are isolated from progress. Coaching on in Practice, off by default in Play. |
| V. Consistent UX | Consistent navigation. Learner always knows where they are. Responsive. Accessible. Palette. Animations aid understanding. | ✅ FR-048–FR-054 | ui-routes contract (fixed navigation, breakpoints). U-1 to U-5. Palette tokens (R2). Step-based demonstrations with reduced motion (R13). |
| VI. Modular Architecture | Presentation, content, mechanics and rules separated. Engine testable. One tile definition. Typed. Simple. | ✅ | Layered folders enforced by lint and an import-graph test (R4). `TILE_KINDS` is the only tile source. Strict TypeScript. A single package, not a monorepo (VI.8). |
| VI. Stack | React, TypeScript, Vite or Next.js, Tailwind, browser persistence. | ✅ | Vite chosen and justified (R1). No substitutions. |
| VII. Offline & Privacy | No account. Progress persists. Local storage. No backend. No personal data. Few dependencies. Offline SHOULD. | ✅ FR-044, FR-047 | `localStorage` envelopes (persistence contract S-1 to S-6). PWA precache (R9). Five runtime dependencies, each justified (R17). |
| VIII. Testability (NON-NEGOTIABLE) | Tests for mechanics, tiles, hand evaluation, legal and illegal moves, scoring, exercises, E2E, a11y and responsive. | ✅ | Guarantees R-1 to R-7, G-1 to G-10, L-1 to L-8, P-1 to P-4, S-1 to S-6 and U-1 to U-6, each backed by a test. Simulation suite. Coverage gates (R15). |
| IX. Spec-Driven, Incremental | Spec → plan → tasks. Small verifiable increments. Placeholders labelled. | ✅ | Delivery phases below map to the user stories. FR-055 requires a "Coming soon" label (U-6). |
| X. Scope & Simplicity | No advanced AI, multiplayer, accounts or leaderboards. Simpler option preferred. | ✅ | A heuristic policy (R7). No backend. Hand-written validation instead of Zod. A hand-rolled PRNG. |

**Result**: PASS before research and PASS after design. No violations, so Complexity Tracking is
empty.

**Process gates (from III.7)**: the Rules Reference, `docs/rules/chinese-classical.md`, is
approved in two steps, each checked against Millington and approved by the product owner:

1. **Setup and claim rules** (tasks T096): settle every setup, turn, claim and Kong ⚠ item in
   research R6. Game-engine work and the M4–M5 content in Stage 2 **must not start** until this is
   approved.
2. **Scoring, settlement and rotation** (tasks T136): settle the remaining ⚠ items and include at
   least 30 worked examples. Scoring code in Stage 4 **must not start** until this is approved.

## Project Structure

### Documentation (this feature)

```text
specs/001-mahjong-learning-platform/
├── plan.md              # This file
├── research.md          # Phase 0: decisions R1–R17
├── data-model.md        # Phase 1: entities, state machines, invariants
├── quickstart.md        # Phase 1: run and validation guide (V1–V15)
├── contracts/
│   ├── rules-engine.md      # tile domain and rules API (R-1 to R-7)
│   ├── game-engine.md       # game reducer, opponents, coach (G-1 to G-10)
│   ├── learning-content.md  # content schema, grading, progression (L-*, P-*)
│   ├── persistence.md       # storage adapter and stored format (S-*)
│   └── ui-routes.md         # routes, layout, shared components (U-*)
├── checklists/requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks; not created here)
```

### Source Code (repository root)

```text
docs/
└── rules/
    └── chinese-classical.md     # Rules Reference: the authoritative rules and ruleIds (FR-002)

public/
├── fonts/                       # subset Noto Serif TC woff2
└── icons/                       # PWA icons

src/
├── domain/
│   └── tiles/                   # TILE_KINDS (single source), createTileSet, sortTiles, describeTile
├── engine/                      # pure TS; must not import react, ui, learning or persistence
│   ├── rules/                   # validateMeld, analyzeHand (decompositions, waits), RuleSet types
│   ├── rulesets/
│   │   └── chinese-classical/   # RuleSet implementation, scoring, settlement, rotation
│   │       └── fixtures/        # ≥ 30 scoring examples taken from the Rules Reference
│   ├── game/                    # dealHand, setupSteps, legalActions, apply, Game progression, rng
│   └── ai/                      # OpponentPolicy, beginnerPolicy
├── coach/                       # explanations, hints, rankDiscards, message templates (en)
├── learning/
│   ├── engine/                  # grade, progression, nextStep, reconcile
│   └── content/
│       ├── glossary.ts
│       ├── m1-introduction/ … m8-scoring/   # typed lesson data
│       └── coverage-map.ts      # brief topic → lesson objective (lint check L-1)
├── persistence/                 # StorageAdapter, envelopes, validators, migrations, stores
├── ui/
│   ├── components/              # Tile, TileRack, TileTray, DropZone, MeldView, TableView, Demonstration, CoachPanel, …
│   ├── tiles-art/               # SVG face renderers (pip layouts, glyphs)
│   ├── features/
│   │   ├── dashboard/
│   │   ├── curriculum/
│   │   ├── lesson-viewer/
│   │   ├── exercises/           # one renderer per ExerciseKind
│   │   ├── tile-gallery/
│   │   ├── glossary/
│   │   ├── practice/            # practice table, pacing scheduler, undo
│   │   ├── play/                # full-game flow, between-hands screen
│   │   └── progress/
│   └── theme/                   # Tailwind tokens (ivory, jade, cinnabar, gold, ink)
├── app/                         # App shell, router, providers (storage, progress, settings), PWA prompt
└── main.tsx

tests/
├── simulation/                  # 1,000 hands and 100 games (npm run test:sim)
└── e2e/                         # Playwright specs, axe, keyboard journey, persistence, offline
# unit, property and component tests sit next to their source as *.test.ts(x)
```

**Structure Decision**: A single client-only project (no backend, no monorepo). Layer boundaries
are enforced inside `src/` with dependencies running one way:
`domain → engine → coach → learning → ui/app`, with `persistence` used only by `app`. This gives
the constitution's separation (VI.1–3) and an engine that can be simulated, at the lowest
structural cost.

## Delivery Stages (map to the spec's user stories and the brief's §11)

These stages are not the same as the 11 phases in tasks.md, which are grouped by user story.

| Stage | Scope | Stories | Exit criteria |
|-------|-------|---------|---------------|
| 1. Foundation | Scaffolding and toolchain; tile domain and SVG art; app shell, navigation, theme; dashboard; tile gallery; persistence layer | US1 (foundation) | R-1, V1, V2, S-1 to S-3, U-1 and U-5 on the existing routes |
| 2. Core Curriculum | **Setup and claim rules approved (gate 1)**; learning engine plus content for M1–M6; `validateMeld` and `analyzeHand`; `dealHand` and `setupSteps`; claim rules for the M5 exercises; glossary; progress gating | US1, US2, US3 | V3 to V7, L-1 to L-9 for M1–M6, P-1 to P-3 |
| 3. Gameplay | Full reducer, claims, Kongs, exhausted wall; beginner policy; practice table with coach, hints, undo, resume | US4 (single hand) | G-1 to G-7, G-9, V8, 1,000-hand simulation |
| 4. Advanced Learning | **Scoring rules and worked examples approved (gate 2)**; scoring and settlement; M8 and M7 content; `rankDiscards`; full and East-only games, between-hands screen | US4 (full game), US5, US6 | R-5, R-6, G-8, V9 to V11, 100-game simulation |
| 5. Polish | Progress screen and mistakes review; responsive and accessibility hardening; animations; PWA offline; performance budget | US7 (plus everything) | V12 to V15, U-1 to U-6 on all routes, the performance goals above, usability sessions for SC-001, SC-002, SC-007 and SC-014 |

Modules that are not finished are shown as "Coming soon" between stages (FR-055).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. (Five runtime dependencies are justified in research R17 under constitution VII.6.
That is a justification, not a violation.)
