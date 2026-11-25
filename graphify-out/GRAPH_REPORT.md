# Graph Report - umamao  (2026-11-25)

## Corpus Check
- 61 files · ~39,381 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .ttf 5, (none) 4, .css 3)

## Summary
- 451 nodes · 525 edges · 41 communities (27 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `efd26bc1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- create-new-feature.sh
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
- HomePage.tsx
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
- @testing-library/jest-dom
- @testing-library/react
- @testing-library/user-event
- brand/README.md
- fonts/README.md
- categories/README.md
- 002-initial-frontend/checklists/requirements.md
- ui.md
- 002-initial-frontend/data-model.md
- 002-initial-frontend/quickstart.md
- 002-initial-frontend/research.md

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Tasks: [FEATURE NAME]` - 13 edges
3. `create-new-feature.sh script` - 11 edges
4. `Set up Umamao on a new machine` - 11 edges
5. `Product` - 10 edges
6. `Tasks: UI and UX Direction` - 10 edges
7. `steps` - 9 edges
8. `scripts` - 9 edges
9. `HomePage()` - 9 edges
10. `Umamao 🧡` - 9 edges

## Surprising Connections (you probably didn't know these)
- `setup()` --calls--> `HomePage()`  [EXTRACTED]
  tests/unit/home.test.tsx → src/components/home/HomePage.tsx
- `create-new-feature.sh script` --calls--> `get_repo_root()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `_persist_feature_json()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `resolve_template_content()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `Page()` --calls--> `HomePage()`  [EXTRACTED]
  src/app/page.tsx → src/components/home/HomePage.tsx

## Import Cycles
- None detected.

## Communities (41 total, 14 thin omitted)

### Community 0 - "create-new-feature.sh"
Cohesion: 0.36
Nodes (9): clean_branch_name(), contains_non_ascii(), fit_branch_name(), generate_branch_name(), get_highest_from_specs(), is_feature_number_in_range(), create-new-feature.sh script, spec_prefix_exists() (+1 more)

### Community 1 - "common.sh"
Cohesion: 0.16
Nodes (21): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+13 more)

### Community 2 - "Tasks: [FEATURE NAME]"
Cohesion: 0.07
Nodes (26): Dependencies & Execution Order, Format: `[ID] [P?] [Story] Description`, Implementation for User Story 1, Implementation for User Story 2, Implementation for User Story 3, Implementation Strategy, Incremental Delivery, MVP First (User Story 1 Only) (+18 more)

### Community 3 - "steps"
Cohesion: 0.06
Nodes (30): args, inputs, integration, spec, default, prompt, type, any (+22 more)

### Community 4 - "Set up Umamao on a new machine"
Cohesion: 0.12
Nodes (17): 1. Restore the repository before generating anything, 2. Install the basic tools, 3. Set up Codex and its plugin support, 4. Restore Spec Kit without overwriting governance, 5. Restore Graphify and its per-checkout hooks, 6. Install Ponytail and Impeccable, 7. Restore the project's additional skills, 8. SonarQube Community Build: local setup (+9 more)

### Community 5 - "Feature Specification: [FEATURE NAME]"
Cohesion: 0.15
Nodes (12): Assumptions, Edge Cases, Feature Specification: [FEATURE NAME], Functional Requirements, Key Entities *(include if feature involves data)*, Measurable Outcomes, Requirements *(mandatory)*, Success Criteria *(mandatory)* (+4 more)

### Community 6 - "Umamao 🧡"
Cohesion: 0.17
Nodes (12): 1. Visão do projeto, 2. Categorias iniciais, 3. Ideias selecionadas, 4. Escopo proposto para o MVP, 5. Fluxo principal do usuário, 6. Decisões de produto, 7. Identidade visual, 8. Pontos para definir com a equipe (+4 more)

### Community 7 - "package.json"
Cohesion: 0.22
Nodes (10): dependencies, react@19.3.1, react-dom@19.3.1, description, name, private, type, version (+2 more)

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
Cohesion: 0.06
Nodes (27): Engineering and verification, Git and collaboration, graphify, Product invariants, Project initialization and tooling, Start here, Umamao agent instructions, Design Handoff: UI and UX Direction (+19 more)

### Community 13 - "001-ui-ux-direction/plan.md"
Cohesion: 0.08
Nodes (23): Content Quality, Feature Readiness, Notes, Requirement Completeness, Specification Quality Checklist: UI and UX Direction, Deliverables and Structure, Journey Map Contract, Quality and Handoff (+15 more)

### Community 14 - "HomePage.tsx"
Cohesion: 0.12
Nodes (16): vitest@4.1.12, vitest, Page(), BrandLogo(), BrandLogoProps, accountNotices, CategoryIcon(), featured (+8 more)

### Community 15 - "steps"
Cohesion: 0.09
Nodes (22): jobs, test-and-coverage, os, name, on, pull_request, push, branches (+14 more)

### Community 16 - "Feature Specification: UI and UX Direction"
Cohesion: 0.12
Nodes (16): Assumptions, Clarifications, Edge Cases, Feature Specification: UI and UX Direction, Functional Requirements, Key Entities, Measurable Outcomes, Requirements *(mandatory)* (+8 more)

### Community 17 - "devDependencies"
Cohesion: 0.15
Nodes (13): devDependencies, jsdom@29.1.1, @types/node@26.6.6, @types/react@19.3.0, @types/react-dom@19.3.0, typescript@^5.6.3, @vitest/coverage-v8@4.1.12, jsdom (+5 more)

### Community 18 - "Umamao 🧡"
Cohesion: 0.17
Nodes (12): Estado atual e execução, Estrutura do projeto, Execução dos testes, Fluxo de envio ao GitHub, Integrantes, Passo a passo local, Pré-requisitos, Sobre o sistema (+4 more)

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

### Community 24 - "layout.tsx"
Cohesion: 0.33
Nodes (3): next@16.4.6, next, metadata

### Community 25 - "@playwright/test"
Cohesion: 0.33
Nodes (4): @axe-core/playwright@4.14.0, @playwright/test@1.65.1, @axe-core/playwright, @playwright/test

### Community 27 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, forceConsistentCasingInFileNames, incremental, isolatedModules, jsx, lib (+10 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Set up Umamao on a new machine` connect `Set up Umamao on a new machine` to `Umamao agent instructions`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Tasks: [FEATURE NAME]` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Feature Specification: UI and UX Direction` connect `Feature Specification: UI and UX Direction` to `001-ui-ux-direction/plan.md`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `steps` be split into smaller, more focused modules?**
  _Cohesion score 0.06451612903225806 - nodes in this community are weakly interconnected._
- **Why does `Umamao 🧡` connect `Umamao 🧡` to `Umamao agent instructions`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `Set up Umamao on a new machine` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Should `Umamao agent instructions` be split into smaller, more focused modules?**
  _Cohesion score 0.05855855855855856 - nodes in this community are weakly interconnected._