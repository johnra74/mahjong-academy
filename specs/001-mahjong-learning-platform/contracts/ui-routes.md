# Contract: UI Routes, Screens and Shared Components

The app's routes and its shared interaction contract are what the learner directly interacts with.
The end-to-end tests are written against this contract.

## Routes

| Path | Screen | Nav item | Spec |
|------|--------|----------|------|
| `/` | Home / Learning Dashboard: purpose, overall progress, "Start learning" or "Continue" | Home | FR-048, FR-049, US1 scenario 1 |
| `/learn` | Curriculum overview: modules, lesson statuses, test-out entry points | Learn Mahjong | FR-012, FR-020 |
| `/learn/:moduleId/:lessonId` | Lesson viewer (three-panel layout) | Learn Mahjong | FR-013, FR-050, FR-051 |
| `/learn/:moduleId/test-out` | Module test-out check | Learn Mahjong | FR-020 |
| `/tiles` | Tile gallery: all 144 tiles, with a detail panel (also reachable from lessons) | (in Learn) | US1 scenarios 2 and 4 |
| `/glossary` and `/glossary#:termId` | Glossary | (in Learn and from term links) | FR-014 |
| `/practice` | Practice table: a coached single hand, with resume or new hand | Practice | FR-032 – FR-036, FR-040 |
| `/play` | Play a Game: choose full or East-only, resume a game in progress | Play a Game | FR-037, FR-037a |
| `/play/game` | Game table, with the between-hands result screen | Play a Game | FR-037a, FR-038 |
| `/progress` | Progress: module and lesson status, best scores, review mistakes, reset | Progress | FR-043 – FR-046 |
| `/progress/review` | Mistakes review | Progress | US7 scenario 2 |
| `/rules` | Rules Reference (the learner-facing version of `docs/rules`) and the variant aside | (footer) | FR-006 |
| `*` | Not found, with a link home | – | – |

A locked lesson URL redirects to `/learn` with a notice saying which lesson unlocks it.

## Layout breakpoints (FR-050, FR-053)

| Width | Lesson viewer |
|-------|---------------|
| ≥ 1024 px | Three columns: curriculum (left), lesson (center), coach and hints (right) |
| 640–1023 px | Lesson, plus a toggled curriculum drawer and a right panel that docks below |
| 320–639 px | Lesson only, with a bottom sheet for hints and coach, a curriculum drawer and a step progress bar always visible |

The table on narrow screens shows the learner's hand in two rows when needed, never scrolling
horizontally. Opponents are shown as compact seat badges (tile count, exposed sets, discards in a
sheet).

## Shared component contract (`src/ui/components`)

| Component | Contract |
|-----------|----------|
| `<Tile>` | Props: `tile`, `size`, `faceDown?`, `selected?`, `state?: 'correct' \| 'incorrect' \| 'hint'`, `interactive?`. Renders the SVG face, has `role="button"` when interactive, an `aria-label` from `describeTile`, `aria-pressed` when selected. The "correct", "incorrect" and "hint" states show an icon plus an outline, never color alone. |
| `<TileRack>` | An ordered row of tiles with roving-tabindex keyboard navigation (← →, Home and End). Enter or Space selects. Sortable with dnd-kit when `sortable`, and reorderable by tap-to-move or keyboard. At the practice and game tables it holds the learner's hand, with a "Sort hand" action (`sortTiles`); a newly drawn tile appears at the right end until moved. |
| `<TileTray>` + `<DropZone>` | The select-then-place pattern (research R12): pick up a tile (Enter or tap), move to a zone (Tab or tap), put it down (Enter or tap). Esc cancels. Moves are announced through an `aria-live` region. |
| `<MeldView>` | Shows a meld with an exposed or concealed treatment, and the claimed tile turned sideways (the traditional convention). |
| `<Demonstration>` | Play, pause, step back, step forward and replay controls with keyboard shortcuts. Honours reduced motion: steps change without movement. |
| `<CoachPanel>` | Renders `Explanation[]`. Polite `aria-live`. "Why?" opens details that link to the Rules Reference. |
| `<HintButton>` | Shows the next hint without resetting state (FR-018). |
| `<FeedbackBanner>` | Shows the result of an answer: an icon, a heading ("Not quite" or "Correct") and the explanation. Encouraging tone (FR-017). |
| `<ProgressBadge>` | Locked, available, in progress or completed, shown with an icon and a text label. |
| `<TableView>` | The four seats, wall counter, discard areas, exposed sets, turn indicator, seat winds and dealer marker (FR-032). Used by the practice table, the play table and the demonstrations. |

## Interaction guarantees (tested end to end)

| # | Guarantee | Spec |
|---|-----------|------|
| U-1 | Every route passes axe with WCAG 2.1 AA and no violations, in light theme, at mobile and desktop sizes. | FR-054, SC-013 |
| U-2 | Every exercise and the practice table can be completed with the keyboard alone (a scripted test). | SC-011 |
| U-3 | No horizontal page scrolling at a width of 320 px on any route. | FR-053 |
| U-4 | A tile's selection feedback appears within 100 ms (Playwright timing check). | SC-012 |
| U-5 | Primary navigation is identical on every route, and the current item is marked with `aria-current="page"`. | FR-048 |
| U-6 | Modules that are not ready render "Coming soon" and cannot be entered as if complete. | FR-055 |
