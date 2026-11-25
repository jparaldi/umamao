# Verification — initial frontend

Date: 2026-11-14. Local environment: Linux, Node 25.9.0, npm 11.12.1, system Chromium. CI is configured for Node 22; remote jobs have not been run in this session.

## Observed results

- Figma plugin read access succeeded. Inspected original desktop 5:2401 and phone 5:2511 context and renders. Page-level context required drilling down through metadata to the actual frames.
- TDD: 10 new component tests first failed with expected missing-control assertions against an empty Home component. Implementation then passed. Existing 9 domain tests remained green. Browser tests were added after implementation, as regression/verification coverage.
- `npm run typecheck`: passed, including Next route type generation.
- `npm run test:coverage`: 19 tests passed; 100% statements/branches/functions/lines for the measured domain and component code. CSS/layout and server document wrappers are not covered by that percentage.
- `npm run build`: passed. The sandbox run initially failed parsing the TypeScript CLI output; the same build succeeded outside the restricted sandbox. No type/build checks were disabled.
- `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`: 6 passed against production build. Checked 320/390/768/1440 widths, keyboard skip link, validation, native dialog/Escape/focus restoration, mobile professional notice, 200% text enlargement and no page errors.
- First browser pass exposed overflowing enlarged category text. Added wrapping, rebuilt and reran all six tests successfully.
- Axe reported zero violations for the configured WCAG A/AA rules on all four initial layouts and for the inspected dialog. This is automated evidence, not WCAG certification or a screen-reader walkthrough.
- Visually inspected desktop/mobile and intermediate-width screenshots. Preserved original assets and natural dimensions, including separate phone SVGs. No expiring URLs are used at runtime.
- All 11 SVGs and 5 font files are non-empty; combined raw size 418,062 bytes, within the 450KB asset budget. Browser tests verify image loading/current source/rendered geometry in visible slots.
- `npm audit` initially found 10 advisories in the inherited test toolchain. Updating Vitest/coverage to 4.1.12 produced an installation audit with zero vulnerabilities.
- `git diff --check`: passed. Original untracked `umamao_logo.png` untouched and excluded from commits.

## Intentional reference adaptations

Native select/input/button/dialog replace unmapped Material design-kit snippets; there was no existing UI implementation/library to reuse. Layout uses grid/flex instead of absolute screen coordinates. Buttons meet a 44px minimum height. Small decorative brand text uses darker orange for contrast. Modal notices are implementation additions explaining unavailable backend capabilities; they are not Figma-designed account/result screens.

## Outstanding verification and scope

- `graphify query` and `graphify update .` could not run: command absent. Existing committed graph was preserved and is now stale.
- Manual assistive-technology walkthrough, Safari/Firefox, remote Node 22 CI and authenticated SonarQube scan were not executed.
- Native booking/authorization/persistence tests do not apply to this frontend-only increment; those capabilities are not implemented. Search only validates and explains the pending integration; no accounts, professionals or bookings are fabricated.
- No deployment, database provisioning, Figma edits or remote Git push performed.

## Convergence review

Reviewed FR-001–FR-005, SC-001–SC-004, both user stories and the five constitution principles against implementation and checks. Buildable initial-screen behavior is present. Graph synchronization and manual assistive-technology verification remain explicit follow-ups before treating the verification gates as complete; see T011–T012.

## Validation correction — 2026-11-25

- Errors now derive from current form values after the first submission. Category selection (including all four shortcuts) and valid location edits remove the corresponding message, `aria-describedby` and invalid state immediately; other invalid fields keep their errors. Clearing a corrected location restores its required error.
- TDD: before changing runtime code, seven regression cases failed because corrected fields retained `aria-invalid="true"`. All 13 component tests then passed, covering whitespace, the 100-character boundary, field independence and shortcuts.
- `npm run typecheck` passed after restoring the explicit optional error-field type. `npm run test:coverage` passed all 22 tests with 100% measured statements, branches, functions and lines.
- `npm run build` passed outside the sandbox after the documented TypeScript output-parsing restriction occurred inside it. `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e` passed all six tests, including immediate error removal, keyboard/modal behavior and automated axe checks. The first browser assertion counted an unrelated empty alert outside the form; it was narrowed to the actual validation message before the successful rerun.
- Graphify 0.9.97 was installed in an isolated temporary environment under /tmp. Query and `graphify update .` succeeded, refreshing the tracked AST graph; this resolves T011, not a permanent machine-wide installation or semantic document refresh.
- No manual screen-reader walkthrough, other browser engines, remote Node 22 CI or SonarQube scan was performed for this correction. Project-local Spec Kit/Impeccable skills remain unavailable; existing specifications and governance were preserved.
