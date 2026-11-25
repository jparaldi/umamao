# Umamao agent instructions

## Start here

- Read `RFC.md` for the product scope, `.specify/memory/constitution.md` for binding
  engineering principles, and `docs/SETUP.md` for machine and tooling setup. Check the
  relevant feature specification, plan, and tasks before changing a feature.
- Inspect the current checkout, applicable instructions, and existing code before editing.
  Preserve unrelated work. Ask focused questions only when a decision is genuinely unresolved;
  continue work that does not depend on the answer.
- This is a web marketplace MVP for customers and service professionals. The current domain
  code uses TypeScript and Vitest; CI uses Node.js 22. Install with `npm ci` and run
  `npm run typecheck` and `npm run test:coverage` for the current CI checks. The selected stack is
  React + Next.js + TypeScript, Next.js on the server, and
  PostgreSQL. See `specs/002-initial-frontend/plan.md`; database hosting and deployment
  remain unconfigured. Run `npm run build` and `npm run test:e2e` for frontend changes.

## Project initialization and tooling

- Reuse an existing constitution, feature artifacts, templates, and project overrides. Do not
  regenerate or overwrite them when setting up tools. Follow `docs/SETUP.md` to recover missing
  files safely and inspect conflicts before resolving them.
- The current Spec Kit setup is version 1.2.5, Codex integration in skills mode, Bash scripts,
  and sequential feature numbering. When initializing a separate scaffold for recovery, use
  `--integration codex --integration-options='--skills' --script sh`; the setup guide provides
  the complete, tested procedure. Do not use `specify init --here --force` on an existing
  checkout without an explicit, reviewed need.
- Use the relevant Spec Kit skills for specification, planning, tasks, implementation, and
  convergence. The constitution is amended only through a deliberate governance change.
- Apply relevant installed skills, including Ponytail for small, complete changes and
  Impeccable for UI/UX. Review third-party skills and version-specific official documentation;
  skill examples and heuristics do not override the constitution or project instructions.
- Before work in a new worktree or workspace for this project, synchronize the primary
  checkout's complete `.agents/` tree, including ignored support files, scripts, and licenses.
  Copy missing files and source updates only where the destination has no local edits;
  preserve and report conflicts, do not delete files, and verify every copied file against its
  source. Preserve destination-only files. If the source is unavailable or copying fails,
  report the issue before task work. Skip copying in the primary checkout.

## Engineering and verification

- Implement the smallest complete solution; favor existing project patterns, platform features,
  and installed dependencies. Keep modules cohesive and boundaries clear. Justify additional
  dependencies or complexity against a simpler option. Do not choose a framework or introduce
  infrastructure without a concrete requirement and a documented plan.
- Follow test-driven development for changed runtime behavior: write a focused behavioral
  test, observe the expected failure, implement, and refactor with tests passing. Bug fixes
  start with a reproducing regression test. Preserve existing work and report honestly when
  a test was added after implementation. Validate documentation and other non-runtime changes
  appropriately rather than creating artificial tests.
- Cover relevant normal, boundary, invalid-input, failure, and concurrency cases. Test real
  persistence and authorization boundaries where correctness depends on them; do not rely on
  mocks alone for booking concurrency, ownership, or database constraints. Run applicable
  project checks and report exactly what passed, failed, or could not be run.
- Validate untrusted input; enforce authentication, role, and resource ownership at trusted
  boundaries; protect secrets and personal data. Meet applicable WCAG 2.2 AA criteria and
  include keyboard and assistive-technology checks for critical flows. Use applicable OWASP
  ASVS requirements according to feature risk.
- Define performance budgets where needed, bound user-facing collection queries, and measure
  before adding optimization infrastructure. Preserve data integrity under failure and
  concurrency. Use SonarQube as an additional check when configured; it does not replace tests
  or manual review. See `docs/SETUP.md` for local setup and its verification limits.
- Verify changeable claims against current primary sources. Distinguish observed results from
  assumptions and hypotheses; never invent checks, citations, or successful outcomes. Report
  material uncertainty and blockers clearly.

## Product invariants

- Prioritize the RFC's essential MVP. Location is manually supplied; price filters, payments,
  platform administration, urgent real-time matching, and identity verification are outside
  the initial MVP unless explicitly added to scope.
- A booking starts pending and is accepted or refused by the authorized professional.
  Confirmation must atomically prevent overlapping confirmed bookings. Define slot and time
  zone semantics, unanswered requests, pending reservations, and transitions in the relevant
  specification before implementing them. WhatsApp handoff follows confirmation.
- Expose only necessary personal data. Reviews, when implemented, require a confirmed completed
  service; verification badges require actual verification. Label demonstration data clearly.

## Git and collaboration

- Follow the project's [commit convention](https://github.com/iuricode/padroes-de-commits):
  `:emoji: type(scope): description`, using the matching icon, for example
  `📚 docs: document setup`. Keep commits scoped to the requested work.
- Do not commit secrets, machine credentials, local caches, or unrelated user changes. Check
  `git status` before staging; `.agents/` and `.codex/` are currently ignored locally.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
