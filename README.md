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
- [x] Write unit tests for volume calculations
- [x] Write black-box API integration tests (Exercise, Routine, Volume endpoints)

**Learning goals:** Business logic in service classes, unit testing with JUnit 5, test-driven development, separation of concerns, `@SpringBootTest` integration testing with `TestRestTemplate`

---

### Phase 6: React Frontend Setup
**Status: NOT STARTED**

Bootstrap the frontend project.

- [ ] Create React app with Vite + TypeScript
- [ ] Install and configure Tailwind CSS
- [ ] Install and configure shadcn/ui
- [ ] Set up project structure (components, pages, api layer)
- [ ] Create API client module pointing to `localhost:8080`
- [ ] Verify frontend runs and can reach backend

**Learning goals:** Modern frontend tooling (Vite), TypeScript basics, component architecture, API abstraction layer

---

### Phase 7: Frontend Features
**Status: NOT STARTED**

Build the user-facing screens.

- [ ] Exercise list view (browse, search, filter)
- [ ] Exercise detail/edit view with muscle group ratings
- [ ] Routine builder (create routine, add exercises, set reps/sets)
- [ ] Volume dashboard (per routine, per week, per muscle group)

**Learning goals:** React state management, data fetching patterns, TypeScript interfaces, reusable components

---

### Phase 8: Electron Shell
**Status: NOT STARTED**

Package everything into a desktop application.

- [ ] Initialize Electron project
- [ ] Configure Electron to spawn Spring Boot JAR as child process
- [ ] Load React frontend in Electron BrowserWindow
- [ ] Handle app lifecycle (startup, shutdown, error recovery)
- [ ] Package for macOS

**Learning goals:** Node.js child processes, IPC (Inter-Process Communication), app lifecycle management, desktop packaging

---

### Phase 9: iCloud Integration
**Status: NOT STARTED**

Enable cross-device sync via iCloud Drive.

- [ ] Detect iCloud Drive path on macOS
- [ ] Configure SQLite database path to iCloud location
- [ ] Handle cases where iCloud is not available (fallback to local)
- [ ] Document sync limitations and conflict handling

**Learning goals:** Platform-specific file paths, graceful degradation, configuration profiles

---

## Current Status

**Active Phase:** All backend phases (1–5) COMPLETE. Effectiveness enum refactoring COMPLETE. Black-box API tests COMPLETE. Ready to begin Phase 6 (React Frontend Setup).

**What's done:** Full backend complete. REST API for exercises, routines, and volume calculations. All entities use UUIDs. Muscle group effectiveness uses a type-safe `Effectiveness` enum. Integration tests verify all endpoints as a black box (22 tests total).

**Next step:** Phase 6 — Bootstrap the React frontend with Vite, TypeScript, Tailwind, and shadcn/ui.

**Last Updated:** 2026-05-19
