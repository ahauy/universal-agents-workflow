---
invocation: model
name: codebase-design
description: >
  MANDATORY when designing or refactoring module boundaries, service interfaces,
  domain logic, custom hooks, shared packages, or wiring automated polyglot
  architectural seam linters (dependency-cruiser, import-linter, depguard,
  pub(crate), ArchUnit). Shared vocabulary for deep modules, clean seams, and testability.
metadata:
  origin: mattpocock/skills (adapted)
---

# Codebase Design & Architectural Seam Enforcement

Design **deep modules**: rich behavior behind a compact interface at a clean seam, testable through that interface. Use this vocabulary wherever code is structured or refactored, and enforce module seams mechanically with language-native boundary linters.

## When to Activate

- Designing a new service, handler, utility module, hook, or shared package
- Refactoring shallow pass-through wrappers, anemic services, or scattered domain logic
- Placing seams (ports & adapters, third-party integrations, persistence) and reducing brittle mocks
- Wiring automated boundary verification (`dependency-cruiser`, `import-linter`, `depguard`, `pub(crate)`, ArchUnit)

## Glossary (Use Exact Terms)

- **Module**: Anything with an interface and an implementation (function, class, package, or slice). _Avoid_: component, service.
- **Interface**: Everything a caller must know to use the module (types, invariants, ordering, error modes, performance). _Avoid_: signature.
- **Implementation**: The body inside a module. Distinct from **Adapter** (the role fulfilling an interface at a seam).
- **Depth**: Leverage at the interface — capability exercised per unit of interface callers/tests must learn. **Deep** = small interface + rich behavior; **Shallow** = large interface + thin pass-through (avoid).
- **Seam** _(Feathers)_: The location where a module's interface lives so behavior can vary without editing callers.
- **Leverage & Locality**: Callers learn less while change/bugs/verification concentrate in one place.

## Design Principles

- **Depth belongs to the interface**: A deep module can have internal seams for its own tests while exposing one cohesive public entry point.
- **The deletion test**: Imagine deleting the module. If complexity vanishes, it was a shallow pass-through; if complexity spills across N callers, it earns its keep.
- **The interface is the test surface**: Callers and integration tests cross the same seam.
- **Two adapters make a real seam**: Do not introduce a seam/interface for a single implementation without real variation.
- **Testable interfaces**:
  1. Inject dependencies via parameters/constructors — never hardcode concrete external clients internally.
  2. Return new immutable values from pure calculations instead of mutating caller state or reading ambient clocks.
  3. Keep surface area small (e.g., one cohesive `publishDeck(deckId, authorId)` rather than leaking 5 lifecycle step methods).

## Polyglot Boundary-Linter Wiring (Automated Seam Enforcement)

Across all languages, enforce: (1) public entry points only, (2) private internals unimportable from outside, (3) acyclic dependency graph (DAG), (4) tests hitting the public interface.

1. **Detect stack** from workspace manifests (`package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, `pom.xml`/`build.gradle`).
2. **Wire matching seam checker** using configs from `optional-stack-skills/languages/<lang>/`:
   - **TypeScript / JavaScript (`dependency-cruiser`)**: install `dependency-cruiser` devDependency, copy `optional-stack-skills/languages/typescript/dependency-cruiser.config.cjs`, add `"check:deps": "depcruise src --config .dependency-cruiser.cjs"`, verify with `npm run check:deps`.
   - **Python (`import-linter` / `tach`)**: install `import-linter`, copy `optional-stack-skills/languages/python/.importlinter.ini`, verify layer contracts via `lint-imports`.
   - **Go (`internal/` + `depguard`)**: place private packages under `internal/` (compiler-enforced); merge `optional-stack-skills/languages/go/depguard.yaml` into `.golangci.yml` and run `golangci-lint run`.
   - **Rust (Cargo Workspace + `pub(crate)`)**: split crates under `crates/`, restrict internal items to `pub(crate)`/`pub(super)`, verify with `cargo check` (and optionally `cargo-deny`).
   - **Java / Kotlin (ArchUnit)**: add ArchUnit to `pom.xml`/`build.gradle` and add an architecture unit test enforcing package containment and layer direction.
3. **Verify rules bite** by running the checker and confirming clean pass (and failure on a forbidden cross-layer import).

## Rejected Framings

- Never measure depth as raw line-ratio (rewards padding); measure leverage at the interface.
- Never overload "boundary" for module seams — say **seam** or **interface**.

## Going Deeper

- **Deepening a cluster**: [DEEPENING.md](DEEPENING.md) — dependency categories, seam discipline, replace-don't-layer testing.
- **Comparing designs**: [DESIGN-IT-TWICE.md](DESIGN-IT-TWICE.md) — explore radically different interfaces and compare depth, locality, and seam placement.
