# Research: UI and UX Direction

**Checked**: 2026-11-13. These sources support design choices; they do not establish that Umamao has been tested or that a specific visual identity has been approved.

## Decision 1: A task-led experience with Umamao's own identity

**Decision**: Use a clear service-and-location entry, a limited typographic hierarchy, and consistent task controls. Put Umamao's papaya mascot and warm accents in supporting brand moments; use an approachable Brazilian Portuguese voice. The exact visual system remains to be selected and reviewed in Figma.

**Rationale**: [Uber Base typography](https://base.uber.com/6d2425e9f/p/976582-typography/b/98142c) describes legibility and distinct text roles, and [Uber's rider journey](https://www.uber.com/us/en/ride/how-it-works/) illustrates a direct task entry. These are transferable principles, not evidence that Uber's ride-specific behavior belongs here. Product-specific constraints come from [spec.md](spec.md) and [RFC.md](../../RFC.md).

**Alternatives considered**: Copying Uber's assets or visual identity would undermine the explicit Umamao brief; a character-heavy experience throughout the task would conflict with the user's requested restrained treatment.

## Decision 2: Review, truthful status, and recovery

**Decision**: Show editable booking details before submission; distinguish pending, confirmed, and refused in text; make errors and appropriate next steps clear. People check requests in Umamao; WhatsApp is offered only after confirmation.

**Rationale**: [GOV.UK's check-answers pattern](https://design-system.service.gov.uk/patterns/check-answers/) describes review and correction before submission. Its [confirmation-page guidance](https://design-system.service.gov.uk/patterns/confirmation-pages/) explains the value of stating what happens next, and [validation guidance](https://design-system.service.gov.uk/patterns/validation/) explains actionable field errors. Adapt these patterns to Umamao: confirmation of a sent request means *pending*, not a booked appointment. Do not invent a response deadline.

**Alternatives considered**: Sending users directly to WhatsApp would bypass the recorded booking/decision flow; email notifications are explicitly a future roadmap item, not an MVP dependency.

## Decision 3: Responsive, accessible design intent and honest verification

**Decision**: Design representative phone and desktop frames, inspect narrow reflow intent, annotate focus, labels, status, error and target behavior, and check actual color pairs. Later test keyboard, screen-reader, responsive behavior and applicable WCAG 2.2 AA criteria in the built application.

**Rationale**: [WCAG 2.2](https://www.w3.org/TR/WCAG22/) includes text contrast, non-color cues, focus visibility, reflow, and target-size requirements, each with applicable conditions and exceptions. For normal text its minimum is 4.5:1, with a 3:1 exception for large text; target-size minimum is 24 × 24 CSS pixels with specified exceptions. [W3C reflow guidance](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) explains 320 CSS pixel reflow. [Figma's contrast checker](https://www.figma.com/color-contrast-checker/) can help inspect chosen color pairs. A static frame cannot prove keyboard behavior, screen-reader output, true reflow, or overall WCAG conformance.

**Alternatives considered**: Checking only desktop frames would miss narrow-layout risks; reporting color checks as an accessibility audit would overstate evidence.

## Decision 4: Figma screens and an editable journey map

**Decision**: Make editable Figma Design screens and an editable journey map in Figma or FigJam. Use the connected integration where appropriate; verify creation and editing in the intended destination before depending on them. Keep participant evaluation as a separate, reportable walkthrough.

**Rationale**: The user selected static Figma screens and a journey map. [Figma's MCP tool documentation](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/) describes creation and design tools; [FigJam connector guidance](https://help.figma.com/hc/en-us/articles/1500004414542-Create-diagrams-and-flows-with-connectors-in-FigJam) describes editable connectors. The connection was authenticated, but write access to the intended destination has not been tested. The account reported a View seat; the [seat guide](https://help.figma.com/hc/en-us/articles/360039960434-Compare-and-manage-seats-in-Figma) distinguishes seat permissions, but its paid-plan rules do not by themselves establish what this Starter account can create in its own drafts. [Starter plan guidance](https://help.figma.com/hc/en-us/articles/13838684089751-Starter-plan-overview) describes limits on collaboration.

**Alternatives considered**: A live interactive prototype or application would add work the user did not request. Static exports alone would not deliver editable Figma screens or an editable map.

## Deferred Product and Implementation Decisions

Booking slot granularity, time zones, pending reservation/expiry, unanswered requests, conflicts, and transition rules must be specified before dependent implementation. The design does not decide these rules. Application stack, deployment, real authorization, runtime performance budgets, and security verification belong to a future implementation plan. No framework or database is selected here.
