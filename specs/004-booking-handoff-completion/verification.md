# Verification: Booking Handoff and Service Completion

Date 2026-11-26. Local runtime Node.js 22.23.5. Data engines PGlite 0.6.0 and standalone PostgreSQL 17.12. Browser Playwright's Chromium headless shell.

## Executed checks

| Check | Result |
|---|---|
| `npm ci` | Passed with the lockfile on Node 22. The existing installation used a different Vitest version and was replaced with the locked dependencies. |
| `npm run typecheck` and `npm run build` | Passed. The sandbox suppressed output from Next's detached TypeScript process on the first build. The standard build passed outside the sandbox. |
| `npm run test:coverage` with `UMAMAO_TEST_POSTGRES_URL` set to a disposable PostgreSQL 17 instance | 23 suites and 88 tests passed. Coverage was 90.84% statements, 84.44% branches, 93.56% functions, and 90.90% lines. All configured thresholds passed. |
| `npm run test:e2e` | Nine Chromium tests passed on an isolated data directory. The closeout test found the accepted booking beyond the first 50 on both sides and exercised reporting, confirming, and revisiting in separate sessions. |
| `graphify update .` and `git diff --check` | Passed. Graphify indexed the new route and booking functions. |

The focused tests reproduced the missing embedded migration and stage rules, the missing handoff guidance and fallback, and the missing completion route, role actions, and deterministic pagination before their implementation. Separate PostgreSQL migration checks additionally verified concurrent fresh and legacy startup. Those checks were added after the embedded migration was implemented.

## Booking, privacy, and accessibility

- The PostgreSQL tests used independent sessions and observed row-lock contention. They verified both lock orders, rollback of the first report, idempotent retries, startup constraints, and preservation of legacy reservations.
- The HTTP tests exercised payload validation, session and ownership checks, rejection of both actions on each ineligible state, successful ordered actions, and protected contact projection. Together with the persistence and rollback tests, these checks cover the booking boundaries selected under ASVS 5.0.0 in the research notes.
- Browser checks exercised keyboard activation for both closeout actions, confirmed the saved result after revisiting, and passed the automated axe checks. Desktop and 320 CSS pixel renders of the waiting stage showed readable status and actions without horizontal overflow. The WhatsApp destination and draft text were checked without sending a message.

## Local performance

Used the warmed production build on loopback with PostgreSQL 17.12 and 75 synthetic accepted bookings owned by one customer–professional pair. Discarded ten warm-up cycles and timed 60 new report and confirmation mutations and 60 reads of each path. Times include receipt of the full response body.

| Operation | Local p95 |
|---|---:|
| Report POST | 12.8 ms |
| Confirm POST | 9.5 ms |
| Customer bookings GET | 18.3 ms |
| Professional bookings GET | 12.7 ms |
| Customer page 2 | 26.6 ms |
| Professional page 2 | 36.7 ms |

All six measurements were below the local 200 ms target. These are local single-client measurements.

## Pending manual verification

T023 remains open for the manual screen-reader walkthrough and the timed SC-003 walkthrough with five first-time customer–professional pairs. The browser's role and accessibility checks cover automated evidence for the affected flow. The manual accessibility and participant outcomes remain unmeasured.
