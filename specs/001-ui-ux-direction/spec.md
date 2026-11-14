# Feature Specification: UI and UX Direction

**Feature Branch**: none (current branch: `master`)

**Created**: 2026-11-13

**Status**: Draft — journey emphasis and brand personality confirmed; detailed design remains open

**Input**: Define the app's UI and UX route using Uber as a design and layout reference while preserving Umamao's identity.

## Clarifications

### Session 2026-11-13

- Q: How should a customer return to check the status of a booking request? → A: A “My requests” area in the customer’s account.
- Q: How should customers and professionals learn when a booking request needs their attention? → A: They check their requests in Umamao for now; email notifications are a future roadmap item.
- Q: What should the next phase produce to validate the UI and UX direction? → A: Screen designs and a journey map in Figma.
- Q: Should the design include first-time access for both audiences? → A: Show sign-in and account-creation entry for customers and professionals; defer authentication methods and detailed registration fields.

The next phase delivers static screen designs and a journey map in Figma for the essential customer and professional journeys, including the relevant states below. The behavioral requirements describe the intended future experience; they do not require a functional implementation or interactive prototype in this design phase. The Figma integration is connected; access to create and edit the intended design file remains to be verified before producing the deliverable.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find a suitable professional (Priority: P1)

A customer looking for everyday help can state what service and location they need, compare relevant professionals, and inspect a profile without disclosing unnecessary personal information.

**Why this priority**: Discovery is the entry point to the essential customer journey.

**Independent Test**: Starting at the home experience, select a category, enter a city or neighborhood, inspect the resulting options, and open one professional's profile.

**Acceptance Scenarios**:

1. **Given** a visitor on the home experience, **When** they choose a service category and manually enter a location, **Then** they can view matching professionals and understand the active category and location.
2. **Given** matching professionals, **When** the visitor compares results, **Then** each result identifies the professional, service, and area served, and shows rating information only when available.
3. **Given** a professional's profile, **When** the customer inspects it, **Then** they can find the professional's description, services, area served, and published availability without seeing a public phone number or home address.
4. **Given** no matches or unavailable results, **When** the customer views the result state, **Then** the experience explains the situation and offers a way to change the category or location.
5. **Given** results, **When** the customer changes an available location, category, availability, or supported rating filter, **Then** the active choices are visible and the results reflect them without a price filter.
6. **Given** a demonstration professional or review, **When** it is displayed, **Then** it is labeled as demonstration data and no unsupported verification claim is shown.

### User Story 2 - Request a time and understand the outcome (Priority: P1)

A customer can inspect available times, request an appointment, and understand that the request requires a professional's decision before arranging details through WhatsApp.

**Why this priority**: Clear expectations prevent a pending request being mistaken for a confirmed appointment.

**Independent Test**: Using a professional with published availability, choose a time, review the request, submit it, and inspect the pending and confirmed examples.

**Acceptance Scenarios**:

1. **Given** a customer viewing available times, **When** they select one, **Then** they can review and change the professional, service, date, and time before submitting.
2. **Given** a valid request, **When** it is successfully submitted, **Then** the customer sees that it is pending, what happens next, and where to check its status; it is not presented as confirmed.
3. **Given** a pending or refused request, **When** the customer views its status, **Then** the status is stated in text and no WhatsApp handoff is offered for that request.
4. **Given** a confirmed request, **When** the customer views its status, **Then** they can open WhatsApp with a message containing the service and date, and are told that price and details are negotiated there.
5. **Given** an unavailable time or a failed submission, **When** the issue is detected, **Then** the customer sees an understandable explanation, retains recoverable entries, and can choose another time or retry as appropriate.
6. **Given** a demonstration booking, **When** it is displayed, **Then** it is labeled as demonstration data. If account access is required, a customer can choose sign-in or account creation and return to the request with recoverable choices preserved.
7. **Given** a signed-in customer with a pending, confirmed, or refused request, **When** they open “My requests”, **Then** they can find their own request and its current status; requests belonging to another customer are not accessible.
8. **Given** a change in request status, **When** the customer checks “My requests”, **Then** they can see the current status without relying on an external notification.

### User Story 3 - Manage availability and decide requests (Priority: P1)

A professional can publish availability and find the information needed to accept or refuse a request, with clear feedback on the result.

**Why this priority**: A request only becomes a confirmed appointment after a professional's decision.

**Independent Test**: As a professional, inspect and update availability, open a pending request, and exercise accept and refuse examples.

**Acceptance Scenarios**:

