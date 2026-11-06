# Umamao Constitution

## Core Principles

### I. Simple, Clean Code

Code MUST solve the agreed requirement with the smallest complete, readable solution.
Contributors MUST use intention-revealing names, cohesive functions and modules, explicit side
effects, and the language's idiomatic error handling. Comments MUST explain necessary rationale
or constraints rather than restate the code; licenses and essential documentation MUST remain.

Contributors MUST reuse suitable project code before introducing another implementation, then
prefer platform or standard-library features and existing dependencies. New dependencies,
abstractions, configuration options, and design patterns MUST address a concrete requirement
that a simpler existing option cannot meet. Speculative flexibility and unrelated refactoring
MUST be excluded. Clean Code and SOLID are design heuristics, not mandates for arbitrary line
limits, interfaces, classes, or layers. Readability, correctness, and maintainability determine
the choice; fewer lines alone do not establish simplicity.

### II. Test-Driven Development

New or changed runtime behavior MUST follow red–green–refactor: write a focused behavioral
test, run it and observe the expected failure, implement the minimum complete behavior, then
refactor while keeping the relevant suite green. A bug fix MUST start with a regression test
that reproduces the defect. A dependency, syntax, or environment error does not establish the
required red state. Existing user work MUST be preserved; tests added after existing
implementation MUST be reported honestly as characterization or regression coverage.

Tests MUST assert observable requirements rather than private implementation details, remain
deterministic and isolated, and cover relevant normal, boundary, invalid-input, and failure
cases. Business rules need focused unit tests; persistence, authorization, and external
boundaries need integration tests where correctness depends on their real behavior. Critical
user journeys need end-to-end coverage. Mocks MUST NOT be the sole evidence for database
constraints, ownership enforcement, or booking concurrency. Documentation and changes without
runtime behavior require appropriate focused validation rather than artificial unit tests.

### III. Consistent, Pragmatic Architecture

The default architecture MUST be a single application with cohesive modules organized around
the product's capabilities. Presentation, business decisions, and persistence or external
integration responsibilities MUST have clear boundaries. Business decisions MUST be testable
without rendering the UI or contacting live third-party services; they MUST NOT depend on UI
components or concrete vendor clients. Boundaries do not require a separate class, interface,
repository wrapper, package, or deployment for every responsibility.

Contributors MUST inspect and follow established project structure, naming, contracts, and
error-handling patterns before adding another pattern. A deviation MUST identify the concrete
problem with the existing approach and document the smallest justified change. Clean or
Hexagonal Architecture and domain-driven design techniques MAY be used where they simplify
actual dependencies or business rules. Microservices, CQRS, event sourcing, and generic
frameworks require demonstrated needs and an explicit comparison with the simpler design.
The rationale is testable, understandable boundaries with an operational cost the MVP can bear.

### IV. Correctness and Efficient Execution

Implementations MUST enforce business invariants at the authoritative boundary, validate
untrusted input, and handle expected failures explicitly. They MUST NOT hide errors, report
success before persistence succeeds, or substitute misleading fallback data. Dates, time zones,
state transitions, retries, and concurrent updates MUST have defined semantics wherever the
feature depends on them. Data changes MUST preserve integrity under failure and concurrency.

Algorithms, queries, and data structures MUST fit the expected data volume and resource
constraints. User-facing collection queries MUST bound returned data; contributors MUST avoid
unnecessary repeated queries, scans, transfers, and allocations. Non-obvious time or memory
tradeoffs MUST be documented. A performance-critical feature MUST define a measurable budget
in its plan and verify it with representative data. Optimization beyond an evident bounded
implementation MUST be driven by measurement; caching or additional infrastructure requires
an identified bottleneck and an invalidation or failure strategy.

### V. Privacy, Security, and Accessibility

Features MUST collect and expose only the data needed for their purpose. Authentication and
role or resource-ownership checks MUST be enforced at the server or equivalent trusted data
boundary for every protected operation; hiding a UI control is insufficient. Secrets MUST stay
outside source control and client bundles. Logs and errors MUST provide diagnostic context
without leaking credentials or unnecessary personal data. Trust-boundary validation and
security fixes MUST NOT be traded away for speed or simplicity.

Web interactions MUST meet applicable WCAG 2.2 Level AA criteria, including semantic controls,
keyboard access, visible focus, accessible names and errors, and sufficient contrast.
Critical flows MUST receive keyboard and assistive-technology checks alongside automated
checks. Security verification MUST select and test applicable OWASP ASVS requirements according
to feature risk; the selected requirements and standard version MUST be recorded in the plan.
Using a checklist alone MUST NOT be represented as proof of conformance or security.

## Product and Technology Constraints

- **Purpose and scope:** [RFC.md](../../RFC.md) defines Umamao as a platform connecting clients
  and service professionals. Work MUST prioritize its essential, demonstrable MVP journey:
  authentication and roles, categories and discovery, public professional profiles,
  availability, booking requests, professional acceptance or refusal, and WhatsApp handoff.
  The idea bank and second-layer features MUST NOT be treated as committed MVP scope without
  an explicit scope decision in the feature specification.
