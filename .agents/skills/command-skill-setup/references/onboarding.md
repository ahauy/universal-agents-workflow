# Project onboarding

Use this protocol for first-time onboarding or updating project workspace setup.
Read only the relevant section; reuse already confirmed setup choices.

## 1. Discover existing evidence

Inspect root/workspace manifests and lockfiles to identify languages, frameworks,
package manager, databases, container tooling, test runners and linters. Examples:
`package.json`/`tsconfig.json`, `pyproject.toml`/`requirements.txt`, `go.mod`,
`Cargo.toml`, `pom.xml`/`build.gradle`, Flutter/Swift manifests, Prisma schema,
and Docker/Compose files. Do not infer a stack when no marker matches.

Read repository docs for terminology, components and existing conventions. Inspect
Git branch/remote and issue-tracker convention when present; read-only discovery
does not authorize Git writes or issue creation. A `.git` file can identify a worktree.

## 2. Prepare project context and ADRs safely

Read existing `CONTEXT.md` and `adr/` before writing. Preserve custom text and
accepted ADRs. Add only confirmed facts from manifests, README and owner evidence
to the relevant component/terminology sections; do not regenerate the document.
Fill a recognized placeholder only with established facts, retaining unrelated
sections. For conflicting terminology or ambiguous content, ask rather than
replace it.

Create missing `CONTEXT.md` from the framework template with confirmed facts and
leave unknown business content unresolved. Ensure `adr/` and its `adr-template.md`
exist; copy the verified template only when absent. Do not replace an existing
template or record an architectural choice that has not been made. If recording
adoption of ADRs is needed, create a new unused numbered file only for that
confirmed decision; never reuse or overwrite an existing decision path.

## 3. Apply only the confirmed Git tracking mode

Preserve existing ignore entries; append only missing relevant entries. Never
rewrite ignore files or change a previously confirmed mode as a side effect.
Use the project's installer mode contract instead of inventing different coverage:

- **Team**: keep framework files shared; ignore temporary hook logs/caches if needed.
- **Local-only**: add framework paths to `.gitignore`.
- **Stealth**: use `.git/info/exclude`; leave `.gitignore` unchanged.
- **Hybrid**: share `CONTEXT.md`, `adr/` and `.specify/`; ignore the framework engine/rules.

If the mode is unknown, obtain the choice before editing ignore configuration.
These selections do not authorize `git add`, `git commit`, `git push` or modifying
Git history.

## 4. Optional external Agent Skills & MCPs

UAW ships as a stack-agnostic workflow engine (no bundled language pack catalog).
If the owner explicitly wants domain/framework skills or an optional MCP server
(such as `code-review-graph`), check prerequisites first and obtain explicit
approval before installing anything or editing project-local MCP configs. Never
install global tools silently or copy unverified files into `.agents/skills/`.

## 5. Verify and report

Check preserved `CONTEXT.md`/ADRs and ignore content. Report detected stack,
package manager, test/lint tools, Git branch/remote/tracking mode, context/ADR
changes, and the next step:
- **Greenfield / new projects**: recommend `/command-project-foundation` (Phase 0 Gate 0 inception) before `/command-generate-backlog`; when CI/CD or DevOps setup is missing, recommend `/command-devops` after the stack/targets are confirmed.
- **Existing / brownfield requests**: recommend `intake-classifier` or `skills-index`; if CI/CD, container, IaC, or observability setup is missing or needs review, recommend `/command-devops`.
