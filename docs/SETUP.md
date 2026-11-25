# Set up Umamao on a new machine

Verified against the available tools and upstream documentation on **2026-11-06**.
Commands below use **Bash on Linux, macOS, or Windows with WSL2**. Install operating-system
prerequisites with your usual package manager. Docker host settings differ on Docker Desktop.

## 1. Restore the repository before generating anything

```bash
git clone https://github.com/PolloHacker/umamao.git
cd umamao
git status --short
git log -1 --oneline
git ls-files .specify/memory/constitution.md
```

Authenticate through your Git credential manager or SSH if required. Use the team's intended
branch. Read [RFC.md](../RFC.md) and the [constitution](../.specify/memory/constitution.md).

**An existing constitution is project data. Preserve it.** Installing Spec Kit is not a reason
to run `$speckit-constitution` again or replace it with a template. If it is missing, fetch the
branch containing the adopted constitution or obtain it from a maintainer before feature work.
A commit that exists only on the previous machine must be pushed before another machine can
fetch it.

| Item | How it reaches the new machine |
| --- | --- |
| RFC, constitution, specifications, source, and shared design decisions | Clone/pull the branch where they are committed. |
| Shared `AGENTS.md`, Spec Kit scripts/templates/workflows and configuration | Reuse committed copies; recover missing scaffold as described below. |
| `.agents/skills/` | Restore separately; this project's current local ignore policy excludes `.agents/`. |
| Codex plugins, connections, trusted hooks, and CLI installations | Install or reconnect per machine; they are outside the checkout. |
| Git hooks and the Graphify merge-driver registration | Register in each checkout with `graphify hook install`. |
| Graphify output | Reuse it if committed, otherwise build it. Runtime caches and interpreter paths are machine-specific. |
| SonarQube server data and credentials | Reconnect to the team's server or create a local instance; Git does not restore its database or tokens. |

Before retiring the old machine, maintainers must review, commit, and push the shared project
files they intend to preserve. At the time this guide was written, several tooling files in
the primary checkout were still untracked. Reinstalling upstream defaults cannot recover
uncommitted custom instructions, presets, templates, or decisions. Keep a separate backup of
the complete `.agents/` tree and its provenance if that tree remains ignored.

## 2. Install the basic tools

Install Git, Bash, `curl`, `rsync`, and Python **3.11 or newer**. Spec Kit requires Python 3.11+;
Graphify requires 3.10+. Node.js **22.12 or newer** is required for the npm installation route,
the TypeScript project, and Ponytail's Node-based plugin hooks. `.nvmrc` selects Node.js 22 and
CI currently uses Node.js 22. Install Docker Engine or Docker Desktop for the optional SonarQube
section.

Install the project's locked dependencies and run its current CI checks from the repository root:

```bash
npm ci
npm run typecheck
npm run test:coverage
```

The selected stack is React + Next.js + TypeScript, a Next.js server backend and PostgreSQL.
See [the initial frontend plan](../specs/002-initial-frontend/plan.md). Database hosting,
authentication and deployment are not configured yet.

Run `npm run dev` and open http://localhost:3000. Build with `npm run build`, then
`npm start` for local production. `npm run typecheck` generates Next route types before tsc.
Browser checks: `npx playwright install chromium`, `npm run build`, `npm run test:e2e`.
On Linux, an existing Chromium can be selected with
`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`.
Fonts and Figma SVG exports are local and include provenance/licenses.

