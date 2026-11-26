# Feature Specification: Booking Handoff and Service Completion

**Feature Directory** `specs/004-booking-handoff-completion`

**Created** 2026-11-26

**Status** Draft

**Input** Review how the customer and professional connect after acceptance, where they talk, and how the job is concluded.

## Clarifications

### Session 2026-11-26

- Q: Who should be able to mark a booked job as completed in Umamao? → A: The assigned professional reports the job done, then the requesting customer confirms it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Coordinate a Confirmed Job (P1)

After the professional accepts a request in **Painel**, the customer returns to **Meus pedidos** and opens WhatsApp from the confirmed booking. The customer sends the starter message and the professional replies in that conversation. They use it to agree on price, materials, arrival instructions, and other service details.

**Why this priority** Both participants need to know who starts the conversation and where to continue it.

**Independent test** Have a professional accept a pending booking, then check that the customer can open the intended conversation and that the professional knows to expect the customer's message.

**Acceptance scenarios**

1. **Given** a pending request, **when** the assigned professional accepts it, **then** both participants see **Confirmado** in their request views and the professional sees that the customer can contact them on WhatsApp.
2. **Given** an accepted booking with a usable WhatsApp number, including one **Aguardando confirmação da conclusão**, **when** the requesting customer selects **Abrir WhatsApp para combinar detalhes**, **then** WhatsApp opens a conversation addressed to the booked professional with an editable draft containing the service and scheduled date and start time. The customer chooses whether to send it.
3. **Given** a pending, refused, expired, or completed booking, a public profile, or a signed-in user outside the booking, **when** someone accesses the relevant Umamao view, **then** that view provides neither the booking's WhatsApp action nor the private contact details it would disclose.
4. **Given** a confirmed booking for which Umamao cannot prepare the WhatsApp action, **when** the customer opens the booking, **then** its details and status remain available and the customer sees that the contact action is unavailable.

### User Story 2 - Confirm That the Service Took Place (P1)

At or after the booked end time, the assigned professional selects **Informar que o serviço foi realizado** in **Painel**. Both parties see **Aguardando confirmação da conclusão**. The requesting customer then selects **Confirmar que o serviço foi realizado** in **Meus pedidos** if the work took place. Both see **Concluído** on the same booking.

**Why this priority** Both participants need a shared record of whether the job happened. Accepting an appointment only confirms the scheduled slot.

**Independent test** Start with a confirmed booking, have the professional report the work at the scheduled end, then have the customer confirm it. Check the status in both views after each step.

**Acceptance scenarios**

1. **Given** a confirmed booking before its scheduled end, **when** either participant views it, **then** it shows **Confirmado** and offers no completion actions. An early attempt to report or confirm completion leaves the booking **Confirmado**.
2. **Given** a confirmed booking at or after its scheduled end, **when** the assigned professional reports that the work took place, **then** both participants see **Aguardando confirmação da conclusão** when they revisit the booking. The customer can find it under **Confirmados**.
3. **Given** a booking **Aguardando confirmação da conclusão**, **when** the requesting customer confirms the report, **then** both participants see **Concluído** when they revisit the booking. The customer can find it under **Encerrados**.
4. **Given** a confirmed booking past its scheduled end, **when** either participant revisits it without a professional report, **then** it still shows **Confirmado**, including after a no-show. If the professional has reported the work and the customer has yet to confirm it, the booking stays **Aguardando confirmação da conclusão**.
5. **Given** an eligible report or confirmation, **when** its authorized actor submits it from two views at once or retries after a lost response, **then** Umamao records that step once with its original time. If the response is lost, the view says the result could not be verified and offers a way to refresh or retry. Retrying a report after customer confirmation preserves **Concluído**.
6. **Given** an attempt by someone other than the assigned professional to report work, an attempt by someone other than the requesting customer to confirm it, a confirmation without a saved report, or an attempt on a pending, refused, or expired request, **when** the action is submitted, **then** Umamao rejects it and preserves the booking's status.
7. **Given** a report or confirmation that cannot be saved, **when** Umamao responds, **then** the submitting participant sees that the action was not recorded and can retry. Both views continue to show the saved status.

### Edge Cases

