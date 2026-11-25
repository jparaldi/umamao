# Tasks: Initial frontend

## Phase 1: Planning and foundation
- [x] T001 Inspect Figma references and record spec, plan, research and UI contract in specs/002-initial-frontend/.
- [x] T002 Configure Next.js, React, type checking and component-test tools in package.json, tsconfig.json, vitest.config.ts and .gitignore.

## Phase 2: US1 — Home and category selection
- [x] T003 Write and observe failing rendering/category tests in tests/unit/home.test.tsx.
- [x] T004 Download original assets to public/figma/ and local licensed fonts to public/fonts/.
- [x] T005 Implement responsive home in src/app/ and src/components/ with reference geometry and category shortcuts.

## Phase 3: US2 — Honest interaction feedback
- [x] T006 Write and observe failing validation and feedback tests in tests/unit/home.test.tsx.
- [x] T007 Implement field errors and accessible feedback dialog in src/components/home.tsx.

## Phase 4: Verification and handoff
- [x] T008 Add browser tests in tests/e2e/home.spec.ts for keyboard/modal behavior, reflow and original assets; inspect reference screenshots.
- [x] T009 Run typecheck, coverage, build, browser checks and graph update; record limits in verification.md.
- [x] T010 Update README.md, docs/SETUP.md and .github/workflows/ci.yml; review convergence and commit scoped increments.

Dependencies: T001 → T002 → T003/T006 → T004/T005/T007 → T008 → T009 → T010. Tests precede behavior; downloads and test authoring are independent. Keep edits sequential in this small shared UI. Each implementation commit includes its passing tests.

## Phase 5: Convergence follow-ups

- [x] T011 Restore the project Graphify CLI and run `graphify update .` to synchronize graphify-out/ (2026-11-25: pinned CLI installed temporarily in /tmp; AST graph refreshed).
- [ ] T012 Perform a manual screen-reader walkthrough of src/components/home.tsx and record results in verification.md (Constitution V / SC-004, partial; browser keyboard and automated accessibility checks passed, assistive-technology walkthrough unavailable).
