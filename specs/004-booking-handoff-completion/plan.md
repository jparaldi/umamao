# Implementation Plan: Booking Handoff and Service Completion

**Date** 2026-11-26 · **Spec** [Booking Handoff and Service Completion](spec.md)

## Summary

Keep WhatsApp as the customer-initiated conversation channel. In Umamao, the assigned professional reports that work took place at or after the scheduled end, and the requesting customer confirms the report. Both views show the same saved outcome. Two timestamps on the existing booking distinguish these steps without changing how accepted appointments reserve slots.

## Technical Context

- **Runtime and UI** Node.js 22 per CI, Next.js App Router 16.4.6, React 19.3.1, and TypeScript 5.9.3. Reuse CSS Modules and the existing booking cards.
- **Storage** PostgreSQL 17 through `pg` 8.23.1 for standalone connections. PGlite 0.6.0 remains the embedded development and integration adapter.
- **Testing** Vitest 4.1.12, Playwright 1.65.1, and existing automated accessibility checks. Development and browser checks use disposable data. Check the locked Node 22 compatibility before running `npm ci`.
- **Performance** Use the previous 200 ms booking API budget as a local p95 target for both completion actions and owned booking reads. Measure on a warmed process with representative data that spans multiple pages, and record the sample and dataset sizes. Each booking list returns at most 50 records per page, with at most one lookahead row. Completing one booking locks only that booking row.
- **Scope** The two current request views and the booking service. Add one authenticated mutation route. Reuse existing login, role checks, filters, and timestamp formatting.

## Constitution Check

| Principle | Design and implementation gate |
|---|---|
| Simple, Clean Code | Reuse the booking row, slot foreign key, session helpers, customer/professional views, and existing WhatsApp draft builder. Keep the actual booking status model and the slot conflict rules. |
| Test-Driven Development | Observe focused failures first for schema upgrade, WhatsApp fallback and access, owner-specific mutations, and view changes. Add real persistence, browser, and concurrency checks. |
| Consistent, Pragmatic Architecture | The domain derives the closeout stage and end-time eligibility. The service authorizes and persists commands. The App Router validates input. Views display server projections and report results. |
| Correctness and Efficient Execution | Serialize schema initialization with a transaction-scoped database lock before schema inspection. Process actions on one booking in row-lock order, preserve first timestamps, use server time, and retain a stable, bounded path to older requests. |
| Privacy, Security, and Accessibility | Apply authentication, role and ownership checks before returning data, including on retries. Use valid inputs, parameterized queries, and generic errors for unrelated bookings. Verify the OWASP ASVS 5.0.0 requirements and WCAG 2.2 AA criteria selected in [research.md](research.md) with tests and a keyboard and screen-reader walkthrough. |

The design satisfies the constitution gates. Implementation evidence is tracked through the tasks and quickstart.

## Project Structure

### Documentation (this feature)

- [Spec and acceptance criteria](spec.md)
- [Research and source checks](research.md)
- [Data model and migration rules](data-model.md)
- [Booking and UI contracts](contracts/bookings.md)
- [Validation quickstart](quickstart.md)

### Source code (repository root)

- `src/domain/booking.ts` derives the closeout stage and report eligibility. `src/domain/whatsapp.ts` builds the prefilled WhatsApp draft.
- `src/server/db/schema.ts` upgrades a fresh or existing database. `src/server/services/bookingService.ts` owns reporting, confirmation, protected list projections, and bounded paging for the existing pages.
- `src/app/api/bookings/[id]/completion/route.ts` follows the existing booking decision Route Handler pattern. `src/app/api/bookings/route.ts` keeps its two role-specific booking lists and gains closeout information.
- `src/app/meus-pedidos/page.tsx`, `src/app/painel/page.tsx`, `src/components/bookings/MyBookingsView.tsx`, and `src/components/panel/ProfessionalPanelView.tsx` present the actions, filters, status, and feedback.
- `tests/unit/`, `tests/integration/`, and `tests/e2e/` cover the rules, PostgreSQL behavior, and journeys. Use the existing workspace and dependencies.

## Design sequence

1. Establish the repository test baseline and record the existing booking lifecycle invariants.
2. Add the nullable milestone timestamps with a migration safe under concurrent initialization, and add pure closeout rules with red–green–refactor.
3. Deliver the WhatsApp handoff changes with persistent guidance, graceful fallback, and privacy tests.
4. Deliver the two-step closeout with ownership enforcement, retries, and bounded access to older requests.
5. Verify migration, concurrent behavior, the complete browser flow, and accessibility. Record results in the feature's verification notes.