- If the job ends early, the professional can report the work starting at the scheduled end in Brasília time. The customer can confirm once the report has been saved.
- If a customer cannot open WhatsApp on their device, they can return to the booking and retry. Opening a draft never counts as sending a message or completing the service.
- If users agree to a different time in WhatsApp, the booking still displays the original slot and uses its end time to determine when the professional can report completion.
- When a report and confirmation overlap on the same booking, Umamao processes them one at a time. If the professional's report has been saved by the time Umamao processes the confirmation, the confirmation can succeed. If no report has been saved at that point, Umamao rejects the confirmation and the customer can retry once the report appears in **Meus pedidos**.
- Existing confirmed bookings follow the same rule when this feature becomes available. The professional can report past work and the customer can confirm it. The booking's age never advances either step.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** The requesting customer MUST have a WhatsApp action in **Meus pedidos** for their own accepted bookings until they confirm completion, when a usable number is available. The action MUST address the assigned professional and prefill the service and scheduled date and start time in Brasília time for the customer to review and send.
- **FR-002** In **Painel**, the assigned professional MUST see when a booking is confirmed and that the customer initiates the WhatsApp conversation. The handoff MUST work without Umamao exposing the customer's contact number, sending messages, or recording chat contents.
- **FR-003** Umamao MUST expose the WhatsApp action and the professional's private number through the booking handoff only to the requesting customer while the booking is **Confirmado** or **Aguardando confirmação da conclusão**. If the action cannot be prepared for an eligible booking, Umamao MUST keep the booking visible and explain that the action is unavailable.
- **FR-004** Only the signed-in professional assigned to the booking MAY report the work as done, starting at the recorded slot end, on a booking marked **Confirmado**. Saving the report MUST record its time and show **Aguardando confirmação da conclusão** to both participants. The booking remains accepted and stays under **Confirmados** in **Meus pedidos**.
- **FR-005** Only the signed-in customer who requested the booking MAY confirm a saved report. Saving the confirmation MUST record its time and show **Concluído** to both participants. **Encerrados** MUST include completed customer bookings, identified by their own status.
- **FR-006** Umamao MUST record each authorized step once and preserve the first recorded time for that step on retries or concurrent submissions. An authorized duplicate MUST return the saved outcome without moving the booking backward. A failed save MUST preserve the last saved state and give the submitting participant a clear way to retry. If the result cannot be verified, Umamao MUST communicate that uncertainty and let the participant refresh or retry safely.
- **FR-007** **Confirmado** MUST persist until the professional files a report. **Aguardando confirmação da conclusão** MUST persist until the customer confirms, with no automatic completion. **Concluído** MUST be terminal. Pending, refused, and expired bookings are ineligible for either action. Closing a booking MUST preserve its original slot and acceptance record.

### Key Entities

- **Booking** The shared appointment record for one requesting customer and one professional, with the service, scheduled start and end, and status.
- **Service completion** A record tied to a single booking, with the assigned professional's report and report time, followed by the requesting customer's confirmation and confirmation time when provided.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** In every acceptance scenario where the requesting customer views their booking in **Confirmado** or **Aguardando confirmação da conclusão** and a valid contact number is available, the customer opens the correct WhatsApp draft in one action. No tested public view, unrelated account, or booking in another status exposes the action or its contact details.
- **SC-002** In all completion acceptance scenarios, including the scheduled-end boundary and repeated attempts, both participants see the expected status. Every completed booking has exactly one report time and one confirmation time, with the report recorded first.
- **SC-003** In a walkthrough with five first-time customer and professional pairs using accepted sample bookings past their scheduled end, at least four people in each role can identify who initiates contact and where messages happen within one minute without help. At least four professionals can report the work within one minute from **Painel**, and at least four customers can confirm a saved report within one minute from **Meus pedidos**.

## Assumptions

- This feature builds on the [marketplace booking spec](../003-mvp-marketplace-booking/spec.md) and the [RFC](../../RFC.md). It extends the original lifecycle with **Confirmado → Aguardando confirmação da conclusão → Concluído**. The existing acceptance, refusal, expiry, and overlap rules continue to govern booking.
- The scheduled end makes the report available to the professional. Completion depends on the two actions taken in Umamao. WhatsApp activity has no effect on the booking status.
- WhatsApp is the external conversation channel. In-app chat and notifications, payment, cancellation, rescheduling, dispute and no-show resolution, and creating or publishing reviews are outside this feature. A future review feature must use **Concluído** and the requesting customer's ownership as eligibility prerequisites.
