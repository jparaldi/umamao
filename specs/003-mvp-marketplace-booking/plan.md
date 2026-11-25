# Implementation Plan: MVP Marketplace, Accounts, and Booking Flow

Date: 2026-11-25. Spec: [spec.md](spec.md). Branch: `feat/mvp-marketplace-booking`.

## Summary and Technical Context

Continue on the selected stack (Next.js `16.4.6` App Router, React `19.3.1`, TypeScript, CSS Modules, PostgreSQL). Add minimal persistence dependencies:
- `pg` (+ `@types/pg`) for standard PostgreSQL connections via `DATABASE_URL` (with `docker-compose.yml` for local PostgreSQL 17).
- `@electric-sql/pglite` for zero-daemon embedded real PostgreSQL when `DATABASE_URL` is unset and for deterministic, isolated integration/concurrency tests across Linux, macOS, and Windows CI.

Use Node.js built-in `node:crypto` (`scryptSync`, `timingSafeEqual`, `randomBytes`, `createHash`) for password hashing and session tokens — avoiding extra crypto/auth dependencies.

## Architecture and Module Boundaries

- `src/domain/`: Pure TypeScript business rules (zero UI or DB imports):
  - `categories.ts`, `whatsapp.ts` (existing)
  - `booking.ts`: state transitions, slot duration/time-zone rules (`America/Sao_Paulo`), 48h pending expiry, overlap detection.
  - `auth.ts`: account registration/login validation, role types.
  - `discovery.ts`: filter parsing/validation and bounds (max 24 results).
- `src/server/`: Trusted server boundary:
  - `db/client.ts`: thin `DbClient` interface backed by `pg.Pool` (`DATABASE_URL`) or `PGlite` (`.data/umamao-pg` or `memory://` in tests).
  - `db/schema.ts`: idempotent DDL migrations with foreign keys, `CHECK` constraints, and partial unique index `bookings_one_confirmed_slot_idx`.
  - `db/seed.ts`: idempotent demo seed (`is_demo = true`) covering all 7 categories with future slots.
  - `auth/password.ts` & `auth/session.ts`: `scrypt` hashing + opaque SHA-256-hashed session tokens in `HttpOnly`, `SameSite=Lax` cookies.
  - `services/`: `authService.ts`, `discoveryService.ts`, `availabilityService.ts`, `bookingService.ts`.
  - `http.ts`: JSON parsing, error mapping (`400`/`401`/`403`/`404`/`409`), session cookie helpers.
- `src/app/api/`: Thin Route Handlers delegating to `src/server/services/`.
- `src/components/` & `src/app/`: Accessible UI pages using existing design tokens (`--paper`, `--ink`, `--muted`, `--line`, `--pulp`, DM Sans/Roboto):
  - `SiteHeader`, `HomePage` (connected to `/profissionais` and `/entrar`)
  - `/entrar`, `/profissionais`, `/profissionais/[id]`, `/meus-pedidos`, `/painel`.

## Constitution Check

- **I. Simple, Clean Code:** Single Next.js app; parameterized SQL without ORM overhead; Node `crypto` instead of external auth/hash frameworks; cohesive domain/service modules.
- **II. Test-Driven Development:** Red–green–refactor for domain rules, real PostgreSQL integration tests (constraints, ownership, privacy, concurrent booking confirmations), component tests, and full-journey Playwright E2E tests.
- **III. Consistent, Pragmatic Architecture:** Business logic in `src/domain/` stays decoupled from React and PostgreSQL; persistence and authorization enforced exclusively in `src/server/`.
- **IV. Correctness and Efficient Execution:** Atomic PostgreSQL transaction + `FOR UPDATE` + partial unique index prevent double-confirmed bookings; all collection queries bounded (`LIMIT 24` for discovery, `LIMIT 50` for slots/bookings); explicit `America/Sao_Paulo` formatting and UTC storage. Performance budget: discovery and booking API responses under 200ms on representative local dataset.
- **V. Privacy, Security, and Accessibility:**
  - **OWASP ASVS 5.0.0** selected controls: V2 (Validation & Business Logic), V6 (Authentication — `scrypt` per-user salt, generic login error messages), V7 (Session Management — CSPRNG token, hashed DB storage, `HttpOnly`/`SameSite=Lax`, logout invalidation), V8 (Authorization — server-side role & ownership checks on every protected route).
  - **Privacy:** Public discovery/profile queries explicitly omit `phone_whatsapp` and `email`. WhatsApp link built only on `confirmed` bookings for the owning customer.
  - **WCAG 2.2 AA:** Semantic landmarks, labels, visible focus, `aria-invalid`/`aria-describedby`, live status regions, 320px reflow, automated `axe` checks in Playwright, and explicit reporting of manual screen-reader verification limits.
