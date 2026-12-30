# Contract: UI Changes for Hong Kong

Extends [feature 001's UI contract](../../001-mahjong-learning-platform/contracts/ui-routes.md).
Every interaction guarantee there (U-1 to U-6) also applies to the new screens and states.

## Routes

| Path | Screen | Change |
|------|--------|--------|
| `/practice` | Practice table | Adds a "Rules" radio group (Chinese Classical / Hong Kong) at the table and on the resume screen. Resumes the hand of the chosen rule set. From the learner's first discard or claim until the hand ends or a new one starts, the choice is locked with the note "Finish this hand or start a new one to change the rules" (FR-HK-016) |
| `/play` | Start or resume a game | Adds the "Rules" choice. Lists a resumable game for each rule set separately |
| `/play/game` | Game table | Plays the game of the chosen rule set (`?rules=hong-kong`, or the saved choice). While a game is open the choice is locked with the note "Applies to your next game" (FR-HK-016) |
| `/learn` | Curriculum | Adds an "Other rule sets" section with the Hong Kong module, its lock status and what unlocks it |
| `/learn/hk/:lessonId`, `/learn/hk/test-out` | Lesson viewer, test-out | Unchanged components. Lessons carry their rule set |
| `/rules` | Rules chooser | **Changed**: links to both references and the comparison. Opening `/rules#CC-…` still lands on the Chinese Classical section |
| `/rules/chinese-classical` | Chinese Classical Rules Reference | **New** path for the current page |
| `/rules/hong-kong` | Hong Kong Rules Reference | **New**, delivered with US1 so its "Why?" links work |
| `/rules/compare` | Side-by-side differences | **New** |

## Components

| Component | Contract |
|-----------|----------|
| `<RuleSetChoice>` | A radio group labelled "Rules", with options from `RULE_SETS`. Disabled with an explanation while a hand is in progress ("Applies to your next hand"). Keyboard and screen-reader operable |
| `<TableView>` / table pages | The table heading names the rule set in words ("Practice table · Hong Kong rules"), and so do the between-hands and result screens (FR-HK-016) |
| `<ScoreBreakdownView>` | Renders `unit: 'faan'` as one line per pattern with its faan and a "Why?" link, then the total, "capped at 10" when limited, and the minimum shown as met |
| `<SettlementView>` | Renders half-shooter payments: who pays and how much, and why ("discarded the winning tile: pays double") |
| `<CountFaanExercise>` | Selectable pattern chips, then a number field for the total and a Check button. Feedback as in the learning contract. Keyboard only, at 320 px |
| `<CoachPanel>` | Shows the Hong Kong outlook and warnings. Every "Why?" link goes to `rules.rulesDocument` with that variant's anchor |

## Guarantees (tested end to end)

| # | Guarantee | Spec |
|---|-----------|------|
| HU-1 | Choosing Hong Kong in Practice starts a Hong Kong hand. The heading and every rule citation say Hong Kong. Switching back starts a Chinese Classical hand, and the Hong Kong hand can be resumed. | US1-1, US1-5 |
| HU-2 | A below-minimum declaration is refused, with "complete, but only N faan; you need 3", and the hand continues. | US1-2 |
| HU-3 | A Hong Kong win shows the faan breakdown, the cap if any, and the payments. | US1-3, US3-2 |
| HU-4 | The Hong Kong module is locked with the unlock explanation until m1–m6 are done. After that it can be completed, and Chinese Classical completion is unchanged. | US2-1, US2-2, US2-5 |
| HU-5 | A "Why?" link on a Hong Kong table opens `/rules/hong-kong#HK-…`, never a Chinese Classical anchor. | US4-3 |
| HU-6 | Every new route and state passes axe (WCAG 2.1 AA), keyboard-only completion and 320 px with no horizontal scrolling. | FR-HK-021, SC-HK-008 |
| HU-7 | A Hong Kong journey (module lesson → practice → rules) makes no outside request. | FR-HK-021 |
