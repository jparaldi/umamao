---
description: "Tasks for Umamao's static Figma UI and UX design"
---

# Tasks: UI and UX Direction

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [design contract](contracts/design-contract.md), and [quickstart.md](quickstart.md).

**Scope**: Editable static screen designs and an editable journey map. This phase does not build an application, interactive prototype, authentication system, database, or integrations. The feature's behavioral requirements describe the intended later product.

**Targets and paths**: `Figma Design / Umamao UI` means the new screen file; `Journey Map / Umamao Journey Map` means a separate editable map file: use FigJam when available, or a separate Figma Design file with editable connections if FigJam is unavailable. These are intended file names, not existing paths or verified links. Record actual URLs and access results in `specs/001-ui-ux-direction/design-handoff.md` once the files exist. Each task also names an existing repository path that specifies its requirements. Exact Figma file keys and destinations cannot be known before file creation.

**Format**: `[P]` marks tasks that can run at the same time because they use separate files and have no incomplete dependency on each other. `[USn]` maps a task to the corresponding story in `specs/001-ui-ux-direction/spec.md`.

## Phase 1: Setup

**Purpose**: Establish the requested Figma workflow without modifying existing user files or assuming write access.

- [X] T001 Review the current Figma creation, editing, and session tool instructions and the destination/access prerequisites in `specs/001-ui-ux-direction/quickstart.md`; resolve the authorized destination without guessing if the tool requires a choice.
- [X] T002 Create `Figma Design / Umamao UI` and verify an editable layer can be created there, following `specs/001-ui-ux-direction/plan.md`; if creation or editing fails, record the actual blocker and continue work that does not require access.
- [X] T003 Create `Journey Map / Umamao Journey Map` in FigJam, or a separate Figma Design file if FigJam is unavailable, and verify editable shapes and connections can be created there, following `specs/001-ui-ux-direction/contracts/design-contract.md`; record any access or capability failure without assuming success.

**Checkpoint**: Both files have verified write access before dependent edits. If one is blocked, tasks for the other may continue; report the blocked work rather than inventing an artifact.

## Phase 2: Foundation

**Purpose**: Establish a shared visual and content foundation for both journeys.

- [X] T004 In `Figma Design / Umamao UI`, establish a compact, editable visual foundation and sample content from `PRODUCT.md` and `specs/001-ui-ux-direction/research.md`: practical Uber-inspired hierarchy, restrained warm Umamao accents, friendly papaya identity, Brazilian Portuguese, and Material Symbols category icons; treat exact visual choices as proposed for review.
- [ ] T005 In `Figma Design / Umamao UI`, prepare shared phone and desktop frames, reusable controls and labeled fictional content from `specs/001-ui-ux-direction/data-model.md`; show missing ratings and photos honestly and do not expose private contact or address data.
- [ ] T006 Present a review set in `Figma Design / Umamao UI` showing proposed palette, typography, mascot treatment, controls and one representative screen; resolve review feedback before extending the direction across the full screen set, following `specs/001-ui-ux-direction/plan.md`.

**Checkpoint**: Shared components and content support both roles. The map task below depends on the confirmed product direction and T003, not on finished screen frames.

## Phase 3: User Story 1 — Find a Suitable Professional (Priority: P1)

**Goal**: Let a customer understand how to select a service and manual location, compare professionals, and open a profile.

**Independent test**: In a static screen walkthrough, follow home → category/location → results → profile. Check visible search context, missing/empty states, demo labels, and no public private contact details. When representative participants are available, measure SC-001 and SC-005 using `specs/001-ui-ux-direction/quickstart.md`.

- [ ] T007 [P] [US1] Design editable phone and desktop home/category and manually entered location frames, including input guidance and validation, in `Figma Design / Umamao UI` using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T008 [P] [US1] Draw the editable customer and professional journey map and decision/failure branches in `Journey Map / Umamao Journey Map` from `specs/001-ui-ux-direction/contracts/design-contract.md`; distinguish submitted pending requests from professional confirmation and show WhatsApp only after confirmation.
- [ ] T009 [US1] Design phone and desktop results frames and compact variants in `Figma Design / Umamao UI` for active search context, applicable filters, no results, loading and error states, and truthful missing ratings, using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T010 [US1] Design phone and desktop professional profile and availability frames in `Figma Design / Umamao UI`, including absent photo/rating, no availability, labeled demonstrations and no public telephone, residential address, identity documents, or unsupported verification badge, using `specs/001-ui-ux-direction/contracts/design-contract.md`.

