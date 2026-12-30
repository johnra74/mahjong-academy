# Validation Report: Mahjong Academy

**Feature**: [spec.md](./spec.md) · **Scenarios**: [quickstart.md](./quickstart.md) V1–V16 ·
**Date**: 2026-12-29 · **Build**: commit after Phase 11 (T178–T191) · **Run by**: Claude (AI
agent), on Linux with Node 25, Chromium, WebKit and Firefox through Playwright

This report records the result of every validation scenario in the quickstart (T191). The
quickstart's list grew to V16 (privacy) after tasks.md was written, so V16 is included.

## Automated gates (`npm run check` and the build)

| Gate | Result |
|------|--------|
| `npm run lint` (ESLint, layer boundaries, jsx-a11y) | PASS (no errors or warnings) |
| `npm run typecheck` (strict `tsc`) | PASS |
| `npm test` (Vitest unit, property, component and content lint, with coverage thresholds) | PASS: 385 tests in 49 files; every coverage threshold met (domain and engine ≥ 95% lines and branches, coach and learning engine ≥ 85%) |
| `npm run test:sim` (1,000 seeded hands, 100 full games) | PASS: both suites (1,000 hands with no illegal action accepted, 100 full games with consistent totals) |
| `npm run test:e2e` (Playwright, 7 projects) | PASS: 408 passed, 0 failed, 285 skipped (tests that run only on some engines or devices), 15.1 min |
| `npm run build` (with the bundle budget check) | PASS: initial route 154.9 KB gzip of JavaScript (budget 250 KB); practice, play and game-table chunks load on demand |
| Dev flags in a production build (T190) | PASS: against `npm run build` output served by `vite preview`, `?unlock=all` does not open a locked lesson (redirect to `/learn`), `?seed=33` does not fix the deal (three fresh profiles got different hands), and `?pace=instant` is ignored (an opponent took over 800 ms, the normal pace). As a control, the same three checks fail against a `VITE_E2E=true` build, so they do detect the flags. `src/app/devFlags.test.ts` covers the same rule at unit level. |

## Scenarios

