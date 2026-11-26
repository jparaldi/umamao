---
description: "Implementation tasks for Booking Handoff and Service Completion"
---

# Tasks: Booking Handoff and Service Completion

**Input** [Spec](spec.md), [plan](plan.md), [research](research.md), [data model](data-model.md), [contracts](contracts/bookings.md), and [quickstart](quickstart.md).

Write and run the relevant failing behavioral tests before changing runtime code. Use the repository's existing tools and dependencies. `[P]` marks work that can proceed in parallel within the group described below.

## Phase 1 — Setup

- [ ] T001 Establish the local baseline with the CI Node 22 version compatible with `package-lock.json`, then run `npm ci` and the existing booking checks following `specs/004-booking-handoff-completion/quickstart.md`. Record results or environment blockers in `specs/004-booking-handoff-completion/verification.md`.

## Phase 2 — Foundational

- [ ] T002 [P] In `tests/integration/schema.test.ts`, start with a pre-change database containing an accepted booking. Verify sequential reapplication, preservation of the booking and slot reservation, null defaults, and rejection of an invalid status or milestone pair. With two independent connections to disposable PostgreSQL 17, verify concurrent schema initialization from both empty and pre-change databases. Both initializers must succeed, each constraint must exist once, and pre-change records must be preserved.
- [ ] T003 [P] In `tests/unit/booking.test.ts`, test the three display stages of an accepted booking, the unchanged pending/refused/expired stages, and report eligibility just before, exactly at, and after the scheduled end.
- [ ] T004 In `src/server/db/schema.ts`, add `bookings.completion_reported_at` and `bookings.completed_at` in the idempotent and transactional bootstrap. Acquire the same transaction-scoped advisory lock on standalone PostgreSQL before any schema inspection or change. Hold it through the constraint check and add. Each field is "Nullable `TIMESTAMPTZ`, defaults to `NULL`." Enforce "Both milestones require stored booking status `confirmed`." and "`completed_at` requires `completion_reported_at` and must be at or after it." Preserve the existing booking constraints, slot, and acceptance fields. Run T002's tests.
- [ ] T005 In `src/domain/booking.ts`, derive the displayed booking stage from the original status and the two milestones, and implement the pure rule that report eligibility starts at the recorded slot end. Keep acceptance and expiry transitions unchanged. Run T003's tests.

## Phase 3 — US1: Coordinate a Confirmed Job (P1)

**Goal** The customer can start a WhatsApp conversation after acceptance and the professional knows who initiates it.

**Independent test** Accept a request, reopen **Painel**, and open the correct prefilled WhatsApp draft from the customer's **Meus pedidos**. Verify that an invalid number leaves the booking visible and that unrelated users and ineligible states receive no contact link.

### Tests

- [ ] T006 [P] [US1] Extend `tests/integration/api-routes.test.ts` to verify the US1 GET contract for the owning customer, the assigned professional, a different customer, and public profiles. Seed and verify nullable milestones in both owned projections across the two accepted stages and the completed stage independently of the US2 route. Also verify refused, expired, and pending requests and that a malformed stored number leaves the owner's booking visible with `whatsappUrl: null`.
- [ ] T007 [P] [US1] Extend `tests/unit/my-bookings-page.test.tsx` for the customer handoff in both eligible stages, unavailable-contact feedback, and hidden handoff for completed and other ineligible states.
- [ ] T008 [P] [US1] Extend `tests/unit/professional-panel.test.tsx` for persistent customer-initiated WhatsApp guidance on accepted and awaiting bookings without exposing a customer phone number.
- [ ] T009 [P] [US1] Extend `tests/e2e/mvp-journey.spec.ts` to verify guidance after revisiting **Painel** and the correct draft destination, service, and Brasília time from **Meus pedidos**. Inspect the URL without sending a message.

### Implementation

- [ ] T010 [US1] In `src/server/services/bookingService.ts`, project the nullable milestones in both owned booking lists and generate `whatsappUrl` only for the owning customer in **Confirmado** or **Aguardando confirmação da conclusão**. Reuse `src/domain/whatsapp.ts` and return a null link for an invalid or missing number without masking unexpected errors. Verify the existing `src/app/api/bookings/route.ts` projection with T006.
- [ ] T011 [P] [US1] In `src/components/bookings/MyBookingsView.tsx`, show the existing WhatsApp action in both eligible stages and explain an unavailable link on the affected card. Run T007's tests.
- [ ] T012 [P] [US1] In `src/components/panel/ProfessionalPanelView.tsx`, show persisted handoff guidance after acceptance and on revisit in both eligible stages. Run T008's tests.

## Phase 4 — US2: Confirm That the Service Took Place (P1)

**Goal** The assigned professional reports completion at or after the slot end. The requesting customer confirms the saved report. Both see the persisted outcome.

**Independent test** Seed an accepted booking at its scheduled end. Report it from **Painel**, confirm from **Meus pedidos**, and revisit both views after each step. Verify that early, out-of-order, or unauthorized requests preserve the booking and that retries preserve both timestamps.

### Tests

