import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MesocyclePage } from "../MesocyclePage";

vi.mock("@/api/generated", () => ({
  getPrograms: vi.fn(),
  generateMesocycle: vi.fn(),
}));

import { getPrograms, generateMesocycle } from "@/api/generated";
import type {MesocycleDto} from "@/api/model";

const mockPrograms = [
  { id: "p1", name: "Push Pull Legs", trainingDaysPerWeek: 6, routines: [] },
  { id: "p2", name: "Upper Lower", trainingDaysPerWeek: 4, routines: [] },
];

const mockMesocycle: MesocycleDto = {
  id: "meso-1",
  programId: "p1",
  programName: "Push Pull Legs",
  weeks: 4,
  startingMultiplier: 1.0,
  weeklyIncrement: 0.1,
  includeDeload: true,
  weekPlan: [
    { weekNumber: 1, volumeMultiplier: 1.0, isDeload: false, projectedVolume: [{ muscleGroup: "CHEST", volume: 10.0 }] },
    { weekNumber: 2, volumeMultiplier: 1.1, isDeload: false, projectedVolume: [{ muscleGroup: "CHEST", volume: 11.0 }] },
    { weekNumber: 3, volumeMultiplier: 1.2, isDeload: false, projectedVolume: [{ muscleGroup: "CHEST", volume: 12.0 }] },
    { weekNumber: 4, volumeMultiplier: 0.5, isDeload: true, projectedVolume: [{ muscleGroup: "CHEST", volume: 5.0 }] },
  ],
};

function renderMesocyclePage() {
  return render(
    <MemoryRouter>
      <MesocyclePage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getPrograms).mockResolvedValue({ data: mockPrograms, status: 200, headers: new Headers() });
  vi.mocked(generateMesocycle).mockResolvedValue({ data: mockMesocycle, status: 200, headers: new Headers() });
});

describe("MesocyclePage", () => {
  it("renders program selection and form controls", async () => {
    renderMesocyclePage();
    await waitFor(() => {
      expect(screen.getByText("Mesocycle Planner")).toBeInTheDocument();
      expect(screen.getByText("Generate Mesocycle")).toBeInTheDocument();
    });
  });

  it("displays week plan after generating mesocycle", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderMesocyclePage();

    await waitFor(() => expect(screen.getByText("Generate Mesocycle")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => expect(screen.getByText("Generate Mesocycle")).toBeInTheDocument());
    await user.click(screen.getByText("Generate Mesocycle"));

    await waitFor(() => {
      expect(screen.getByText("Push Pull Legs — 4-Week Mesocycle")).toBeInTheDocument();
      expect(screen.getByText("Week 1")).toBeInTheDocument();
      expect(screen.getByText("Week 4")).toBeInTheDocument();
      expect(screen.getByText("Deload")).toBeInTheDocument();
    });
  });

  it("shows volume multiplier percentages for each week", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderMesocyclePage();

    await waitFor(() => expect(screen.getByText("Generate Mesocycle")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => expect(screen.getByText("Generate Mesocycle")).toBeInTheDocument());
    await user.click(screen.getByText("Generate Mesocycle"));

    await waitFor(() => {
      expect(screen.getByText(/100%/)).toBeInTheDocument();
      expect(screen.getByText(/120%/)).toBeInTheDocument();
      expect(screen.getByText(/50%/)).toBeInTheDocument();
    });
  });
});
