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

### Known Issues (Pre-existing)
- `RoutineApiTest.removeExerciseFromRoutine_removesIt` — test passes `exerciseId` but the API expects `routineExerciseId`; discovered when `useJUnitPlatform()` was added to Gradle (tests were previously not running)
