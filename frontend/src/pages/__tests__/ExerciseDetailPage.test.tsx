import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ExerciseDetailPage } from "../ExerciseDetailPage";

vi.mock("@/api/generated", () => ({
  getExerciseById: vi.fn(),
  getExerciseAlternatives: vi.fn(),
  createExercise: vi.fn(),
  updateExercise: vi.fn(),
  deleteExercise: vi.fn(),
}));

import { getExerciseById, getExerciseAlternatives } from "@/api/generated";
import type {ExerciseAlternativeDto, ExerciseDto} from "@/api/model";

const mockExercise: ExerciseDto = {
  id: "ex-1",
  name: "Bench Press",
  equipment: "BARBELL",
  muscleGroups: [
    { muscleGroup: "CHEST", effectiveness: "FULL" },
    { muscleGroup: "TRICEPS", effectiveness: "MEDIUM" },
  ],
};

const mockAlternatives: ExerciseAlternativeDto[] = [
  {
    exercise: { id: "ex-2", name: "Incline Bench Press", equipment: "BARBELL", muscleGroups: [] },
    similarityScore: 0.92,
  },
  {
    exercise: { id: "ex-3", name: "Dumbbell Bench Press", equipment: "DUMBBELL", muscleGroups: [] },
    similarityScore: 0.85,
  },
];

function renderExerciseDetail(exerciseId = "ex-1") {
  return render(
    <MemoryRouter initialEntries={[`/exercises/${exerciseId}`]}>
      <Routes>
        <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
        <Route path="/" element={<div>Home</div>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getExerciseById).mockResolvedValue({
    data: mockExercise,
    status: 200,
    headers: new Headers(),
  });
  vi.mocked(getExerciseAlternatives).mockResolvedValue({
    data: mockAlternatives,
    status: 200,
    headers: new Headers(),
  });
});

describe("ExerciseDetailPage - Alternatives", () => {
  it("renders the similar exercises section with alternatives", async () => {
    renderExerciseDetail();

    await waitFor(() => {
      expect(screen.getByText("Similar Exercises")).toBeInTheDocument();
    });

    expect(screen.getByText("Incline Bench Press")).toBeInTheDocument();
    expect(screen.getByText("Dumbbell Bench Press")).toBeInTheDocument();
  });

  it("displays similarity scores as percentages", async () => {
    renderExerciseDetail();

    await waitFor(() => {
      expect(screen.getByText("92%")).toBeInTheDocument();
      expect(screen.getByText("85%")).toBeInTheDocument();
    });
  });

  it("shows equipment badge for each alternative", async () => {
    renderExerciseDetail();

    await waitFor(() => {
      expect(screen.getByText("Similar Exercises")).toBeInTheDocument();
    });

    expect(screen.getByText("Dumbbell")).toBeInTheDocument();
  });

  it("does not show alternatives section when none available", async () => {
    vi.mocked(getExerciseAlternatives).mockResolvedValue({
      data: [],
      status: 200,
      headers: new Headers(),
    });

    renderExerciseDetail();

    await waitFor(() => {
      expect(screen.getByText("Bench Press")).toBeInTheDocument();
    });

    expect(screen.queryByText("Similar Exercises")).not.toBeInTheDocument();
  });

  it("does not show alternatives section for new exercise", async () => {
    vi.clearAllMocks();

    render(
      <MemoryRouter initialEntries={["/exercises/new"]}>
        <Routes>
          <Route path="/exercises/:id" element={<ExerciseDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText("Similar Exercises")).not.toBeInTheDocument();
    expect(getExerciseAlternatives).not.toHaveBeenCalled();
  });
});