- [ ] T013 [P] [US2] Extend `tests/integration/api-routes.test.ts` for the US2 POST contract, including accepted actions, malformed data, missing session, wrong role, unowned and missing bookings, chronology conflicts, and authorized retries. With the correct owner and role for each action, assert `409` and no persisted changes for both actions on each of `pending`, `refused`, and `expired`.
- [ ] T014 [P] [US2] Extend `tests/integration/booking-concurrency.test.ts` for the exact end-time boundary, legacy accepted rows, report-before-confirm, ownership, stable first timestamps, failed writes and rollback, and report retries after completion. Run on PGlite and exercise actual lock contention on separate disposable PostgreSQL 17 connections. Starting with no saved report, control both lock orders to verify that a confirmation which locks first receives `409` and that one waiting on a report that commits succeeds. Also test a waiting confirmation after report rollback, and concurrent duplicate reports and confirmations.
- [ ] T015 [P] [US2] Extend `tests/unit/my-bookings-page.test.tsx` and `tests/unit/professional-panel.test.tsx` for role-specific actions, immediate and revisited states, Portuguese status/error announcements, and **Confirmados**/**Encerrados** membership, including access to a booking beyond the first page. In both views test confirmed save failures and lost responses after a successful save. Verify distinct feedback and that a refresh or safe retry reveals the saved outcome after a lost response. Cover stable, owner-scoped page boundaries for both views in `tests/integration/booking-list.test.ts`.
- [ ] T016 [P] [US2] Add `tests/e2e/booking-closeout.spec.ts` using a test-only fixture in `tests/e2e/fixtures/booking-closeout.ts`. Configure an isolated database in `playwright.config.ts` and seed an accepted past slot with the existing DB bootstrap before the app first accesses it. Verify saved stages across separate professional and customer sessions, filter membership, WhatsApp visibility before and after final confirmation, and keyboard and automated accessibility checks.

### Implementation

- [ ] T017 [US2] In `src/server/services/bookingService.ts`, implement report and confirm commands with one transaction and one locked booking. Check the actor's role and ownership before returning any record. Return `409` for either action on a stored `pending`, `refused`, or `expired` booking before writing. Apply "`completion_reported_at` must be at or after the recorded slot end." Use Read Committed semantics and return `409` if the locked booking has no committed report when checking confirmation eligibility. Set milestone times on the server after obtaining the lock, preserve the first saved values, and return the current saved pair on authorized repeats. Run T014's embedded database tests.
- [ ] T018 [US2] Add `src/app/api/bookings/[id]/completion/route.ts` using `src/server/http.ts` for the existing session, JSON, and error conventions. Validate the UUID and action, delegate to the service, and return the saved result described in the contract. Run T013's tests.
- [ ] T019 [US2] In `src/server/services/bookingService.ts`, add server-computed report eligibility to the professional projection. Add optional page reads for the owned booking views with at most 50 displayed rows and one lookahead row, preserve the existing GET default, and use the booking ID as the final sort tie-breaker. Run the page-boundary tests.
- [ ] T020 [P] [US2] In `src/app/meus-pedidos/page.tsx` and `src/components/bookings/MyBookingsView.tsx`, connect booking page navigation, render the customer confirmation only after the saved report, and apply the saved response to the card. Keep waiting bookings under **Confirmados** and completed bookings under **Encerrados**. Disable the active control while saving. Announce a failed save with a retry, or an unverifiable result with a refresh or safe retry. Run the customer portion of T015.
- [ ] T021 [P] [US2] In `src/app/painel/page.tsx` and `src/components/panel/ProfessionalPanelView.tsx`, connect booking page navigation and show the report action for an eligible professional. Update the affected card from the saved response and render the waiting and completed stages. Apply the contract's distinct failed-save and unverifiable-result feedback with the appropriate retry or refresh action. Run the professional portion of T015.

## Phase 5 — Verification across both stories

- [ ] T022 Run the lock-order tests in `tests/integration/booking-concurrency.test.ts` and concurrent schema initialization tests in `tests/integration/schema.test.ts` with independent connections to disposable PostgreSQL 17 databases. Run the embedded persistence and migration tests as well. Record results by database engine in `specs/004-booking-handoff-completion/verification.md`.
- [ ] T023 Run the typecheck, coverage, production build, and Playwright suites in `specs/004-booking-handoff-completion/quickstart.md`. Verify the selected ASVS controls, WCAG checks, timed walkthrough, and local booking API target with a stated dataset. Record observed results and any unavailable checks in `specs/004-booking-handoff-completion/verification.md`.
- [ ] T024 Run `graphify update .` after code changes and review `graphify-out/graph.json` with the feature diff. Recheck the acceptance scenarios against the recorded verification in `specs/004-booking-handoff-completion/verification.md`.

## Dependencies & Execution Order

- **Setup → Foundation → US1 → US2 → Verification.** Both stories are P1. US1 can ship on its own. US2 tests can use accepted bookings with seeded milestones as needed. Integrate it after US1 because the two stories change the same service and cards.
- **Foundation.** T002 and T003 run in parallel. T004 follows T002, and T005 follows T003. Both must pass before either story starts.
- **US1.** T006–T009 can be prepared in parallel after the foundation. Once the tests have established the expected failures, implement T010. Then T011 and T012 can run in parallel on separate components. Verify the US1 browser flow once both views are ready.
- **US2.** T013–T016 can be prepared in parallel after US1. T017 uses the established failing tests. T018 and T019 must finish before T020 and T021 run in parallel on the two role-specific views. Verify the US2 browser flow once both views are ready.
- **Verification.** T022–T024 follow both stories. Run the final browser suite after the production build.

## Parallel Examples

| Story | Work that can proceed together |
|---|---|
| US1 | T007 customer view test and T008 professional view test, then T011 and T012 after the owned booking projection is ready. |
| US2 | T013 route contract test and T014 persistence test, then T020 and T021 after the mutation route and booking projections are ready. |

## Implementation Strategy

Deliver US1 first as the smallest testable increment. Add US2 before calling the feature complete. The full release covers both the WhatsApp handoff and the approved two-step closeout. Keep chat, notifications, reviews, cancellation, rescheduling, payments, and dispute resolution outside this increment.
