# Graph Report - umamao  (2026-11-26)

## Corpus Check
- 181 files · ~90,635 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 17 file(s) not represented in the graph (top: (none) 5, .ttf 5, .css 5)

## Summary
- 968 nodes · 2288 edges · 77 communities (61 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c63bbb3b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- create-new-feature.sh
- common.sh
- Tasks: [FEATURE NAME]
- workflow
- Set up Umamao on a new machine
- Feature Specification: [FEATURE NAME]
- Umamao 🧡
- ProfessionalPanelView.tsx
- Core Principles
- Core Principles
- notificacoes/page.tsx
- AuthView.tsx
- Product
- plan.md
- Feature Specification: Booking Handoff and Service Completion
- test-and-coverage
- Feature Specification: UI and UX Direction
- devDependencies
- bookingService.ts
- Implementation Plan: UI and UX Direction
- Research: UI and UX Direction
- scripts
- Implementation Plan: UI and UX Direction
- Tasks: Initial frontend
- layout.tsx
- @playwright/test
- next-env.d.ts
- compilerOptions
- client.ts
- DiscoveryView.tsx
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
- auth.ts
- Tasks: Booking Handoff and Service Completion
- Verification — initial frontend
- SETUP.md
- Specification Quality Checklist: UI and UX Direction
- Research: UI and UX Direction
- 004-booking-handoff-completion/plan.md
- UI and Journey Map Contract
- Design Preparation and Validation
- Data Model: MVP Marketplace, Accounts, and Booking Flow
- Implementation Plan: Booking Handoff and Service Completion
- bookingService.ts
- Specification Quality Checklist: Booking Handoff and Service Completion
- AppError
- playwright.config.ts
- Quickstart: Verify Booking Handoff and Service Completion
- @testing-library/jest-dom
- categories.ts
- Umamao 🧡
- SiteHeader
- Feature Specification: MVP Marketplace, Accounts, and Booking Flow
- User Scenarios & Testing *(mandatory)*
- painel/page.tsx
- brand/README.md
- fonts/README.md
- categories/README.md
- 002-initial-frontend/checklists/requirements.md
- ui.md
- 002-initial-frontend/data-model.md
- 002-initial-frontend/quickstart.md
- 002-initial-frontend/research.md
- HomePage.tsx
- customServiceRequestService.ts
- @testing-library/jest-dom
- NotificationCenter

## God Nodes (most connected - your core abstractions)
1. `getDb()` - 71 edges
2. `AppError` - 53 edges
3. `handleRouteError()` - 51 edges
4. `next` - 44 edges
5. `requireUser()` - 42 edges
6. `DbClient` - 39 edges
7. `vitest` - 36 edges
8. `registerUser()` - 27 edges
9. `applySchema()` - 26 edges
10. `parseJsonBody()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration)` --references--> `DbClient`  [INFERRED]
  specs/003-mvp-marketplace-booking/tasks.md → src/server/db/client.ts
- `Architecture and Module Boundaries` --references--> `HomePage()`  [INFERRED]
  specs/003-mvp-marketplace-booking/plan.md → src/components/home/HomePage.tsx
- `Phase 5: Frontend Pages & Components (TDD)` --references--> `HomePage()`  [INFERRED]
  specs/003-mvp-marketplace-booking/tasks.md → src/components/home/HomePage.tsx
- `Architecture and Module Boundaries` --references--> `SiteHeader()`  [INFERRED]
  specs/003-mvp-marketplace-booking/plan.md → src/components/layout/SiteHeader.tsx
- `Architecture and Module Boundaries` --references--> `DbClient`  [INFERRED]
  specs/003-mvp-marketplace-booking/plan.md → src/server/db/client.ts

## Import Cycles
- None detected.

## Communities (77 total, 16 thin omitted)

### Community 0 - "create-new-feature.sh"
Cohesion: 0.09
Nodes (49): @electric-sql/pglite, pg, vitest, hashPassword(), verifyPassword(), createSession(), hashSessionToken(), revokeSession() (+41 more)

### Community 1 - "common.sh"
Cohesion: 0.13
Nodes (44): nextConfig, next, POST(), POST(), GET(), POST(), DELETE(), GET() (+36 more)

### Community 2 - "Tasks: [FEATURE NAME]"
Cohesion: 0.16
Nodes (19): asTrimmedString(), ValidatedRegisterInput, validateLoginInput(), validateRegisterInput(), findCategoryById(), INITIAL_CATEGORIES, ServiceCategory, DiscoveryFilters (+11 more)

### Community 3 - "workflow"
Cohesion: 0.16
Nodes (20): dynamic, FavoritosPage(), dynamic, ProfessionalProfilePage(), dynamic, ProfissionaisPage(), DEMO_PORTFOLIO, DemoPortfolioWork (+12 more)

### Community 4 - "Set up Umamao on a new machine"
Cohesion: 0.11
Nodes (30): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+22 more)

