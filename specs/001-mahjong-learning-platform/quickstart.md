# Quickstart and Validation Guide: Mahjong Academy

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

This guide explains how to run the app and check that it meets the spec. It describes the
scripts and checks the implementation must provide; it contains no implementation. Interfaces are
described in [contracts/](./contracts/), and entities in [data-model.md](./data-model.md).

## Prerequisites

- Node.js (current LTS or newer; Node 25 is installed here) and npm 11 or newer.
- Playwright browsers for the end-to-end tests: `npx playwright install --with-deps chromium webkit firefox`.

## Setup and run

```bash
npm install
npm run dev          # Vite dev server → http://localhost:5173
npm run build        # type-check (tsc --noEmit) + production build into dist/
npm run preview      # serves dist/ with SPA fallback → http://localhost:4173
```

## Test commands (the scripts the implementation must provide)

| Command | Runs | Must pass for |
|---------|------|---------------|
| `npm run lint` | ESLint, including the layer-boundary and jsx-a11y rules | Constitution VI.1–2 |
| `npm run typecheck` | `tsc --noEmit` (strict) | VI.7 |
| `npm test` | Vitest unit, property, component and content-lint tests, with coverage gates (research R15) | VIII.1–6, contracts L-1 to L-8 |
| `npm run test:sim` | The simulation suite: 1,000 seeded hands and 100 full games with the beginner policy | SC-008, SC-007a, G-1, G-7, G-8 |
| `npm run test:e2e` | Playwright journeys on desktop and mobile viewports, with axe on every route | SC-010, SC-011, SC-013, U-1 to U-6 |
| `npm run check` | All of the above in order (CI entry point) | Definition of Done |

## Validation scenarios

Each scenario maps to a user story. Every story's browser test also runs the accessibility and
320 px checks (tasks.md Conventions). The **Automated** column names the test that covers it. The
**Manual** steps are for the moderated usability sessions behind SC-001, SC-002, SC-007 and SC-014.

| # | Scenario | Steps | Expected | Automated |
|---|----------|-------|----------|-----------|
| V1 | First visit (US1) | Open `/` in a fresh profile. | The purpose is visible and there is one "Start learning" action that opens M1 L1. | `e2e/first-visit.spec.ts` |
| V2 | Tile set (US1) | Open `/tiles`. Count the tiles. Select "Red Dragon". | 144 tiles are shown, grouped. The detail panel shows "Red Dragon / 紅中", the category "Honor (Dragon)", "4 copies" and its purpose. | `domain/tiles/*.test.ts`, `e2e/tiles.spec.ts` |
| V3 | Sort exercise (US1) | In M2's "sort into suits" exercise, place a Bamboo tile under Dots. | The tile is refused with an explanation naming the correct suit. No penalty. | `e2e/m2-sort.spec.ts` |
| V4 | Build melds (US2) | M3: build 4-5-6 Bamboo, then try 8-9-1 Dots and E-S-W. | The first is accepted as a Chow. The others are rejected for "no wrap-around" and "honors can't form Chows". | `rules/validateMeld.test.ts`, `e2e/m3-build.spec.ts` |
| V5 | Winning hand and waits (US2) | M6: judge the sample hands; find the waits for a two-sided wait hand. | The verdicts and the breakdown are shown. Both waiting tiles count, any missed ones are revealed, and the wait is labelled "multiple". | `rules/analyzeHand.test.ts` |
| V6 | Gating and persistence (US2) | Fail a knowledge check (below 80%), review, pass. Close the browser context and reopen it. | Wrong answers are listed. On passing, the next lesson unlocks. After reopening, statuses and best scores are restored. | `learning/engine/*.test.ts`, `e2e/persistence.spec.ts` |
| V7 | Setup and claims (US3) | M4: run the setup simulation. M5: try to claim a Chow from the opposite seat. | 14 tiles for the dealer and 13 for the others, bonus tiles replaced. The Chow claim is refused with `CC-CLAIM-CHOW-FROM-LEFT` and the explanation shown. | `game/dealHand.test.ts`, `game/claims.test.ts`, `e2e/m4-m5.spec.ts` |
| V8 | Practice hand (US4) | `/practice`: play to the end. Try discarding out of turn. Undo a discard. Ask for a hint. Reload mid-hand. | Illegal actions are blocked with a reason. Undo works until an opponent acts. The hint gives a reason. The hand resumes after reload. It ends in a win (with breakdown) or a draw. Curriculum progress is unchanged. | `e2e/practice.spec.ts`, `test:sim` |
| V9 | Full game (US4) | `/play`: start an East-only game and play it out (use the `?pace=instant` dev flag). Reload between hands. | The between-hands screen shows totals, the next dealer and the round wind. The game resumes at the start of the hand. Final standings appear at the end. | `e2e/play-east-round.spec.ts`, `test:sim` |
| V10 | Scoring (US5) | M8: step through the worked examples. Score a practice win. | Each line shows the element, its value and its rule. The totals match the Rules Reference. | `rulesets/chinese-classical/scoring.fixtures.test.ts` (≥ 30 fixtures) |
| V11 | Strategy (US6) | M7: choose a weak discard. | Feedback compares the specific tiles and lets the learner try again. | `coach/rankDiscards.test.ts` |
| V12 | Progress and review (US7) | `/progress`: check statuses, open "review mistakes", then reset with confirmation. | Statuses have icons and text. Mistakes are replayed. After reset, everything is back to the initial state. | `e2e/progress.spec.ts` |
| V13 | Accessibility and responsive (all) | Run `test:e2e` (axe, keyboard-only journey, 320 px overflow check) on the phone, tablet-portrait (768×1024), tablet-landscape (1024×768) and desktop projects. Turn on reduced motion. | No AA violations. The journey completes with keyboard alone. No horizontal scrolling. Demonstrations change step without moving. | `e2e/a11y.spec.ts`, `e2e/keyboard-journey.spec.ts` |
| V14 | Storage unavailable (edge case) | Open in a context where `localStorage` throws. | The app works and a "progress won't be saved" notice appears. | `persistence/*.test.ts`, `e2e/no-storage.spec.ts` |
| V15 | Offline (constitution VII) | Run `npm run preview`, load the app, go offline in DevTools, reload, open a lesson and Practice. | Everything works offline. | Manual (and `e2e/offline.spec.ts` if the browser supports it) |
| V16 | Privacy (FR-047) | Run the journey dashboard → lesson → tile gallery → practice → progress with outside requests blocked, then inspect the stored `mahjong-academy:*` values. | No request leaves the app's own site. Stored data holds only progress, game and settings fields. | `e2e/no-network.spec.ts`, `persistence/persistence.test.ts` |

## Dev-only flags (never shown in production)

`?seed=<n>` fixes the shuffle. `?pace=instant` skips the opponents' turn delays.
`?unlock=all` bypasses curriculum gating to make QA easier. All three are stripped from
production builds by a build-time constant.
