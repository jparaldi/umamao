# Verification — MVP Marketplace, Accounts, and Booking Flow

Date: 2026-11-25. Branch: `feat/mvp-marketplace-booking`. Local environment: Linux, Node `v25.9.0`, npm `11.12.1`, system Chromium (`/usr/bin/chromium`).

## Observed Results

- **TDD (Red–Green–Refactor):**
  - Pure domain rules (`src/domain/booking.ts`, `src/domain/auth.ts`, `src/domain/discovery.ts`) were written test-first; red assertion failures were observed before implementation and passed after implementation.
  - Real PostgreSQL integration tests (`tests/integration/*.test.ts`) ran against embedded PostgreSQL (`@electric-sql/pglite`) exercising real DDL migrations, `CHECK` constraints, `UNIQUE` partial indexes, transactions, `FOR UPDATE` locking, ownership/role boundaries, privacy projections, and competing concurrent booking confirmations (`Promise.allSettled`: exactly 1 confirmed, 1 conflict).
- **`npm run typecheck`:** Passed (`next typegen && tsc --noEmit`).
- **`npm run test:coverage`:** Passed — **18 test files, 58 tests passed**. Measured coverage across `src/domain`, `src/server`, and `src/components`: **86.71% statements, 81.22% branches, 88.07% functions, 86.80% lines** (all above the 80% threshold).
- **`npm run build`:** Passed (`next build` production compilation and static/dynamic route generation).
- **`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`:** Passed — **7 tests passed** in 4.3s:
  - Home layout, brand assets, 320/390/768/1440px reflow, 200% text enlargement, keyboard skip-link, validation, and search navigation.
  - Full MVP journey: professional registration → slot publication → Home search → discovery filters & privacy check → public profile → customer registration with return URL → pending booking requests → `Meus pedidos` (no WhatsApp while pending) → unauthorized `/painel` redirect → professional acceptance & refusal → `Meus pedidos` showing `Confirmado` with pre-filled `https://wa.me/...` link and `Recusado` without WhatsApp.
  - Automated `axe-core` WCAG 2.0/2.1/2.2 A/AA checks reported **0 violations** on `/`, `/entrar`, `/profissionais`, `/profissionais/[id]`, `/meus-pedidos`, and `/painel`.
- **Dependency audit:** `npm install pg @electric-sql/pglite @types/pg` reported 0 vulnerabilities.

## Security and Privacy Verification (OWASP ASVS 5.0.0 Scope)

- **V2 (Validation):** All user inputs validated at domain and server boundaries; location capped at 100 chars, notes at 300 chars, discovery limited to 24 results, slots/bookings capped at 50.
- **V6 (Authentication):** Passwords hashed with `node:crypto` `scrypt` + per-user random salt and verified with `timingSafeEqual`; login returns a generic `401` message preventing account enumeration.
- **V7 (Session Management):** CSPRNG opaque tokens stored only as SHA-256 hashes in PostgreSQL; cookies set with `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` on HTTPS; logout deletes session row and clears cookie.
- **V8 (Authorization):** Every protected API route and server page checks session, role (`customer` vs `professional`), and resource ownership (`professional_id === user.id`, `customer_id === user.id`).
- **Privacy:** Public discovery and profile queries never select or serialize `phone_whatsapp` or `email`. WhatsApp URLs are generated only for `confirmed` bookings owned by the requesting customer.

## Explicit Limitations and Follow-ups

- **Manual screen-reader walkthrough:** Not executed in this automated session; automated `axe` and keyboard checks do not substitute for manual assistive-technology verification (NVDA/VoiceOver/Orca).
- **External PostgreSQL daemon (`docker-compose.yml`):** Local Docker socket permission was unavailable in this session (`permission denied` on `/var/run/docker.sock`); integration and E2E tests verified real PostgreSQL SQL semantics via `PGlite`. When `DATABASE_URL` is configured against an external PostgreSQL 17 server, `src/server/db/client.ts` uses `pg.Pool` with the same SQL migrations.
- **Remote CI & SonarQube:** Remote GitHub Actions (Node 22 Linux/macOS/Windows) and authenticated SonarQube scan run upon pushing the branch / opening a PR.
- **Graphify:** the CLI was initially absent from PATH; the follow-up verification below refreshed `graphify-out/` with the pinned CLI.

## Follow-up Verification — Additive Improvements

Date: 2026-11-25. Branch: `feat/post-mvp-enhancements`. Environment: Linux, Node `v22.23.5`,
npm `10.9.9`, Playwright-managed Chromium.

- **`npm ci`:** passed; 170 packages installed and audit reported 0 vulnerabilities.
- **`npm run typecheck`:** passed (`next typegen && tsc --noEmit`).
- **`npm run test:coverage`:** passed — **22 test files, 71 tests passed**. Coverage: **87.66%
  statements, 82.59% branches, 88.95% functions, 87.76% lines**. `maxWorkers: 1` keeps the
  PGlite-backed integration tests from timing out under concurrent worker load; all configured
  coverage thresholds remain at 80%.
- **`npm run build`:** passed.
- **`npm run test:e2e`:** passed — **8 tests passed**, including the existing full booking journey,
  sorting and favorites, request-status filtering, dashboard totals, responsive layouts, and
  automated `axe-core` checks. The favorites page reported 0 automated accessibility violations.
- **Graphify:** `uv tool run --from graphifyy==0.9.97 graphify update .` completed and refreshed
  the tracked AST graph.
- Added favorites are limited to 50 per customer and protected by server-side role/ownership
  checks; demo portfolio entries are explicitly illustrative and do not claim to be real photos.

The manual NVDA/VoiceOver/Orca walkthrough, remote multi-OS CI, authenticated SonarQube scan, and
external PostgreSQL daemon remain unverified; this follow-up does not change those limitations.