1. **Given** a signed-in professional, **When** they open their workspace, **Then** they can find their availability and pending requests as distinct tasks.
2. **Given** a pending request assigned to them, **When** the professional reviews it, **Then** the requested service, date, time, and information needed for a decision are visible alongside distinct accept and refuse actions.
3. **Given** a successful decision, **When** the professional accepts or refuses, **Then** the resulting status is stated in text; acceptance is not reported as successful if the time conflicts with an already confirmed booking.
4. **Given** no availability or no pending requests, **When** the professional opens the respective area, **Then** they see an explanatory empty state and an appropriate next action where one exists.
5. **Given** a new request assigned to the professional, **When** they check their workspace, **Then** they can find it there without relying on an external notification.
6. **Given** a professional without an account, **When** they enter the professional journey, **Then** they can find an account-creation entry as well as sign-in.

### User Story 4 - Use the experience across devices and abilities (Priority: P2)

Customers and professionals can navigate and complete the essential tasks on a phone or larger screen, with a keyboard or assistive technology.

**Why this priority**: The main journey must remain usable across common access contexts.

**Independent Test**: Inspect the static customer and professional designs at phone and desktop sizes, including a narrow and an enlarged-text case, for readable content, accessible interaction annotations, contrast, and non-color status cues. Before releasing a working application, separately exercise the critical flows with a keyboard and a screen reader.

**Acceptance Scenarios**:

1. **Given** a narrow screen or enlarged text, **When** a person navigates the main journey, **Then** content and actions remain readable, reachable, and in a meaningful order.
2. **Given** keyboard or screen-reader use, **When** a person moves through forms, results, availability, decisions, and status updates, **Then** controls have understandable names, focus is visible, and errors and results can be perceived without color alone.

### Edge Cases

- A category or location has no results; the visitor can revise the search.
- A professional has no published times, or a selected time becomes unavailable; the customer is not led to believe it was booked.
- A request remains pending or is refused; the design must not invent an expiry, response deadline, reservation, or WhatsApp access.
- A professional attempts to accept a request that now conflicts with a confirmed booking; the experience reports the conflict without a false confirmation.
- Authentication interrupts a request; preserve recoverable choices where possible and return the person to the request after sign-in.
- Ratings, images, or availability details are absent; do not fabricate them or imply that a missing rating is zero.
- A network or submission failure occurs; distinguish an unconfirmed outcome from a confirmed success and provide a safe way to check status before retrying when the outcome is uncertain.
- Demonstration people or bookings are shown; label them as demonstration data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The home experience MUST make service selection and manually supplied city, neighborhood, or service region the primary discovery actions, with a clear route for professionals to access their workspace.
- **FR-002**: Results MUST retain the active search context and support category, location, and availability filtering; rating filtering is available only when meaningful rating data exists. Price filtering is excluded.
- **FR-003**: Results and profiles MUST distinguish missing information from actual ratings and availability, and MUST NOT claim a person is verified without actual verification.
- **FR-004**: Public profiles MUST present relevant professional and service information without exposing telephone numbers, residential addresses, or identity documents.
- **FR-005**: A customer MUST be able to select a published time, review the request, and change its details before submitting it. Sign-in must be available when needed for the request.
- **FR-006**: A successful request MUST be displayed as pending until the authorized professional accepts or refuses it; the experience MUST state the current status and available next action.
- **FR-007**: A professional MUST be able to find availability, view assigned requests, and accept or refuse pending requests. The experience MUST communicate conflicts and failures without falsely reporting success.
- **FR-008**: Confirmation MUST prevent overlapping confirmed bookings for the same professional. Detailed slot, time-zone, pending, unanswered-request, and transition policies MUST be specified before dependent behavior is implemented.
- **FR-009**: WhatsApp handoff MUST be offered only after confirmation, with the service and date included in the prepared message; the experience MUST explain that negotiation happens there.
- **FR-010**: Essential flows MUST provide legible labels, understandable status and error messages, recoverable input where feasible, keyboard access, visible focus, and non-color cues, meeting applicable WCAG 2.2 AA criteria.
- **FR-011**: The experience MUST adapt to phone and desktop screens without hiding essential information or actions, and must support text enlargement and assistive technology.
- **FR-012**: Visual direction MUST preserve the Umamao name, friendly minimalist papaya mascot concept, approachable Portuguese voice, and the RFC's Google Material Symbols category icons. Uber is an inspiration for clear hierarchy, direct task entry, and orderly layouts; its branding and proprietary assets are not Umamao's identity.
- **FR-013**: The interface MUST identify demonstration professionals, reviews, and bookings as demonstration data wherever shown.
- **FR-014**: A signed-in customer MUST be able to return to a “My requests” area to view their own pending, confirmed, and refused requests and their current status. Access to another customer’s requests MUST be denied.
- **FR-015**: In the initial MVP, customers and professionals MUST be able to discover request updates by checking their respective areas in Umamao; email and device notifications are not required.
- **FR-016**: The design phase MUST produce screen designs and a journey map in Figma covering the essential customer and professional journeys and the applicable states and decisions described in these scenarios.
- **FR-017**: Customer and professional account-access designs MUST show sign-in and account-creation entry; the customer request flow MUST preserve recoverable choices through account access. The authentication method and detailed registration fields remain for a later account specification.