### Community 5 - "Feature Specification: [FEATURE NAME]"
Cohesion: 0.06
Nodes (30): args, inputs, integration, spec, default, prompt, type, any (+22 more)

### Community 6 - "Umamao 🧡"
Cohesion: 0.07
Nodes (26): Dependencies & Execution Order, Format: `[ID] [P?] [Story] Description`, Implementation for User Story 1, Implementation for User Story 2, Implementation for User Story 3, Implementation Strategy, Incremental Delivery, MVP First (User Story 1 Only) (+18 more)

### Community 7 - "ProfessionalPanelView.tsx"
Cohesion: 0.22
Nodes (13): BookingPagination(), ProfessionalPanelViewProps, STATUS_META, AuthenticatedUser, QueryResultRow, AuthResult, ProfessionalSlotItem, CustomServiceRequestItem (+5 more)

### Community 8 - "Core Principles"
Cohesion: 0.09
Nodes (22): jobs, test-and-coverage, os, name, on, pull_request, push, branches (+14 more)

### Community 9 - "Core Principles"
Cohesion: 0.17
Nodes (16): react, Phase 5: Frontend Pages & Components (TDD), DiscoveryView(), DiscoveryViewProps, FavoriteButton(), FavoritesView(), HeaderUser, SiteHeader() (+8 more)

### Community 10 - "notificacoes/page.tsx"
Cohesion: 0.17
Nodes (9): @testing-library/react, @testing-library/user-event, dynamic, NotificationsPage(), NotificationsView(), pushMock, sampleProfessional, pushMock (+1 more)

### Community 11 - "AuthView.tsx"
Cohesion: 0.24
Nodes (8): EntrarPage(), AuthView(), handleSubmit(), AuthViewProps, getSafeNextPath(), UserRole, pushMock, refreshMock

### Community 12 - "Product"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+10 more)

### Community 13 - "plan.md"
Cohesion: 0.11
Nodes (17): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, interval, retries, test, timeout, environment (+9 more)

### Community 14 - "Feature Specification: Booking Handoff and Service Completion"
Cohesion: 0.14
Nodes (14): devDependencies, jsdom@29.1.1, @testing-library/react@16.3.3, @testing-library/user-event@14.6.10, @types/react@19.3.0, @types/react-dom@19.3.0, typescript@^5.6.3, vitest@4.1.12 (+6 more)

### Community 15 - "test-and-coverage"
Cohesion: 0.13
Nodes (13): Constitution Check, Delivery and verification, Implementation Plan: Initial frontend, Scope and structure, Summary and technical context, Tooling constraints, Assumptions and boundaries, Feature Specification: Initial frontend (+5 more)

### Community 16 - "Feature Specification: UI and UX Direction"
Cohesion: 0.18
Nodes (8): Contracts: Booking Handoff and Service Completion, US1 — Owned booking reads and WhatsApp handoff, US2 — Completion and owned booking views, Booking and service completion, Data Model: Booking Handoff and Service Completion, Migration, Research: Booking Handoff and Service Completion, Verification baselines

### Community 17 - "devDependencies"
Cohesion: 0.17
Nodes (11): description, @types/node@26.6.6, @types/pg@^8.23.1, engines, node, name, private, type (+3 more)

### Community 18 - "bookingService.ts"
Cohesion: 0.14
Nodes (24): Props, STATUS_META, BOOKING_PENDING_EXPIRY_HOURS, BOOKING_TIMEZONE, BookingCompletion, BookingCompletionAction, BookingStage, BookingStatus (+16 more)

### Community 19 - "Implementation Plan: UI and UX Direction"
Cohesion: 0.21
Nodes (7): @axe-core/playwright@4.14.0, @playwright/test@1.65.1, @axe-core/playwright, @playwright/test, closeoutCustomer, closeoutPassword, closeoutProfessional