- **MVP limits:** Location MUST initially use manually entered neighborhoods, cities, or service
  regions. Price filters, platform payments, administration, real-time urgent matching, and
  identity verification MUST remain outside the initial MVP unless scope is explicitly amended.
  Negotiation belongs in WhatsApp; booking records and decisions belong in Umamao. The booking
  WhatsApp action MUST become available only after confirmation, and contact details MUST NOT
  be exposed on public profiles.
- **Booking integrity:** Requests MUST start pending and become confirmed only through an
  authorized professional's acceptance. Confirmation MUST atomically prevent overlapping
  confirmed bookings for the same professional. A pending request MUST NOT reserve a slot
  indefinitely without an explicit reservation and expiry policy. The feature specification
  MUST define slot granularity, time-zone handling, conflicting requests, unanswered requests,
  and permitted state transitions before implementing dependent behavior.
- **Trustworthy content:** When reviews are implemented, eligibility MUST be tied to the
  requesting client and a service whose completion is confirmed under a specified rule.
  Verification badges MUST represent actual verification. Fictitious professionals, reviews,
  and simulated bookings MUST be identifiable as demonstration data.
- **Technology choices:** No application language, framework, database, hosting service, or test
  runner is selected by this constitution. The first implementation plan MUST record a coherent,
  supported stack, compatible versions, test commands, and the reasons for its selection.
  Subsequent changes MUST respect that choice unless a documented need justifies migration.
- **Current guidance:** Planning and dependency or API changes MUST consult primary, official
  documentation for the versions in use and record relevant links, versions, and the check date.
  Supported stable releases and security fixes take precedence over novelty; “latest” MUST NOT
  mean an unreviewed upgrade. Dependency versions MUST be reproducible through the ecosystem's
  lockfile or equivalent. Third-party skills MUST be reviewed for relevance and compatibility,
  pinned or recorded by revision when installed, and MUST NOT override this constitution.
- **Reference baselines:** Security guidance is [OWASP ASVS 5.0.0](https://asvs.owasp.org/);
  accessibility guidance is [WCAG 2.2](https://www.w3.org/TR/WCAG22/). These official sources were
  checked on 2026-11-05. Plans MUST check for relevant stable revisions and document any baseline
  change. [Red–green–refactor](https://martinfowler.com/bliki/TestDrivenDevelopment.html) describes
  the test-first cycle required above; these references do not replace project-specific tests.

## Development Workflow and Quality Gates

1. **Specify the behavior.** Read the RFC, this constitution, applicable project instructions,
   and relevant existing code. Define the acceptance criteria, failure cases, and scope before
   implementation. Resolve product questions in the relevant specification before building
   behavior that depends on their answers. Follow repository navigation and tooling instructions
   in [AGENTS.md](../../AGENTS.md).
2. **Plan the smallest complete change.** Identify affected callers, contracts, tests, fixtures,
   configuration, and data. Record module boundaries, security and privacy implications,
   applicable accessibility checks, and any performance budget. A Constitution Check MUST assess
   all five principles; additional complexity MUST include a concrete rationale and the simpler
   alternative considered. Data migrations MUST describe preservation and recovery where needed.
3. **Implement test first.** Break work into small behavioral increments and apply
   red–green–refactor. Keep tests, contracts, fixtures, and documentation consistent with the
   change. Avoid unrelated edits. A new project MUST establish its test runner before adding
   application behavior.
4. **Verify the result.** Before merging, applicable formatting, linting, static or type checks,
   unit and integration tests, build checks, and affected end-to-end tests MUST pass. Critical
   booking tests MUST exercise real persistence with competing confirmations; the essential
   journey MUST verify discovery → pending request → professional decision → confirmed WhatsApp
   handoff, including refusal and unauthorized-access cases. UI changes MUST receive the
   relevant accessibility checks. The initial stack plan MUST define repeatable commands and
   automation for these gates.
5. **Review with evidence.** Each change MUST state what changed, why, checks executed and their
   results, and material limitations. Report unavailable or failing checks explicitly; do not
   present inspection, mocks, or simulations as live verification. Review MUST assess scope,
   clarity, TDD evidence, project consistency, integrity, efficiency, security, and accessibility.
   A required failing or unexecuted check blocks merge until resolved. Test coverage percentages
   alone do not establish behavioral correctness.

## Governance

This constitution governs project engineering decisions. Specifications, plans, tasks,
implementations, and reviews MUST comply with it. The RFC supplies product context and scope;
accepted feature specifications resolve its open questions. Project instructions and skills
provide operational guidance within these rules. Conflicts MUST be recorded and resolved before
dependent work proceeds; conventions or external advice MUST NOT silently waive a principle.

Amendments MUST be proposed as a reviewable constitution change describing the reason, affected
principles, compatibility impact, and required follow-up. Project maintainers MUST approve the
amendment through the repository's review process. Accepted changes MUST update the version and
last-amended date, preserve the original ratification date, and identify affected specifications,
plans, or work in progress. Those artifacts MUST be reconciled before dependent implementation.

Versions follow semantic versioning: MAJOR for incompatible removals or redefinitions of
governance or principles; MINOR for additions or material expansions; PATCH for clarifications
that do not change obligations. This initial adoption is version 1.0.0. Every feature plan and
change review MUST check compliance. Unresolved violations block merge until the implementation
or constitution is amended through the same review process.

**Version**: 1.0.0 | **Ratified**: 2026-11-05 | **Last Amended**: 2026-11-05