**Checkpoint**: The discovery portion can be reviewed independently using the static screen sequence; it does not claim an operating search system.

## Phase 4: User Story 2 — Request a Time and Understand the Outcome (Priority: P1)

**Goal**: Make request submission, review, status, and the conditional WhatsApp handoff understandable.

**Independent test**: Starting with a fictional profile and available time, inspect review, pending, confirmed and refused designs; identify when WhatsApp is available and how the customer returns through My requests. When representative participants are available, measure SC-002 and SC-003 using `specs/001-ui-ux-direction/quickstart.md`.

- [ ] T011 [US2] Design customer sign-in and account-creation entry and return-to-request context in `Figma Design / Umamao UI`, preserving recoverable choices and leaving authentication methods and detailed registration fields for a later account specification, using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T012 [US2] Design phone and desktop time selection and request review with change paths for professional, service, date and time in `Figma Design / Umamao UI`, including no availability and a time that becomes unavailable, using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T013 [US2] Design request submission, field errors, failed submission and uncertain-outcome recovery in `Figma Design / Umamao UI`, showing a safe check-status path before retry and never presenting uncertain success as confirmed, using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T014 [US2] Design phone and desktop My requests and detail states in `Figma Design / Umamao UI` for empty, pending, confirmed and refused requests, with current status in text, own-request context, and WhatsApp only after confirmation; show or annotate the prepared message containing the service and date and explain that price and details are negotiated there without displaying a public phone number, using `specs/001-ui-ux-direction/data-model.md`.

**Checkpoint**: A reviewer can explain the difference between a submitted request and a confirmed booking from the static designs.

## Phase 5: User Story 3 — Manage Availability and Decide Requests (Priority: P1)

**Goal**: Show a professional how to find availability and pending requests, then accept or refuse with truthful feedback.

**Independent test**: Inspect the professional sign-in and account-creation entry, workspace, availability, pending request, acceptance, refusal and conflict designs. When representative professionals are available, measure SC-004 using `specs/001-ui-ux-direction/quickstart.md`.

- [ ] T015 [US3] Design professional sign-in and account-creation entry and a phone/desktop workspace with distinct availability and request paths, including empty availability and no pending requests, in `Figma Design / Umamao UI` using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T016 [US3] Design availability management in `Figma Design / Umamao UI` with an editable example and empty state while leaving slot length, interval model, time zone and reservation policy unresolved, as required by `specs/001-ui-ux-direction/data-model.md`.
- [ ] T017 [US3] Design pending request details and distinct accept/refuse actions in `Figma Design / Umamao UI` with service, date and time, using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T018 [US3] Design confirmed, refused, conflicting acceptance and decision-failure states in `Figma Design / Umamao UI` without false success or an invented deadline, using `specs/001-ui-ux-direction/data-model.md`.

**Checkpoint**: Professional decision screens and the corresponding map path are reviewable without claiming real persistence or conflict prevention.

## Phase 6: User Story 4 — Use the Experience Across Devices and Abilities (Priority: P2)

**Goal**: Represent responsive and accessibility intent across the essential static designs.

**Independent test**: Inspect phone, desktop, 320-CSS-pixel-equivalent narrow and enlarged-text examples for both journeys; review contrast, labels, focus, reading order and non-color status cues. Actual keyboard and screen-reader use must be tested on a later interactive implementation.

- [ ] T019 [US4] Add a 320-CSS-pixel-equivalent narrow representation, an enlarged-text frame for each audience, and phone/desktop adaptations for critical customer and professional content in `Figma Design / Umamao UI` using `specs/001-ui-ux-direction/contracts/design-contract.md`.
- [ ] T020 [US4] Annotate intended focus, accessible names, reading order, field errors, status feedback and target-size behavior in `Figma Design / Umamao UI` using `specs/001-ui-ux-direction/research.md`; do not claim that static frames prove actual assistive-technology behavior.
- [ ] T021 [US4] Check and record representative chosen text/background contrast pairs and non-color state cues for `Figma Design / Umamao UI` against `specs/001-ui-ux-direction/research.md`; note exceptions or unresolved failures in `specs/001-ui-ux-direction/design-handoff.md`.

