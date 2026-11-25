# Feature Specification: Initial frontend

Created: 2026-11-14. Branch: master. Status: ready for implementation.

## User Scenarios & Testing

### US1 — Understand and explore the home screen (P1)
Visitors see the Umamao identity and choose a service near them.
Independent test: open the home on desktop and phone; select a service and enter a location.
1. The home reproduces the supplied desktop and mobile reference, with responsive flow between them.
2. Selecting Limpeza, Elétrica, Reparos or Jardinagem fills the category and moves focus to location.
3. The selector offers all seven existing categories, including those without featured cards.

### US2 — Receive honest feedback (P1)
1. Submitting without a category or with a blank/whitespace location shows a specific accessible error and focuses the first invalid control.
2. A valid submission shows the selected service and trimmed location in a dismissible dialog explaining that real search is not connected yet. It creates no booking and invents no professionals.
3. Entrar and Para profissionais show an explanatory dialog; no credentials are collected.
4. Dialogs close by the close button or Escape and restore focus to their trigger. Editing or closing preserves form values.
5. After the first submission, field errors reflect the current values without another submission, including category shortcuts. A corrected field loses its error message and invalid state while other invalid fields retain theirs.

## Requirements

- FR-001: Match the two supplied initial-screen references, Portuguese copy and original assets.
- FR-002: Provide real category selection and local form validation; limit location to 100 characters.
- FR-003: Explain unavailable search/account functions without false success, private data or external handoff.
- FR-004: Support keyboard operation, visible focus, semantic names, announced errors, modal focus containment and 320px reflow.
- FR-005: Keep all initial rendering assets local; no dependence on expiring design URLs.

## Success Criteria

- SC-001: All seven categories can be selected and all four shortcuts select the corresponding service.
- SC-002: Every visible action has a working outcome; invalid requests do not show a successful search.
- SC-003: No horizontal page overflow at 320, 390, 768 or 1440px; content remains usable with enlarged text.
- SC-004: Reference comparison and keyboard checks recorded, with assistive-technology verification limits explicit.

## Assumptions and boundaries

The supplied file currently contains the home at desktop/mobile sizes and a visual review board, not separate results/login screens. These two responsive representations are the first increment. Feedback dialogs are a minimal implementation addition, not a claim that Isaac designed them. Authentication, persistence, real discovery/results, bookings and deployment are later features. No reservation policy is introduced here. The untracked root logo is preserved; Figma assets remain authoritative for this increment.
