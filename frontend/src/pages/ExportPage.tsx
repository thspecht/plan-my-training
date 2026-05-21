import { useEffect, useState } from "react";
import { getPrograms, exportProgram } from "@/api/generated";
import type { ProgramDto, ProgramExportDto, RoutineExportDto, ExerciseExportDto } from "@/api/model";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Printer } from "lucide-react";

function formatMuscleGroup(name: string): string {
  return name
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

function formatEquipment(equipment: string | undefined): string {
  if (!equipment) return "";
  return equipment
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function ExportPage() {
  const [programs, setPrograms] = useState<ProgramDto[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<string>("");
  const [exportData, setExportData] = useState<ProgramExportDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    getPrograms().then((res) => {
      setPrograms(res.data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedProgramId) {
      setExportData(null);
      return;
    }
    setExporting(true);
    exportProgram(selectedProgramId)
      .then((res) => setExportData(res.data))
      .finally(() => setExporting(false));
  }, [selectedProgramId]);

  function handlePrint() {
    window.print();
  }

  if (loading) {
    return <div className="py-10 text-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Export Program</h1>
          <p className="text-muted-foreground">
            Preview and print your workout plan.
          </p>
        </div>
        {exportData && (
          <Button onClick={handlePrint} variant="outline">
            <Printer className="mr-2 h-4 w-4" />
            Print
          </Button>
        )}
      </div>

      <div className="max-w-sm space-y-2 print:hidden">
        <Label>Program</Label>
        <Select value={selectedProgramId} onValueChange={(v) => v && setSelectedProgramId(v)}>
          <SelectTrigger>
            <SelectValue placeholder="Select a program">
              {selectedProgramId
                ? programs.find((p) => p.id === selectedProgramId)?.name
                : undefined}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {programs.map((p) => (
              <SelectItem key={p.id} value={p.id!}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {exporting && (
        <div className="py-6 text-center text-muted-foreground print:hidden">Loading...</div>
      )}

      {exportData && !exporting && (
        <div className="space-y-6 print:space-y-4">
          <div className="print:text-black">
            <h2 className="text-xl font-bold print:text-2xl">{exportData.programName}</h2>
            <p className="text-sm text-muted-foreground print:text-gray-600">
              {exportData.trainingDaysPerWeek} training days per week
            </p>
          </div>

          {(exportData.routines ?? []).map((routine: RoutineExportDto, i: number) => (
            <div key={i} className="rounded-lg border p-4 print:border-gray-300 print:break-inside-avoid">
              <h3 className="mb-3 text-lg font-semibold print:text-black">{routine.name}</h3>

              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground print:border-gray-300 print:text-gray-600">
                    <th className="pb-2 font-medium">Exercise</th>
                    <th className="pb-2 font-medium">Equipment</th>
                    <th className="pb-2 text-center font-medium">Sets</th>
                    <th className="pb-2 text-center font-medium">Reps</th>
                  </tr>
                </thead>
                <tbody>
                  {(routine.exercises ?? []).map((ex: ExerciseExportDto, j: number) => (
                    <tr key={j} className="border-b last:border-0 print:border-gray-200">
                      <td className="py-2 print:text-black">{ex.name}</td>
                      <td className="py-2 text-muted-foreground print:text-gray-600">
                        {formatEquipment(ex.equipment)}
                      </td>
                      <td className="py-2 text-center print:text-black">{ex.sets}</td>
                      <td className="py-2 text-center print:text-black">{ex.reps}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {(routine.volume ?? []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t pt-3 print:border-gray-200">
                  {(routine.volume ?? []).map((vol) => (
                    <span
                      key={vol.muscleGroup}
                      className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-xs print:bg-gray-100 print:text-black"
                    >
                      {formatMuscleGroup(vol.muscleGroup ?? "")} {(vol.volume ?? 0).toFixed(1)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
