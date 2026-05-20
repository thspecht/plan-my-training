import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { SchedulePage } from "../SchedulePage";

vi.mock("@/api/generated", () => ({
  getPrograms: vi.fn(),
}));

import { getPrograms } from "@/api/generated";

const mockPrograms = [
  {
    id: "p1",
    name: "Push Pull Legs",
    trainingDaysPerWeek: 6,
    routines: [
      { id: "r1", name: "Push", exercises: [{ id: "re1", exerciseId: "ex1", exerciseName: "Bench Press", sets: 4, reps: 8 }] },
      { id: "r2", name: "Pull", exercises: [{ id: "re2", exerciseId: "ex2", exerciseName: "Barbell Row", sets: 4, reps: 8 }] },
      { id: "r3", name: "Legs", exercises: [{ id: "re3", exerciseId: "ex3", exerciseName: "Squat", sets: 5, reps: 5 }] },
    ],
  },
];

function renderSchedulePage() {
  return render(
    <MemoryRouter>
      <SchedulePage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getPrograms).mockResolvedValue({ data: mockPrograms, status: 200, headers: new Headers() });
});

describe("SchedulePage", () => {
  it("renders all 7 days of the week", async () => {
    renderSchedulePage();

    await waitFor(() => {
      expect(screen.getByText("Monday")).toBeInTheDocument();
    });

    expect(screen.getByText("Tuesday")).toBeInTheDocument();
    expect(screen.getByText("Wednesday")).toBeInTheDocument();
    expect(screen.getByText("Thursday")).toBeInTheDocument();
    expect(screen.getByText("Friday")).toBeInTheDocument();
    expect(screen.getByText("Saturday")).toBeInTheDocument();
    expect(screen.getByText("Sunday")).toBeInTheDocument();
  });

  it("distributes routines across training days", async () => {
    renderSchedulePage();

    await waitFor(() => {
      expect(screen.getByText("Monday")).toBeInTheDocument();
    });

    expect(screen.getAllByText("Push").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Pull").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Legs").length).toBeGreaterThanOrEqual(1);
  });

  it("shows REST on non-training days", async () => {
    renderSchedulePage();

    await waitFor(() => {
      expect(screen.getByText("Monday")).toBeInTheDocument();
    });

    expect(screen.getByText("REST")).toBeInTheDocument();
  });

  it("shows exercises within training day cards", async () => {
    renderSchedulePage();

    await waitFor(() => {
      expect(screen.getAllByText("Bench Press").length).toBeGreaterThanOrEqual(1);
    });

    expect(screen.getAllByText("Barbell Row").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Squat").length).toBeGreaterThanOrEqual(1);
  });

  it("shows empty state when no programs exist", async () => {
    vi.mocked(getPrograms).mockResolvedValue({ data: [], status: 200, headers: new Headers() });

    renderSchedulePage();

    await waitFor(() => {
      expect(screen.getByText("No programs available to schedule.")).toBeInTheDocument();
    });
  });
});
