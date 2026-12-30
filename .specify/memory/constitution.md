# Mahjong Academy Constitution

## Mission

Mahjong Academy is an interactive, browser-based learning platform. It is neither a static
reference guide nor just another online Mahjong game. It teaches people to play through
step-by-step lessons, visual demonstrations, hands-on exercises and realistic gameplay.

Every product and engineering decision MUST support one objective:

**A person with no prior knowledge of Mahjong can learn the game, understand its rules, and
confidently take part in a real game.**

## Core Principles

### I. Learning Comes First

The primary purpose of Mahjong Academy is education, not entertainment.

- Every feature MUST help users understand Mahjong, directly or indirectly.
- Learning experiences MUST put comprehension ahead of information density.
- Concepts MUST be introduced progressively, building on knowledge the learner already has.
- Every unfamiliar term MUST be explained when it first appears.
- Instructions MUST explain both what the user should do and why.
- Users MUST be encouraged to experiment, and mistakes MUST carry no penalty.
- No essential learning objective may depend only on reading long instructional text.

**Governing principle:** Teach through interaction, demonstrate through visuals, and reinforce
through practice.

### II. Instructional Integrity and Accessibility

The application MUST work for complete beginners.

- The curriculum MUST assume no prior knowledge of Mahjong.
- Instruction MUST use clear, conversational language.
- Complex concepts MUST be split into manageable lessons.
- Concepts involving tiles, combinations and gameplay MUST come with visual demonstrations.
- Exercises MUST give immediate, constructive feedback.
- Users MUST be able to revisit completed lessons.
- Hints and explanations MUST be available without restarting an exercise.
- The learning experience MUST accommodate different learning speeds.
- The application MUST NOT confuse learners with unexplained terms, unexplained rule
  exceptions or contradictory instruction.

### III. Mahjong Rules Accuracy (NON-NEGOTIABLE)

Mahjong rules MUST be correct.

- The initial release (release 1.0, feature 001) MUST implement Chinese Classical Mahjong as its
  rule variant.
- Rules from Hong Kong, Japanese Riichi, American or other variants MUST NOT be mixed into the
  initial implementation. Variants added after it follow the rule below on independently
  configurable rule sets, and MUST NOT be mixed into another variant's hands, games, lessons or
  explanations.
- Tile definitions, combinations, gameplay mechanics, winning conditions and scoring MUST match
  the documented rule set.
- All legal moves MUST be validated by one centralized rules engine.
- Instructional content MUST agree with the behavior of the game engine.
- Rule exceptions MUST be explicitly documented and tested.
- Any ambiguity in the rules MUST be settled by a documented product decision, never by an
  assumption buried in application code.
- Future Mahjong variants MUST be implemented as independently configurable rule sets.

**Governing principle:** The rules engine is the authoritative source of gameplay truth.
Instructional content MUST never contradict it.

### IV. Learn by Doing

Mahjong Academy MUST be an interactive learning experience.

- Mahjong tiles MUST be interactive, not just decorative images.
- In relevant exercises, users MUST be able to select, move, sort, group and arrange tiles.
- Exercises MUST reinforce the concept being taught.
- Lessons MUST give learners practical chances to show they understand.
- An incorrect or invalid move MUST produce a contextual explanation.
- Practice environments MUST allow experimentation without affecting formal learning progress.
- The application MUST move users step by step from guided exercises to independent gameplay.
- Meaningful interaction MUST be preferred over passive content.

### V. Consistent and Cohesive User Experience

The experience MUST be consistent and intuitive across all learning modules.

- Navigation and interaction patterns MUST stay consistent throughout the application.
- Users MUST always be able to tell where they are in the curriculum.
- Learning progress and lesson completion MUST be clearly communicated.
- Every user action MUST get clear feedback.
- The visual presentation MUST evoke the traditional Mahjong experience with a modern
  application aesthetic. The visual identity favors warm ivory, jade green, muted red and
  restrained gold accents.
- Desktop, tablet and mobile browsers MUST be supported.
- Every component MUST address accessibility: keyboard navigation, readable typography,
  sufficient contrast, and indicators that do not depend on color alone.
- Animations MUST aid comprehension and MUST NOT distract from instruction.

### VI. Modular and Maintainable Architecture

The application MUST be designed for long-term extensibility and maintainability.

- Presentation, learning content, game mechanics and Mahjong rules MUST be separate layers.
- Game logic MUST NOT be embedded in UI components.
- The rules engine MUST be independently testable, with no UI or browser dependency.
- Tile definitions MUST have a single authoritative representation.
- Learning modules and exercises MUST be reusable and maintainable on their own.
- Shared UI components MUST be preferred over duplicated implementations.
- Business logic MUST be strongly typed.
- Architectural decisions MUST favor clarity and simplicity over unnecessary abstraction.
- Adding a Mahjong variant MUST NOT require rewriting the learning platform.

### VII. Offline Independence and User Privacy