Install **uv** using its [official installation guide](https://docs.astral.sh/uv/getting-started/installation/).
For example, download and inspect the installer before running it:

```bash
curl -LsSf https://astral.sh/uv/install.sh -o /tmp/umamao-uv-install.sh
less /tmp/umamao-uv-install.sh
sh /tmp/umamao-uv-install.sh
```

Open a new terminal, return to the repository, then install the adopted Python tools:

```bash
uv tool install 'specify-cli==1.2.5'
uv tool install 'graphifyy==0.9.97'
uv tool update-shell
```

Open another terminal if PATH changed. Verify:

```bash
git --version
python3 --version
uv --version
specify version
graphify --version
node --version
```

The package is **`graphifyy`**, with two final `y` characters; its command is `graphify`.
Existing installations of another version need a reviewed upgrade or reinstall, rather than
silently mixing versions. These pins reproduce the adopted tools; review security fixes and
compatibility before updating them.

Sources: [Spec Kit v1.2.5](https://github.com/github/spec-kit/blob/v1.2.5/README.md),
[Graphify installation](https://github.com/Graphify-Labs/graphify#install).

## 3. Set up Codex and its plugin support

Install and sign in to Codex using the [official Codex documentation](https://developers.openai.com/codex/).
Open the cloned repository as the project. A GitHub connector is useful for remote issues and
pull requests; reconnect your own account if needed. Keep credentials in the supported local
credential store rather than copying another machine's authentication files.

Repository skills belong in `.agents/skills/<name>/SKILL.md`. Codex discovers that directory
from the working directory through the repository root. Plugins are installed separately:
open the plugin directory on a supported desktop surface, or use `/plugins` in Codex CLI.
Start a new chat after plugin installation; restart Codex if a new skill is not visible.

Sources: [local skill discovery](https://learn.chatgpt.com/docs/build-skills),
[plugins and supported surfaces](https://learn.chatgpt.com/docs/plugins).

## 4. Restore Spec Kit without overwriting governance

The current project uses **Spec Kit 1.2.5**, the **Codex integration in skills mode**, and
**Bash scripts**. Preserve existing `.specify/` files from Git, including project overrides.

For an intact scaffold whose metadata already records Codex but whose ignored skill files
are missing, refresh the integration with the same pinned CLI version:

```bash
specify integration upgrade codex --script sh --integration-options='--skills'
```

If Codex has never been registered in this checkout, use `specify integration install codex`
with the same `--script sh --integration-options='--skills'` options instead. An `install`
against an already registered integration returns success without restoring missing files.
The refresh checks managed-file hashes; resolve reported local edits rather than adding
`--force` to overwrite them.

If the checkout contains only the constitution, or other scaffold files are missing, generate
defaults **outside the checkout**, then copy only missing files:

```bash
umamao_bootstrap_dir=$(mktemp -d)
specify init "$umamao_bootstrap_dir/scaffold" \
  --integration codex \
  --integration-options='--skills' \
  --script sh \
  --ignore-agent-tools \
  --non-interactive

mkdir -p .specify .agents
rsync -av --ignore-existing "$umamao_bootstrap_dir/scaffold/.specify/" .specify/
rsync -av --ignore-existing "$umamao_bootstrap_dir/scaffold/.agents/" .agents/
```

`--ignore-existing` preserves the constitution, customized templates, and destination-only
skills. This is a missing-file recovery procedure, not an upgrade: inspect differing existing
files separately instead of assuming they were synchronized. Avoid `specify init --here --force`
on the working checkout; it permits overwriting files.

Verify the preserved constitution and the required files:

```bash
git diff --exit-code HEAD -- .specify/memory/constitution.md
test -f .specify/scripts/bash/resolve-template.sh
test -f .agents/skills/speckit-constitution/SKILL.md
test -f .agents/skills/speckit-specify/SKILL.md
test -f .agents/skills/speckit-plan/SKILL.md
specify integration status
.specify/scripts/bash/resolve-template.sh constitution-template --json
```

An unchanged constitution makes the first command exit successfully. A scaffold installer
does not validate the project's policy decisions; read the adopted document.

In Codex chat, the normal feature workflow is:

```text
$speckit-specify <the agreed feature and acceptance criteria>
$speckit-clarify
$speckit-plan <the agreed technical constraints>
$speckit-tasks
$speckit-analyze
$speckit-implement
$speckit-converge
```

Run stages separately and review their results. Use `$speckit-constitution` for an intentional
governance amendment. The constitution's TDD, simplicity, security, and architecture rules
apply throughout. Source: [Spec Kit workflow and installation](https://github.com/github/spec-kit/blob/v1.2.5/README.md).

## 5. Restore Graphify and its per-checkout hooks

From the project root:

```bash
graphify install --project --platform codex
graphify codex install
graphify hook install
graphify hook status
```

The first command installs the agent skill for this project. The second adds Graphify guidance
to `AGENTS.md`; review its diff and preserve existing instructions. Hooks register the local
post-commit, post-checkout, post-merge, and post-rewrite behavior and the merge driver. Hook
registration is not restored by cloning `.gitattributes` alone.

If `graphify-out/graph.json` already exists, try:

```bash
graphify query 'Umamao Constitution'
```

If there is no graph, run this **in the agent chat**:

```text
/graphify .
```

For a terminal-only code graph, `graphify extract . --code-only` avoids model calls. This
repository currently has mostly documents, so that mode alone will not capture all of the RFC
and constitution. Full document/media interpretation uses the agent's model or a configured
provider; inspect the selected inputs and provider configuration before processing private data.

During development, query the graph before source searches when a graph exists, use its wiki
index for broad navigation if available, and refresh after code changes with:

```bash
graphify update .
```

For semantic document/media changes, run `/graphify . --update` in chat. Preserve a shared graph
that is tracked by the project; hooks can produce expected changes to graph files.

Sources: [Graphify quickstart and hooks](https://docs.graphify.com/open-source/quickstart),
[upstream installation](https://github.com/Graphify-Labs/graphify#install).

## 6. Install Ponytail and Impeccable

### Ponytail: simple implementations and reviews

The original machine used **Ponytail plugin 5.3.3**. The upstream Codex installation is:

```bash
codex plugin marketplace add DietrichGebert/ponytail
codex plugin add ponytail@ponytail
```

These commands install the marketplace's available release; check its version rather than
assuming it matches the old machine. In Codex CLI, open `/hooks`, inspect and trust the plugin's
hooks, then start a new chat or restart the desktop app. Ensure `node` is also on the
non-interactive PATH used by hooks.

In chat, activate `ponytail full` or select the Ponytail skill with `full`. Its preference for
small changes complements the constitution; it does not weaken required TDD or validation.

Source: [Ponytail's Codex installation instructions](https://github.com/DietrichGebert/ponytail/blob/main/INSTALL.md#codex).

### Impeccable: UI/UX, accessibility, and interface review

Install **Impeccable** through the plugin directory when available. The original machine used
plugin **4.3.1**. If it is unavailable in your catalog, the upstream project also provides an
npm installer. Its **4.8.0 npm release** was verified when this guide was written:

```bash
npx impeccable@4.8.0 install --providers=codex --scope=project
```

Choose one installation route to avoid duplicate skill entries. Plugin and npm versions are
different release channels: `impeccable@4.3.1` was not published on npm at verification time.
Review installer changes and hook trust requests, then reload Codex. The npm package requires
Node >=18.19.0; use a maintained compatible LTS release.

In chat, `$impeccable init` establishes product context if it has not already been captured.
Preserve existing `PRODUCT.md`, `DESIGN.md`, and shared design decisions from Git. Useful later
commands include `$impeccable shape`, `$impeccable critique`, and `$impeccable audit` with a
specific UI target. For live copy editing, upstream documents
`IMPECCABLE_LIVE_COPY_AGENT=chat` to keep Apply routed through the active chat session.

Sources: [Impeccable installation and context](https://github.com/pbakaus/impeccable#installation),
[npm package version and Node requirement](https://github.com/pbakaus/impeccable/blob/main/package.json).

## 7. Restore the project's additional skills

Prefer the old primary checkout's complete `.agents/` backup when it contains local changes.
Otherwise, restore these eight skills from
[the adopted source revision](https://github.com/sickn33/agentic-awesome-skills/tree/828257c3037dc7c3c3ec987decc5a603025a0ce5):

| Skill | Purpose |
| --- | --- |
| `clean-code` | Readability and maintainability heuristics. |
| `test-driven-development` | Red–green–refactor and regression coverage. |
| `architecture` | Requirements, tradeoffs, and simple architectural decisions. |
| `systematic-debugging` | Evidence-based reasoning and root-cause investigation. |
| `wcag-audit-patterns` | Automated and manual accessibility checks. |
| `security-auditor` | Application security and authorization review. |
| `web-performance-optimization` | Measure bottlenecks and verify improvements. |
| `github-actions-templates` | Testing/build/publication boundaries for CI/CD. |

Paste this into **Codex chat**:

```text
Use $skill-installer to install project-local skills from
https://github.com/sickn33/agentic-awesome-skills
at revision 828257c3037dc7c3c3ec987decc5a603025a0ce5.
Use .agents/skills as the destination, not a global skills directory.
Install these complete directories, including every referenced support file:
skills/clean-code
skills/test-driven-development
skills/architecture
skills/systematic-debugging
skills/wcag-audit-patterns
skills/security-auditor
skills/web-performance-optimization
skills/github-actions-templates
Preserve existing skills and local edits. Keep the applicable upstream licenses and
source notices, record the immutable revision and file hashes, and verify the copies.
```

The installer supports `--ref` and `--dest` for the exact revision and destination. Installing
only `SKILL.md` is insufficient for skills with support files. The original installation had
eight manifests and **28 upstream files**; its local record is
`.agents/skills/.agentic-awesome-skills/installation.json`, alongside license/source notices.
That record is also ignored locally, so the revision above is included here for recovery.

Confirm the eight `SKILL.md` files are present and visible in Codex's skill selector. New skills
are detected automatically; restart if needed. Use the constitution and current official stack
documentation when a skill's example, version, or heuristic does not fit the project.
“Intelligence” here means agent reasoning/debugging; no AI product feature has been selected.

Source: [Codex skill installation and discovery](https://learn.chatgpt.com/docs/build-skills).

## 8. SonarQube Community Build: local setup

**SonarQube Community Build** is the current community distribution referred to here as
Community Edition. Keep three components distinct: the SonarQube **server**, the
**SonarScanner CLI** that submits project analysis, and the optional **SonarQube CLI** (`sonar`)
used for developer/agent integration.

### Start a local evaluation server

This is a single-machine development/evaluation setup using the embedded **H2 database**.
For a durable team or production service, use a supported external database, backups, and the
[full server installation procedure](https://docs.sonarsource.com/sonarqube-community-build/server-installation/from-docker-image).
Named volumes retain local files across container restarts; they are not backups.

Install and start [Docker](https://docs.docker.com/get-started/get-docker/), then check:

```bash
docker version
docker info
```

On the Linux Docker host, inspect Elasticsearch's required host limits:

```bash
sysctl vm.max_map_count fs.file-max
```

They must be at least **524288** and **131072**, respectively. Raise only values below the
minimum; the following changes last until the host is restarted:

```bash
if [ "$(sysctl -n vm.max_map_count)" -lt 524288 ]; then
  sudo sysctl -w vm.max_map_count=524288
fi
if [ "$(sysctl -n fs.file-max)" -lt 131072 ]; then
  sudo sysctl -w fs.file-max=131072
fi
```

For persistent settings or Docker Desktop's Linux VM, follow the
[host-specific prerequisites](https://docs.sonarsource.com/sonarqube-community-build/server-installation/pre-installation/linux).
The container below supplies file-descriptor and process limits. Keep bootstrap checks enabled;
diagnose startup failures from the logs.

```bash
docker volume create umamao_sonar_data
docker volume create umamao_sonar_logs
docker volume create umamao_sonar_extensions

docker run -d --name umamao-sonarqube \
  --restart unless-stopped \
  --publish 127.0.0.1:9000:9000 \
  --ulimit nofile=131072:131072 \
  --ulimit nproc=8192:8192 \
  --mount type=volume,source=umamao_sonar_data,target=/opt/sonarqube/data \
  --mount type=volume,source=umamao_sonar_logs,target=/opt/sonarqube/logs \
  --mount type=volume,source=umamao_sonar_extensions,target=/opt/sonarqube/extensions \
  sonarqube:26.11.0.134175-community

docker logs --tail 100 umamao-sonarqube
curl --fail http://127.0.0.1:9000/api/system/status
```

Wait for status `UP`. Open [the local dashboard](http://127.0.0.1:9000), sign in with the
initial `admin` / `admin` credentials, and change the password immediately. Create a local
project with key `umamao` and generate an expiring project analysis token. Keep tokens out of
Git, chat, and command-line arguments.

The server port is bound to loopback for local use. Reuse an existing container with
`docker start umamao-sonarqube`; running the creation command again with the same name fails.
Use `docker stop umamao-sonarqube` to stop it while retaining its volumes. Volume-pruning or
volume-deletion commands can destroy its data.

Sources: [verified image tags](https://hub.docker.com/_/sonarqube/tags),
[container setup and H2's test-only use](https://docs.sonarsource.com/sonarqube-community-build/server-installation/from-docker-image/set-up-and-start-container),
[persistent volumes](https://docs.sonarsource.com/sonarqube-community-build/server-installation/from-docker-image/prepare-installation),
[initial login](https://docs.sonarsource.com/sonarqube-community-build/try-out-sonarqube).

### Existing native ZIP installation on openSUSE

SonarQube Community Build 26.x requires a **full JDK**, not just a JRE. For the Java 25
installation used on the original machine, install the development package and verify it:

```bash
sudo zypper install --no-recommends java-25-openjdk-devel
javac -version
test -f /usr/lib64/jvm/java-25-openjdk-25/lib/libattach.so
```

The startup error `UnsatisfiedLinkError: no attach in java.library.path` was reproduced with
the runtime packages alone. Installing the development package supplied `libattach.so` and
allowed Elasticsearch and SonarQube to start. In this test, the removed-locale and vector API
warnings remained non-fatal; no bootstrap checks needed to be disabled.

Use the actual extracted installation path. For example, in your terminal:

```bash
umamao_sonar_dir="$HOME/Downloads/sonarqube-26.11.0.134175"
SONAR_WEB_HOST=127.0.0.1 \
SONAR_JAVA_PATH=/usr/lib64/jvm/java-25-openjdk-25/bin/java \
  "$umamao_sonar_dir/bin/linux-x86-64/sonar.sh" console
```

Keep that terminal open, or use `sonar.sh start` from your own terminal for background mode.
The launcher's `Started` message alone does not prove readiness: check
`http://127.0.0.1:9000/api/system/status` for `UP`. The same kernel limits, local-use H2
restriction, initial login, and scanner steps apply. ZIP installation remains available in
this release; upstream plans to remove it in a future release.

Sources: [server host requirements](https://docs.sonarsource.com/sonarqube-community-build/server-installation/server-host-requirements),
[JDK requirement and ZIP deprecation](https://docs.sonarsource.com/sonarqube-community-build/server-update-and-maintenance/release-notes).

### Install a scanner and submit analysis when source code exists

Download **SonarScanner CLI 8.1.0.6389** for your OS/CPU from the
[official scanner page](https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/scanners/sonarscanner).
Extract it into a user-owned tools directory and add its `bin` directory to PATH. The
platform-specific distributions include a JRE; the generic distribution has separate Java
requirements. Verify with `sonar-scanner --version`.

The repository already has `sonar-project.properties` for the `umamao` project and
`coverage/lcov.info`. Inspect its source and test paths against the current project layout before
scanning. SonarScanner imports coverage; run `npm run test:coverage` first to generate the report.
Keep `.scannerwork/` out of Git using the repository or local exclude file.

From the project root, supply the token interactively in Bash:

```bash
export SONAR_HOST_URL=http://127.0.0.1:9000
read -r -s -p 'Sonar project analysis token: ' SONAR_TOKEN
printf '\n'
export SONAR_TOKEN
sonar-scanner -Dsonar.qualitygate.wait=true
unset SONAR_TOKEN
```

Inspect the submitted analysis and Quality Gate in the dashboard. Waiting for the gate makes
the command fail if the gate fails; a successful upload alone is not the final gate result.
For a shared Community Build project, submit the baseline from the agreed main branch so a
feature checkout does not replace the shared main-branch analysis.

Sources: [scanner authentication parameters](https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/analysis-parameters/parameters-not-settable-in-ui),
[waiting for the Quality Gate](https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/ci-integration/overview).

### Optional Codex integration and CI

The **SonarQube plugin** and **SonarQube CLI** are separate from the scanner. Install the plugin
from the directory if available, then install the CLI using its
[official OS-specific instructions](https://github.com/SonarSource/sonarqube-cli#quick-start).
Record `sonar --version`. For example, the documented Homebrew command is
`brew install sonarqube-cli`.

Run authentication yourself in a terminal, then configure Codex integration:

```bash
sonar auth login --server http://127.0.0.1:9000
sonar auth status
sonar integrate codex --non-interactive
```

Review the proposed machine-wide integration and hooks. Keep a container runtime running for
MCP tools, restart the agent, and verify the connection. A project analysis token and a user
token used to browse/query SonarQube serve different purposes. Use the permissions required by
the selected integration. CLI/MCP tools running in another container must reach the server
through the Docker host or a shared network; their `localhost` is not the host's loopback.

Read-only project/issue access and analysis submission are distinct capabilities. Cloud-only
local analysis or other paid features must not be assumed to work on Community Build.
Sources: [SonarQube CLI](https://github.com/SonarSource/sonarqube-cli),
[SonarQube MCP setup](https://github.com/SonarSource/sonarqube-mcp-server#quick-setup).

For CI, run the selected tests/build first, import their coverage, and submit analysis from a
trusted job with the token in the runner's secret store. A GitHub-hosted runner cannot reach
your laptop's `127.0.0.1`; it needs an accessible team server or a deliberately configured
isolated runner. Community Build's native branch/pull-request capabilities differ from paid
editions: use main-branch analysis for this baseline rather than promising per-PR decoration.
Review and pin CI actions when the actual workflow is implemented. See the
[official product distinction](https://github.com/SonarSource/sonarqube#readme).

## 9. Worktrees, verification, and maintenance

Before using a new worktree or another workspace for this existing project, synchronize the
primary checkout's **complete `.agents/` tree**, including assets, scripts, references, rules,
workflows, and licenses. Git does not transfer ignored files. Copy missing files, synchronize
source updates only where the destination has no local edits, and preserve/report conflicts.
Verify every copied file against the primary source. Do not use `--delete`, overwrite edited
skills, or download replacement skills when the primary copies are available. If the primary
is unavailable, report that limitation before task work. Skip copying in the primary checkout.

Final checks on a new machine:

- The intended Git branch contains the adopted constitution, and setup left it unchanged.
- Spec Kit's resolver and all required skills are present; the active scaffold matches the
  adopted version and preserves project overrides.
- Graphify can query an existing graph or build a new one; `graphify hook status` reports the
  expected hooks and merge driver in this checkout.
- Ponytail, Impeccable, and the eight project skills appear in Codex; hook trust is reviewed.
- If SonarQube is enabled, its status is `UP`; an analysis of actual application source reaches
  the project dashboard and its gate result is checked.
- `git status --short` contains only intended shared changes. Review local ignore rules for
  `.agents/`, `.codex/`, and `.scannerwork/`; use `.git/info/exclude` for per-checkout exclusions
  if the cloned branch does not yet include the team's ignore rules.

Record tool/plugin versions and source revisions when upgrading. Preserve the constitution and
specifications, compare template changes, and re-run the relevant checks. Add application start
and build commands when those parts of the stack are selected.

## Verification scope of this guide

The Spec Kit recovery commands were exercised offline in a temporary fixture, including two
copy passes with an existing constitution, a modified template, and a destination-only skill.
All were preserved. A separate fixture confirmed that integration refresh restores missing
Codex skills while preserving the constitution; `install` alone was confirmed to be a no-op
when Codex is already registered. Local CLI help, installed versions, the project skill
inventory, and npm package metadata were inspected. Documentation links support the other steps.
Full fresh-machine installation, plugin authentication/trust, Docker startup, and a live
SonarQube scan were not executed as part of writing this guide.

A subsequent native-installation check on 2026-11-06 reproduced the missing attach-library
failure, then verified startup after installing the full JDK (OpenJDK 25.0.5). SonarQube
26.11.0.134175 reported `UP`, its dashboard returned HTTP 200, and its project listing returned
HTTP 401 without authentication. These checks verify server startup and basic HTTP behavior;
an authenticated project scan and Quality Gate result remain untested.
