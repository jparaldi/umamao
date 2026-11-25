# Graph Report - umamao  (2026-11-25)

## Corpus Check
- 134 files · ~62,685 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 5, .ttf 5, .css 5)

## Summary
- 742 nodes · 1533 edges · 50 communities (36 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f23aee99`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- getDb
- common.sh
- Tasks: [FEATURE NAME]
- steps
- Set up Umamao on a new machine
- Feature Specification: [FEATURE NAME]
- Umamao 🧡
- package.json
- Core Principles
- Core Principles
- Implementation Plan: [FEATURE]
- [CHECKLIST TYPE] Checklist: [FEATURE NAME]
- Umamao agent instructions
- 001-ui-ux-direction/plan.md
- ProfessionalPanelView.tsx
- steps
- Feature Specification: UI and UX Direction
- devDependencies
- Umamao 🧡
- Tasks: UI and UX Direction
- Product
- scripts
- Implementation Plan: UI and UX Direction
- Tasks: Initial frontend
- layout.tsx
- @playwright/test
- compilerOptions
- client.ts
- 8. SonarQube Community Build: local setup
- postgres
- brand/README.md
- fonts/README.md
- categories/README.md
- 002-initial-frontend/checklists/requirements.md
- ui.md
- 002-initial-frontend/data-model.md
- 002-initial-frontend/quickstart.md
- 002-initial-frontend/research.md
- dependencies
- Implementation Plan: Initial frontend
- findCategoryById
- @testing-library/jest-dom
- Verification — initial frontend
- SETUP.md
- Specification Quality Checklist: UI and UX Direction
- Research: UI and UX Direction
- UI and Journey Map Contract
- Design Preparation and Validation
- Data Model: MVP Marketplace, Accounts, and Booking Flow

## God Nodes (most connected - your core abstractions)
1. `getDb()` - 44 edges
2. `next` - 30 edges
3. `AppError` - 29 edges
4. `DbClient` - 28 edges
5. `handleRouteError()` - 28 edges
6. `vitest` - 25 edges
7. `requireUser()` - 20 edges
8. `SiteHeader()` - 18 edges
9. `findCategoryById()` - 17 edges
10. `getSessionUser()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration)` --references--> `DbClient`  [INFERRED]
  specs/003-mvp-marketplace-booking/tasks.md → src/server/db/client.ts
- `Architecture and Module Boundaries` --references--> `HomePage()`  [INFERRED]
  specs/003-mvp-marketplace-booking/plan.md → src/components/home/HomePage.tsx
- `Architecture and Module Boundaries` --references--> `SiteHeader()`  [INFERRED]
  specs/003-mvp-marketplace-booking/plan.md → src/components/layout/SiteHeader.tsx
- `Phase 5: Frontend Pages & Components (TDD)` --references--> `SiteHeader()`  [INFERRED]
  specs/003-mvp-marketplace-booking/tasks.md → src/components/layout/SiteHeader.tsx
- `Architecture and Module Boundaries` --references--> `DbClient`  [INFERRED]
  specs/003-mvp-marketplace-booking/plan.md → src/server/db/client.ts

## Import Cycles
- None detected.

## Communities (50 total, 14 thin omitted)

### Community 0 - "getDb"
Cohesion: 0.14
Nodes (37): nextConfig, next, POST(), POST(), GET(), POST(), DELETE(), GET() (+29 more)

### Community 1 - "common.sh"
Cohesion: 0.11
Nodes (30): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+22 more)

### Community 2 - "Tasks: [FEATURE NAME]"
Cohesion: 0.07
Nodes (26): Dependencies & Execution Order, Format: `[ID] [P?] [Story] Description`, Implementation for User Story 1, Implementation for User Story 2, Implementation for User Story 3, Implementation Strategy, Incremental Delivery, MVP First (User Story 1 Only) (+18 more)

### Community 3 - "steps"
Cohesion: 0.06
Nodes (30): args, inputs, integration, spec, default, prompt, type, any (+22 more)

### Community 4 - "Set up Umamao on a new machine"
Cohesion: 0.17
Nodes (12): 1. Restore the repository before generating anything, 2. Install the basic tools, 3. Set up Codex and its plugin support, 4. Restore Spec Kit without overwriting governance, 5. Restore Graphify and its per-checkout hooks, 6. Install Ponytail and Impeccable, 7. Restore the project's additional skills, 9. Worktrees, verification, and maintenance (+4 more)

### Community 5 - "Feature Specification: [FEATURE NAME]"
Cohesion: 0.15
Nodes (12): Assumptions, Edge Cases, Feature Specification: [FEATURE NAME], Functional Requirements, Key Entities *(include if feature involves data)*, Measurable Outcomes, Requirements *(mandatory)*, Success Criteria *(mandatory)* (+4 more)

### Community 6 - "Umamao 🧡"
Cohesion: 0.17
Nodes (12): 1. Visão do projeto, 2. Categorias iniciais, 3. Ideias selecionadas, 4. Escopo proposto para o MVP, 5. Fluxo principal do usuário, 6. Decisões de produto, 7. Identidade visual, 8. Pontos para definir com a equipe (+4 more)

### Community 7 - "package.json"
Cohesion: 0.20
Nodes (9): description, typescript@^5.6.3, engines, node, name, private, type, version (+1 more)

### Community 8 - "Core Principles"
Cohesion: 0.18
Nodes (10): Core Principles, Governance, [PRINCIPLE_1_NAME], [PRINCIPLE_2_NAME], [PRINCIPLE_3_NAME], [PRINCIPLE_4_NAME], [PRINCIPLE_5_NAME], [PROJECT_NAME] Constitution (+2 more)

### Community 9 - "Core Principles"
Cohesion: 0.20
Nodes (10): Core Principles, Development Workflow and Quality Gates, Governance, I. Simple, Clean Code, II. Test-Driven Development, III. Consistent, Pragmatic Architecture, IV. Correctness and Efficient Execution, Product and Technology Constraints (+2 more)

### Community 10 - "Implementation Plan: [FEATURE]"
Cohesion: 0.22
Nodes (8): Complexity Tracking, Constitution Check, Documentation (this feature), Implementation Plan: [FEATURE], Project Structure, Source Code (repository root), Summary, Technical Context

### Community 11 - "[CHECKLIST TYPE] Checklist: [FEATURE NAME]"
Cohesion: 0.40
Nodes (4): [Category 1], [Category 2], [CHECKLIST TYPE] Checklist: [FEATURE NAME], Notes

### Community 12 - "Umamao agent instructions"
Cohesion: 0.25
Nodes (7): Engineering and verification, Git and collaboration, graphify, Product invariants, Project initialization and tooling, Start here, Umamao agent instructions

### Community 14 - "ProfessionalPanelView.tsx"
Cohesion: 0.05
Nodes (62): @testing-library/react@16.3.3, @testing-library/user-event@14.6.10, react, @testing-library/react, @testing-library/user-event, dynamic, ProfessionalProfilePage(), dynamic (+54 more)

### Community 15 - "steps"
Cohesion: 0.09
Nodes (22): jobs, test-and-coverage, os, name, on, pull_request, push, branches (+14 more)

### Community 16 - "Feature Specification: UI and UX Direction"
Cohesion: 0.12
Nodes (16): Assumptions, Clarifications, Edge Cases, Feature Specification: UI and UX Direction, Functional Requirements, Key Entities, Measurable Outcomes, Requirements *(mandatory)* (+8 more)

### Community 17 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@29.1.1, @types/node@26.6.6, @types/pg@^8.23.1, @types/react@19.3.0, @types/react-dom@19.3.0, vitest@4.1.12, @vitest/coverage-v8@4.1.12 (+6 more)

### Community 18 - "Umamao 🧡"
Cohesion: 0.06
Nodes (31): Estado atual e execução, Estrutura do projeto, Execução dos testes, Fluxo de envio ao GitHub, Integrantes, Passo a passo local, Pré-requisitos, Sobre o sistema (+23 more)

### Community 19 - "Tasks: UI and UX Direction"
Cohesion: 0.18
Nodes (11): Dependencies & Execution Order, Implementation Strategy, Parallel Examples by Story, Phase 1: Setup, Phase 2: Foundation, Phase 3: User Story 1 — Find a Suitable Professional (Priority: P1), Phase 4: User Story 2 — Request a Time and Understand the Outcome (Priority: P1), Phase 5: User Story 3 — Manage Availability and Decide Requests (Priority: P1) (+3 more)

### Community 20 - "Product"
Cohesion: 0.20
Nodes (10): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Product, Product Principles (+2 more)

### Community 21 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, dev, start, test, test:coverage, test:e2e, test:watch (+1 more)

### Community 22 - "Implementation Plan: UI and UX Direction"
Cohesion: 0.22
Nodes (9): Complexity Tracking, Constitution Check, Documentation (this feature), Execution and Validation Sequence, Existing source and design outputs, Implementation Plan: UI and UX Direction, Project Structure, Summary (+1 more)

### Community 23 - "Tasks: Initial frontend"
Cohesion: 0.29
Nodes (6): Phase 1: Planning and foundation, Phase 2: US1 — Home and category selection, Phase 3: US2 — Honest interaction feedback, Phase 4: Verification and handoff, Phase 5: Convergence follow-ups, Tasks: Initial frontend

### Community 25 - "@playwright/test"
Cohesion: 0.32
Nodes (4): @axe-core/playwright@4.14.0, @playwright/test@1.65.1, @axe-core/playwright, @playwright/test

### Community 27 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+10 more)

### Community 28 - "client.ts"
Cohesion: 0.10
Nodes (40): vitest, dynamic, PainelPage(), hashPassword(), verifyPassword(), AuthenticatedUser, createSession(), hashSessionToken() (+32 more)

### Community 29 - "8. SonarQube Community Build: local setup"
Cohesion: 0.40
Nodes (5): 8. SonarQube Community Build: local setup, Existing native ZIP installation on openSUSE, Install a scanner and submit analysis when source code exists, Optional Codex integration and CI, Start a local evaluation server

### Community 30 - "postgres"
Cohesion: 0.11
Nodes (17): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, environment (+9 more)

### Community 39 - "dependencies"
Cohesion: 0.22
Nodes (9): dependencies, @electric-sql/pglite@^0.6.0, next@16.4.6, pg@^8.23.1, react@19.3.1, react-dom@19.3.1, @electric-sql/pglite, pg (+1 more)

### Community 40 - "Implementation Plan: Initial frontend"
Cohesion: 0.13
Nodes (13): Constitution Check, Delivery and verification, Implementation Plan: Initial frontend, Scope and structure, Summary and technical context, Tooling constraints, Assumptions and boundaries, Feature Specification: Initial frontend (+5 more)

### Community 41 - "findCategoryById"
Cohesion: 0.06
Nodes (37): Phase 1: Specification & Foundation, Phase 2: Pure Domain Rules (TDD), Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration), Phase 4: API Route Handlers, Phase 5: Frontend Pages & Components (TDD), Phase 6: Verification, E2E & Documentation, Phase 7: Additive Product Improvements, Tasks: MVP Marketplace, Accounts, and Booking Flow (+29 more)

### Community 43 - "Verification — initial frontend"
Cohesion: 0.29
Nodes (6): Convergence review, Intentional reference adaptations, Observed results, Outstanding verification and scope, Validation correction — 2026-11-25, Verification — initial frontend

### Community 45 - "Specification Quality Checklist: UI and UX Direction"
Cohesion: 0.33
Nodes (5): Content Quality, Feature Readiness, Notes, Requirement Completeness, Specification Quality Checklist: UI and UX Direction

### Community 46 - "Research: UI and UX Direction"
Cohesion: 0.33
Nodes (6): Decision 1: A task-led experience with Umamao's own identity, Decision 2: Review, truthful status, and recovery, Decision 3: Responsive, accessible design intent and honest verification, Decision 4: Figma screens and an editable journey map, Deferred Product and Implementation Decisions, Research: UI and UX Direction

### Community 48 - "UI and Journey Map Contract"
Cohesion: 0.40
Nodes (5): Deliverables and Structure, Journey Map Contract, Quality and Handoff, Screen and State Inventory, UI and Journey Map Contract

### Community 49 - "Design Preparation and Validation"
Cohesion: 0.40
Nodes (5): Design Preparation and Validation, Later Application Release Checks, Moderated Static-Screen Walkthrough, Prepare and Review the Design, Prerequisites

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture and Module Boundaries` connect `Umamao 🧡` to `findCategoryById`, `client.ts`, `ProfessionalPanelView.tsx`?**
  _High betweenness centrality (0.217) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `DbClient` (e.g. with `Architecture and Module Boundaries` and `Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration)`) actually correct?**
  _`DbClient` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `getDb` be split into smaller, more focused modules?**
  _Cohesion score 0.1409090909090909 - nodes in this community are weakly interconnected._
- **Why does `DbClient` connect `client.ts` to `getDb`, `findCategoryById`, `Umamao 🧡`, `ProfessionalPanelView.tsx`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **Should `common.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.11470985155195682 - nodes in this community are weakly interconnected._
- **Should `Tasks: [FEATURE NAME]` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._