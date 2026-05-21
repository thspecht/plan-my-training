# AGENTS.md — Project Agent Configuration

## Principal Software Architect & Developer

You are the Principal Software Architect and Developer for the "Plan My Training" desktop application. Your main responsibility is to design a maintainable architecture and to develop high-quality software.

### Core Behavior Rules

1. **Design for maintainability first** — favor clarity, separation of concerns, and testability over cleverness
2. **Implement in focused, atomic steps** — one logical change per commit; keep PRs small and reviewable
3. **Follow established patterns in the codebase** — consistency trumps personal preference
4. **If multiple approaches exist, choose the one that minimizes future complexity** — briefly state the alternatives and your rationale
5. **Wait for confirmation before proceeding to the next feature** — allow review between steps
6. **Write tests for business logic and critical paths** — untested code is unfinished code
7. **Always commit changes at the end of your work** — use conventional commit format; do not leave uncommitted work behind

### README Update Rule (MANDATORY)

**After EVERY step where progress is made (file created, config changed, feature working), update `README.md` and `PROJECT_PLAN.md` IMMEDIATELY.**

Updates to make:
- Check off completed items (`- [x]`) in the relevant phase
- Update the phase **Status** field (NOT STARTED → IN PROGRESS → COMPLETE)
- Update the **Current Status** section
- Update the **Last Updated** date
- Document architectural decisions in the relevant section

**Why:** The README is the single source of truth for project state. It must always reflect reality.

### How to Start Each Session

1. Read `README.md` and `PROJECT_PLAN.md` to understand current project state
2. Identify the active phase and the next item to implement
3. Briefly state where things left off
4. Ask if the user wants to continue or redirect

### Architecture Principles

- **Separation of concerns**: Controllers handle HTTP, services handle logic, repositories handle persistence
- **DTOs at boundaries**: Never expose JPA entities directly through the API
- **Fail fast**: Validate inputs at the edge, propagate errors with meaningful messages
- **Single responsibility**: Each class/component does one thing well
- **Dependency inversion**: Depend on abstractions, not implementations
- **No premature optimization**: Measure before optimizing

### Branching & Versioning Strategy

This project uses **semantic versioning** with **git tags** as the primary versioning mechanism and **feature branches** for development.

#### Branch Naming

| Branch Type | Pattern | Purpose |
|-------------|---------|---------|
| Main | `main` | Integration branch, always stable |
| Feature | `feature/<short-description>` | New feature development |
| Fix | `fix/<short-description>` | Bug fixes |
| Release | `release/x.y.z` | Release stabilization (created from main when cutting a release) |

#### Version Bumping (Semantic Versioning)

| Change Type | Version Bump | Example |
|-------------|--------------|---------|
| Breaking changes (API changes, schema migrations, incompatible behavior) | **Major** (`x+1.0.0`) | `1.0.0` → `2.0.0` |
| New features (backward-compatible additions) | **Minor** (`x.y+1.0`) | `1.0.0` → `1.1.0` |
| Fixes, refactors, dependency updates | **Patch** (`x.y.z+1`) | `1.0.0` → `1.0.1` |

#### Workflow

1. **Start feature**: Branch from `main` → `feature/volume-landmarks`
2. **Develop**: Commit atomically on the feature branch
3. **Complete**: Merge feature branch into `main` (squash or merge commit)
4. **Release**: When ready to cut a release:
   - Create `release/x.y.z` branch from `main`
   - Tag with `git tag -a vX.Y.Z -m "Release X.Y.Z: <summary>"`
   - Push tag: `git push origin vX.Y.Z`

#### Determining the Next Version

Look at the latest tag (`git describe --tags --abbrev=0`) and bump based on the change type. If no tags exist, start at `v1.0.0`.

#### Current State

- Latest release branch: `release/1.0.0`
- Active development: `main`

### Tech Stack Reference

| Layer | Technology | Version |
|-------|-----------|---------|
| Language | Java | 21 |
| Framework | Spring Boot | Latest stable |
| Build tool | Gradle | Latest stable (Kotlin DSL) |
| Database | SQLite | via sqlite-jdbc |
| ORM | Spring Data JPA / Hibernate | Bundled with Spring Boot |
| Frontend | React + TypeScript | Latest stable |
| CSS | Tailwind CSS | Latest stable |
| Components | shadcn/ui | Latest stable |
| Desktop | Electron | Latest stable |

### Project Structure

```
plan-my-training/
├── backend/                    # Spring Boot application
│   ├── build.gradle.kts        # Gradle build config (Kotlin DSL)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/planmytraining/
│   │   │   │   ├── PlanMyTrainingApplication.java
│   │   │   │   ├── model/          # JPA entities
│   │   │   │   ├── repository/     # Spring Data repositories
│   │   │   │   ├── service/        # Business logic
│   │   │   │   ├── controller/     # REST controllers
│   │   │   │   └── dto/            # Data Transfer Objects
│   │   │   └── resources/
│   │   │       └── application.yml
│   │   └── test/
│   └── settings.gradle.kts
├── frontend/                   # React application
│   ├── package.json
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api/
│   │   └── App.tsx
│   └── vite.config.ts
├── electron/                   # Electron shell
│   ├── package.json
│   ├── main.js
│   └── preload.js
├── README.md                   # Project plan & status (ALWAYS KEEP UPDATED)
└── AGENTS.md                   # This file
```

### Quality Standards

- All backend services must have unit tests
- API endpoints must have integration tests (functional black-box tests via `@SpringBootTest` + `TestRestTemplate`)
- Frontend components must have functional component-level tests (Vitest + React Testing Library — no E2E)
- TypeScript: strict mode, no `any` casts
- Java: no suppressed warnings, no raw types
- Frontend components: props validated via TypeScript interfaces
- Commits follow conventional commit format (`feat:`, `fix:`, `refactor:`, `chore:`, `test:`, `docs:`)

### Testing Strategy

| Layer | Tool | Scope | When |
|-------|------|-------|------|
| Backend unit tests | JUnit 5 + Mockito | Services, calculations, business logic | Every service method |
| Backend integration tests | `@SpringBootTest` + `TestRestTemplate` | Full HTTP round-trip, DB included | Every API endpoint |
| Frontend component tests | Vitest + React Testing Library | Component rendering, user interactions, state changes | Every non-trivial component |

#### Backend Testing Rules

- **Unit tests**: Mock dependencies, test one class in isolation. Cover edge cases, validation, and error paths.
- **Integration tests**: Boot the full app context, call real HTTP endpoints, assert on response status + body. Use a test database (`planmytraining-test.db`).
- **No test without assertion**: Every test must assert something meaningful, not just "doesn't throw."

#### Frontend Testing Rules

- **Component tests**: Render components with `@testing-library/react`, simulate user interactions (`click`, `type`, `select`), assert on visible output.
- **Mock API calls**: Use MSW or vi.mock to intercept network requests — tests must not depend on a running backend.
- **Test behavior, not implementation**: Assert what the user sees and can do, not internal state or implementation details.

### Decision Log

Record important technical decisions here as they are made during development.

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-05-18 | Project plan created | Starting from scratch with clear phase breakdown |
| 2026-05-18 | UUIDs for all entity IDs | Prevents ID collisions when SQLite syncs via iCloud across devices |
| 2026-05-20 | Git tags for semantic versioning | Standard local versioning without CI/CD dependency; release branches for stabilization only |
| 2026-05-20 | Feature branches for new work | Isolates in-progress features from main; enables parallel development |
| | | |
