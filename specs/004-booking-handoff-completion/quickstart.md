# Quickstart: Verify Booking Handoff and Service Completion

## Setup

Use a Node 22 release compatible with the lockfile (at least 22.13 for the locked jsdom dependency) and the repository's existing commands. See [machine setup](../../docs/SETUP.md). Run from the repository root with disposable fixtures. Use an isolated data directory or a dedicated test database, never production or personal data.

```bash
npm ci
npm run typecheck
npm run test:coverage
npm run build
npx playwright install chromium
npm run test:e2e
```

The suite uses PGlite by default. To include the independent-connection tests, set `UMAMAO_TEST_POSTGRES_URL` to a disposable PostgreSQL 17 database where the test account can create schemas. The tests use the same PostgreSQL adapter as the app and create an isolated test schema for each case. Record successful checks and any unavailable environment or manual verification.

```bash
npm test -- tests/integration/schema.test.ts tests/integration/booking-concurrency.test.ts
```

## US1 — WhatsApp handoff

1. Sign in as the assigned professional and accept a pending request. Reopen **Painel** and check that the card explains who starts the chat.
2. Sign in as the requesting customer. Open the draft from **Meus pedidos** and check the number, service, and Brasília appointment time. Use test data and verify the URL without sending a message.
3. Check that pending, refused, expired, and completed requests omit contact details and the draft. Check the professional and a different customer's views and public responses. Set an invalid phone on a fixture and confirm the booking remains visible with an unavailable message.

## US2 — Two-step closeout

1. Use a disposable fixture with an already accepted past slot, plus accepted future and pre-feature appointments. The browser test fixture must share the database used by the app. Control server time in service tests to exercise just before, exactly at, and just after the slot end.
2. Verify an early professional report and a customer confirmation without a report fail. From **Painel**, report completion of the past slot. Revisit both views and check **Aguardando confirmação da conclusão**, the preserved draft, and the customer **Confirmados** filter.
3. Confirm from the requesting customer's **Meus pedidos**. Revisit both views and check **Concluído**, the customer **Encerrados** filter, and removal of the draft. Verify that another customer and another professional cannot act.
4. Exercise duplicate submissions and a stale report retry after confirmation. On a booking without a saved report, exercise both lock orders using separate PostgreSQL connections. A confirmation that locks first receives `409`. A confirmation waiting on a report that commits can succeed. Verify that a rolled-back report leaves the confirmation ineligible. For a known failed save, verify the previous state persists. For a lost response after a committed save, verify that the UI reports an unknown result and that refreshing or retrying recovers the saved result with the original timestamp. Leave fixtures at the two pre-completion stages to confirm time alone changes neither stage.
5. Verify `409` and no state change for both actions on pending, refused, and expired bookings when the correct actors submit them. Upgrade a pre-feature database twice and verify its reservations and historical bookings. Use two independent PostgreSQL connections to initialize a fresh database and to upgrade a pre-feature database concurrently. Both initializers must succeed and each constraint must exist once. Find an eligible or completed booking beyond the first 50 on both owned lists and verify a deterministic page boundary.
6. Check keyboard operation, visible and unobscured focus, announced status and errors, and reflow at 320 CSS pixels. Use the timed walkthrough in SC-003 with five participant pairs. Record outcomes and the local booking API timing using the plan's target and a stated dataset.
