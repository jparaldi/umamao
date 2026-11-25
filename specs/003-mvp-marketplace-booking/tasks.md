# Tasks: MVP Marketplace, Accounts, and Booking Flow

## Phase 1: Specification & Foundation
- [x] T001 Specify MVP booking semantics, accounts, discovery, and privacy rules in `specs/003-mvp-marketplace-booking/spec.md`.
- [x] T002 Write implementation plan, data model, and task list in `specs/003-mvp-marketplace-booking/`.
- [x] T003 Add PostgreSQL dependencies (`pg`, `@types/pg`, `@electric-sql/pglite`), `docker-compose.yml`, and Next config.

## Phase 2: Pure Domain Rules (TDD)
- [x] T004 Implement booking state transitions, slot/time-zone rules, and expiry in `src/domain/booking.ts` with unit tests.
- [x] T005 Implement auth and discovery input validation in `src/domain/auth.ts` and `src/domain/discovery.ts` with unit tests.

## Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration)
- [x] T006 Implement `DbClient` (`pg` + `PGlite`) in `src/server/db/client.ts`.
- [x] T007 Implement idempotent SQL migrations and integrity constraints in `src/server/db/schema.ts` with integration tests.
- [x] T008 Implement labeled demo seed in `src/server/db/seed.ts` with integration tests.
- [x] T009 Implement `scrypt` password hashing and opaque session management in `src/server/auth/` with integration tests.
- [x] T010 Implement `authService.ts` with integration tests.
- [x] T011 Implement `discoveryService.ts` (filters, bounds, privacy projection) with integration tests.
- [x] T012 Implement `availabilityService.ts` (ownership, overlap checks, protected delete) with integration tests.
- [x] T013 Implement `bookingService.ts` (pending requests, expiry, atomic confirmation concurrency) with integration tests.

## Phase 4: API Route Handlers
- [x] T014 Implement `/api/auth/*` and `src/server/http.ts`.
- [x] T015 Implement `/api/professionals/*`.
- [x] T016 Implement `/api/availability/*`.
- [x] T017 Implement `/api/bookings/*`.
- [x] T018 Add HTTP route and authorization integration tests.

## Phase 5: Frontend Pages & Components (TDD)
- [x] T019 Implement shared `SiteHeader` with session navigation and unit tests.
- [x] T020 Connect `HomePage` search and account navigation to real routes and update tests.
- [x] T021 Implement `/entrar` sign-in and registration (customer & professional) with unit tests.
- [x] T022 Implement `/profissionais` discovery and filters with unit tests.
- [x] T023 Implement `/profissionais/[id]` public profile and booking request form with unit tests.
- [x] T024 Implement `/meus-pedidos` customer tracking and post-confirmation WhatsApp handoff with unit tests.
- [x] T025 Implement `/painel` professional availability and request decisions with unit tests.

## Phase 6: Verification, E2E & Documentation
- [x] T026 Expand `vitest.config.ts` to include integration tests and server coverage >= 80%.
- [x] T027 Add full-journey Playwright E2E and `axe` WCAG 2.2 AA tests in `tests/e2e/mvp-journey.spec.ts`.
- [x] T028 Run `typecheck`, `test:coverage`, `build`, and `test:e2e`; record results in `specs/003-mvp-marketplace-booking/verification.md`.
- [x] T029 Update `README.md` and `RFC.md` to reflect the completed MVP.
- [ ] T030 Perform manual screen-reader walkthrough across new MVP flows and record results in `verification.md`.

## Phase 7: Additive Product Improvements
- [x] T031 Declare the Node.js 22.12 minimum in package metadata, `.nvmrc`, and setup instructions.
- [x] T032 Add clearly labeled illustrative portfolio entries to demonstration profiles without implying real photos.
- [x] T033 Add private, bounded favorite persistence and customer-authorized API routes with PostgreSQL integration tests.
- [x] T034 Add customer favorite controls, a `/favoritos` page, and saved-state coverage across discovery and profiles.
- [x] T035 Add validated discovery ordering by rating or name while preserving the original recommendation order.
- [x] T036 Add customer request filters for pending, confirmed, and closed states without changing booking transitions.
- [x] T037 Add complete aggregate availability and booking counts to the professional dashboard.
- [x] T038 Expand E2E coverage, stabilize the full test run, refresh Graphify output, and record verification results.
