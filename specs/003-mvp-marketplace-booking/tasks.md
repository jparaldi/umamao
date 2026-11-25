# Tasks: MVP Marketplace, Accounts, and Booking Flow

## Phase 1: Specification & Foundation
- [x] T001 Specify MVP booking semantics, accounts, discovery, and privacy rules in `specs/003-mvp-marketplace-booking/spec.md`.
- [x] T002 Write implementation plan, data model, and task list in `specs/003-mvp-marketplace-booking/`.
- [ ] T003 Add PostgreSQL dependencies (`pg`, `@types/pg`, `@electric-sql/pglite`), `docker-compose.yml`, and Next config.

## Phase 2: Pure Domain Rules (TDD)
- [ ] T004 Implement booking state transitions, slot/time-zone rules, and expiry in `src/domain/booking.ts` with unit tests.
- [ ] T005 Implement auth and discovery input validation in `src/domain/auth.ts` and `src/domain/discovery.ts` with unit tests.

## Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration)
- [ ] T006 Implement `DbClient` (`pg` + `PGlite`) in `src/server/db/client.ts`.
- [ ] T007 Implement idempotent SQL migrations and integrity constraints in `src/server/db/schema.ts` with integration tests.
- [ ] T008 Implement labeled demo seed in `src/server/db/seed.ts` with integration tests.
- [ ] T009 Implement `scrypt` password hashing and opaque session management in `src/server/auth/` with integration tests.
- [ ] T010 Implement `authService.ts` with integration tests.
- [ ] T011 Implement `discoveryService.ts` (filters, bounds, privacy projection) with integration tests.
- [ ] T012 Implement `availabilityService.ts` (ownership, overlap checks, protected delete) with integration tests.
- [ ] T013 Implement `bookingService.ts` (pending requests, expiry, atomic confirmation concurrency) with integration tests.

## Phase 4: API Route Handlers
- [ ] T014 Implement `/api/auth/*` and `src/server/http.ts`.
- [ ] T015 Implement `/api/professionals/*`.
- [ ] T016 Implement `/api/availability/*`.
- [ ] T017 Implement `/api/bookings/*`.
- [ ] T018 Add HTTP route and authorization integration tests.

## Phase 5: Frontend Pages & Components (TDD)
- [ ] T019 Implement shared `SiteHeader` with session navigation and unit tests.
- [ ] T020 Connect `HomePage` search and account navigation to real routes and update tests.
- [ ] T021 Implement `/entrar` sign-in and registration (customer & professional) with unit tests.
- [ ] T022 Implement `/profissionais` discovery and filters with unit tests.
- [ ] T023 Implement `/profissionais/[id]` public profile and booking request form with unit tests.
- [ ] T024 Implement `/meus-pedidos` customer tracking and post-confirmation WhatsApp handoff with unit tests.
- [ ] T025 Implement `/painel` professional availability and request decisions with unit tests.

## Phase 6: Verification, E2E & Documentation
- [ ] T026 Expand `vitest.config.ts` to include integration tests and server coverage >= 80%.
- [ ] T027 Add full-journey Playwright E2E and `axe` WCAG 2.2 AA tests in `tests/e2e/mvp-journey.spec.ts`.
- [ ] T028 Run `typecheck`, `test:coverage`, `build`, and `test:e2e`; record results in `specs/003-mvp-marketplace-booking/verification.md`.
- [ ] T029 Update `README.md`, `RFC.md`, and `docs/SETUP.md` to reflect the completed MVP.
