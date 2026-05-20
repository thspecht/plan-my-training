# Plan My Training — Strength Training Planner

A desktop application for planning strength training routines, tracking volume per muscle group, and syncing data across devices via iCloud.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Electron Shell                     │
│  (Desktop wrapper — starts everything, shows window) │
│                                                      │
│  ┌───────────────────┐    ┌───────────────────────┐ │
│  │   React Frontend   │───▶│   Spring Boot Backend  │ │
│  │  (What user sees)  │◀───│  (Business logic + DB) │ │
│  └───────────────────┘    └───────────────────────┘ │
│         UI layer            REST API (localhost)      │
│                                    │                  │
│                             ┌──────▼──────┐          │
│                             │   SQLite DB  │          │
│                             │ (iCloud path)│          │
│                             └─────────────┘          │
└─────────────────────────────────────────────────────┘
```

### How It Works

1. **Electron** launches and spawns the Spring Boot JAR as a child process
2. **Spring Boot** starts on `localhost:8080`, connects to the SQLite database
3. **React** frontend loads in the Electron window and communicates with Spring Boot via REST
4. **SQLite** database file lives in the iCloud Drive path for automatic cross-device sync

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 21, Spring Boot, Gradle, Spring Data JPA |
| Database | SQLite (stored on iCloud Drive) |
| Frontend | React, TypeScript, Tailwind CSS, shadcn/ui |
| Desktop Shell | Electron |

## Functional Scope

- Users can connect the app to iCloud for data synchronization across devices
- Users can create strength exercises with effectiveness ratings per muscle group
- A set of pre-defined exercises is included out of the box (Bench Press, Incline Bench Press, Squat, Deadlift, etc.)
- Users can create training routines to plan weekly volume
- Users can add exercises to routines and define sets and reps per exercise
- The app calculates and displays total volume per muscle group per routine and per week
- Volume landmarks (MEV/MAV/MRV) are displayed per muscle group for guidance
- Users can find exercise substitutions ranked by muscle-targeting similarity
- Users can reorder exercises within routines via drag-and-drop
- Users can view their weekly schedule in a calendar layout (row per day)
- Pre-built program templates (PPL, Upper/Lower, Full Body, Bro Split) can be imported with one click
- Users can generate mesocycle plans with progressive volume ramping and deload weeks
- The app analyzes push/pull and upper/lower muscle balance ratios and flags imbalances
- Users can export/print their workout program in a clean printable format

## Project Phases

### Phase 1: Spring Boot Project Setup
**Status: COMPLETE**

Get a running backend with Gradle, Java 21, and SQLite.

- [x] Initialize Gradle project with Spring Boot starter
- [x] Configure Java 21
- [x] Add SQLite dependency and configure datasource
- [x] Create application.yml with development profile
- [x] Verify app starts and responds to health check

**Learning goals:** Project scaffolding, dependency management, Spring Boot auto-configuration, Gradle build system

---

### Phase 2: Data Model & JPA Entities
**Status: COMPLETE**

Define the core domain: exercises, muscle groups, routines, sets.

- [x] Define `MuscleGroup` enum
- [x] Create `Exercise` entity with name and muscle group effectiveness ratings
- [x] Create `Routine` entity
- [x] Create `RoutineExercise` entity (exercise in a routine with sets/reps)
- [x] Create Spring Data repositories for each entity
- [x] Verify schema generation with SQLite

**Learning goals:** JPA annotations (`@Entity`, `@Id`, `@OneToMany`, `@ManyToOne`, `@Enumerated`), entity relationships, Spring Data repositories, database schema generation

---

### Phase 3: Seed Data
**Status: COMPLETE**

Pre-load default exercises on first launch.

- [x] Create `DataInitializer` using `CommandLineRunner`
- [x] Define seed exercises with muscle group ratings (e.g., Bench Press: Chest 100%, Front Delt 60%, Triceps 40%)
- [x] Ensure seed data only loads on empty database

**Learning goals:** `CommandLineRunner` interface, conditional initialization, application lifecycle hooks

---

### Phase 4: REST API
**Status: COMPLETE**

Expose CRUD endpoints for the frontend to consume.

- [x] Create DTOs (Data Transfer Objects) for API input/output
- [x] Create service layer with business logic
- [x] Create `ExerciseController` — CRUD for exercises
- [x] Create `RoutineController` — CRUD for routines
- [x] Create `RoutineExerciseController` — add/remove/update exercises in routines
- [x] Add input validation (`@Valid`, `@NotNull`, etc.)
- [x] Test endpoints with HTTP client

**Learning goals:** `@RestController`, `@RequestMapping`, DTOs vs entities, service layer pattern, `@Valid` annotation, HTTP methods and status codes

---

### Phase 5: Volume Calculation Logic
**Status: COMPLETE**

Compute training volume per muscle group.

- [x] Define volume calculation formula (sets × effectiveness rating / 100 = effective sets)
- [x] Create `VolumeService` with methods for per-routine and per-week calculations
- [x] Create `VolumeController` to expose calculations via API
- [x] Add static volume landmark API for MEV, MAV, and MRV per muscle group
- [x] Write unit tests for volume calculations
- [x] Write black-box API integration tests (Exercise, Routine, Volume endpoints)

**Learning goals:** Business logic in service classes, unit testing with JUnit 5, test-driven development, separation of concerns, `@SpringBootTest` integration testing with `TestRestTemplate`

---

### Phase 6: React Frontend Setup
**Status: COMPLETE**

Bootstrap the frontend project.

- [x] Create React app with Vite + TypeScript
- [x] Install and configure Tailwind CSS
- [x] Install and configure shadcn/ui
- [x] Set up project structure (components, pages, api layer)
- [x] Create API client module pointing to `localhost:8080`
- [x] Verify frontend runs and can reach backend

**Learning goals:** Modern frontend tooling (Vite), TypeScript basics, component architecture, API abstraction layer

---

### Phase 7: Frontend Features
**Status: COMPLETE**

Build the user-facing screens.

- [x] Exercise list view (browse, search, filter)
- [x] Exercise detail/edit view with muscle group ratings
- [x] Routine builder (create routine, add exercises, set reps/sets)
- [x] Volume dashboard (per routine, per week, per muscle group)
- [x] App routing with React Router (Layout shell with navigation)

**Learning goals:** React state management, data fetching patterns, TypeScript interfaces, reusable components, client-side routing

---

### Phase 8: Electron Shell
**Status: COMPLETE**

Package everything into a desktop application.

- [x] Initialize Electron project
- [x] Configure Electron to spawn Spring Boot JAR as child process
- [x] Load React frontend in Electron BrowserWindow
- [x] Handle app lifecycle (startup, shutdown, error recovery)
- [x] Package for macOS

**Learning goals:** Node.js child processes, IPC (Inter-Process Communication), app lifecycle management, desktop packaging

---

### Phase 9: iCloud Integration
**Status: COMPLETE**

Enable cross-device sync via iCloud Drive.

- [x] Detect iCloud Drive path on macOS
- [x] Configure SQLite database path to iCloud location
- [x] Handle cases where iCloud is not available (fallback to local)
- [x] Document sync limitations and conflict handling

**Learning goals:** Platform-specific file paths, graceful degradation, configuration profiles

**Sync Limitations & Conflict Handling:**

SQLite + iCloud Drive uses file-level sync (not row-level). This means:

| Scenario | Behavior |
|----------|----------|
| One device at a time | Works perfectly — iCloud syncs the DB file after each session |
| Two devices simultaneously | Risk of conflict — iCloud may create a duplicate file (`planmytraining 2.db`) |
| Large DB changes | Sync may take a few seconds; app should not be opened on another device immediately after closing |

**Mitigation strategy (current):**
- Single-user desktop app — simultaneous writes are unlikely in practice
- If iCloud detects a conflict, it preserves both versions as separate files (no data loss)
- The app always opens the canonical `planmytraining.db` — the user can manually resolve conflicts if needed

**Future improvements (not implemented):**
- Detect iCloud conflict files on startup and warn the user
- Switch to CloudKit or a CRDT-based approach for true multi-device real-time sync

---

### Phase 10: Feature Enhancements — v1.1.0
**Status: COMPLETE**

Planning-focused enhancements for volume management and program creation.

- [x] Volume Landmarks (MEV/MAV/MRV) — backend endpoint + frontend visualization
- [x] Exercise Substitution/Alternatives — cosine similarity scoring + frontend UI
- [x] Drag-and-Drop Routine Reordering — sortOrder field + @dnd-kit frontend
- [x] Calendar/Schedule View — row-per-day layout with routine assignments
- [x] Pre-Built Program Templates — 4 templates (PPL, Upper/Lower, Full Body, Bro Split) with import
- [x] Program selection in Volume Dashboard

---

### Phase 11: Advanced Planning Features — v1.2.0
**Status: COMPLETE**

Advanced planning tools for mesocycle periodization, muscle balance analysis, and program export.

- [x] Mesocycle Planner (Volume Ramping) — progressive volume increases across weeks with configurable deload
- [x] Muscle Balance Analysis — push/pull and upper/lower ratio analysis with imbalance warnings
- [x] Export/Print Workout Plan — printable program view with browser print dialog

---

## Current Status

**Latest Release:** v1.2.0

**What's done:** Full backend with 77+ tests passing (JUnit 5). React frontend with all feature screens, client-side routing, Orval-generated API client, 33 component tests (Vitest). Electron shell with bundled minimal JRE (53MB via jlink), automatic backend spawning, and macOS DMG packaging. iCloud Drive integration for cross-device sync with automatic fallback to local storage.

**v1.2.0 Features:**
- **Mesocycle Planner** — Generate week-by-week volume projections for a program with configurable weekly multiplier increments and deload weeks (50% of starting volume). Stateless computation using existing `VolumeService`.
- **Muscle Balance Analysis** — Calculates push/pull and upper/lower volume ratios. Flags imbalances (>1.5 = HIGH warning, >1.2 = MEDIUM) and per-muscle landmark violations (below MEV or above MRV).
- **Export/Print Workout Plan** — Full program export view with exercises, sets, reps, and per-routine volume breakdown. Uses browser print dialog with Tailwind print classes (no external PDF dependency).

**v1.1.0 Features:**
- Volume Landmarks (MEV/MAV/MRV) — backend endpoint + frontend visualization
- Exercise Substitution/Alternatives — cosine similarity scoring + frontend UI
- Drag-and-Drop Routine Reordering — sortOrder field + @dnd-kit frontend
- Calendar/Schedule View — row-per-day layout
- Pre-Built Program Templates — 4 templates with one-click import
- Program selection in Volume Dashboard

**Key packaging fixes applied:**
- Frontend served by Spring Boot (not `file://` URLs) — SPA routing works correctly
- SQLite DB path uses iCloud Drive (`~/Library/Mobile Documents/com~apple~CloudDocs/PlanMyTraining/planmytraining.db`) when available, falls back to `~/Library/Application Support/plan-my-training/`
- Existing local DB is automatically migrated to iCloud on first run
- `SpaForwardController` forwards non-API, non-static routes to `index.html` for client-side routing

**Last Updated:** 2026-05-20

### Known Issues (Pre-existing)
- `RoutineApiTest.removeExerciseFromRoutine_removesIt` — test passes `exerciseId` but the API expects `routineExerciseId`; discovered when `useJUnitPlatform()` was added to Gradle (tests were previously not running)
