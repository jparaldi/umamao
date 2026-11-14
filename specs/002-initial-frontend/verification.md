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