| # | Scenario | Result | Evidence and notes |
|---|----------|--------|--------------------|
| V1 | First visit | PASS | `e2e/first-visit.spec.ts`: the purpose and a single "Start learning" link that opens M1 L1. |
| V2 | Tile set | PASS | `domain/tiles/*.test.ts` (144 tiles, 42 faces, names and counts); `e2e/tiles.spec.ts` (144 shown in groups; the Red Dragon / 紅中 details, by mouse and keyboard). |
| V3 | Sort exercise | PASS | `e2e/m2-sort.spec.ts`: Bamboo refused under Dots, with an explanation naming Bamboo; no penalty. Also completed with the keyboard alone in `e2e/keyboard-journey.spec.ts`. |
| V4 | Build melds | PASS | `rules/validateMeld.test.ts`; `e2e/m3-build.spec.ts` (4-5-6 accepted as a Chow; 8-9-1 refused, "ranks do not wrap around"; E-S-W refused, "Winds and Dragons have no numbers"), by mouse and by keyboard. |
| V5 | Winning hand and waits | PASS | `rules/analyzeHand.test.ts` (verdicts, breakdown, waits, "multiple" label); `learning/engine/grade.hands.test.ts`; the find-the-waits exercise completed with the keyboard in `e2e/keyboard-journey.spec.ts`. |
| V6 | Gating and persistence | PASS | `learning/engine/progression.test.ts`; `e2e/persistence.spec.ts` (fail below 80%, wrong answers listed, pass unlocks the next lesson; statuses and best scores restored in a new browser context). |
| V7 | Setup and claims | PASS | `game/dealHand.test.ts` (14 / 13 tiles, bonus tiles replaced); `game/claims.test.ts` (`CC-CLAIM-CHOW-FROM-LEFT`); `e2e/m4-m5.spec.ts`. |
| V8 | Practice hand | PASS | `e2e/practice.spec.ts` (blocked out-of-turn discard with its reason, undo until an opponent acts, hint with a reason, resume after reload, play to the end with an outcome; lesson progress unchanged); `test:sim`. |
| V9 | Full game | PASS | `e2e/play-east-round.spec.ts` (between-hands totals, next dealer and round wind, resume at the start of a hand after reload, final standings); `test:sim` (SC-007a). |
| V10 | Scoring | PASS | `rulesets/chinese-classical/scoring.fixtures.test.ts` and `docExamples.test.ts`: all 37 worked examples in the Rules Reference match, each line with its element, value and rule; `e2e/m8-scoring.spec.ts` (the score demonstration line by line, and a learner scoring a hand); `practice/HandOutcomePanel.test.tsx` (the breakdown of a practice win). |
| V11 | Strategy | PASS | `coach/rankDiscards.test.ts`; `e2e/m7-strategy.spec.ts` (a weak discard gets feedback comparing the tiles, and the learner can try again). |
| V12 | Progress and review | PASS | `e2e/progress.spec.ts` (icons plus text, mistakes replayed, reset with confirmation back to the initial state). |
| V13 | Accessibility and responsive | PASS | `e2e/a11y.spec.ts` (every route, axe WCAG 2.1 AA, phone and desktop, in Chromium and WebKit; `aria-current` on the navigation); `e2e/keyboard-journey.spec.ts` (M1 L1, sort, build, find-waits and the practice table with keyboard presses only, in three engines); `e2e/responsive.spec.ts` (no horizontal scrolling on any route at 320×640 and 640×360, the practice hand wraps onto two rows, demonstrations change step without movement under reduced motion); each story's spec also checks 320 px on all 7 projects. |
| V14 | Storage unavailable | PASS | `persistence/persistence.test.ts`; `e2e/no-storage.spec.ts` (with `localStorage` throwing, lessons and practice work and the "progress will be lost" notice shows; corrupt JSON is kept under `mahjong-academy:corrupt:*` and the app loads with a notice). |
| V15 | Offline | PASS (Chromium automated; other engines manual) | `e2e/offline.spec.ts` on desktop and mobile Chromium: after the first load, with the network off, a reload, a lesson (a lazily loaded route) and the practice table all work, and the font comes from the cache. Playwright's service-worker support is reliable only in Chromium, so WebKit and Firefox are left to the manual check (`npm run preview`, DevTools offline) before release. |
| V16 | Privacy | PASS | `e2e/no-network.spec.ts` (dashboard → M1 L1 → tile gallery → practice → progress; every request is to the app's own origin; stored values hold only documented fields); `persistence.test.ts` (S-5 allow-list). |

## Performance (plan Performance Goals, SC-012)

| Goal | Result |
|------|--------|
| Tile selection feedback ≤ 100 ms | PASS: `e2e/performance.spec.ts`. In-page measurement, click to the next frame after the change is committed: about 3–20 ms in Chromium, WebKit and Firefox on an idle machine (median of five must be under 100 ms). |
| Opponent turn ≤ 2 s at normal pace | PASS: `e2e/performance.spec.ts` (the normal pace waits 600 ms to draw and 1,000 ms to discard; within 2 s in Chromium, WebKit, Firefox and mobile Chromium). |
| Initial route ≤ 250 KB gzip of JavaScript, tables loaded on demand | PASS: `scripts/check-bundle-size.mjs` runs in every `npm run build` (154.9 KB). |

## Not covered by automation

- **Usability outcomes** SC-001, SC-002, SC-004 to SC-007 and SC-014 need sessions with real
  beginners; the method is in [docs/usability/protocol.md](../../docs/usability/protocol.md).
- **Content accuracy** (T187): **done**, signed off by the product owner on 2026-12-30 after a
  spot-check of Module 8 and the Module 7 test-out; recorded in
  [docs/rules/content-review.md](../../docs/rules/content-review.md). P2 (checking the scoring values
  against the book) is kept as a known open item.
- **Offline in WebKit and Firefox**: manual (see V15).

## Fixes made during validation

- **Bundle over budget.** The first production build with the bundle check put the initial route at
  262.6 KB gzip, over the 250 KB budget. The lesson viewer, test-out, mistakes review, tile
  gallery, glossary and Rules Reference now load on demand, which also takes Motion and dnd-kit out
  of the first download. The result is 154.9 KB. A short "Loading…" status covers the moment when
  one of these is the first page opened (React Router's hydrate fallback).
- **Flaky test steps.** In the full run, the reduced-motion check in `responsive.spec.ts` failed in
  all three engines. It opened the same lesson twice in one browser profile, so the second visit
  resumed past the demonstration, and it moved on before each step had rendered. It now uses a
  fresh profile and waits for each step label. The same wait was added to the keyboard journey.
- **Timing method.** The first version of the 100 ms check polled once per animation frame, which
  overstated WebKit's time (77–107 ms). Measured properly, from the click to the frame after React
  commits the change, it is 3–20 ms in every engine when the machine is otherwise idle. In a full
  parallel run, a loaded WebKit once took 108 ms for a single selection. The check now requires a
  median under 100 ms across five selections, with no single selection over 200 ms.
- **Reduced-motion detector.** Under load, sampling frames missed the 250 ms movement in WebKit.
  The test now watches the inline transforms Motion writes. A tile counts as moving when it passes
  through more than one offset, which tells real movement (normal) apart from a jump straight to
  the end (reduced motion). It passed 28 of 28 runs repeated four times in parallel on every engine.
- **False "new version" notice in Firefox.** On a first visit's second page load, the offline
  service worker was still installing, so the app treated it as an update and offered to reload.
  The notice now appears only when a version was already in control of the page. A regression test
  in `first-visit.spec.ts` checks that a new visitor never sees it. This also fixed an occasional
  failure of the persistence journey in Firefox.
- **Persistence journey time limit.** The longest persistence journey takes 19–36 s on WebKit
  under load, against the default 30 s limit. Its limit is now 90 s, and it passed 3 of 3 repeated
  runs on every project.
