# Data Model: Booking Handoff and Service Completion

## Booking and service completion

| Field or constraint | Definition |
|---|---|
| `bookings.completion_reported_at` | Nullable `TIMESTAMPTZ`, defaults to `NULL`. |
| `bookings.completed_at` | Nullable `TIMESTAMPTZ`, defaults to `NULL`. |
| Booking identity and ownership | One report and one confirmation per existing booking ID. The existing professional and customer foreign keys identify the actors. |
| Stored status | Both milestones require stored booking status `confirmed`. |
| Milestone ordering | `completed_at` requires `completion_reported_at` and must be at or after it. |
| Report eligibility | `completion_reported_at` must be at or after the recorded slot end. |

Put the status and ordering rules in database constraints. Enforce report eligibility in the service against the saved slot because the slot is in a separate row. Set each time on the server after serializing access to the booking. Compare absolute instants and display appointment times in `America/Sao_Paulo`. A late report can still be recorded for an existing accepted booking.

Use Read Committed semantics for the locking read so a waiting confirmation evaluates the latest committed state of its booking. Check the saved report after the booking is locked. The outcome follows the order of the locked transactions. [PostgreSQL 17 transaction isolation](https://www.postgresql.org/docs/17/transaction-iso.html#XACT-READ-COMMITTED)

| Stored status | Report recorded | Confirmation recorded | Display stage |
|---|---|---|---|
| `pending`, `refused`, `expired` | No | No | Existing status |
| `confirmed` | No | No | **Confirmado** |
| `confirmed` | Yes | No | **Aguardando confirmação da conclusão** |
| `confirmed` | Yes | Yes | **Concluído** |

The professional can record a report only for their own eligible accepted booking. The requesting customer can confirm only after a saved report. Each milestone preserves its first timestamp on retries. The existing slot, acceptance decision, and overlap protection remain intact through closeout.

## Migration

The same transactional schema bootstrap covers fresh and pre-feature databases. In standalone PostgreSQL, all initializers must acquire the same transaction-scoped advisory lock before inspecting or changing the schema. Perform the constraint check and add under that lock. Add both columns idempotently and install each constraint once. Pre-feature rows start with both milestones unset and keep all existing fields. The migration infers no milestone from the booking's age. Verify sequential reapplication and two independent PostgreSQL connections initializing both an empty and a pre-feature database. Before deploying to a shared database, follow normal backup practice. If a deployment rolls back to the previous application, retain the added columns and saved values for a later redeploy. [PostgreSQL 17 advisory locks](https://www.postgresql.org/docs/17/explicit-locking.html#ADVISORY-LOCKS)
