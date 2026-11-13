# Graph Report - umamao  (2026-11-13)

## Corpus Check
- 28 files · ~19,544 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .properties 1)

## Summary
- 255 nodes · 300 edges · 17 communities
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ea0de1f2`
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
- package.json
- Core Principles
- Core Principles
- Implementation Plan: [FEATURE]
- [CHECKLIST TYPE] Checklist: [FEATURE NAME]
- Umamao agent instructions
- steps
- whatsapp.ts
- test-and-coverage
- compilerOptions

## God Nodes (most connected - your core abstractions)
1. `Tasks: [FEATURE NAME]` - 13 edges
2. `create-new-feature.sh script` - 11 edges
3. `Set up Umamao on a new machine` - 11 edges
4. `compilerOptions` - 10 edges
5. `steps` - 9 edges
6. `Umamao 🧡` - 9 edges
7. `get_repo_root()` - 8 edges
8. `get_feature_paths()` - 8 edges
9. `setup-tasks.sh script` - 8 edges
10. `check-prerequisites.sh script` - 7 edges

## Surprising Connections (you probably didn't know these)
- `create-new-feature.sh script` --calls--> `get_repo_root()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `_persist_feature_json()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `create-new-feature.sh script` --calls--> `resolve_template_content()`  [EXTRACTED]
  .specify/scripts/bash/create-new-feature.sh → .specify/scripts/bash/common.sh
- `check-prerequisites.sh script` --calls--> `check_dir()`  [EXTRACTED]
  .specify/scripts/bash/check-prerequisites.sh → .specify/scripts/bash/common.sh
- `check-prerequisites.sh script` --calls--> `check_file()`  [EXTRACTED]
  .specify/scripts/bash/check-prerequisites.sh → .specify/scripts/bash/common.sh

## Import Cycles
- None detected.

## Communities (17 total, 0 thin omitted)

### Community 0 - "create-new-feature.sh"
Cohesion: 0.36
Nodes (9): clean_branch_name(), contains_non_ascii(), fit_branch_name(), generate_branch_name(), get_highest_from_specs(), is_feature_number_in_range(), create-new-feature.sh script, spec_prefix_exists() (+1 more)

### Community 1 - "common.sh"
Cohesion: 0.16
Nodes (21): check-prerequisites.sh script, check_dir(), check_file(), find_specify_root(), format_speckit_command(), get_current_branch(), get_feature_paths(), get_invoke_separator() (+13 more)

### Community 2 - "Tasks: [FEATURE NAME]"
Cohesion: 0.07
Nodes (26): Dependencies & Execution Order, Format: `[ID] [P?] [Story] Description`, Implementation for User Story 1, Implementation for User Story 2, Implementation for User Story 3, Implementation Strategy, Incremental Delivery, MVP First (User Story 1 Only) (+18 more)

### Community 3 - "workflow"
Cohesion: 0.10
Nodes (20): inputs, integration, spec, default, prompt, type, any, requires (+12 more)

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
Cohesion: 0.12
Nodes (17): description, devDependencies, typescript@^5.6.3, vitest@^2.1.5, @vitest/coverage-v8@^2.1.5, name, private, scripts (+9 more)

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
Cohesion: 0.11
Nodes (15): Engineering and verification, Git and collaboration, graphify, Product invariants, Project initialization and tooling, Start here, Umamao agent instructions, Execução dos testes (+7 more)

### Community 13 - "steps"
Cohesion: 0.20
Nodes (10): args, steps, command, id, input, integration, message, on_reject (+2 more)

### Community 14 - "whatsapp.ts"
Cohesion: 0.43
Nodes (6): buildWhatsAppBookingUrl(), findCategoryById(), INITIAL_CATEGORIES, normalizePhone(), ServiceCategory, WhatsAppBookingInput

### Community 15 - "test-and-coverage"
Cohesion: 0.09
Nodes (21): jobs, test-and-coverage, os, name, on, pull_request, push, branches (+13 more)

### Community 27 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, isolatedModules, module, moduleResolution, noEmit, skipLibCheck (+3 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Set up Umamao on a new machine` connect `Set up Umamao on a new machine` to `Umamao agent instructions`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `Tasks: [FEATURE NAME]` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Umamao 🧡` connect `Umamao 🧡` to `Umamao agent instructions`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `Umamao Constitution` connect `Core Principles` to `Umamao agent instructions`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Should `Set up Umamao on a new machine` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.12280701754385964 - nodes in this community are weakly interconnected._