**Checkpoint**: Design intent is inspectable for both audiences and devices; this does not establish WCAG conformance.

## Phase 7: Polish, Validation, and Handoff

**Purpose**: Verify the complete static deliverable, record evidence, and separate missing user evaluation from completed design review.

- [ ] T022 Review `Figma Design / Umamao UI` and `Journey Map / Umamao Journey Map` against every row and journey branch in `specs/001-ui-ux-direction/contracts/design-contract.md`, including editability, map continuity, privacy, demo labels, pending/confirmed/refused wording and no out-of-scope features.
- [ ] T023 Inspect phone and desktop screen exports and the journey map together, inspect enlarged-text frames for both audiences, fix all observed issues in one batch, and perform at most one confirmation review; record checks and findings in `specs/001-ui-ux-direction/design-handoff.md` following `specs/001-ui-ux-direction/quickstart.md`.
- [ ] T024 When five representative customers are available and participation is authorized, conduct SC-001, SC-002, SC-003 and SC-005 static walkthroughs and record anonymized results in `specs/001-ui-ux-direction/design-handoff.md` following `specs/001-ui-ux-direction/quickstart.md`; if participants are unavailable, leave this task open and record the limitation.
- [ ] T025 When five representative professionals are available and participation is authorized, conduct the SC-004 static walkthrough and record anonymized results in `specs/001-ui-ux-direction/design-handoff.md` following `specs/001-ui-ux-direction/quickstart.md`; if participants are unavailable, leave this task open and record the limitation.
- [ ] T026 Complete `specs/001-ui-ux-direction/design-handoff.md` with actual Figma/diagram file URLs, destination, verified edit/share access, review results, completed or outstanding participant checks, unresolved visual decisions and the later booking, security and accessibility implementation gates from `specs/001-ui-ux-direction/plan.md`.

## Dependencies & Execution Order

- **Setup**: T001 → T002 and T003. If a file is inaccessible, only work that does not depend on that file can continue.
- **Foundation**: T002 → T004 → T005 → T006. T003 independently establishes the map file.
- **US1**: After T003 and T006, T007 and T008 can run in parallel: T007 edits the Figma screen file and T008 edits the separate journey map file. T009 → T010 follow screen-foundation work. T008 is the shared map for all journeys and is reviewed again in T022.
- **US2 / US3**: Both rely on the shared foundation; perform their screen edits sequentially when using the same Figma file. US2 may use a fictional profile and time independent of a finished US1 screen; US3 may use a fictional pending request independent of a finished US2 screen.
- **US4**: Follows the core screen designs it annotates. Cross-cutting review T022–T023 follows all required screen and map states. Participant tasks T024–T025 need reviewed designs, suitable participants, and authorization; neither can be reported as passed if unavailable.
- **Handoff**: T026 records actual outcomes and unresolved checks, including any incomplete participant tasks; it does not silently turn a blocked walkthrough into a pass.

### Parallel Examples by Story

- **US1**: T007 and T008 can run concurrently in separate Figma Design and FigJam files after their prerequisites.
- **US2**: The booking route can be reviewed against `specs/001-ui-ux-direction/data-model.md` while the US1 map task edits the separate map file, once the relevant US2 frames exist; do not edit the same Figma file concurrently.
- **US3**: The professional path in the separate map can be inspected against `specs/001-ui-ux-direction/spec.md` while another person prepares independent review notes; serialize edits to the shared design file.
- **US4**: Contrast pairs and accessibility annotations can be independently reviewed read-only against `specs/001-ui-ux-direction/research.md`; serialize changes and do not treat static review as a runtime accessibility test.

## Implementation Strategy

1. Complete setup and foundation; report any Figma destination or permission problem.
2. Produce US1 as the first independently reviewable discovery increment. It is a design checkpoint, not the complete marketplace MVP.
3. Complete US2 and US3 to cover the essential end-to-end booking and professional decision journey; then apply US4 across both.
4. Perform the bounded visual review, run participant walkthroughs when available and authorized, and hand off the actual artifacts and limitations. Future application implementation requires a separate booking specification and its own TDD, accessibility, authorization and concurrency checks.
