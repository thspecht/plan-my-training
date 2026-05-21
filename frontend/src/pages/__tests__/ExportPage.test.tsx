import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ExportPage } from "../ExportPage";

vi.mock("@/api/generated", () => ({
  getPrograms: vi.fn(),
  exportProgram: vi.fn(),
}));

import { getPrograms, exportProgram } from "@/api/generated";
import type {ProgramExportDto} from "@/api/model";

const mockPrograms = [
  { id: "p1", name: "Push Pull Legs", trainingDaysPerWeek: 6, routines: [] },
];

const mockExport: ProgramExportDto = {
  programName: "Push Pull Legs",
  trainingDaysPerWeek: 6,
  routines: [
    {
      name: "Push",
      exercises: [
        { name: "Bench Press", equipment: "BARBELL", sets: 4, reps: 8 },
        { name: "Overhead Press", equipment: "BARBELL", sets: 3, reps: 10 },
      ],
      volume: [
        { muscleGroup: "CHEST", volume: 4.0 },
        { muscleGroup: "FRONT_DELT", volume: 3.0 },
      ],
    },
    {
      name: "Pull",
      exercises: [
        { name: "Barbell Row", equipment: "BARBELL", sets: 4, reps: 8 },
      ],
      volume: [
        { muscleGroup: "BACK", volume: 4.0 },
      ],
    },
  ],
};

function renderExportPage() {
  return render(
    <MemoryRouter>
      <ExportPage />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.mocked(getPrograms).mockResolvedValue({ data: mockPrograms, status: 200, headers: new Headers() });
  vi.mocked(exportProgram).mockResolvedValue({ data: mockExport, status: 200, headers: new Headers() });
});

describe("ExportPage", () => {
  it("renders page title and program selector", async () => {
    renderExportPage();
    await waitFor(() => {
      expect(screen.getByText("Export Program")).toBeInTheDocument();
      expect(screen.getByText("Select a program")).toBeInTheDocument();
    });
  });

  it("displays program export with routines and exercises", async () => {
    renderExportPage();

    await waitFor(() => expect(screen.getByText("Select a program")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => {
      expect(screen.getByText("6 training days per week")).toBeInTheDocument();
      expect(screen.getByText("Push")).toBeInTheDocument();
      expect(screen.getByText("Pull")).toBeInTheDocument();
      expect(screen.getByText("Bench Press")).toBeInTheDocument();
      expect(screen.getByText("Overhead Press")).toBeInTheDocument();
      expect(screen.getByText("Barbell Row")).toBeInTheDocument();
    });
  });

  it("shows print button when export data is loaded", async () => {
    renderExportPage();

    await waitFor(() => expect(screen.getByText("Select a program")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => {
      expect(screen.getByText("Print")).toBeInTheDocument();
    });
  });

  it("displays exercise details in table format", async () => {
    renderExportPage();

    await waitFor(() => expect(screen.getByText("Select a program")).toBeInTheDocument());

    fireEvent.click(screen.getByRole("combobox"));
    await waitFor(() => expect(screen.getByText("Push Pull Legs")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Push Pull Legs"));

    await waitFor(() => {
      expect(screen.getAllByText("Barbell").length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText("Exercise").length).toBe(2);
      expect(screen.getAllByText("Sets").length).toBe(2);
      expect(screen.getAllByText("Reps").length).toBe(2);
    });
  });
});
