# Design Preparation and Validation

This is a repeatable manual guide for the future Figma deliverable. It does not assert that files, participants, or test results exist yet.

## Prerequisites

- Read [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), and [the design contract](contracts/design-contract.md).
- Have the Figma integration connected and a destination where the user may create and edit files. The connection is available, but creating/editing the intended file has not been verified. Confirm the destination and perform the authorized create/edit step before relying on it; if it fails, report the error and continue independent preparation. Do not silently change the destination.
- Before Figma creation or editing, follow the currently available Figma tool instructions, including any required file-creation or editing skill and file-session procedure. Record the resulting link and sharing/access status after verification.
- Prepare visibly labeled fictional examples. Do not use real customer details, professional contact details, or invented reviews/verification as evidence.

## Prepare and Review the Design

1. Prepare a small direction review set showing palette, typography, mascot treatment, controls, and a representative screen. Present it for review and resolve feedback before extending the design. Create the editable screen designs and journey map in [the contract](contracts/design-contract.md), with named layers, editable text and map connections. Represent phone and desktop, a 320-CSS-pixel-equivalent narrow case, and an enlarged-text case for each audience.
2. Walk the two routes against every inventory row. Confirm the customer can find their own pending/confirmed/refused requests and that the professional can find and decide assigned requests. Confirm account access offers sign-in and account-creation entry for both roles and preserves recoverable customer choices; submission says pending; and only confirmed requests offer WhatsApp with service and date in the annotated prepared message. Do not invent registration details, deadlines, expiry, or reservation semantics.
3. Inspect one batched set of phone and desktop screen exports and the journey map. Review hierarchy, clipping, long labels, enlarged-text frames for both audiences, alignment, focus/error/state annotations, contrast for chosen pairs, target-size intent, demo labels, privacy, map continuity and editable text/layers. Record findings; fix together; perform at most one additional confirmation review.
4. Record the Figma file or files, their destination, whether editing and sharing were verified, reviewed frames, date, findings and outcome. A failed visual check is not a pass. If the design cannot be created or accessed, report the blocker.

## Moderated Static-Screen Walkthrough

Recruit five representative customers and five representative professionals when available. A person may count in both groups only if representative of both; report group sizes and overlap. Use the same scenarios and screen set for each participant. Treat any result as evidence from this small study, not proof of population-wide usability.

1. Individually ask each customer to identify the screen/action path for finding a professional for a specified category and location. Record independent completion and time; **SC-001** targets at least 4/5 within 3 minutes.
2. Starting at a suitable profile, ask each customer to identify the steps to choose a time, review and send the request. Record independent completion and time; **SC-002** targets at least 4/5 within 3 minutes.
3. Show each customer pending, confirmed, and refused examples without coaching. Ask what each means and when WhatsApp is available. **SC-003** targets all 5 correctly distinguishing pending from confirmed and identifying confirmed as the WhatsApp condition.
4. Ask each professional to identify where a pending request appears and which decision they would use for a stated scenario. Record independent completion and time; **SC-004** targets at least 4/5 within 2 minutes.
5. Ask each customer to rate ease of understanding from 1 to 5 and identify the service used without prompting the name. **SC-005** targets at least 4/5 rating 4 or 5 and identifying Umamao.

For each task record anonymized participant identifier and audience, device context, scenario, success/failure, elapsed time where applicable, answer, rating where applicable, observed difficulties, and facilitator assistance. Report numerator/denominator for each target, elapsed times, and unresolved findings. Do not collect unnecessary personal data. If recruitment, a task, or a target fails, report it as incomplete or failed; do not replace missing participants with simulated passes. These timings measure a static-screen walkthrough, not application response or production usability.

## Later Application Release Checks

Before releasing a real implementation, test critical journeys with keyboard and assistive technology on phone and desktop, verify applicable WCAG 2.2 AA criteria, exercise authorization and ownership at trusted boundaries, and verify booking conflicts with real persistence and concurrent attempts. Resolve the booking policy and define implementation-specific security and performance checks first. Static design review does not satisfy those gates.
