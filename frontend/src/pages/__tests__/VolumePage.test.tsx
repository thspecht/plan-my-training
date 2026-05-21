import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { VolumePage } from "../VolumePage";

vi.mock("@/api/generated", () => ({
  getRoutines: vi.fn(),
  getPrograms: vi.fn(),
  getVolumeLandmarks: vi.fn(),
  getRoutineVolume: vi.fn(),
  getWeeklyVolume: vi.fn(),
  getProgramVolume: vi.fn(),
}));

import { getRoutines, getPrograms, getVolumeLandmarks, getRoutineVolume } from "@/api/generated";
import type {MuscleGroupVolumeDto, VolumeLandmarkDto} from "@/api/model";

const mockRoutines = [
  { id: "r1", name: "Push Day", exercises: [] },
  { id: "r2", name: "Pull Day", exercises: [] },
];

const mockLandmarks: VolumeLandmarkDto[] = [
  { muscleGroup: "CHEST", mev: 8, mav: 14, mrv: 20 },
  { muscleGroup: "TRICEPS", mev: 4, mav: 10, mrv: 14 },
  { muscleGroup: "FRONT_DELT", mev: 4, mav: 10, mrv: 16 },
];

const mockVolumes: MuscleGroupVolumeDto[] = [
  { muscleGroup: "CHEST", volume: 12 },
  { muscleGroup: "TRICEPS", volume: 3 },
  { muscleGroup: "FRONT_DELT", volume: 18 },
];

const mockPrograms = [
  { id: "p1", name: "PPL Program", trainingDaysPerWeek: 6, routines: mockRoutines },
];

function renderVolumePage() {
  return render(
    <MemoryRouter>
      <VolumePage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getRoutines).mockResolvedValue({ data: mockRoutines, status: 200, headers: new Headers() });
  vi.mocked(getPrograms).mockResolvedValue({ data: mockPrograms, status: 200, headers: new Headers() });
  vi.mocked(getVolumeLandmarks).mockResolvedValue({ data: mockLandmarks, status: 200, headers: new Headers() });
  vi.mocked(getRoutineVolume).mockResolvedValue({ data: mockVolumes, status: 200, headers: new Headers() });
});

describe("VolumePage", () => {
  it("renders routine selection buttons after loading", async () => {
    renderVolumePage();
    await waitFor(() => {
      expect(screen.getByText("Push Day")).toBeInTheDocument();
      expect(screen.getByText("Pull Day")).toBeInTheDocument();
    });
  });

  it("shows volume bars with zone labels when a routine is selected", async () => {
    const user = userEvent.setup();
    renderVolumePage();

    await waitFor(() => expect(screen.getByText("Push Day")).toBeInTheDocument());
    await user.click(screen.getByText("Push Day"));

    await waitFor(() => {
      expect(screen.getByText("Chest")).toBeInTheDocument();
      expect(screen.getByText("12.0 sets")).toBeInTheDocument();
    });

    expect(screen.getByText("Optimal")).toBeInTheDocument();
    expect(screen.getAllByText("Below MEV").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Above MRV").length).toBeGreaterThanOrEqual(1);
  });

  it("displays landmark markers (MEV/MAV/MRV labels)", async () => {
    const user = userEvent.setup();
    renderVolumePage();

    await waitFor(() => expect(screen.getByText("Push Day")).toBeInTheDocument());
    await user.click(screen.getByText("Push Day"));

    await waitFor(() => expect(screen.getByText("Chest")).toBeInTheDocument());

    const mevLabels = screen.getAllByText("MEV");
    const mavLabels = screen.getAllByText("MAV");
    const mrvLabels = screen.getAllByText("MRV");

    expect(mevLabels.length).toBeGreaterThan(0);
    expect(mavLabels.length).toBeGreaterThan(0);
    expect(mrvLabels.length).toBeGreaterThan(0);
  });

  it("shows legend with all zone colors", async () => {
    const user = userEvent.setup();
    renderVolumePage();

    await waitFor(() => expect(screen.getByText("Push Day")).toBeInTheDocument());
    await user.click(screen.getByText("Push Day"));

    await waitFor(() => expect(screen.getByText("Chest")).toBeInTheDocument());

    expect(screen.getByText("Optimal (MEV–MAV)")).toBeInTheDocument();
    expect(screen.getByText("Above MAV")).toBeInTheDocument();
  });

  it("shows empty state when no routines are selected", async () => {
    renderVolumePage();
    await waitFor(() => expect(screen.getByText("Push Day")).toBeInTheDocument());
    expect(screen.getByText("Select a program or one or more routines above to see volume breakdown.")).toBeInTheDocument();
  });
});