### Community 20 - "Research: UI and UX Direction"
Cohesion: 0.15
Nodes (12): Assumptions, Edge Cases, Feature Specification: [FEATURE NAME], Functional Requirements, Key Entities *(include if feature involves data)*, Measurable Outcomes, Requirements *(mandatory)*, Success Criteria *(mandatory)* (+4 more)

### Community 21 - "scripts"
Cohesion: 0.15
Nodes (13): Assumptions, Clarifications, Edge Cases, Feature Specification: Booking Handoff and Service Completion, Functional Requirements, Key Entities, Measurable Outcomes, Requirements *(mandatory)* (+5 more)

### Community 22 - "Implementation Plan: UI and UX Direction"
Cohesion: 0.15
Nodes (13): Dependencies & Execution Order, Implementation, Implementation, Implementation Strategy, Parallel Examples, Phase 1 — Setup, Phase 2 — Foundational, Phase 3 — US1: Coordinate a Confirmed Job (P1) (+5 more)

### Community 23 - "Tasks: Initial frontend"
Cohesion: 0.12
Nodes (17): 1. Restore the repository before generating anything, 2. Install the basic tools, 3. Set up Codex and its plugin support, 4. Restore Spec Kit without overwriting governance, 5. Restore Graphify and its per-checkout hooks, 6. Install Ponytail and Impeccable, 7. Restore the project's additional skills, 8. SonarQube Community Build: local setup (+9 more)

### Community 24 - "layout.tsx"
Cohesion: 0.17
Nodes (12): 1. Visão do projeto, 2. Categorias iniciais, 3. Ideias selecionadas, 4. Escopo proposto para o MVP, 5. Fluxo principal do usuário, 6. Decisões de produto, 7. Identidade visual, 8. Pontos para definir com a equipe (+4 more)

### Community 25 - "@playwright/test"
Cohesion: 0.18
Nodes (10): Core Principles, Governance, [PRINCIPLE_1_NAME], [PRINCIPLE_2_NAME], [PRINCIPLE_3_NAME], [PRINCIPLE_4_NAME], [PRINCIPLE_5_NAME], [PROJECT_NAME] Constitution (+2 more)

### Community 26 - "next-env.d.ts"
Cohesion: 0.18
Nodes (11): Dependencies & Execution Order, Implementation Strategy, Parallel Examples by Story, Phase 1: Setup, Phase 2: Foundation, Phase 3: User Story 1 — Find a Suitable Professional (Priority: P1), Phase 4: User Story 2 — Request a Time and Understand the Outcome (Priority: P1), Phase 5: User Story 3 — Manage Availability and Decide Requests (Priority: P1) (+3 more)

### Community 27 - "compilerOptions"
Cohesion: 0.20
Nodes (10): Accessibility & Inclusion, Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Product, Product Principles (+2 more)

### Community 28 - "client.ts"
Cohesion: 0.20
Nodes (10): Core Principles, Development Workflow and Quality Gates, Governance, I. Simple, Clean Code, II. Test-Driven Development, III. Consistent, Pragmatic Architecture, IV. Correctness and Efficient Execution, Product and Technology Constraints (+2 more)

### Community 29 - "DiscoveryView.tsx"
Cohesion: 0.20
Nodes (10): Assumptions, Clarifications, Feature Specification: UI and UX Direction, Functional Requirements, Key Entities, Measurable Outcomes, Requirements *(mandatory)*, Session 2026-11-13 (+2 more)

### Community 30 - "postgres"
Cohesion: 0.20
Nodes (10): Context and Scope, Feature Specification: MVP Marketplace, Accounts, and Booking Flow, Functional Requirements, Resolved Booking, Slot, and Time-Zone Semantics, Success Criteria, US1 — Register, Sign In, and Respect Roles (P1), US2 — Discover Professionals and View Public Profiles (P1), US3 — Request a Time and Track Outcome + WhatsApp Handoff (P1) (+2 more)

### Community 31 - "brand/README.md"
Cohesion: 0.22
Nodes (9): 1. Preparar e executar, 2. Testar perfil profissional, 3. Testar pedido personalizado, 4. Testar cancelamento e reagendamento, 5. Testar conclusão e avaliação, 6. Verificações automatizadas por etapa, 7. Pipeline completo antes de pedir revisão, 8. Revisão manual de acessibilidade (+1 more)