### Key Entities

- **Professional profile**: The public service presentation, region served, relevant information, and published availability of a professional.
- **Availability**: Times a professional makes available for customers to request; its exact slot semantics are a separate product decision.
- **Booking request**: A customer's service and chosen time, associated with a professional and a pending, confirmed, or refused state.
- **Search context**: The category, manually entered location, and applicable filters used to find professionals.

## Success Criteria *(mandatory)*

### Measurable Outcomes

The following are proposed acceptance targets, not measured results. For the static Figma designs, use a moderated, scenario-based screen walkthrough: participants identify the next action or screen and explain the outcome. Record participant count, device context, task, completion, and observed problems. Timing targets measure the walkthrough and do not establish real application performance. Functional, keyboard, and screen-reader behavior requires a later interactive implementation.

- **SC-001**: At least 4 of 5 participants independently identify the screens and actions needed to find a suitable professional for a specified category and location in 3 minutes or less.
- **SC-002**: At least 4 of 5 participants independently identify the screens and actions to select a time, review it, and submit a request in 3 minutes or less after reaching a suitable profile.
- **SC-003**: All 5 participants correctly distinguish pending from confirmed and identify when WhatsApp becomes available.
- **SC-004**: At least 4 of 5 professional participants independently identify where to find a pending request and choose an appropriate decision in 2 minutes or less.
- **SC-005**: In the walkthrough, at least 4 of 5 participants rate the experience at least 4 out of 5 for ease of understanding and identify it as Umamao when asked which service they used.
- **SC-006**: Before release of an implementation, the critical flows are tested on phone and desktop, with keyboard and screen-reader checks; all identified applicable WCAG 2.2 AA failures in those flows are resolved. Static designs alone cannot verify these behaviors.

## Assumptions

- Exact colors, typography, illustration, and component styling are not yet approved; review a representative direction before extending it across the screen set.
- First-time account access is included in the static designs. Authentication methods and detailed registration fields are deferred to a later account specification.
- Portuguese for Brazil is the initial content language, inferred from the RFC; both phone and desktop use are expected.
- The design direction covers the essential MVP. Reviews, portfolio, favorites, a broader service history, cancellation, rescheduling, and custom requests remain optional later scope unless separately approved. “My requests” covers the status of the customer’s own pending, confirmed, and refused requests. An availability or rating filter can only reflect data actually supported by the implementation.
- Email notifications for new requests and status changes are a future roadmap item, not a committed MVP capability.
- Booking slot length, time zones, unanswered requests, pending reservation policy, conflicting requests, and complete state transitions are unresolved dependencies for a booking specification, not decisions made here.
- The immediate deliverable is static Figma screen designs and a journey map; it does not require an interactive prototype or a working application. Figma is the chosen design tool, not an application technology-stack decision. This specification does not claim that a tested interface exists.

## UX Route and Design Direction

**Confirmed direction:** Customer discovery and booking lead the experience, while the professional journey remains consistent. Warm, restrained accents and a friendly papaya mascot support a clear, practical interface.

**Customer route:** Home with a prominent service-and-location entry → results with visible search context and concise professional summaries → professional profile and available times → sign-in or account creation when needed → review and send request → pending status → return through “My requests” to see the current status → confirmed or refused status → WhatsApp only after confirmation.

**Professional route:** Sign in or create an account → workspace with availability and requests → review a request → accept or refuse → explicit result or conflict feedback.

**Proposed layout thesis:** Borrow Uber's emphasis on one clear task, strong headings, straightforward controls, and spacious grouping. Give Umamao its own character through the papaya identity, warm accent, approachable Brazilian Portuguese, and service-oriented content. On a phone, prioritize a single readable sequence and a clear next action; on larger screens, use available space for search context and comparisons without changing the task order. The mascot supports wayfinding or empty states and must not obscure content or status.

**Reference rationale (checked 2026-11-13):**

- [Uber Base typography](https://base.uber.com/6d2425e9f/p/976582-typography/b/98142c): hierarchy and legibility inform headings, labels, and scannable information; this does not require Uber's typeface.
- [Uber's rider journey](https://www.uber.com/us/en/ride/how-it-works/): a direct, task-led starting point inspires service entry; real-time rides, maps, and payments are not implied.
- [GOV.UK check answers](https://design-system.service.gov.uk/patterns/check-answers/): an editable review before submission inspires booking review.
- [GOV.UK confirmation pages](https://design-system.service.gov.uk/patterns/confirmation-pages/) and [W3C form notifications](https://www.w3.org/WAI/tutorials/forms/notifications/): clear next steps and actionable feedback inform pending, decision, and error states.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/): the accessibility baseline for the eventual interface.
