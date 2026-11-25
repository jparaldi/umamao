# Feature Specification: MVP Marketplace, Accounts, and Booking Flow

Created: 2026-11-25. Branch: `feat/mvp-marketplace-booking`. Status: ready for implementation.

## Context and Scope

This specification defines the essential end-to-end Umamao MVP defined in `RFC.md` Section 4:
1. Basic authentication and role separation (`customer` and `professional`).
2. Real professional discovery with category, manual location, availability, and rating filters (explicitly excluding price filters).
3. Public professional profile with services, service region, presentation, published availability, and explicit demonstration labels where applicable — never exposing private contact details (phone, email, residential address, documents).
4. Professional workspace to publish/remove availability slots and accept or refuse pending booking requests.
5. Customer booking requests (`pending`) and `Meus pedidos` tracking, exposing the pre-filled WhatsApp handoff link (`wa.me`) **only after** professional confirmation.

Out of scope for this increment (per RFC & Constitution): price filters, in-platform payments, platform administration, real-time urgent matching, identity verification badges, reviews submission, email notifications, and GPS/map search.

## Resolved Booking, Slot, and Time-Zone Semantics

To satisfy Constitution Section *Product and Technology Constraints* (Booking integrity):

- **Time zone:** Canonical scheduling time zone is `America/Sao_Paulo` (BRT, UTC-3) for presentation and date formatting; all timestamps are stored in UTC (`TIMESTAMPTZ`) in PostgreSQL.
- **Slot granularity:** Professionals publish discrete availability slots with explicit `starts_at` and `ends_at` timestamps. Each slot must be in the future at creation time, between 30 minutes and 8 hours long, and must not overlap another active slot of the same professional.
- **Pending reservation policy:** Creating a `pending` booking request does **not** lock or block the slot from other customers. Multiple customers may submit competing `pending` requests for the same slot.
- **Expiry of unanswered requests:** A `pending` request automatically expires (`expired`) when either (a) more than 48 hours have elapsed since `created_at` without a professional decision, or (b) the slot's `starts_at` has already passed. Expired requests cannot be confirmed.
- **Permitted state transitions:**
  - `pending` → `confirmed` (only by the assigned professional; atomically checks slot validity, non-expiry, and absence of another confirmed booking for that slot or overlapping time range for the same professional).
  - `pending` → `refused` (only by the assigned professional).
  - `pending` → `expired` (system rule when past 48h or past `starts_at`).
  - `confirmed`, `refused`, and `expired` are terminal states in this MVP.
- **Atomic conflict prevention:** Confirmation runs inside a PostgreSQL transaction locking the slot/professional bookings and backed by a partial unique index `UNIQUE (availability_slot_id) WHERE status = 'confirmed'`, plus an overlap check across confirmed bookings for the same professional. If two competing confirmations race, exactly one succeeds and the other fails with a conflict (`409`). When one request for a slot is confirmed, remaining `pending` requests on that same slot are refused with a clear conflict reason or rejected on confirmation attempt.

## User Scenarios & Testing

### US1 — Register, Sign In, and Respect Roles (P1)
- Visitors can create an account as a `customer` (name, email, password) or `professional` (name, email, password, service region, bio, WhatsApp phone, and at least one initial category).
- Returning users can sign in and sign out.
- Protected endpoints enforce authentication, role, and resource ownership on the server (`401`/`403`).

### US2 — Discover Professionals and View Public Profiles (P1)
- Customers search from the Home screen or `/profissionais` by category, manually entered location (neighborhood/city/region), availability (`com horários disponíveis` or `todos`), and optional minimum rating.
- Results are bounded (max 24 items per query), show active search context, handle empty states honestly, and display a visible **Demonstração** badge on seeded demonstration professionals.
- Public search results and `/profissionais/[id]` never expose phone numbers, emails, residential addresses, or unverified badges.

### US3 — Request a Time and Track Outcome + WhatsApp Handoff (P1)
- Signed-in customers select an available slot on a professional profile, optionally add a brief service note (max 300 chars), and submit a request.
- If unauthenticated, selecting a slot directs the customer to `/entrar` with return URL context.
- Submitted requests start as `pending` and appear in `/meus-pedidos`.
- Customers can filter their requests into all, pending, confirmed, or closed (refused/expired) groups without changing booking states.
- Only `confirmed` requests display the WhatsApp handoff action (`https://wa.me/...`) containing the service name and formatted date/time; `pending`, `refused`, and `expired` requests never expose the WhatsApp link or professional phone number.

### US4 — Professional Workspace: Availability and Request Decisions (P1)
- Signed-in professionals access `/painel` to add/remove future availability slots (cannot delete a slot with a confirmed booking).
- Professionals view only requests assigned to them and can **Aceitar** (`confirmed`) or **Recusar** (`refused`) pending requests.
- The professional workspace shows aggregate counts of future free slots, active pending requests, and future confirmed bookings.
- Conflicting confirmations return an honest conflict error without false success.

## Functional Requirements

- **FR-001:** Persist users, sessions, professional profiles, categories, availability slots, and bookings in PostgreSQL.
- **FR-002:** Hash passwords with `scrypt` + per-user salt and store only hashed opaque session tokens in `HttpOnly`, `SameSite=Lax` cookies.
- **FR-003:** Bound all user-facing collection queries (max 24 professionals, max 50 slots/bookings per view).
- **FR-004:** Label all seeded demonstration profiles and data clearly as `Demonstração`.
- **FR-005:** Enforce WCAG 2.2 AA semantics, keyboard navigation, visible focus, accessible errors, and 320px reflow across all new pages.
- **FR-006:** Let customers filter their own requests by pending, confirmed, and closed states while preserving all current booking and WhatsApp rules.
- **FR-007:** Show professionals bounded aggregate counts for their own upcoming availability and booking requests; counts must not expose another professional's data.

## Success Criteria

- **SC-001:** Real PostgreSQL integration tests verify schema constraints, ownership enforcement, privacy projection, and competing concurrent confirmations (exactly 1 confirmed, 1 conflict).
- **SC-002:** End-to-end Playwright suite executes the full MVP journey (`Home → Busca → Perfil → Cadastro/Login → Pedido Pendente → Painel Profissional → Aceite → WhatsApp`) plus refusal and unauthorized access checks.
- **SC-003:** `npm run typecheck`, `npm run test:coverage` (>= 80%), `npm run build`, and `npm run test:e2e` (including automated `axe` checks) all pass.
