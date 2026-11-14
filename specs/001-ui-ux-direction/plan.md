# Implementation Plan: UI and UX Direction

**Branch**: `master` (active feature identifier: `001-ui-ux-direction`) | **Date**: 2026-11-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification in `specs/001-ui-ux-direction/spec.md`

## Summary

Plan an editable, static Figma design for the essential customer and professional web journeys and a journey map. Customer discovery and booking lead; the professional workspace uses a consistent visual language. Use Uber as a reference for clear task hierarchy and orderly layouts while preserving Umamao's warm, restrained papaya identity and Brazilian Portuguese voice. The design must show meaningful states and next actions without treating a request as confirmed or inventing unresolved booking policies.

This is a design phase: it does not build a working marketplace or an interactive prototype. The visual world is not yet fully approved; present a representative palette, typography, mascot treatment, controls, and screen for review before extending the direction across the full screen set. [research.md](research.md), [data-model.md](data-model.md), and [contracts/design-contract.md](contracts/design-contract.md) define the decisions and deliverable.

## Technical Context

**Language/Version**: Design copy in Brazilian Portuguese; no runtime code in this phase. Existing repository domain code is TypeScript and CI uses Node.js 22; this plan does not select or alter an application stack.

**Primary Dependencies**: Figma Design for editable screens; Figma or FigJam for the editable journey map; connected Figma integration. Consult the relevant tool instructions and current Figma documentation when creating/editing files.

**Storage**: Editable Figma design files; repository Markdown planning artifacts. File ownership, placement, and edit permission must be established when design work starts; no Figma file is created by this plan.

**Testing**: Inspect the design and journey against [design-contract.md](contracts/design-contract.md); run the moderated static-screen walkthrough in [quickstart.md](quickstart.md) when participants and designs are available. Runtime and assistive-technology tests belong to the later application.

**Target Platform**: Responsive web, represented by phone and desktop designs. Include a 320-CSS-pixel-equivalent narrow reflow review for applicable content.

**Project Type**: Product UI/UX design for a web marketplace; no architecture or deployment decision in this phase.

**Performance Goals**: The spec's timed walkthrough targets measure participants' navigation through static screens, not application latency. Runtime performance budgets belong to a future implementation plan.

**Constraints**: WCAG 2.2 AA design guidance; manually entered location; minimal personal data; request starts pending; professional decides; WhatsApp only after confirmation; no false verified badges or unlabeled demonstration data. No price filters, payments, GPS/maps, urgent matching, or administration in the MVP. Detailed booking policy is a prerequisite for implementing dependent behavior, not a design-phase decision.

**Scale/Scope**: The essential discovery, profile, sign-in and account-creation entry, request, customer status, professional availability, and request-decision journeys with representative empty, error, conflict, and status states, as enumerated in the UI contract. Customer and professional designs cover phone and desktop; the contract permits reusable state variants instead of duplicating every full screen.

## Constitution Check

*Initial assessment, followed by the post-design assessment below.*

| Principle | Design-phase assessment and later gate |
|-----------|----------------------------------------|
| I. Simple, Clean Code | Pass for planning: no runtime code or dependencies are added. Reuse a small set of design patterns; implement later using existing project conventions. |
| II. Test-Driven Development | Pass for planning: no changed runtime behavior. Review the designs against acceptance scenarios; future runtime changes require red–green–refactor and appropriate behavioral and integration tests. |
| III. Consistent, Pragmatic Architecture | Pass for planning: no runtime architecture or vendor infrastructure is selected. A later application implementation needs a supported, documented stack and clear boundaries before code is built. |
| IV. Correctness and Efficient Execution | Pass for design planning: label pending/confirmed/refused states and conflict/error outcomes accurately. Do not assume an expiry or slot policy. Before booking implementation specify slot granularity, time zone, pending reservations, unanswered requests, conflicting requests, and allowed transitions; verify atomic confirmation with real persistence. |
| V. Privacy, Security, and Accessibility | Pass for the design artifacts with conditions for implementation: depict only necessary personal data and annotated accessible states; contrast and layout reviews are design checks, not proof of conformance. A later plan must specify trusted authorization, OWASP ASVS selection, keyboard and screen-reader checks, and actual WCAG 2.2 AA verification. |

**Post-design recheck of this plan**: Pass for a static design plan; no constitution exception is proposed. Runtime gates above remain open for a separate implementation and do not block producing or reviewing static artifacts. Figma write access and recruitment for the user walkthrough are practical prerequisites to those respective activities, not verified outcomes.

## Project Structure

### Documentation (this feature)

```text
specs/001-ui-ux-direction/
├── spec.md                      # Feature scope and clarifications
├── plan.md                      # This plan
├── research.md                  # Reference-based design decisions
├── data-model.md                # Conceptual design content and states
├── contracts/design-contract.md # Screen, state and review contract
├── quickstart.md                # Preparation and validation guide
└── checklists/requirements.md  # Specification quality review
```

### Existing source and design outputs

```text
src/domain/                      # Existing domain code; unchanged by this design phase
PRODUCT.md                       # Product and identity context
Figma                            # Future editable screens and journey map, not created by planning
```

**Structure Decision**: Keep the design work in the existing project and author editable screen/flow artifacts in Figma; keep decisions and verification instructions with this feature. Do not create a frontend scaffold, backend, database schema, or application API in a design-only phase. Record the Figma file link in the handoff after it exists and its sharing has been verified.

## Execution and Validation Sequence

1. Confirm a permitted Figma destination and demonstrate file creation and edit access without making claims from account connection alone. If access fails, report the actual error and proceed with preparation that does not depend on access.
2. Prepare a concise content inventory and a representative visual direction within the confirmed identity. Present its palette, typography, mascot treatment, controls, and a representative screen for review and resolve feedback before extending it across the full screen set. Map the required journeys and states from the UI contract using labeled demonstration content.
3. Create editable, named phone and desktop Figma frames and an editable journey map. Show the same core hierarchy across device sizes and use state variants where that avoids duplicate screens. Annotate interactions and unresolved policies; do not simulate a functional application.
4. Inspect all required screen/state coverage, content, privacy, and booking wording. In one batched visual review, inspect phone and desktop screen exports and the journey map, fix findings together, then run at most one confirmation review. Check representative contrast, narrow and enlarged-text design cases for both audiences, target sizing, focus/error annotations, layer editability, and map continuity. Runtime zoom, keyboard and screen-reader behavior remain later checks.
5. If five representative customer participants and five professional participants are available, conduct and record the spec's moderated walkthrough; one person may count in both groups only if representative of both. A missed target or unavailable recruitment is reported, not treated as a pass. Customer and professional results are recorded separately.
6. Deliver links and note the visual review, user evaluation, and future implementation checks actually completed. A shareable Figma file is not evidence of application behavior, WCAG conformance, or successful access control.

## Complexity Tracking

No constitution violation or added infrastructure is proposed. An interactive prototype and frontend implementation were excluded because static designs and a journey map satisfy the confirmed deliverable.
