import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BalancePage } from "../BalancePage";

vi.mock("@/api/generated", () => ({
  getPrograms: vi.fn(),
  getProgramBalance: vi.fn(),
}));

import { getPrograms, getProgramBalance } from "@/api/generated";
import type {MuscleBalanceDto} from "@/api/model";

const mockPrograms = [
  { id: "p1", name: "Push Pull Legs", trainingDaysPerWeek: 6, routines: [] },
];

const mockBalance: MuscleBalanceDto = {
  pushPullRatio: 1.35,
  upperLowerRatio: 2.10,
  volumes: [
    { muscleGroup: "CHEST", volume: 14.0 },
    { muscleGroup: "BACK", volume: 10.0 },
    { muscleGroup: "QUADS", volume: 8.0 },
  ],
  warnings: [
    { severity: "MEDIUM", muscleGroup: "PUSH_PULL", message: "Push volume slightly exceeds pull volume (ratio: 1.35:1)." },
    { severity: "HIGH", muscleGroup: "UPPER_LOWER", message: "Upper body volume is more than double lower body (ratio: 2.10:1)." },
  ],
};

function renderBalancePage() {
  return render(
    <MemoryRouter>
      <BalancePage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getPrograms).mockResolvedValue({ data: mockPrograms, status: 200, headers: new Headers() });
  vi.mocked(getProgramBalance).mockResolvedValue({ data: mockBalance, status: 200, headers: new Headers() });
});

describe("BalancePage", () => {
  it("renders page title and program selector", async () => {
    renderBalancePage();
    await waitFor(() => {
      expect(screen.getByText("Muscle Balance")).toBeInTheDocument();
      expect(screen.getByText("Select a program")).toBeInTheDocument();
    });
  });

  it("displays ratios and warnings after selecting a program", async () => {
    renderBalancePage();

    await waitFor(() => expect(screen.getByText("Select a program")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => {
      expect(screen.getByText("1.35")).toBeInTheDocument();
      expect(screen.getByText("2.10")).toBeInTheDocument();
      expect(screen.getByText("Warnings")).toBeInTheDocument();
      expect(screen.getByText(/Push volume slightly exceeds/)).toBeInTheDocument();
      expect(screen.getByText(/Upper body volume is more than double/)).toBeInTheDocument();
    });
  });

  it("displays volume breakdown bars", async () => {
    renderBalancePage();

    await waitFor(() => expect(screen.getByText("Select a program")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => {
      expect(screen.getByText("Volume Breakdown")).toBeInTheDocument();
      expect(screen.getByText("Chest")).toBeInTheDocument();
      expect(screen.getByText("14.0 sets")).toBeInTheDocument();
      expect(screen.getByText("Back")).toBeInTheDocument();
      expect(screen.getByText("10.0 sets")).toBeInTheDocument();
    });
  });
});