### Community 32 - "fonts/README.md"
Cohesion: 0.22
Nodes (9): scripts, build, dev, start, test, test:coverage, test:e2e, test:watch (+1 more)

### Community 33 - "categories/README.md"
Cohesion: 0.22
Nodes (8): Complexity Tracking, Constitution Check, Documentation (this feature), Implementation Plan: [FEATURE], Project Structure, Source Code (repository root), Summary, Technical Context

### Community 35 - "ui.md"
Cohesion: 0.22
Nodes (9): Complexity Tracking, Constitution Check, Documentation (this feature), Execution and Validation Sequence, Existing source and design outputs, Implementation Plan: UI and UX Direction, Project Structure, Summary (+1 more)

### Community 36 - "002-initial-frontend/data-model.md"
Cohesion: 0.25
Nodes (7): Phase 1: Specification & Foundation, Phase 2: Pure Domain Rules (TDD), Phase 3: PostgreSQL Persistence & Services (TDD + Real DB Integration), Phase 4: API Route Handlers, Phase 6: Verification, E2E & Documentation, Phase 7: Additive Product Improvements, Tasks: MVP Marketplace, Accounts, and Booking Flow

### Community 37 - "002-initial-frontend/quickstart.md"
Cohesion: 0.25
Nodes (7): Engineering and verification, Git and collaboration, graphify, Product invariants, Project initialization and tooling, Start here, Umamao agent instructions

### Community 38 - "002-initial-frontend/research.md"
Cohesion: 0.29
Nodes (7): dependencies, @electric-sql/pglite@^0.6.0, next@16.4.6, pg@^8.23.1, react@19.3.1, react-dom@19.3.1, react-dom

### Community 39 - "dependencies"
Cohesion: 0.25
Nodes (8): Estado atual e execução, Estrutura do projeto, Fluxo de envio ao GitHub, Integrantes, Sobre o sistema, Tecnologias, Umamao 🧡, Uso de IA

### Community 40 - "Implementation Plan: Initial frontend"
Cohesion: 0.25
Nodes (8): Constitution Check, Design sequence, Documentation (this feature), Implementation Plan: Booking Handoff and Service Completion, Project Structure, Source code (repository root), Summary, Technical Context

### Community 41 - "auth.ts"
Cohesion: 0.14
Nodes (5): BookingCompletionButton(), ProfessionalPanelView(), initialProfile, professionalBooking, proUser

### Community 42 - "Tasks: Booking Handoff and Service Completion"
Cohesion: 0.33
Nodes (4): Data integrity and access control, Feature Specification: Marketplace Workflow Expansion, Scope, Verification

### Community 43 - "Verification — initial frontend"
Cohesion: 0.29
Nodes (6): Phase 1: Planning and foundation, Phase 2: US1 — Home and category selection, Phase 3: US2 — Honest interaction feedback, Phase 4: Verification and handoff, Phase 5: Convergence follow-ups, Tasks: Initial frontend

### Community 44 - "SETUP.md"
Cohesion: 0.29
Nodes (6): Convergence review, Intentional reference adaptations, Observed results, Outstanding verification and scope, Validation correction — 2026-11-25, Verification — initial frontend

### Community 46 - "Research: UI and UX Direction"
Cohesion: 0.33
Nodes (5): Content Quality, Feature Readiness, Notes, Requirement Completeness, Specification Quality Checklist: UI and UX Direction

### Community 47 - "004-booking-handoff-completion/plan.md"
Cohesion: 0.33
Nodes (6): Decision 1: A task-led experience with Umamao's own identity, Decision 2: Review, truthful status, and recovery, Decision 3: Responsive, accessible design intent and honest verification, Decision 4: Figma screens and an editable journey map, Deferred Product and Implementation Decisions, Research: UI and UX Direction

### Community 48 - "UI and Journey Map Contract"
Cohesion: 0.33
Nodes (6): Edge Cases, User Scenarios & Testing *(mandatory)*, User Story 1 - Find a suitable professional (Priority: P1), User Story 2 - Request a time and understand the outcome (Priority: P1), User Story 3 - Manage availability and decide requests (Priority: P1), User Story 4 - Use the experience across devices and abilities (Priority: P2)

### Community 49 - "Design Preparation and Validation"
Cohesion: 0.33
Nodes (4): Architecture and Module Boundaries, Constitution Check, Implementation Plan: MVP Marketplace, Accounts, and Booking Flow, Summary and Technical Context