Mahjong Academy MUST work without a user account.

- Core lessons and practice exercises MUST be available without authentication.
- Learning progress MUST persist across browser sessions.
- Local browser storage MUST be the default persistence mechanism.
- Core functionality in the initial release MUST NOT require a backend service.
- Personal information MUST NOT be collected unless a future feature explicitly requires it.
- External dependencies MUST be kept to a minimum.
- Core learning and gameplay MUST NOT depend on third-party services staying available.
- The application SHOULD support offline use through standard browser technologies (for
  example, a service worker) where practical. Rationale: learners should be able to practice
  anywhere, and the no-backend design makes this cheap.

### VIII. Testability and Quality Assurance (NON-NEGOTIABLE)

Rendering correctly does not make a feature complete.

- All game mechanics MUST have automated tests.
- Tile definitions and tile counts MUST be validated by tests.
- Hand evaluation MUST be tested against valid and invalid combinations.
- Legal and illegal gameplay actions MUST be tested.
- Winning conditions and scoring calculations MUST have dedicated test coverage.
- Learning exercises MUST be tested for correct answers and for their feedback.
- Critical user journeys MUST have end-to-end tests.
- Responsive layouts and accessibility MUST be validated.
- Automated tests MUST guard against regressions.
- Tests MUST check actual behavior, not implementation details.

**Governing principle:** Correctness must be demonstrated, not assumed.

### IX. Incremental and Specification-Driven Development

Development MUST follow a specification-driven approach using GitHub Spec Kit (constitution,
specification, planning, task generation, implementation).

- Significant features MUST have documented requirements before implementation starts.
- Feature specifications MUST identify user stories, acceptance criteria and dependencies.
- Implementation plans MUST identify architectural implications and testing requirements.
- Features MUST be delivered in small, independently verifiable increments.
- Completed work MUST be checked against its acceptance criteria.
- Existing functionality MUST NOT be compromised to speed up delivery.
- Scope changes MUST be documented and checked against this constitution.
- Temporary implementations and placeholders MUST be clearly labeled and MUST NOT be presented
  as finished functionality.

### X. User-Centered Scope and Simplicity

The platform MUST stay focused on its primary audience: people learning Mahjong.

- Every feature MUST solve an identifiable learning or gameplay problem.
- Advanced functionality MUST NOT overwhelm beginners.
- Optional complexity MUST be introduced only once the learner is ready for it.
- The initial release MUST prioritize the complete journey from beginner to player.
- Sophisticated AI opponents, multiplayer networking, accounts, leaderboards and social
  features are out of scope as prerequisites for the initial release.
- When two approaches offer equal educational value, the simpler one MUST be chosen.
- A feature MUST NOT be included just because it is technically interesting.

## Technology Stack and Platform Constraints

The initial technology stack is:

- **UI framework:** React
- **Language:** TypeScript (strict typing for all business logic, per Principle VI)
- **Build / app framework:** Vite or Next.js (chosen and justified in the first implementation
  plan)
- **Styling:** Tailwind CSS
- **Persistence:** Browser-based storage (per Principle VII); no backend for core functionality
- **Target platforms:** Current desktop, tablet and mobile browsers (per Principle V)

Any substitution for an item above MUST be documented with a justification in the relevant
implementation plan and reviewed against this constitution.

## Definition of Done

A feature is complete only when all of the following are true:

- Its documented requirements have been implemented.
- Its acceptance criteria have been met.
- Its user experience is consistent with the rest of the application.
- Its functionality has been tested.
- Its educational content is accurate.
- Its behavior matches the authoritative Mahjong rules engine.
- Relevant accessibility requirements have been addressed.
- No critical defects remain.
- Documentation has been updated where needed.

A visually complete feature with nonfunctional interactions is not complete.
A working feature with incorrect Mahjong rules is not complete.
An instructional feature that does not help the learner understand the subject is not complete.

## Governance

This constitution governs all specifications, implementation plans, tasks and development
decisions.

- All feature specifications MUST comply with these principles. Every implementation plan's
  Constitution Check MUST verify compliance before design work and again after it.
- When a requirement conflicts with this constitution, the constitution takes precedence.
- Exceptions MUST be explicitly documented and justified, for example in the plan's
  Complexity Tracking section.
- Material changes to architecture or product direction require a constitution review.
- Every amendment MUST include a version update and a description of the changes.
- All contributors, including AI coding agents, MUST treat this constitution as authoritative.

Amendments follow semantic versioning:

- **MAJOR:** Changes that fundamentally alter project principles or governance.
- **MINOR:** New principles or significant new requirements.
- **PATCH:** Clarifications and non-substantive corrections.

**Final product principle:** Mahjong Academy succeeds when it makes a traditionally complex
game approachable to someone who has never played. We are not building a website that explains
Mahjong. We are building an instructor that teaches people to play Mahjong.

**Version**: 1.0.1 | **Ratified**: 2026-12-28 | **Last Amended**: 2026-12-29
