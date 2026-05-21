import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { RoutinesPage } from "../RoutinesPage";

vi.mock("@/api/generated", () => ({
  getRoutines: vi.fn(),
  getExercises: vi.fn(),
  createRoutine: vi.fn(),
  deleteRoutine: vi.fn(),
  updateRoutine: vi.fn(),
  addExerciseToRoutine: vi.fn(),
  removeExerciseFromRoutine: vi.fn(),
  reorderRoutineExercises: vi.fn(),
  getRoutineVolume: vi.fn(),
}));

import { getRoutines, getExercises, getRoutineVolume } from "@/api/generated";
import type {ExerciseDto} from "@/api/model";

const mockRoutines = [
  {
    id: "r1",
    name: "Push Day",
    exercises: [
      { id: "re-1", exerciseId: "ex-1", exerciseName: "Bench Press", sets: 4, reps: 8 },
      { id: "re-2", exerciseId: "ex-2", exerciseName: "Overhead Press", sets: 3, reps: 10 },
      { id: "re-3", exerciseId: "ex-3", exerciseName: "Tricep Pushdown", sets: 3, reps: 12 },
    ],
  },
];

const mockExercises: ExerciseDto[] = [
  { id: "ex-1", name: "Bench Press", equipment: "BARBELL", muscleGroups: [{ muscleGroup: "CHEST", effectiveness: "FULL" }] },
  { id: "ex-2", name: "Overhead Press", equipment: "BARBELL", muscleGroups: [{ muscleGroup: "FRONT_DELT", effectiveness: "FULL" }] },
  { id: "ex-3", name: "Tricep Pushdown", equipment: "CABLE", muscleGroups: [{ muscleGroup: "TRICEPS", effectiveness: "FULL" }] },
];

function renderRoutinesPage() {
  return render(
    <MemoryRouter>
      <RoutinesPage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getRoutines).mockResolvedValue({ data: mockRoutines, status: 200, headers: new Headers() });
  vi.mocked(getExercises).mockResolvedValue({ data: mockExercises, status: 200, headers: new Headers() });
  vi.mocked(getRoutineVolume).mockResolvedValue({ data: [], status: 200, headers: new Headers() });
});

describe("RoutinesPage - Drag and Drop", () => {
  it("renders exercises in order with drag handles", async () => {
    renderRoutinesPage();

    await waitFor(() => {
      expect(screen.getByText("Bench Press")).toBeInTheDocument();
    });

    expect(screen.getByText("Overhead Press")).toBeInTheDocument();
    expect(screen.getByText("Tricep Pushdown")).toBeInTheDocument();

    const gripIcons = document.querySelectorAll("[data-testid='drag-handle'], .lucide-grip-vertical");
    expect(gripIcons.length).toBeGreaterThanOrEqual(3);
  });

  it("renders routine with all exercise details", async () => {
    renderRoutinesPage();

    await waitFor(() => {
      expect(screen.getByText("Push Day")).toBeInTheDocument();
    });

    expect(screen.getByText("Bench Press")).toBeInTheDocument();
    expect(screen.getByText(/4/)).toBeInTheDocument();
    expect(screen.getByText(/8/)).toBeInTheDocument();
  });

  it("shows empty state when routine has no exercises", async () => {
    vi.mocked(getRoutines).mockResolvedValue({
      data: [{ id: "r-empty", name: "Empty Routine", exercises: [] }],
      status: 200,
      headers: new Headers(),
    });

    renderRoutinesPage();

    await waitFor(() => {
      expect(screen.getByText("Empty Routine")).toBeInTheDocument();
    });

    expect(screen.getByText("No exercises added yet")).toBeInTheDocument();
  });
});
