# Feature Specification: Marketplace Workflow Expansion

Status: implementation complete. This additive increment extends the MVP without changing discovery, account roles, or the existing booking request and confirmation rules.

## Scope

- Professionals can edit their own public profile data and private WhatsApp number.
- Customers can send a custom service request directly to a selected professional; the professional accepts or refuses it.
- Customers can request cancellation or a different availability slot for a confirmed booking; the professional accepts or refuses the request.
- Professionals can propose completion of a confirmed service. The customer confirms completion before submitting one review (1–5 stars and optional text).
- Users can view and mark their own in-app notifications as read. No email, push, or external notification provider is introduced.
- Deployment, payments, identity verification, and unrelated changes to the visual design are out of scope.

## Workflow rules

### Professional profile

- Only the authenticated professional can read or update their private profile fields.
- Name, presentation, service region, WhatsApp number, and one or more valid categories are required and validated by the server.
- Public views continue to omit email and WhatsApp. WhatsApp remains available to customers only through the existing confirmed-booking handoff.

### Custom service request

- An authenticated customer directs a request to one selected professional.
- A request contains a short title and description and starts `pending`; it is not a booking and does not reserve availability.
- Only its addressed professional can accept or refuse it. A decision is terminal and visible to the requesting customer.
- Customer and professional collections are bounded and scoped to the current user.

### Cancellation and rescheduling

- Only the customer who owns a `confirmed` booking can request a cancellation or reschedule.
- A cancellation request contains no replacement slot. A reschedule request must name a future availability slot owned by the same professional.
- Only the assigned professional can accept or refuse a pending change request. A booking can have at most one pending change request at a time.
- Acceptance is transactional. Cancellation changes the booking to `cancelled`; rescheduling changes its slot only if it remains available and does not overlap another confirmed booking. A rejected or conflicting decision leaves the original confirmed booking unchanged.
- A new cancellation/reschedule request cannot be made while completion is pending or after a terminal booking state.
- The customer must request the change before the original appointment starts; the professional can propose completion only after its scheduled end.
- A professional cannot accept a pending cancellation or reschedule after the original appointment has started; the request may still be refused.

### Completion and reviews

- Only the assigned professional can propose completion for a confirmed booking.
- The booking moves to `completion_pending`; only its customer can confirm it, moving the booking to `completed`.
- A customer can submit one review only for a completed booking they own. Ratings are integers from 1 through 5; review text is optional and bounded.
- Professional rating aggregates are derived from persisted reviews and public review projections omit customer email and other private data.

### Internal notifications

- Relevant workflow events create an in-app notification for the other participant within the same database transaction as the event.
- Notifications are scoped to their recipient, bounded in list responses, and can only be marked read by that recipient.
- Notification links point only to existing authenticated application screens. No external delivery or personal contact data is included.

## Data integrity and access control

- All new input is validated at trusted server boundaries; role, ownership, and parent-resource relationships are checked server-side.
- Database changes are additive and safe to apply repeatedly. Existing bookings and profiles retain their current data.
- Booking transitions and any associated notifications are committed atomically. Reschedule acceptance must not create overlapping confirmed bookings.
- Tests use real PGlite persistence for ownership, transitions, constraints, and concurrent availability decisions; mocks alone are insufficient for these guarantees.

## Verification

- Unit tests cover validation boundaries.
- Integration tests cover authorized and unauthorized actions, state transitions, persistence, notification isolation, and review eligibility.
- The existing typecheck, coverage suite, production build, and Playwright suite remain required. Manual screen-reader checks are documented separately and are not claimed unless performed.