### Community 50 - "Data Model: MVP Marketplace, Accounts, and Booking Flow"
Cohesion: 0.33
Nodes (5): Explicit Limitations and Follow-ups, Follow-up Verification — Additive Improvements, Observed Results, Security and Privacy Verification (OWASP ASVS 5.0.0 Scope), Verification — MVP Marketplace, Accounts, and Booking Flow

### Community 51 - "Implementation Plan: Booking Handoff and Service Completion"
Cohesion: 0.33
Nodes (5): Content Quality, Feature Readiness, Notes, Requirement Completeness, Specification Quality Checklist: Booking Handoff and Service Completion

### Community 52 - "bookingService.ts"
Cohesion: 0.33
Nodes (5): Booking, privacy, and accessibility, Executed checks, Local performance, Pending manual verification, Verification: Booking Handoff and Service Completion

### Community 53 - "Specification Quality Checklist: Booking Handoff and Service Completion"
Cohesion: 0.33
Nodes (6): Cancellation and rescheduling, Completion and reviews, Custom service request, Internal notifications, Professional profile, Workflow rules

### Community 54 - "AppError"
Cohesion: 0.23
Nodes (19): POST(), BookingChangeStatus, BookingChangeType, confirmBookingCompletion(), createBookingChangeRequest(), createBookingReview(), decideBookingChangeRequest(), proposeBookingCompletion() (+11 more)

### Community 55 - "playwright.config.ts"
Cohesion: 0.40
Nodes (4): [Category 1], [Category 2], [CHECKLIST TYPE] Checklist: [FEATURE NAME], Notes

### Community 56 - "Quickstart: Verify Booking Handoff and Service Completion"
Cohesion: 0.40
Nodes (5): Deliverables and Structure, Journey Map Contract, Quality and Handoff, Screen and State Inventory, UI and Journey Map Contract

### Community 57 - "@testing-library/jest-dom"
Cohesion: 0.40
Nodes (5): Design Preparation and Validation, Later Application Release Checks, Moderated Static-Screen Walkthrough, Prepare and Review the Design, Prerequisites

### Community 60 - "Umamao 🧡"
Cohesion: 0.50
Nodes (4): Execução dos testes, Passo a passo local, Pré-requisitos, Testes no navegador

### Community 61 - "SiteHeader"
Cohesion: 0.50
Nodes (4): Quickstart: Verify Booking Handoff and Service Completion, Setup, US1 — WhatsApp handoff, US2 — Two-step closeout

### Community 64 - "painel/page.tsx"
Cohesion: 0.18
Nodes (14): dynamic, MeusPedidosPage(), dynamic, PainelPage(), MyBookingsView(), BOOKING_PAGE_SIZE, parseBookingPage(), listMyAvailability() (+6 more)

### Community 73 - "HomePage.tsx"
Cohesion: 0.20
Nodes (8): Page(), BrandLogo(), BrandLogoProps, CategoryIcon(), featured, HomePage(), pushMock, setup()

### Community 74 - "customServiceRequestService.ts"
Cohesion: 0.43
Nodes (4): validateCustomServiceRequest(), ValidatedCustomServiceRequest, createCustomServiceRequest(), CustomServiceRequestStatus

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture and Module Boundaries` connect `Design Preparation and Validation` to `create-new-feature.sh`, `HomePage.tsx`, `Core Principles`?**
  _High betweenness centrality (0.262) - this node is a cross-community bridge._
- **Should `create-new-feature.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.08720596672403902 - nodes in this community are weakly interconnected._
- **Why does `DbClient` connect `create-new-feature.sh` to `common.sh`, `workflow`, `002-initial-frontend/data-model.md`, `ProfessionalPanelView.tsx`, `customServiceRequestService.ts`, `Design Preparation and Validation`, `bookingService.ts`, `AppError`?**
  _High betweenness centrality (0.183) - this node is a cross-community bridge._
- **Should `common.sh` be split into smaller, more focused modules?**
  _Cohesion score 0.12753623188405797 - nodes in this community are weakly interconnected._
- **Should `Set up Umamao on a new machine` be split into smaller, more focused modules?**
  _Cohesion score 0.11470985155195682 - nodes in this community are weakly interconnected._
- **Should `Feature Specification: [FEATURE NAME]` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Should `Umamao 🧡` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._