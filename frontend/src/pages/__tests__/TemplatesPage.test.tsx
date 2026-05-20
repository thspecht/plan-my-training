import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { TemplatesPage } from "../TemplatesPage";

vi.mock("@/api/generated", () => ({
  getTemplates: vi.fn(),
  importTemplate: vi.fn(),
}));

import { getTemplates, importTemplate } from "@/api/generated";

const mockTemplates = [
  {
    id: "ppl",
    name: "Push Pull Legs",
    description: "Classic 6-day split targeting push muscles, pull muscles, and legs separately.",
    trainingDaysPerWeek: 6,
    routines: [
      { name: "Push", exercises: [{ exerciseName: "Bench Press", sets: 4, reps: 8 }, { exerciseName: "Overhead Press", sets: 3, reps: 10 }] },
      { name: "Pull", exercises: [{ exerciseName: "Barbell Row", sets: 4, reps: 8 }] },
      { name: "Legs", exercises: [{ exerciseName: "Squat", sets: 5, reps: 5 }] },
    ],
  },
  {
    id: "upper-lower",
    name: "Upper Lower",
    description: "4-day split alternating upper and lower body workouts.",
    trainingDaysPerWeek: 4,
    routines: [
      { name: "Upper", exercises: [{ exerciseName: "Bench Press", sets: 4, reps: 8 }] },
      { name: "Lower", exercises: [{ exerciseName: "Squat", sets: 4, reps: 8 }] },
    ],
  },
];

function renderTemplatesPage() {
  return render(
    <MemoryRouter>
      <TemplatesPage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getTemplates).mockResolvedValue({ data: mockTemplates, status: 200, headers: new Headers() });
  vi.mocked(importTemplate).mockResolvedValue({ data: { id: "new-program-id", name: "Push Pull Legs", trainingDaysPerWeek: 6 }, status: 201, headers: new Headers() });
});

describe("TemplatesPage", () => {
  it("renders template cards with names and descriptions", async () => {
    renderTemplatesPage();

    await waitFor(() => {
      expect(screen.getByText("Push Pull Legs")).toBeInTheDocument();
    });

    expect(screen.getByText("Upper Lower")).toBeInTheDocument();
    expect(screen.getByText(/Classic 6-day split/)).toBeInTheDocument();
    expect(screen.getByText(/4-day split alternating/)).toBeInTheDocument();
  });

  it("shows training days per week for each template", async () => {
    renderTemplatesPage();

    await waitFor(() => {
      expect(screen.getByText("6 days/week")).toBeInTheDocument();
    });

    expect(screen.getByText("4 days/week")).toBeInTheDocument();
  });

  it("displays routine names and exercise counts", async () => {
    renderTemplatesPage();

    await waitFor(() => {
      expect(screen.getByText("Push")).toBeInTheDocument();
    });

    expect(screen.getByText("Pull")).toBeInTheDocument();
    expect(screen.getByText("Legs")).toBeInTheDocument();
    expect(screen.getByText("Upper")).toBeInTheDocument();
    expect(screen.getByText("Lower")).toBeInTheDocument();
    expect(screen.getByText("2 exercises")).toBeInTheDocument();
    expect(screen.getAllByText("1 exercises").length).toBeGreaterThanOrEqual(1);
  });

  it("imports a template and shows success state", async () => {
    renderTemplatesPage();

    await waitFor(() => {
      expect(screen.getAllByText("Import Program").length).toBe(2);
    });

    fireEvent.click(screen.getAllByText("Import Program")[0]);

    await waitFor(() => {
      expect(importTemplate).toHaveBeenCalledWith("ppl");
    });

    await waitFor(() => {
      expect(screen.getByText("Imported")).toBeInTheDocument();
    });
  });

  it("shows loading skeleton initially", () => {
    vi.mocked(getTemplates).mockReturnValue(new Promise(() => {}));

    renderTemplatesPage();

    expect(screen.queryByText("Push Pull Legs")).not.toBeInTheDocument();
  });
});
